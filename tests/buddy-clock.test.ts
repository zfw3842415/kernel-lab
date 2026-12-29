import assert from 'node:assert/strict'
import {test} from 'node:test'
import {buddyStep} from '../src/workbench/buddyClock'

function session(hidden=false){
  const page=Object.assign(new EventTarget(),{hidden})
  const actions:string[]=[]
  let now=0,fn:(()=>void)|undefined,due=0
  const clock=Object.assign(new EventTarget(),{
    performance:{now:()=>now},
    setTimeout(callback:()=>void,delay:number){
      assert.equal(fn,undefined)
      fn=callback;due=now+delay
      return 0
    },
    clearTimeout(){fn=undefined}
  })
  const stop=buddyStep(440,()=>actions.push('step'),()=>actions.push('finish'),page,clock)
  return {actions,stop,
    tick(ms:number){now+=ms;if(now>=due)fn?.()},
    hide(value:boolean){page.hidden=value;page.dispatchEvent(new Event('visibilitychange'))},
    task(){clock.dispatchEvent(new Event('hashchange'))}
  }
}

test('Buddy · only visible time is charged across repeated background pauses',()=>{
  const s=session()
  s.tick(230);s.hide(true);s.tick(4000);s.hide(false)
  s.tick(200);s.hide(true);s.tick(5000);s.hide(false);s.tick(9)
  assert.deepEqual(s.actions,[])
  s.tick(1);s.hide(true);s.hide(false);s.tick(500);s.task()
  assert.deepEqual(s.actions,['step'])
})

test('Buddy · changing task completes the old operation once without replay',()=>{
  for(const hidden of [false,true]){
    const s=session(hidden)
    s.task();s.hide(false);s.tick(900);s.task()
    assert.deepEqual(s.actions,['finish'])
  }
})

test('Buddy · an initially hidden operation waits, cleanup prevents a stale step',()=>{
  const s=session(true)
  s.tick(900);s.hide(false);s.tick(439)
  assert.deepEqual(s.actions,[])
  s.stop();s.tick(800);s.task();s.hide(false);s.tick(800)
  assert.deepEqual(s.actions,[])
})
