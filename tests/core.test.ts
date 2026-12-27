import assert from 'node:assert/strict'
import {test} from 'node:test'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {chapters} from '../src/outline'
import {core} from '../src/reading/core'
import one from '../src/content/1'
import two from '../src/content/2'
import three from '../src/content/3'
import four from '../src/content/4'
import five from '../src/content/5'
import {CoreCase, coreModels} from '../src/models/core/registry'
import {decode, freshRequest, moduleStart, moveRequest, reconfigure, serviceCost, shortRead, toggleModule} from '../src/models/core/introModel'
import {dispatch, fairChoice, groupBudget, identity, openFiles, realtime, wakeState, weightShare} from '../src/models/core/schedModel'
import {buddies, earlyMemory, invalidate, numa, pageOrder, slabUse, translate} from '../src/models/core/physicalModel'
import {
  blankMap, copyOnWrite, fileAxis, heap, layout, modifyMap, pageFault, partialUnmap, permissions,
  rangeQuery, recovery, reversePage, touch, twins, userTransfer,
} from '../src/models/core/virtualModel'
import {book, bookingOpen, exchange, freshQueue, newBooking, pipeStart, pipeTransfer, rcu, readers} from '../src/models/core/ipcModel'

const lessons=[...one,...two,...three,...four,...five]

test('core lessons cover the corrected book outline in order',()=>{
  const units=chapters.slice(0,5).flatMap(c=>c.units)
  assert.deepEqual(lessons.map(l=>l.id),units.map(u=>u.id))
  assert.equal(lessons.length,37)
  assert.equal(lessons.flatMap(l=>l.details).length,98)
  for(const [i,l] of lessons.entries()) {
    assert.equal(l.details.length,units[i].topics.length,l.id)
    assert.ok(l.details.every(x=>x.length>24),l.id)
    assert.ok(l.parts.length>=3&&l.parts.length<=6,l.id)
    assert.ok(l.parts.every(([k,v])=>k&&v.length>=85),l.id)
    assert.ok(l.steps.length>=4&&l.steps.length<=7&&l.steps.every(s=>s.every(Boolean)),l.id)
    assert.ok(l.now && l.example.code && l.example.result && l.source.every(Boolean),l.id)
    assert.ok(l.questions.length>=2,l.id)
    for (const [q,choices,index,why] of l.questions) {
      assert.equal(new Set(choices).size,3,q)
      assert.ok(choices[index] && why,q)
    }
    assert.ok(l.refs.length&&l.refs.every(([,url])=>new URL(url).protocol==='https:'),l.id)
  }
})

test('core source walks cover each lesson and keep precise, distinct reading stops',()=>{
  assert.deepEqual(Object.keys(core),lessons.map(l=>l.id))
  const seen=new Set<string>()
  for (const {id} of lessons) {
    const {question,stops,answer}=core[id]
    assert.ok(question.length>20 && question.endsWith('？') && answer.length>=40,id)
    assert.ok(stops.length>=2 && stops.length<=4,id)
    const anchors=new Set<string>()
    for (const [file,line,token,why] of stops) {
      assert.match(file,/^(?:arch|fs|include|ipc|kernel|lib|mm)\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+$/,id)
      assert.ok(Number.isSafeInteger(line) && line>0 && token.trim().length>0,id)
      const anchor=file+'#L'+line
      assert.ok(!anchors.has(anchor),id+' duplicate '+anchor)
      anchors.add(anchor)
      assert.ok(why.length>=60 && why.length<=130 && !seen.has(why),id+' '+anchor)
      seen.add(why)
    }
  }
})

test('each core lesson has an independent, deterministic, accessible SSR model',()=>{
  assert.deepEqual(Object.keys(coreModels),lessons.map(l=>l.id))
  assert.equal(new Set(Object.values(coreModels)).size,37)
  const goals=new Set<string>()
  for (const {id} of lessons) {
    const render=()=>renderToStaticMarkup(createElement(CoreCase,{id}))
    const html=render()
    assert.equal(html,render(),id)
    assert.ok(html.includes('data-core="'+id+'"'),id)
    assert.match(html,/aria-live="polite"/,id)
    assert.match(html,/class="kc-controls"/,id)
    assert.match(html,/role="slider"|<button/,id)
    assert.doesNotMatch(html,/<select|NaN|Infinity|undefined|\[object Object\]/,id)
    const prompt=html.match(/class="kc-aim" data-done="false".*?<span>([^<]+)/)?.[1]
    assert.ok(prompt,id)
    goals.add(prompt)
  }
  assert.equal(goals.size,37)
})

test('read, round trips, unaligned records and module configuration have distinct boundaries',()=>{
  assert.deepEqual(shortRead(4096,4096),{delivered:904,end:5000,remaining:0})
  assert.equal(shortRead(5200,10).end,5200)
  assert.equal(serviceCost(false,0).total,0)
  assert.equal(serviceCost(true,8).total,200)
  assert.equal(decode(4,true),null)
  assert.equal(decode(5,true),0x78563412)
  assert.equal(decode(5,false),0x12345678)
  assert.equal(toggleModule(moduleStart).loaded,false)
  assert.equal(toggleModule(reconfigure(1)).loaded,true)
  assert.equal(toggleModule(reconfigure(2)).loaded,false)
})

test('request lifetime survives both handoff orders, rejected submissions release the reservation',()=>{
  const submitted=moveRequest(freshRequest,'submit')
  assert.deepEqual(moveRequest(moveRequest(submitted,'finish'),'release'),moveRequest(moveRequest(submitted,'release'),'finish'))
  assert.ok(moveRequest(submitted,'release').consumer)
  assert.ok(!moveRequest(freshRequest,'reject').consumer)
  assert.ok(!freshRequest.consumer)
})

test('time weights, wakeup, namespace identities and inherited open-file offsets',()=>{
  assert.equal(weightShare(0,5).share,1024/1359)
  assert.equal(weightShare(4,4).share,.5)
  assert.equal(wakeState(5,4).phase,'sleep')
  assert.equal(wakeState(5,5).phase,'ready')
  assert.deepEqual(wakeState(5,8),{start:8,delay:3,phase:'running'})
  assert.equal(dispatch(1,4).delay,4)
  assert.equal(dispatch(1,1).delay,2)
  assert.equal(dispatch(0,5).delay,5)
  assert.deepEqual(identity(true,true),{tgid:1,tid:12})
  assert.deepEqual(identity(false,true),{tgid:8300,tid:8311})
  assert.deepEqual(openFiles(true,3,true),{parent:3,read:'DE',beforeExec:'ABC',child:null})
  assert.equal(openFiles(false,3,true).read,'AB')
})

test('EEVDF snapshot filters eligibility before deadlines',()=>{
  const c=fairChoice(9,1)
  assert.deepEqual(c.deadlines,[12,11,10])
  assert.deepEqual(c.eligible,[true,true,false])
  assert.equal(c.winner,1)
  for(let v=2;v<=10;v++) for(let slice=1;slice<=6;slice++) {
    const p=fairChoice(v,slice)
    assert.ok(p.eligible[p.winner])
    assert.equal(p.deadlines[p.winner],Math.min(...p.deadlines.filter((_,i)=>p.eligible[i])))
  }
})

test('RR preserves a preempted quantum while a parallel group consumes one common limit',()=>{
  assert.equal(realtime(false,4,1).firstB,-1)
  const rr=realtime(true,4,1)
  assert.equal(rr.sequence.slice(0,6).join(''),'AAHAAB')
  assert.equal(rr.firstB,5)
  for(let quota=20;quota<=200;quota+=20) for(const workers of [1,2,4]){
    const s=groupBudget(quota,workers)
    assert.equal(s.used+s.spare,quota)
    assert.equal(s.run+s.wait,100)
    assert.equal(s.run*workers,s.used)
  }
})

test('buddy alignment, boot reservations and physical versus virtual page accounting',()=>{
  assert.deepEqual(pageOrder(20,4),{needed:5,order:3,capacity:8,spare:12})
  assert.equal(numa(0,1).remote,8)
  assert.equal(numa(2,1).remote,4)
  assert.equal(numa(1,1).remote,0)
  assert.deepEqual(earlyMemory(8,8),{start:24,end:32,free:42})
  assert.deepEqual(earlyMemory(46,1),{start:null,end:null,free:50})
  assert.equal(buddies(4,8,2).adjacent,true)
  assert.equal(buddies(4,8,2).match,false)
  assert.equal(buddies(8,12,2).upper,8)
  for(let v=0;v<16;v++){
    const m=translate(v,32)
    assert.equal(m.high*4+m.low,v)
    assert.equal(m.physical%4096,m.virtual%4096)
  }
})

test('object cache capacity and TLB invalidation include their respective collateral costs',()=>{
  assert.equal(slabUse(42,96).slabs,1)
  assert.equal(slabUse(43,96).slack,5096)
  assert.equal(slabUse(43,96).tail,64)
  assert.equal(invalidate(1,false).cost,3)
  assert.equal(invalidate(16,true).collateral,0)
  assert.equal(invalidate(16,true).cost,20)
})

test('VMA ranges preserve file offsets when split, rebased or queried in reverse',()=>{
  assert.deepEqual(touch(touch([],3),3),[3])
  assert.equal(layout(false,1).fileOffset,layout(true,1).fileOffset)
  assert.deepEqual(rangeQuery('virt',6),[false,false])
  assert.deepEqual(rangeQuery('file',6),[true,true])
  assert.deepEqual(permissions([true,true,false,false,true,true]),[
    {a:0,b:2,write:true},{a:2,b:4,write:false},{a:4,b:6,write:true},
  ])
  assert.ok(fileAxis(3,32).sameByte)
  assert.ok(!fileAxis(3,16).sameByte)
  assert.deepEqual(partialUnmap([true,false,true,true]),{regions:2,pages:[10,null,12,13]})
  assert.deepEqual(reversePage(9,2).filter(r=>r.candidate).map(r=>r.virtual),[102,20])
  assert.equal(reversePage(9,2).filter(r=>r.present).length,1)
})

test('private writes, page boundaries, COW reuse, user fault and copy residuals',()=>{
  assert.equal(modifyMap(modifyMap(blankMap,'write'),'sync').synced,'A')
  const dirty=modifyMap({...blankMap,privateMode:false},'write')
  assert.equal(dirty.cache,'B')
  assert.equal(dirty.synced,'A')
  assert.equal(modifyMap(dirty,'sync').synced,'B')
  assert.equal(heap(4).pages,1)
  assert.equal(heap(5).pages,2)
  assert.equal(pageFault(1,true),'denied')
  assert.equal(pageFault(3,false),'beyond')
  assert.equal(pageFault(2,true),'allocate')
  for(const first of [true,false]){
    const s=copyOnWrite(copyOnWrite(twins,first),!first)
    assert.notEqual(s.pFrame,s.qFrame)
    assert.equal(s.copies,1)
    assert.equal(s.reused,1)
  }
  assert.equal(recovery(true,true,false),'retry')
  assert.equal(recovery(false,true,true),'recover')
  assert.equal(recovery(true,false,false),'fault')
  assert.equal(userTransfer(3,false).reported,'−EFAULT')
  assert.equal(userTransfer(3,true).reported,'13 B')
})

test('ticket interleaving and pre-existing RCU readers change outcomes',()=>{
  const unsafe=[0,1,0,1].reduce(book,newBooking())
  assert.deepEqual(unsafe.confirmed,[true,true])
  const locked=book(newBooking(true),0)
  assert.ok(!bookingOpen(locked,1))
  assert.deepEqual(book(book(locked,0),1).confirmed,[true,false])
  const both=rcu(rcu(readers,'publish'),'b')
  assert.equal(rcu(both,'collect').retired,false)
  const next=rcu(rcu(both,'a'),'collect')
  assert.ok(next.retired)
  assert.equal(next.b,2)
  assert.ok(next.concurrent)
  const early=rcu(rcu(rcu(readers,'publish'),'a'),'collect')
  assert.ok(early.retired && !rcu(early,'b').concurrent)
})

test('slot handoff and EOF require release of the last outstanding claim',()=>{
  const filled=[true,true,true,true].reduce(exchange,freshQueue)
  assert.deepEqual(filled.slots,[2,2])
  assert.equal(exchange(filled,true),filled)
  const held=exchange(filled,false)
  assert.deepEqual(held.slots,[3,2])
  const empty=[false,false,false].reduce(exchange,held)
  assert.equal(empty.done,2)
  assert.deepEqual(empty.slots,[0,0])
  const first=pipeTransfer(pipeStart,'read')
  assert.equal(first.result,'ABC')
  const waiting=pipeTransfer(pipeTransfer(first,'read'),'read')
  assert.ok(waiting.waiting)
  assert.equal(pipeTransfer(waiting,'write').result,'XY')
  const one=pipeTransfer(waiting,'close')
  assert.ok(one.waiting)
  assert.equal(pipeTransfer(one,'close').result,'EOF')
})
