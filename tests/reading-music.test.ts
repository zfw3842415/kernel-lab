import {strict as assert} from 'node:assert'
import {test} from 'node:test'
import {ReadingPlayer, tracks} from '../src/components/reading-audio'

type Row = {loop:boolean, stopped:boolean, offset:number}
const tick = () => new Promise<void>(r=>setImmediate(r))

// A deterministic audio clock for cancellation, overlap and timer edge cases.
// Native decoding and the shipped files are checked separately in the browser.
function setup() {
  const requests:string[] = [], nodes:Row[] = [], ramp:number[][] = []
  const storage = new Map<string,string>()
  const local = {getItem:(k:string)=>storage.get(k),setItem:(k:string,v:string)=>storage.set(k,v)}
  const clock = {now:0,denied:false,fail:false,embedded:false,blocked:false}
  const events = new EventTarget()
  const alarms = new Map<number,()=>void>()
  const channel:{onmessage?:()=>void,postMessage:()=>void} = {postMessage(){}}
  const fake = {
    window: Object.assign(events,{
      setTimeout(fn:()=>void,ms:number){alarms.set(ms,fn);return ms},
      clearTimeout(ms:number){alarms.delete(ms)},
    }),
    document:{baseURI:'https://example.test/course/#/lesson/2', addEventListener(){},
      getElementById(){return clock.embedded ? {textContent:'SUQz'} : null}},
    localStorage:local,sessionStorage:local,
    BroadcastChannel:class {constructor(){return channel}},
    AudioContext:class {
      state='running'
      get currentTime(){return clock.now}
      async resume(){
        if (clock.denied) throw Error('no permission')
        if (clock.blocked) {this.state='suspended';return new Promise(()=>{})}
        this.state='running'
      }
      async close(){}
      async suspend(){this.state='suspended'}
      async decodeAudioData(bytes:ArrayBuffer){assert.equal(bytes.byteLength,3);return {duration:90}}
      createGain(){return {gain:{value:0,cancelScheduledValues(){},setValueAtTime(){},
        linearRampToValueAtTime(level:number,t:number){ramp.push([level,t])}},
        connect(){},disconnect(){}}}
      createBufferSource(){
        const node={loop:false, stopped:false, offset:-1,connect:(out:unknown)=>out,
          start(_time:number,t:number){node.offset=t}, stop(){node.stopped=true}}
        nodes.push(node)
        return node
      }
    },
    async fetch(url:URL) {
      requests.push(url.href)
      return {ok:!clock.fail,arrayBuffer:async()=>new ArrayBuffer(3)}
    }
  }
  const original = Object.keys(fake).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)] as const)
  for(const [key,value] of Object.entries(fake))Object.defineProperty(globalThis,key,{value,configurable:true})
  const restore=()=>{for(const [key,prop] of original){
    if(prop)Object.defineProperty(globalThis,key,prop)
    else Reflect.deleteProperty(globalThis,key)
  }}
  const player=new ReadingPlayer()
  player.subscribe(()=>{})
  return {clock,requests,nodes,player,channel,alarms,ramp,events,restore}
}

const [one,two,three]=tracks.map(t=>t.id)
test('mount silently, resume the same loop and preserve a pause across navigation',async t=>{
  const {clock,player,requests,nodes,events,restore}=setup()
  t.after(restore)
  assert.equal(player.snapshot().status,'idle')
  assert.equal(requests.length,0)
  player.toggle(one)
  await tick()
  assert.equal(player.snapshot().status,'playing')
  assert.equal(nodes[0].loop,true)
  assert.match(requests[0],/^https:\/\/example.test\/course\/assets\/paper-light-[a-f0-9]{8}\.mp3$/)
  clock.now=93.5
  player.toggle(one)
  assert(nodes[0].stopped)
  assert.equal(player.position,3.5)
  player.toggle(one)
  await tick()
  assert.equal(nodes[1].offset,3.5)
  assert.equal(requests.length,1)
  clock.now=95
  events.dispatchEvent(new Event('pagehide'))
  assert(nodes[1].stopped)
  const next=new ReadingPlayer()
  next.subscribe(()=>{})
  assert.equal(next.snapshot().status,'paused')
  assert.equal(next.position,5)
  assert.equal(requests.length,1)
})
test('rapid switching, cancellation, another tab and offline playback',async t=>{
  const {clock,player,requests,nodes,channel,restore}=setup()
  t.after(restore)
  player.toggle(one)
  player.toggle(two)
  player.toggle(two)
  await tick()
  assert.equal(nodes.length,0)
  player.toggle(three)
  player.toggle(one)
  await tick()
  assert.equal(nodes.length,1)
  assert.equal(player.snapshot().track,one)
  channel.onmessage?.()
  assert.equal(player.snapshot().status,'paused')
  assert(nodes[0].stopped)
  const count=requests.length
  clock.embedded=true
  player.toggle(two)
  await tick()
  assert.equal(requests.length,count)
  assert.equal(player.snapshot().status,'playing')
  assert.equal(nodes[1].offset,0)
})
test('volume, mute and a timer remain independent of track changes',async t=>{
  const {clock,player,alarms,ramp,nodes,restore}=setup()
  t.after(restore)
  player.setVolume(130)
  assert.equal(player.snapshot().volume,100)
  player.setVolume(24)
  player.toggleMute()
  player.setTimer(15)
  assert.equal(player.snapshot().deadline,0)
  player.toggle(one)
  await tick()
  const deadline=player.snapshot().deadline
  assert(deadline>0)
  clock.now=5
  player.toggleMute()
  assert(ramp.some(([level])=>level===.24))
  assert.equal(ramp.at(-1)?.[0],0)
  player.toggle(two)
  await tick()
  assert.equal(player.snapshot().deadline,deadline)
  player.setTimer(30)
  assert(!alarms.has(15*60000))
  alarms.get(30*60000)?.()
  assert.equal(player.snapshot().minutes,0)
  assert.equal(player.snapshot().status,'paused')
  assert(nodes.every(n=>n.stopped))
})
test('network errors and missing user activation leave a working retry',async t=>{
  const {clock,player,alarms,restore}=setup()
  t.after(restore)
  clock.fail=true
  player.toggle(one)
  await tick()
  assert.equal(player.snapshot().status,'error')
  clock.fail=false
  clock.blocked=true
  player.toggle(two)
  await tick()
  alarms.get(1800)?.()
  assert.equal(player.snapshot().status,'paused')
  clock.blocked=false
  player.toggle(two)
  await tick()
  assert.equal(player.snapshot().status,'playing')
  assert.equal(player.snapshot().message,'')
})
