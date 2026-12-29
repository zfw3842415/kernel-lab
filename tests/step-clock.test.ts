import assert from 'node:assert/strict'
import {test} from 'node:test'
import {followStep,stepClock} from '../src/lib/stepClock'

test('A pause, a longer break and two rate changes retain exactly the same step',()=>{
  const initial=stepClock(2000,0,1)
  const paused=initial.elapsed(500)
  const fast=stepClock(2000,paused,2)
  assert.equal(fast.offset,.75)
  assert.equal(fast.remaining,750)
  const slow=stepClock(2000,fast.elapsed(250),.5)
  assert.equal(slow.offset,.5)
  assert.equal(slow.remaining,2000)
  assert.equal(slow.elapsed(slow.remaining),2000)
})

test('Late frames and repeated pauses cannot create a negative timeout',()=>{
  const end=stepClock(735,300,1.5)
  assert.equal(end.remaining,290)
  assert.equal(end.elapsed(1200),735)
  const done=stepClock(735,800,2)
  assert.equal(done.offset,0)
  assert.equal(done.remaining,0)
})

function motion(playState:AnimationPlayState){
  return {playState,playbackRate:1,play(){this.playState='running'},pause(){this.playState='paused'}}
}
test('Only in-flight events stop and resume, completed events stay put',()=>{
  const packet=motion('running'),arrival=motion('running'),old=motion('finished'),idle=motion('idle')
  const group=[packet,arrival,old,idle]
  const pause=followStep(group,2)
  assert.deepEqual(group.map(m=>m.playbackRate),[2,2,1,1])
  arrival.playState='finished'
  pause()
  assert.deepEqual(group.map(m=>m.playState),['paused','finished','finished','idle'])
  followStep(group,.5)
  assert.deepEqual(group.map(m=>m.playState),['running','finished','finished','idle'])
  assert.equal(packet.playbackRate,.5)
})
