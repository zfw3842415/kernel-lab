import test from 'node:test'
import assert from 'node:assert/strict'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {chapters} from '../src/outline'
import {platform} from '../src/reading/platform'
import type {Lesson} from '../src/model'
import memoryLessons from '../src/content/18'
import archLessons from '../src/content/A'
import sourceLessons from '../src/content/B'
import cLessons from '../src/content/C'
import bootLessons from '../src/content/D'
import elfLessons from '../src/content/E'
import processLessons from '../src/content/F'
import {experiments} from '../src/models/platform/registry'
import {initialWater,prefetch,recent,recovery,scanBatch,slabCounts,swapAreas,swapReaders,adjustReserve,zswapPlan} from '../src/models/platform/memory'
import {abiMaps,alignedHeader,cString,coveredPages,internetSum,product,snapshot,splitBytes,walkAddress} from '../src/models/platform/arch'
import {branchState,changeTest,checkInit,configValue,jobRefs,loading,loadSegment,locate,moveJob,objectPlan,patchNotes,queued,readWaypoints,relocate,sampleTrials,specialize,validateLab,workload} from '../src/models/platform/tools'

const lessons:Lesson[]=[memoryLessons,archLessons,sourceLessons,cLessons,bootLessons,elfLessons,processLessons].flat()

test('第 18 章及六个附录逐项对应目录，每节都有独立模型与可复核的教案',()=>{
  const units=chapters.filter(ch=>['18','A','B','C','D','E','F'].includes(ch.id)).flatMap(ch=>ch.units)
  assert.equal(units.length,36)
  assert.deepEqual(lessons.map(l=>l.id),units.map(u=>u.id))
  assert.deepEqual(Object.keys(experiments),units.map(u=>u.id))
  assert.equal(new Set(Object.values(experiments)).size,36)
  for (const [index,l] of lessons.entries()) {
    assert.equal(l.details.length,units[index].topics.length,l.id)
    assert.ok(l.parts.length>=3&&l.parts.every(([,text])=>text.length>=85),l.id)
    assert.ok(l.questions.length>=2&&l.questions.every(([,options,n,why])=>options[n]&&new Set(options).size===3&&why.length>=10),l.id)
    assert.ok(l.steps.length>=4&&l.steps.length<=7,l.id)
    assert.ok(l.now.includes('7.4'),l.id)
    assert.ok(l.refs.some(([,url])=>url.endsWith('/v7.4/'+l.source[0])),l.id)
    assert.ok(l.refs.every(([,url])=>new URL(url).protocol==='https:'),l.id)
  }
})

test('36 个模型可无 DOM 渲染，均有重置、操作控件及读屏结果',()=>{
  for(const [id,Scene] of Object.entries(experiments)) {
    const html=renderToStaticMarkup(createElement(Scene))
    assert.match(html,/class="pl-board"/,id)
    assert.match(html,/重置/,id)
    assert.match(html,/role="status"/,id)
    const controls=html.match(/<button|role="slider"|<input/g)??[]
    assert.ok(controls.length>1,id)
    assert.doesNotMatch(html,/NaN|undefined|Infinity/,id)
  }
})

test('18.1 · 精确 LRU 命中更新顺序，工作集恰好多一页会持续缺页',()=>{
  assert.deepEqual(recent('ABAC',2).at(-1),{page:'C',victim:'B',hit:false,stack:['A','C'],faults:3})
  assert.equal(recent('ABCABCABC',3).at(-1)!.faults,3)
  assert.equal(recent('ABCDABCDA',3).at(-1)!.faults,9)
  assert.equal(recent('ABCDABCDA',4).at(-1)!.faults,4)
  assert.throws(()=>recent('A',0),RangeError)
})
test('18.2 · 没有扫描时不伪造回收比例，换出独立记账',()=>{
  assert.deepEqual(recovery(800,160,0),{yieldPercent:20,left:640,swapOut:0})
  assert.deepEqual(recovery(0,0,40),{yieldPercent:null,left:0,swapOut:40})
  assert.throws(()=>recovery(4,5,0),RangeError)
})
test('18.3 · 每个请求至多分配一次，停用设备不可用，容量守恒',()=>{
  assert.deepEqual(swapAreas(5,'a').pages,[[1,2,3],[4,5]])
  assert.deepEqual(swapAreas(5,'b').pages,[[],[1,2,3,4,5]])
  for (const mode of ['a','b','only'] as const) for(let n=0;n<=11;n++){
    const {pages,free,unserved}=swapAreas(n,mode)
    assert.equal(pages.flat().length+unserved,n)
    assert.equal(new Set(pages.flat()).size,pages.flat().length)
    assert.equal(pages[0].length+free[0],3)
    assert.equal(pages[1].length+free[1],mode==='only'?0:6)
  }
})
test('18.4 · 同槽在途请求只读一次，已完成副本免等待，跨区需另读',()=>{
  assert.deepEqual(swapReaders(true,1),{reads:1,firstDone:4,secondDone:4,wait:3})
  assert.equal(swapReaders(true,6).wait,0)
  assert.equal(swapReaders(false,1).reads,2)
  assert.equal(swapReaders(false,6).wait,4)
})
test('18.5 · 原始内存、压缩池内存与设备写入量分开计算',()=>{
  assert.deepEqual(zswapPlan(3,1),{pool:3,io:4,saved:13})
  assert.deepEqual(zswapPlan(4,3),{pool:12,io:0,saved:4})
  assert.deepEqual(zswapPlan(0,3),{pool:0,io:16,saved:16})
})
test('18.6 · 锁与写回解除只释放对应候选，近期访问持续受保护',()=>{
  assert.equal(scanBatch(false,false).freed,2)
  assert.equal(scanBatch(false,true).freed,3)
  assert.equal(scanBatch(true,false).freed,4)
  assert.deepEqual(scanBatch(true,true).outcome.slice(0,3),['保护','保护','保护'])
  assert.equal(scanBatch(true,true).freed,5)
})
test('18.7 · 固定配额模型中保住一个工作集能减少总缺页',()=>{
  const sum=(a:number,b:number)=>recent('ABCABC',a).at(-1)!.faults+recent('XYZXYZ',b).at(-1)!.faults
  assert.equal(sum(2,2),12)
  assert.equal(sum(3,1),9)
  assert.equal(sum(3,3),6)
})
test('18.8 · 第一次请求不计预读命中，跳跃模式不消费首个连续窗口',()=>{
  assert.deepEqual(prefetch(4,true).hits,[42,41,43])
  assert.equal(prefetch(4,false).extra,3)
  assert.equal(prefetch(1,true).extra,0)
  assert.equal(prefetch(8,true).extra,3)
})
test('18.9 · 同一水位随之前是否唤醒有不同结果',()=>{
  let w=adjustReserve(initialWater,-22)
  assert.equal(w.awake,true)
  w=adjustReserve(w,6)
  assert.deepEqual(w,{level:28,awake:true,front:false})
  assert.equal(adjustReserve(initialWater,-16).awake,false)
  assert.equal(adjustReserve(w,-18).front,true)
  assert.equal(adjustReserve(w,8).awake,false)
  assert.equal(adjustReserve(initialWater,9).level,48)
})
test('18.10 · 相同对象计数下，分散与集中留下不同的整空页数',()=>{
  assert.deepEqual(slabCounts([true,true,false,false,false,false,false,false]),{empty:[false,true],eligible:1,freed:6})
  assert.deepEqual(slabCounts([true,false,false,false,true,false,false,false]),{empty:[false,false],eligible:0,freed:6})
  assert.equal(slabCounts(new Array(8).fill(false)).eligible,2)
})

test('A.2–A.3 · 扩宽算术与非对齐字段分别验证宽度和可读范围',()=>{
  assert.equal(product(2**20,false).stored,0)
  assert.equal(product(2**20,true).stored,2**32)
  assert.equal(product(2**20-1,false).stored,2**32-4096)
  assert.equal(alignedHeader(4096,5).aligned,false)
  assert.equal(alignedHeader(4099,4).decoded,null)
  assert.deepEqual(alignedHeader(4099,5),{address:4100,aligned:true,readable:true,decoded:0x01020304})
})
test('A.4 · 跨页半开区间恰好覆盖全部字节，零长度不跨页',()=>{
  assert.deepEqual(coveredPages(4096,3500,9000).map(p=>p.bytes),[596,4096,4096,212])
  for(const size of [4096,16384,65536]) for(const offset of [0,1,3500,size-1])for(const n of [0,1,4095,4096,9000,12000]){
    const pages=coveredPages(size,offset,n)
    assert.equal(pages.length,n===0?0:Math.floor((offset+n-1)/size)+1)
    assert.equal(pages.reduce((s,x)=>s+x.bytes,0),n)
    assert.ok(pages.every(p=>p.start>=0&&p.end<=size&&p.bytes>0))
  }
})
test('A.5–A.7 · 参数寄存器、字符串结尾和任务恢复不混淆',()=>{
  assert.deepEqual(abiMaps.map(m=>m.regs[3]),['rcx','r10','x3'])
  assert.equal(cString('Linux',5).returned,'-E2BIG')
  assert.deepEqual(cString('Linux',5).written,[76,105,110,117,0])
  assert.equal(cString('Linux',6).returned,'5')
  assert.equal(cString('页',4).returned,'3')
  assert.deepEqual(cString('页',0).written,[])
  assert.equal(cString('A\0B',2).returned,'1')
  assert.equal(snapshot(false,true).current,'B')
  assert.equal(snapshot(true,false).taskA,'就绪')
  assert.equal(snapshot(true,true).current,'A')
})
test('A.8–A.10 · 字节序、页表折叠和反码加法',()=>{
  assert.deepEqual(splitBytes(0x1201,true),[1,0x12])
  assert.deepEqual(splitBytes(0x1201,false),[0x12,1])
  assert.deepEqual(walkAddress(0x403210,false,false),{pgd:0,p4d:null,pud:0,pmd:2,pte:3,offset:0x210})
  assert.deepEqual(walkAddress(0x403210,true,true),{pgd:0,p4d:0,pud:0,pmd:2,pte:null,offset:0x3210})
  assert.equal(walkAddress(2**39,false,true).p4d,1)
  assert.equal(internetSum(0xf000,0x3000).checksum,0xdffe)
  for(let a=0;a<16;a++) for(let b=0;b<16;b++) {
    const r=internetSum(a<<12,b<<12)
    assert.equal(r.folded+r.checksum,65535)
  }
})

test('B.1–B.3 · 文件路径、三态依赖和可复用构建对象',()=>{
  assert.deepEqual(readWaypoints(true,false),{filemap:true,block:false,driver:false,cached:true})
  assert.equal(readWaypoints(true,true).filemap,false)
  assert.equal(readWaypoints(false,false).block,true)
  for(let p=0;p<3;p++)for(let want=0;want<3;want++){
    const v=configValue(p,want)
    assert.ok(v<=want&&v<=p)
    assert.equal(v,p<want?p:want)
  }
  assert.equal(objectPlan(0,2).link,false)
  assert.equal(objectPlan(1,0).target,'demo.ko')
  assert.deepEqual(objectPlan(1,0).objects.map(x=>x.compile),[true,false])
  assert.equal(objectPlan(2,3).link,false)
  assert.deepEqual(objectPlan(2,2).objects.map(x=>x.compile),[true,true])
})
test('B.4–B.6 · 边界差异、映像身份与硬件验证证据',()=>{
  for(let i=0;i<=5;i++)assert.equal(changeTest(4,i,true).different,i===4)
  assert.equal(changeTest(4,4,false).expected,false)
  assert.equal(changeTest(4,4,true).expected,true)
  assert.equal(locate(0x2400,0x18,true).sample,0x2418)
  assert.equal(locate(0x2400,0x18,false).instruction,null)
  assert.equal(validateLab(0,0),true)
  assert.equal(validateLab(1,2),false)
  assert.equal(validateLab(2,2),true)
})
test('C.1 · 内联与常量折叠分开控制，不改变返回值',()=>{
  assert.equal(specialize(false,true,3).folded,false)
  assert.equal(specialize(true,true,3).expr,'13')
  for(const x of [true,false])for(const y of [true,false])assert.equal(specialize(x,y,3).output,13)
})
test('C.2 · 摘链不是生命期终点，也不能复活最后引用已归还的对象',()=>{
  const both=moveJob(queued,'get')
  assert.equal(jobRefs(both),2)
  const held=moveJob(both,'drop')
  assert.equal(jobRefs(held),1)
  const done=moveJob(held,'finish')
  assert.equal(jobRefs(done),0)
  assert.equal(jobRefs(moveJob(done,'get')),0)
  assert.equal(jobRefs(moveJob(queued,'drop')),0)
  assert.equal(jobRefs(queued),1)
})
test('D.1–D.2 · 启动区域的相交、越界和首个缺失的初始化依赖',()=>{
  assert.deepEqual(loading(12,2,3),{ok:false,overlap:1,excess:0})
  assert.deepEqual(loading(12,2,4),{ok:true,overlap:0,excess:0})
  assert.equal(loading(12,2,8).excess,1)
  assert.equal(checkInit(false,false,false,false).error,0)
  assert.equal(checkInit(false,true,false,false).error,1)
  assert.equal(checkInit(true,true,true,false).error,2)
  assert.equal(checkInit(true,true,true,true).ok,true)
})
test('E.1–E.2 · ELF 文件与内存差值、绝对和相对重定位',()=>{
  assert.deepEqual(loadSegment(4,6),{valid:true,zeroKiB:2,pages:2})
  assert.deepEqual(loadSegment(8,7),{valid:false,zeroKiB:0,pages:0})
  assert.equal(loadSegment(0,4).zeroKiB,4)
  assert.equal(relocate(0x3000,8,0x1800,false).value,0x3008)
  assert.equal(relocate(0x3000,8,0x1800,true).value,0x1808)
  assert.equal(relocate(0x3000,8,0x1808,true).value,0x1800)
})
test('F.1–F.3 · 复现证据、集成状态和审阅材料各自的边界',()=>{
  assert.equal(sampleTrials(20,false).failures,4)
  assert.equal(sampleTrials(2,false).failures,0)
  assert.equal(sampleTrials(20,true).failures,7)
  assert.deepEqual(branchState(1,false),{integrated:true,accepted:false,released:false,stable:false})
  assert.equal(branchState(4,false).stable,false)
  assert.equal(branchState(4,true).stable,true)
  assert.deepEqual(patchNotes.map(p=>p.category),[0,1,2,0])
})
test('F.4 · 按合并后实测分布取最近秩 p99，不能平均两个分位点',()=>{
  assert.equal(workload(0,true).p99,7)
  assert.equal(workload(50,true).p99,25)
  assert.equal(workload(51,true).p99,60)
  assert.equal(workload(100,false).p99,40)
  for(const policy of [true,false])for(let share=0;share<=100;share++){
    const stats=workload(share,policy)
    assert.equal(stats.entries.reduce((total,e)=>total+e.count,0),10000)
    assert.ok(stats.entries.filter(e=>e.ms<stats.p99).reduce((total,e)=>total+e.count,0)<9900)
    assert.ok(stats.entries.filter(e=>e.ms<=stats.p99).reduce((total,e)=>total+e.count,0)>=9900)
  }
})

test('源码导读对齐 36 节，逐站解释长度、行号和符号有效',()=>{
  assert.deepEqual(Object.keys(platform),lessons.map(l=>l.id))
  for(const [id,{question,stops,answer}] of Object.entries(platform)) {
    assert.ok(question.endsWith('？')&&answer.length>=40,id)
    assert.ok(stops.length>=2&&stops.length<=4,id)
    assert.equal(new Set(stops.map(([path,line])=>path+'#'+line)).size,stops.length,id)
    for(const [path,line,token,text] of stops) {
      assert.ok(path.length>0&&!path.includes('..')&&!path.startsWith('/'),id)
      assert.ok(Number.isInteger(line)&&line>0&&token.trim().length>0,id)
      assert.ok(text.length>=60&&text.length<=130,id)
    }
  }
})
