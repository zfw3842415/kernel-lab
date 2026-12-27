import {test} from 'node:test'
import assert from 'node:assert/strict'
import type {PDFDocumentProxy} from 'pdfjs-dist/legacy/build/pdf.mjs'
import {Volume,deferOpen,decodePayload,VolumeError,type FileInput,type Job} from '../src/reader/volume'
import {adjustZoom,contents,keyPage,norm,pageAt,pageWidth,placeAt,toCourse} from '../src/reader/navigation'
import {highlights,scan,hit} from '../src/reader/paint'
import {book} from '../src/site'
import {search} from '../src/content'

const sample='%PDF-1.7\nsynthetic test fixture'
const encode=(s:string)=>Buffer.from(s).toString('base64')
const file=(name='example.pdf',s=sample):FileInput=>({name,size:s.length,arrayBuffer:async()=>new TextEncoder().encode(s).buffer})
const turn=()=>new Promise<void>(r=>queueMicrotask(r))

test('book opens at a matching heading and returns to the associated detailed lesson',()=>{
  assert.equal(contents.length,578)
  for(const [i,c] of contents.entries()){
    if(i>0)assert.ok(c.page>=contents[i-1].page)
    assert.equal(c.link.slice(0,2),'#/')
  }
  assert.equal(placeAt(1).title,'封面')
  assert.equal(placeAt(153).id,'2.6.1')
  assert.equal(toCourse(153),'#/lesson/2.6/2.6.1')
  assert.equal(toCourse(154),'#/lesson/2.6/2.6.2')
  assert.equal(toCourse(188),'#/review/2')
  assert.equal(placeAt(book.count).title,'参考文献')
  for(let n=book.first;n<=book.last;n++){
    const place=placeAt(n)
    if(place.depth===2)assert.equal(search('PDF '+n)[0].topic,place.id)
  }
})
test('page controls clamp positions and avoid hijacking horizontal scroll',()=>{
  assert.equal(pageAt(-1),1)
  assert.equal(pageAt(1701),1700)
  assert.equal(pageAt(NaN),book.first)
  assert.equal(keyPage('Home',111,false),1)
  assert.equal(keyPage('End',111,false),1700)
  assert.equal(keyPage('ArrowRight',152,false),153)
  assert.equal(keyPage('ArrowRight',152,true),null)
  assert.equal(keyPage('PageDown',152,true),153)
  assert.equal(keyPage('PageUp',1,true),1)
  assert.equal(pageWidth(320,700,.7,'width'),288)
  assert.equal(pageWidth(900,626,.7,'page'),420)
  assert.equal(pageWidth(900,2000,.7,'125'),1020)
  assert.equal(adjustZoom(816,1),'110')
  assert.equal(adjustZoom(816,-1),'90')
  assert.equal(adjustZoom(3264,1),'400')
})

test('offline decoder preserves binary data across block boundaries and honors cancellation',async()=>{
  for(const n of [11,12,13,196607,196608,196609,392103]){
    const bytes=Uint8Array.from({length:n},(_,i)=>(i*71)%256)
    assert.deepEqual(await decodePayload(' '+Buffer.from(bytes).toString('base64')+'\n'),bytes)
  }
  await assert.rejects(decodePayload('x'),VolumeError)
  await assert.rejects(decodePayload('!!!!'))
  assert.equal(await decodePayload(encode(sample),()=>true),null)
  let stop=false
  const large=Buffer.alloc(5_000_000).toString('base64')
  assert.equal(await decodePayload(large,()=>stop,x=>{stop=x>.75}),null)
  assert.ok(stop)
})

test('reader checks filenames, document headers, size and page count without replacing a valid PDF',async()=>{
  let disposed=0,n=book.count
  const volume=new Volume(()=>({ready:Promise.resolve({numPages:n}),dispose:()=>disposed++}),()=>encode(sample))
  await volume.attach()
  assert.equal(volume.snapshot().origin,'embedded')
  const original=volume.snapshot().pdf
  for(const f of [file('file.csv'),file('empty.pdf','text only'),{...file(),size:120000001}]){
    await volume.attach(f)
    assert.equal(volume.snapshot().pdf,original)
    assert.ok(volume.snapshot().error)
  }
  n=1699
  await volume.attach(file())
  assert.match(volume.snapshot().error,/1699/)
  assert.equal(disposed,1)
  assert.equal(volume.snapshot().pdf,original)
  n=1700
  await volume.attach(file('test.PDF'))
  assert.equal(disposed,2)
  assert.equal(volume.snapshot().origin,'file')
  assert.equal(volume.snapshot().error,'')
  volume.detach()
  assert.equal(disposed,3)
  assert.equal(volume.snapshot().pdf,null)
})

test('loading a replacement, an unmount, a crash or cancellation invalidate prior jobs',async()=>{
  type Pdf={numPages:number;serial:number}
  const jobs:{finish:()=>void;crash:()=>void;disposed:boolean}[]=[]
  const volume=new Volume<Pdf>((_,crash):Job<Pdf>=>{
    let finish!:()=>void
    const serial=jobs.length
    const ready=new Promise<Pdf>(resolve=>{finish=()=>resolve({numPages:book.count,serial})})
    const job={finish,crash,disposed:false}
    jobs.push(job)
    return {ready,dispose:()=>{job.disposed=true}}
  },()=>null)
  const unmount=volume.mount()
  assert.equal(volume.snapshot().checked,true)
  assert.equal(volume.snapshot().pdf,null)
  const first=volume.attach(file())
  await turn()
  const second=volume.attach(file())
  await turn()
  jobs[1].finish();await second
  jobs[0].finish();await first
  assert.ok(jobs[0].disposed)
  assert.equal(volume.snapshot().pdf?.serial,1)
  const pending=volume.attach(file())
  await turn()
  volume.cancel();jobs[2].finish();await pending
  assert.equal(volume.snapshot().pdf?.serial,1)
  assert.ok(jobs[2].disposed)
  jobs[1].crash()
  assert.equal(volume.snapshot().pdf,null)
  assert.ok(volume.snapshot().error)
  volume.clearError()
  assert.equal(volume.snapshot().error,'')
  const final=volume.attach(file())
  await turn()
  unmount();await turn()
  jobs[3].finish();await final
  assert.ok(jobs[3].disposed)
  assert.equal(volume.snapshot().pdf,null)
  assert.equal(volume.snapshot().checked,false)
})

test('case-insensitive searching produces highlights across the boundaries of text runs',()=>{
  assert.equal(norm('  ＥｅvＤＦ\n'),'eevdf')
  const piece=(value:string,x:number)=>({value,x,y:0,width:1,height:.15})
  const body={plain:'',chunks:[piece('FAIR_',0),piece(' ',1),piece('sched_',2),piece('class more',3)]}
  const boxes=highlights(body,' fair_sched_class ')
  assert.deepEqual(boxes.map(b=>b.x),[0,2,3])
  assert.deepEqual(boxes.map(b=>b.width),[1,1,.5])
  assert.deepEqual(highlights(body,'unknown'),[])
  assert.equal(highlights({plain:'',chunks:[piece('a'.repeat(500),0)]},'a').length,300)
  assert.deepEqual(highlights({plain:'',chunks:[piece('ab   XY   ',0)]},'xy'),[{x:.5,y:0,width:.2,height:.15}])
  assert.equal(hit('公平\n调度器',153,'公平调度')?.page,153)
  assert.equal(hit('公平\n调度器',153,'没有此词'),null)
})

test('full text scan caches good pages, reports exceptions and respects AbortSignal',async()=>{
  let visited=0,cleared=0
  const pdf={numPages:27,getPage:async(n:number)=>{
    visited++
    if(n===3)throw Error('unreadable test page')
    return {getTextContent:async()=>({items:[{str:n%2?'EEV':'CF'},{str:n%2?'DF':'S'}]}),cleanup:()=>cleared++}
  }} as unknown as PDFDocumentProxy
  const batches:number[][]=[]
  await scan(pdf,'EEVDF',new AbortController().signal,(n,hits,missed)=>batches.push([n,hits.length,missed]))
  assert.deepEqual(batches,[[25,12,1],[27,13,1]])
  assert.equal(cleared,26)
  const stop=new AbortController()
  await scan(pdf,'CFS',stop.signal,(p,h)=>{assert.equal(p,25);assert.equal(h.length,12);stop.abort()})
  assert.equal(visited,28)
})

test('opening the index without a PDF leaves the decoder unloaded',async()=>{
  let loads=0
  const v=new Volume<{numPages:number}>((bytes,crash)=>deferOpen(async()=>{
    loads++
    throw Error('offline')
  },bytes,crash),()=>null)
  const leave=v.mount()
  await turn()
  assert.equal(v.snapshot().checked,true)
  assert.equal(loads,0)
  await v.attach(file())
  assert.equal(loads,1)
  assert.match(v.snapshot().error,/离线版/)
  assert.equal(v.snapshot().opening,false)
  leave()
})
test('cancelling a decoder download never starts a worker later',async()=>{
  let finish!:()=>void
  let opens=0
  const wait=new Promise<void>(done=>{finish=done})
  const job=deferOpen(async()=>{
    await wait
    return ()=>{opens++;return {ready:Promise.resolve({numPages:book.count}),dispose(){}}}
  },new Uint8Array(9),()=>{})
  job.dispose()
  assert.equal(await job.ready,null)
  finish()
  await turn()
  await turn()
  assert.equal(opens,0)
})
test('a late dispose releases the decoded worker exactly once',async()=>{
  let disposed=0
  const bytes=new Uint8Array([12,34])
  const job=deferOpen(async()=>data=>{
    assert.equal(data,bytes)
    return {ready:Promise.resolve(book.count),dispose:()=>{disposed++}}
  },bytes,()=>{})
  assert.equal(await job.ready,book.count)
  job.dispose()
  job.dispose()
  assert.equal(disposed,1)
})
