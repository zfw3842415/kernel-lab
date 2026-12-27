import {test} from 'node:test'
import assert from 'node:assert/strict'
import {computeCPU,cpuWins,normal} from '../src/workbench/scheduler'
import {allocate,release,pool,buddyWins,available,scatter,span,buddyOf,biggest,type Block} from '../src/workbench/buddy'
import {memory,initialAddress,decode,forkMemory,access,addressFor,codeVpn} from '../src/workbench/vm'
import {applyFile,freshFS,persisted,visible,canFile,type FileOp} from '../src/workbench/vfs'
import {emptyRing,queued,packets,poll,capacity} from '../src/workbench/napi'
import {wire} from '../src/workbench/tcp'
import {warm,cold,analyze,parseTrace,traceWin,csv} from '../src/workbench/trace'
import {ringStep,startRing,slot,depth,type RingOp} from '../src/workbench/uring'
import {paint,pattern,pressure} from '../src/workbench/pressure'
import {bucket,samples,histogram,histGoal} from '../src/workbench/latency'
import {goals} from '../src/labs'
import {units} from '../src/course'
const wins=new Set<string>()
function win(lab:string,keys:(string|undefined)[]){
  keys.filter(Boolean).forEach(k=>wins.add(lab+'/'+k))
}
test('EEVDF · eligibility, weights and request deadlines',()=>{
  assert.throws(()=>computeCPU([]))
  const first=computeCPU(normal)
  assert.equal(first[0].chosen,2)
  win('scheduler',cpuWins(first,1))
  const f=computeCPU([{weight:1,request:1},{weight:1,request:5},{weight:1,request:5}])
  assert.ok(f[1].jobs[0].skipped)
  assert.equal(f[1].chosen,1)
  win('scheduler',cpuWins(f,1))
  const weighted=computeCPU([1,2,1].map(weight=>({weight,request:3})))
  assert.deepEqual(weighted[24].jobs.map(j=>j.served),[6,12,6])
  win('scheduler',cpuWins(weighted,24))
})
test('EEVDF · 540 scheduling cases conserve time and weighted lag',()=>{
  for(let a=1;a<=5;a++)for(let b=1;b<=3;b++)for(let q=1;q<=6;q++)for(let r=1;r<=6;r++){
    for(const s of computeCPU([{weight:a,request:q},{weight:b,request:r},{weight:1,request:2}])){
      assert.equal(s.jobs.reduce((n,t)=>n+t.served,0),s.t)
      assert.ok(Math.abs(s.jobs.reduce((n,t)=>n+t.lag,0))<1e-7)
      if(!s.locked){
        assert.ok(s.jobs[s.chosen].eligible)
        assert.equal(s.jobs[s.chosen].deadline,Math.min(...s.jobs.filter(t=>t.eligible).map(t=>t.deadline)))
      }
      assert.equal(s.history.reduce((n,v)=>n+v.end-v.start,0),s.t)
    }
  }
})
function validateBlocks(blocks:Block[]){
  let next=0
  for(const b of blocks){
    assert.equal(b.base,next)
    assert.equal(b.base%span(b),0)
    if(!b.used)assert.equal(blocks.some(o=>o.base===buddyOf(b)&&o.order===b.order&&!o.used),false)
    next+=span(b)
  }
  assert.equal(next,32)
}
test('Buddy · fragmentation and 4 splits + recursive merge',()=>{
  const take=allocate(pool(),1),fail=allocate(scatter(),3)
  assert.equal(take.length,5);assert.equal(available(take.at(-1)!.blocks),30)
  assert.equal(biggest(fail[0].blocks),1)
  const freed=release(take.at(-1)!.blocks,0)
  assert.deepEqual(freed.at(-1)!.blocks,pool())
  for(const changes of [take,fail,freed])win('buddy',buddyWins(changes))
})
test('Buddy · aligned cover after 3,000 deterministic mixed operations',()=>{
  let b=pool(),seed=16383
  const next=(max:number)=>{seed=seed*16807%2147483647;return seed%max}
  for(let i=0;i<3000;i++){
    const used=b.filter(n=>n.used)
    b=(used.length&&next(10)<4?release(b,used[next(used.length)].base):allocate(b,next(6))).at(-1)!.blocks
    validateBlocks(b)
  }
})
test('Virtual address · four 9-bit fields, TLB, protection and fork copy',()=>{
  assert.equal(decode('0x800000000000'),null)
  assert.equal(decode('0x-1000000000000'),null)
  assert.deepEqual(decode('7FFFFFFFFFFF')?.fields,[255,511,511,511])
  const a=decode(initialAddress)!
  assert.equal(a.offset,0x128)
  assert.equal(addressFor(a.vpn,a.offset).toLowerCase(),initialAddress)
  const boot=memory()
  const read=access(boot,'P',initialAddress,'read')
  assert.ok(read.fault);assert.equal(Object.keys(boot.tables.P).length,0)
  const again=access(read.vm,'P',addressFor(a.vpn,12),'read')
  assert.ok(again.hit);assert.equal(again.fault,false)
  const forked=forkMemory(again.vm)
  assert.equal(forked.tables.Q[a.vpn].pfn,forked.tables.P[a.vpn].pfn)
  assert.equal(forked.tlb.P.length,0)
  const write=access(forked,'Q',initialAddress,'write')
  assert.ok(write.cow);assert.notEqual(write.vm.tables.P[a.vpn].pfn,write.vm.tables.Q[a.vpn].pfn)
  const denied=access(forked,'Q',addressFor(codeVpn),'write')
  assert.ok(denied.error);assert.equal(denied.vm,forked)
  assert.ok(access(boot,'P','0x128','read').error)
  for(const run of [read,again,write])win('vm',run.won)
})
test('VFS · distinguish dirty page, renamed name and file/directory durability',()=>{
  const seq=(...ops:FileOp[])=>ops.reduce((s,op)=>{assert.ok(canFile(s,op));const x=applyFile(s,op);win('vfs',x.won);return x},freshFS())
  assert.equal(seq('write','read').read,'版本 B')
  assert.equal(persisted(seq('write','sync','rename','crash')),'版本 A')
  assert.equal(visible(seq('write','rename','dir','crash')),'空内容')
  assert.equal(persisted(seq('write','sync','dir','rename','crash')),'版本 A')
  const ok=seq('write','sync','rename','dir','crash')
  assert.equal(visible(ok),'版本 B');assert.equal(ok.power,false)
  assert.ok(!canFile(ok,'crash'))
})
test('TCP · lost second segment generates two duplicate ACKs before RTO',()=>{
  for(const loss of [true,false]){
    const f=wire(loss),last=f.at(-1)!
    assert.equal(f[3].right,'ESTABLISHED')
    assert.equal(last.ack,1401);assert.equal(last.next,1401)
    assert.equal(last.events.filter(v=>v.kind==='RTO').length,Number(loss))
    assert.deepEqual(last.events.filter(v=>v.src==='server').map(v=>v.ack),loss?[1001,1101,1101,1101,1401]:[1001,1101,1201,1301,1401])
    win('tcp',last.goals)
  }
})
test('NAPI · zero budget, exact completion, exhaustion and wrapping ring',()=>{
  let r=packets(emptyRing(),8)
  win('napi',r.won)
  r=poll(r,0);assert.equal(r.size,8);assert.ok(r.scheduled)
  r=poll(r,3);win('napi',r.won)
  assert.equal(r.size,5)
  r=poll(r,5);assert.ok(r.scheduled);assert.equal(r.size,0)
  r=poll(r,5);assert.ok(!r.scheduled);win('napi',r.won)
  for(let i=0;i<150;i++){
    r=i%3===2?packets(r,i%19):poll(r,i%8)
    assert.equal(r.rx+r.dropped+r.size,r.arrived)
    assert.equal(Array.from({length:capacity},(_,n)=>n).filter(n=>queued(r,n)).length,r.size)
  }
})
test('Trace · multi-lane interval arithmetic and local import validation',()=>{
  assert.deepEqual(analyze(cold),{total:230,running:28,blocked:168,ready:34,hasTask:true})
  assert.equal(analyze(warm).total,18)
  assert.deepEqual(parseTrace(JSON.stringify(cold)),cold)
  assert.deepEqual(analyze(parseTrace(csv(warm))),analyze(warm))
  for(const raw of ['', '{}','{"spans":null}','bad','["x"]',JSON.stringify([cold[1],cold[1]]),JSON.stringify([{...cold[0],kind:'toString'}]),'lane,start_us,end_us,kind,name\nsys,1,0,call,x']){
    assert.throws(()=>parseTrace(raw))
  }
  win('trace',[...warm.map(i=>traceWin('warm',i)),...cold.map(i=>traceWin('cold',i))])
})
test('io_uring · submission, independent completion, short reads, wrap and reuse',()=>{
  let s=startRing()
  function act(op:RingOp){
    const [next,key]=ringStep(s,op)
    s=next
    win('uring',[key])
    assert.equal(s.tail-s.head,s.queue.length)
    assert.equal(s.cTail-s.cHead,s.ready.length)
    assert.ok(s.tail-s.cHead<=depth)
    const jobs=[...s.queue,...s.running,...s.ready]
    assert.equal(new Set(jobs.map(r=>r.seq)).size,jobs.length)
    assert.equal(s.tail-s.cHead,jobs.length)
  }
  act({op:'submit'})
  act({op:'finish',seq:3})
  act({op:'finish',seq:3})
  act({op:'finish',seq:1})
  assert.deepEqual(s.ready.map(r=>[r.seq,r.bytes]),[[3,2048],[1,4096]])
  act({op:'prepare'})
  act({op:'prepare'})
  assert.equal(s.tail,4)
  assert.equal(slot(s.tail),0)
  assert.equal(s.queue[0].bytes,0)
  act({op:'consume'})
  act({op:'prepare'})
  assert.equal(s.tail,5)
  for(let i=0;i<256;i++){
    if(s.ready.length)act({op:'consume'})
    if(s.running.length)act({op:'finish',seq:s.running[0].seq})
    act({op:'submit'})
    act({op:'prepare'})
    assert.equal(slot(s.cHead),s.cHead%4)
  }
  assert.ok(s.cHead>240)
})
test('PSI · intersecting stalls, useful work and time with no active threads',()=>{
  const record=(p:ReturnType<typeof pattern>)=>{
    const v=pressure(p)
    win('pressure',v.goals)
    return [v.some,v.full,v.total]
  }
  assert.deepEqual(record(pattern('separate')),[8,0,8])
  assert.deepEqual(record(pattern('together')),[4,4,8])
  assert.deepEqual(record(pattern('sleep')),[3,3,3])
  for(const a of ['wait','run','idle'] as const)for(const b of ['wait','run','idle'] as const){
    const p=paint(paint(pattern('none'),0,4,a),1,4,b)
    const [some,full,total]=record(p)
    assert.equal(some,Number(a==='wait'||b==='wait'))
    assert.equal(full,Number(some>0&&a!=='run'&&b!=='run'))
    assert.equal(total,Number(a==='wait')+Number(b==='wait'))
  }
})
test('observation · exit CPU owns each count even after migration',()=>{
  assert.deepEqual([1,2,3,4,127,128,255].map(bucket),[0,1,1,2,6,7,7])
  assert.equal(histogram(3,'all').migrated,1)
  for(let n=0;n<=samples.length;n++){
    const all=histogram(n,'all'),a=histogram(n,'0'),b=histogram(n,'1')
    assert.equal(all.list.length,n)
    assert.equal(all.bars.flat().length,n)
    all.bars.forEach((bar,i)=>assert.equal(bar.length,a.bars[i].length+b.bars[i].length))
  }
  const h=histogram(24,'all')
  assert.equal(h.p95,132)
  assert.equal(h.bars[7].length,2)
  win('observe',histGoal(3,'all',false))
  win('observe',histGoal(24,'all',true,7))
})
test('Every advertised goal has an attainable state and valid lesson',()=>{
  assert.equal(goals.length,30)
  assert.deepEqual([...wins].sort(),goals.map(v=>v.key).sort())
  assert.ok(goals.every(g=>units.has(g.lesson)))
})
