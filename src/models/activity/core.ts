export const seq = (n:number) => Array.from({length:n},(_,i)=>i)
export const bound = (n:number,min:number,max:number) => Math.max(min,Math.min(max,n))
export const arithmetic = (value:number) => Number(value.toFixed(2))

// Small deterministic teaching workloads. Ranges always exclude their right endpoint.
export const messages='ab↵cde↵f'
export function bufferWrites(limit:number,lines:boolean,flush:boolean) {
  let pending=''
  const sent:string[]=[]
  for(const ch of messages){
    pending+=ch
    if(pending.length===limit||(lines&&ch==='↵')){sent.push(pending);pending=''}
  }
  if(flush&&pending){sent.push(pending);pending=''}
  return {sent,pending}
}

export const fileBytes='ABCDEFGHIJKL'
export function readAt(cursor:number,offset:number|null,count=2){
  const first=offset??cursor
  const data=fileBytes.slice(first,first+count)
  return {first,data,cursor:offset===null?cursor+data.length:cursor}
}

export function copied(length:number,available:number,fault:boolean){
  const planned=Math.min(length,available)
  const missed=fault?planned:0
  return {planned,missed,received:planned-missed,rc:fault&&planned>0?-1:planned}
}

export function irqLine(trigger:number,clear:boolean){
  // A and B share a level-triggered line. The example services all active requests together.
  const sources=[!!(trigger&1),!!(trigger&2)]
  return {sources,claimed:sources.filter(Boolean).length,pending:!clear&&sources.some(Boolean)}
}

export function poll(backlog:number,budget:number){
  const take=Math.min(backlog,budget)
  return {take,left:backlog-take,rounds:Math.ceil(backlog/budget)}
}

export const emptyTasklet={queue:0,active:0,handled:0,calls:0}
export type TaskletAction='enqueue'|'start'|'finish'
export function tasklet(state:typeof emptyTasklet,action:TaskletAction){
  if(action==='enqueue')return {...state,queue:state.queue+1}
  if(action==='start'&&state.queue&&!state.active)
    return {...state,active:state.queue,queue:0,calls:state.calls+1}
  if(action==='finish'&&state.active)
    return {...state,handled:state.handled+state.active,active:0}
  return state
}

type WaitState='new'|'waiting'|'passed'
type Completion={a:WaitState;b:WaitState;first:'a'|'b'|null;credits:number;all:boolean}
export const initialCompletion:Completion={a:'new',b:'new',first:null,credits:0,all:false}
export function complete(s:Completion,event:'a'|'b'|'one'|'all'):Completion{
  if(event==='all')return {...s,credits:0,all:true,first:null,
    a:s.a==='waiting'?'passed':s.a,b:s.b==='waiting'?'passed':s.b}
  if(event==='one'){
    if(s.all)return s
    if(!s.first)return {...s,credits:s.credits+1}
    const other=s.first==='a'?'b':'a'
    return {...s,[s.first]:'passed',first:s[other]==='waiting'?other:null}
  }
  if(s[event]!=='new')return s
  if(s.all||s.credits)return {...s,[event]:'passed',credits:Math.max(0,s.credits-1)}
  return {...s,[event]:'waiting',first:s.first??event}
}

export function timerResolution(target:number,wait:number,fine:boolean){
  // Ideal aligned tick model, in ms. Delay after expiry is a separate term.
  const fire=fine?target:Math.ceil(target/4)*4
  return {fire,resumed:arithmetic(fire+wait),late:arithmetic(fire+wait-target)}
}

export function wheel(delay:number,elapsed:number){
  const start=26,mod=32
  const due=(start+delay)%mod,now=(start+elapsed)%mod
  const reached=(now-due+mod)%mod < mod/2
  return {start,due,now,reached}
}

export function counter(cycles:number,mhz:number){
  const start=13,mod=16
  const now=(start+cycles)%mod
  const delta=(now-start+mod)%mod
  return {start,now,delta,inferred:delta/mhz,actual:cycles/mhz}
}

export function periodic(origin:number,current:number,period:number){
  const count=Math.max(0,Math.floor((current-origin)/period)+1)
  return {count,fixed:origin+count*period,relative:current+period}
}

export function quietTicks(kind:number,tasks:number,wakeup:number){
  // Ten ideal ticks. CPUs are eligible, with no outstanding housekeeping before wakeup.
  const allowed=(kind===1&&tasks===0)||(kind===2&&tasks<=1)
  const visible=seq(10).map(i=>!allowed||(i+1)*4>=wakeup)
  return {visible,saved:visible.filter(v=>!v).length}
}

export function broadcast(second:number,local:boolean){
  const due=[12,second,20]
  const targets=due.map((d,i)=>local&&i===0?null:d)
  const batches=[...new Set(targets.filter((v):v is number=>v!==null))].sort((a,b)=>a-b)
  return {due,targets,batches}
}

export function processTimers(sleep:number,user:number,system:number,limit:number){
  const totals=[sleep+user+system,user,user+system]
  const fired=totals.map(n=>n>=limit)
  return {totals,fired}
}

export function machinePercent(a:number,b:number,cpus:number){
  const total=a+b
  return {total,seconds:total/100,normalized:total/cpus}
}

export function span(start:number,length:number,size:number) {
  const end=start+length
  const first=Math.floor(start/size)
  const last=Math.floor((end-1)/size)
  const chunks=seq(last-first+1).map(j=>{
    const base=(first+j)*size
    const lo=Math.max(start,base)
    return {index:first+j,offset:lo-base,size:Math.min(end,base+size)-lo}
  })
  return {first,last,chunks}
}

export function folioLookup(index:number,width:number){
  const base=Math.floor(index/width)*width
  return {base,last:base+width-1,delta:(index-base)*4096+100}
}

export function prefetch(step:number,window:number){
  const requests=seq(5).map(i=>i*step)
  const cache=new Set<number>(),hits:number[]=[],misses:number[]=[]
  for(const p of requests){
    if(cache.has(p)){hits.push(p);continue}
    misses.push(p)
    for(const i of seq(window))cache.add(p+i)
  }
  const wasted=[...cache].filter(n=>!requests.includes(n))
  return {requests,cache,hits,misses,wasted}
}

// Low bit is dirty, high bit is a write in progress. Both can be true.
export type BlockEvent='write'|'submit'|'finish'
export function blockState(state:number,event:BlockEvent){
  if(event==='write')return state|1
  if(event==='submit')return state===1?2:state
  return state&1
}
