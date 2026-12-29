import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {chapters} from '../src/outline'
import {scenes} from '../src/models/activity/scenes'
import {blockState,broadcast,bufferWrites,complete,copied,counter,emptyTasklet,folioLookup,initialCompletion,irqLine,machinePercent,messages,periodic,poll,prefetch,processTimers,quietTicks,readAt,seq,span,tasklet,timerResolution,wheel} from '../src/models/activity/core'
import {activity,ageBudget,assignPool,auditGroups,auditMatch,congestion,dirtyStats,flushFrame,freshCache,freshQueue,inodeStep,levels,parallelJobs,pressure,recordsQueue,resizePool,scan,spindle,syncCost,syncMask,syncTarget,wakeRace} from '../src/models/activity/pressure'

test('all 38 activity lessons resolve to distinct, interactive and SSR-safe scenes',()=>{
  const required=chapters.filter(c=>[13,14,15,16,17,19].includes(+c.id)).flatMap(c=>c.units.map(u=>u.id))
  assert.equal(required.length,38)
  assert.deepEqual(Object.keys(scenes),required)
  assert.equal(new Set(Object.values(scenes)).size,38)
  for(const id of required){
    const html=renderToStaticMarkup(createElement(scenes[id]))
    assert.match(html,/ak-stage/,id)
    assert.match(html,/aria-live="polite"/,id)
    assert.match(html,/role="slider"|<button/,id)
    assert.doesNotMatch(html,/NaN|undefined|Infinity/,id)
    // Radix also emits a hidden form control for the accessible combobox.
    for(const [tag] of html.matchAll(/<select[^>]*>/g))assert.match(tag,/aria-hidden="true"/,id)
  }
})

test('13.1 library writes preserve byte order under all flush strategies',()=>{
  for(let limit=2;limit<=8;limit++)for(const line of [false,true])for(const flush of [false,true]){
    const {sent,pending}=bufferWrites(limit,line,flush)
    assert.equal(sent.join('')+pending,messages)
    assert.ok(pending.length<limit)
    assert.ok(sent.every(x=>x.length<=limit&&x.length))
    if(flush)assert.equal(pending,'')
    if(line)assert.ok(!pending.includes('↵'))
  }
  assert.deepEqual(bufferWrites(5,true,false),{sent:['ab↵','cde↵'],pending:'f'})
})
test('13.2 pread does not move the shared cursor and EOF makes no progress',()=>{
  const a=readAt(0,null)
  const b=readAt(a.cursor,11)
  assert.deepEqual(b,{cursor:2,data:'L',first:11})
  assert.equal(readAt(b.cursor,null).data,'CD')
  assert.equal(readAt(12,null).cursor,12)
})
test('13.3 planned transfer and helper residue differ from the return value',()=>{
  assert.deepEqual(copied(8,5,false),{planned:5,received:5,missed:0,rc:5})
  assert.deepEqual(copied(8,5,true),{planned:5,received:0,missed:5,rc:-1})
  assert.equal(copied(8,0,true).rc,0)
})

test('14.1 only claiming devices service a shared level line',()=>{
  assert.deepEqual(irqLine(2,false),{sources:[false,true],claimed:1,pending:true})
  assert.deepEqual(irqLine(3,true),{sources:[true,true],claimed:2,pending:false})
})
test('14.2 budget limits work independently of the pending bit',()=>{
  assert.deepEqual(poll(12,5),{left:7,take:5,rounds:3})
  assert.deepEqual(poll(2,5),{left:0,take:2,rounds:1})
  assert.equal(poll(0,5).rounds,0)
})
test('14.3 repeated tasklet notifications collapse but queued work survives',()=>{
  let s=emptyTasklet
  for(const e of ['enqueue','enqueue','enqueue','start','enqueue','start'] as const)s=tasklet(s,e)
  assert.deepEqual(s,{active:3,queue:1,calls:1,handled:0})
  for(const e of ['finish','start','finish'] as const)s=tasklet(s,e)
  assert.deepEqual(s,{active:0,queue:0,calls:2,handled:4})
})
test('14.4 credits survive early notification, wake order follows arrival, all is sticky',()=>{
  const early=complete(initialCompletion,'one')
  const waiting=complete(complete(early,'a'),'b')
  assert.equal(waiting.a,'passed')
  assert.equal(waiting.b,'waiting')
  const firstB=complete(complete(complete(initialCompletion,'b'),'a'),'one')
  assert.equal(firstB.b,'passed')
  assert.equal(firstB.a,'waiting')
  assert.equal(complete(firstB,'one').a,'passed')
  assert.equal(complete(complete(initialCompletion,'all'),'a').a,'passed')
})

test('15.1 fine time removes rounding but not the wait for execution',()=>{
  assert.deepEqual(timerResolution(5,1.5,false),{fire:8,resumed:9.5,late:4.5})
  assert.equal(timerResolution(5,1.5,true).late,1.5)
})
test('15.2 half-turn modular comparison agrees with elapsed time on the full slider domain',()=>{
  for(let delay=1;delay<16;delay++)for(let elapsed=0;elapsed<=16;elapsed++){
    assert.equal(wheel(delay,elapsed).reached,elapsed>=delay)
  }
  assert.equal(wheel(10,0).due,4)
})
test('15.3 identical endpoints can hide complete revolutions',()=>{
  const a=counter(6,4),b=counter(22,4)
  assert.equal(a.inferred,b.inferred)
  assert.equal(b.actual-a.actual,4)
})
test('15.4 forward computes strictly future expiry without drift',()=>{
  assert.deepEqual(periodic(20,37,10),{count:2,fixed:40,relative:47})
  assert.equal(periodic(20,40,10).fixed,50)
})
test('15.5 NO_HZ eligibility and wake event',()=>{
  assert.equal(quietTicks(1,0,36).saved,8)
  assert.equal(quietTicks(1,1,36).saved,0)
  assert.equal(quietTicks(2,1,36).saved,8)
  assert.equal(quietTicks(2,2,36).saved,0)
})
test('15.6 same-deadline broadcasts coalesce, local timers are excluded',()=>{
  assert.deepEqual(broadcast(12,false).batches,[12,20])
  assert.deepEqual(broadcast(20,false).targets,[12,20,20])
  assert.deepEqual(broadcast(20,true).batches,[20])
  assert.deepEqual(broadcast(8,true).targets,[null,8,20])
})
test('15.7 CPU timers ignore sleep, virtual timer also ignores system time',()=>{
  assert.deepEqual(processTimers(4,2,1,3),{totals:[7,2,3],fired:[true,false,true]})
})
test('15.8 report both a single CPU and a machine-wide percentage',()=>{
  assert.deepEqual(machinePercent(90,70,4),{total:160,normalized:40,seconds:1.6})
})

test('16.1 and 16.2 half-open ranges reconstruct every changed byte exactly once',()=>{
  for(const size of [2,4,8])for(const first of seq(15))for(let len=1;len<=10;len++){
    const {chunks}=span(first,len,size)
    assert.ok(chunks.every(x=>x.offset+x.size<=size&&x.size>0))
    assert.deepEqual(chunks.flatMap(x=>seq(x.size).map(i=>i+x.offset+x.index*size)),seq(len).map(i=>i+first))
  }
  assert.deepEqual(span(6,2,8).chunks,[{index:0,offset:6,size:2}])
})
test('16.3 all indices of one folio resolve the same base with distinct offsets',()=>{
  assert.deepEqual(folioLookup(5,4),{base:4,last:7,delta:4196})
  assert.equal(folioLookup(7,4).base,4)
  assert.equal(folioLookup(8,4).base,8)
})
test('16.4 fixed-window prefetch distinguishes hits from unused pages',()=>{
  const windows=[1,2,4].map(size=>prefetch(1,size))
  assert.deepEqual(windows.map(r=>[r.hits.length,r.wasted.length]),[[0,0],[2,1],[3,3]])
  const sequential=prefetch(1,2)
  assert.deepEqual(sequential.hits,[1,3])
  assert.deepEqual(sequential.wasted,[5])
  const sparse=prefetch(3,2)
  assert.equal(sparse.hits.length,0)
  assert.equal(sparse.wasted.length,5)
})
test('16.5 in-flight redirty survives completion',()=>{
  const live=blockState(1,'submit')
  const dirty=blockState(live,'write')
  assert.equal(dirty,3)
  assert.equal(blockState(dirty,'submit'),3)
  assert.equal(blockState(dirty,'finish'),1)
  assert.equal(blockState(live,'finish'),0)
})

test('17.1 only reclaim increases free memory',()=>{
  const ready=flushFrame(flushFrame(freshCache(),'submit'),'finish')
  assert.equal(ready.filter(x=>x==='free').length,2)
  assert.ok(flushFrame(ready,'reclaim').every(x=>x==='free'))
  assert.equal(flushFrame(freshCache(),'reclaim').filter(x=>x==='dirty').length,8)
})
test('17.2 old-worker model separates queueing delay from makespan',()=>{
  assert.deepEqual(parallelJobs(80,10,false),{start:80,end:90,total:90})
  assert.deepEqual(parallelJobs(80,10,true),{start:0,end:10,total:80})
})
test('17.3 historical pool check respects time and size bounds',()=>{
  assert.equal(resizePool(3,1000,true).next,3)
  assert.equal(resizePool(3,1200,true).next,4)
  assert.equal(resizePool(8,1500,true).next,8)
  assert.equal(resizePool(2,1500,false).next,2)
})
test('17.4 lost wakeup requires both bad order and an early notification',()=>{
  for(const safe of [true,false])for(const early of [true,false])assert.equal(wakeRace(safe,early).lost,!safe&&early)
})
test('17.5 one worker can be assigned once only, dispatch is not completion',()=>{
  assert.deepEqual(assignPool(1,true,0),[{name:'乙',worker:1,state:'已派发'},{name:'甲',worker:0,state:'需重试'}])
  assert.equal(assignPool(2,false,2).filter(x=>x.state==='已完成').length,2)
})
test('17.6 dirty age crosses a check boundary',()=>{
  assert.deepEqual(scan(2,30,5),{ready:32,chosen:35,extra:3})
  assert.equal(scan(5,30,5).extra,0)
  assert.deepEqual(scan(6,30,5),{ready:36,chosen:40,extra:4})
})
test('17.7 distinguish writeback in progress from successful completion',()=>{
  assert.deepEqual(dirtyStats(24576,0,0),{dirty:96,pending:0,clean:0})
  assert.deepEqual(dirtyStats(24576,16384,0),{dirty:32,pending:64,clean:0})
})
test('17.8 age may prevent using the entire budget',()=>{
  assert.deepEqual(ageBudget(30,6).batch.map(x=>x.take),[4,2,0])
  assert.equal(ageBudget(30,13).left,4)
  assert.equal(ageBudget(49,13).used,0)
})
test('17.9 different file paths share a filesystem identity',()=>{
  assert.deepEqual(syncTarget(0).targets,[true,false,true])
  assert.deepEqual(syncTarget(2),syncTarget(0))
})
test('17.10 large inodes yield to smaller ones and fresh data is not dropped',()=>{
  const next=inodeStep(freshQueue,3)
  assert.deepEqual(next.map(f=>f.name),['B','C','A'])
  assert.equal(next[2].pages,5)
  assert.equal(inodeStep(next,3,true)[2].pages,6)
  assert.equal(inodeStep([],3,true)[0].pages,1)
  assert.equal(freshQueue[0].pages,8)
})
test('17.11 congestion can persist below the entry level',()=>{
  const displayed=levels.slice(0,6)
  assert.deepEqual([7,4].map(off=>congestion(displayed,off).edges),[4,2])
  const r=congestion(levels.slice(0,7),4)
  assert.equal(r.edges,2)
  assert.deepEqual(r.flags,[false,true,true,true,true,false,false])
  assert.ok(congestion(levels,7).edges>congestion(levels,4).edges)
})
test('17.12 ideal throttle conserves demand across backlog and deferred writes',()=>{
  assert.equal(pressure(120,80,true).first,5)
  for(const incoming of [40,80,100,160])for(const throughput of [40,80,160]){
    const capped=pressure(incoming,throughput,true)
    assert.ok(capped.backlog<=200)
    assert.equal(capped.delayed+capped.backlog,pressure(incoming,throughput,false).backlog)
  }
})
test('17.13 disk state respects the sleep boundary',()=>{
  assert.equal(spindle(3,4).extra,false)
  assert.equal(spindle(6,4).extra,true)
  assert.equal(spindle(10,4).active,8)
})
test('17.14 requested scopes distinguish timestamp, range and filesystem',()=>{
  assert.deepEqual(syncMask(0),[1,1,0,0,0])
  assert.deepEqual(syncMask(1),[1,1,1,0,0])
  assert.deepEqual(syncMask(2),[1,0,0,0,0])
  assert.deepEqual(syncMask(3),[1,1,1,1,0])
  assert.deepEqual(syncMask(4),[1,1,1,1,1])
})
test('17.15 ideal independent phases finish after the slower dependency chain',()=>{
  assert.equal(syncCost(12,8,false).total,27)
  assert.deepEqual(syncCost(12,8,true),{endX:15,startY:0,endY:12,total:15,saved:12})
})

test('19.1 time alone and serial alone collapse independent event sources',()=>{
  assert.deepEqual([0,1,2].map(i=>auditGroups(i).groups.length),[1,2,3])
  assert.deepEqual(auditGroups(2).assignments,[0,1,2,0,1,0])
})
test('19.2 all enabled predicates must be satisfied by one record',()=>{
  const rows=auditMatch(true,true,true)
  assert.deepEqual(activity.filter((_,i)=>rows[i].every(Boolean)).map(x=>x.id),['A'])
  assert.ok(auditMatch(false,false,false).every(row=>row.every(Boolean)))
})
test('19.3 every synthetic record is consumed, pending or outside the illustrative queue',()=>{
  assert.deepEqual(recordsQueue(90,60).map(b=>b.queued),[30,60,0])
  for(let rate=30;rate<=150;rate+=10)for(let cap=0;cap<=180;cap+=10){
    const rows=recordsQueue(rate,cap)
    const processed=rows.reduce((sum,r)=>sum+r.consumed+r.excess,0)
    assert.equal(processed+rows[2].queued,270)
    assert.ok(rows.every(r=>r.queued<=cap&&r.queued>=0&&r.consumed<=rate))
  }
})
