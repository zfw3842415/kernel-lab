import assert from 'node:assert/strict'
import {test} from 'node:test'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {chapters} from '../src/outline'
import {io} from '../src/reading/io'
import c6 from '../src/content/6'
import c7 from '../src/content/7'
import c8 from '../src/content/8'
import c9 from '../src/content/9'
import c10 from '../src/content/10'
import c11 from '../src/content/11'
import c12 from '../src/content/12'
import {ioScenes} from '../src/models/io/registry'
import {charRead,dma,pairBio,probe,reserve,resolveDevice} from '../src/models/io/devices'
import {bootDriver,candidateIndex,compatible,linkModule,references} from '../src/models/io/modules'
import {linkLifetime,mountStats,nextOffset,pathTarget,touch} from '../src/models/io/files'
import {ext2Route,layouts,recovery,runs} from '../src/models/io/disk'
import {acl,fragment,self,xattr} from '../src/models/io/virtual'
import {acceptAction,demux,lengths,namespaceBind,route} from '../src/models/io/network'
import {ipPath,pollPair,skb} from '../src/models/io/packets'
import {collect,mail,receive,sendWindow} from '../src/models/io/protocols'

const lessons=[...c6,...c7,...c8,...c9,...c10,...c11,...c12]

test('I/O lessons cover the corrected outline and every topic in order',()=>{
  const units=chapters.filter(ch=>Number(ch.id)>=6&&Number(ch.id)<=12).flatMap(ch=>ch.units)
  assert.equal(lessons.length,36)
  assert.deepEqual(lessons.map(l=>l.id),units.map(u=>u.id))
  for(const [i,l] of lessons.entries()){
    assert.equal(l.details.length,units[i].topics.length,l.id)
    assert.ok(l.parts.length>=3&&l.parts.every(([,text])=>text.length>=85),l.id)
    assert.ok(l.steps.length>=4&&l.steps.length<=7,l.id)
    assert.ok(l.questions.length>=2,l.id)
    for(const [,options,correct,why] of l.questions){
      assert.ok(options[correct]&&new Set(options).size===3&&why.length>=10,l.id)
    }
    assert.ok(l.refs.every(([,url])=>new URL(url).protocol==='https:'),l.id)
  }
})

test('each I/O lesson has a separate question and navigable source reading',()=>{
  assert.deepEqual(Object.keys(io),lessons.map(l=>l.id))
  const stops=new Set<string>()
  for(const {id,lead} of lessons){
    const r=io[id]
    assert.ok(r.question.includes('？')&&r.question!==lead&&r.answer.length>=30,id)
    assert.ok(r.stops.length>=2&&r.stops.length<=4,id)
    for(const [path,line,token,explanation] of r.stops){
      assert.match(path,/^[a-z0-9_/-]+\.[ch]$/i)
      assert.ok(Number.isInteger(line)&&line>0,id)
      assert.match(token,/^[A-Za-z_]\w*$/)
      assert.ok(explanation.length>=60&&explanation.length<=130,id)
      const anchor=path+'#L'+line
      assert.ok(!stops.has(anchor),anchor)
      stops.add(anchor)
    }
  }
})

test('all 36 I/O scenes have distinct diagrams, SSR-safe controls and live feedback',()=>{
  assert.deepEqual(Object.keys(ioScenes),lessons.map(l=>l.id))
  assert.equal(new Set(Object.values(ioScenes)).size,36)
  const views=new Set<string>()
  for(const [id,Scene] of Object.entries(ioScenes)){
    const html=renderToStaticMarkup(createElement(Scene))
    assert.match(html,/role="img" aria-label="[^"]+" viewBox="0 0 360 [0-9]+"/,id)
    assert.match(html,/aria-live="polite"/,id)
    assert.match(html,/<button |role="slider"/,id)
    assert.doesNotMatch(html,/<select\b|NaN|undefined|Infinity/,id)
    assert.equal(renderToStaticMarkup(createElement(Scene)),html,id)
    views.add(html)
  }
  assert.equal(views.size,36)
})

test('DMA batch and registration examples distinguish timing, types, gaps and deferred probe',()=>{
  assert.deepEqual(dma(2000,8),{alerts:250,wait:3.5})
  assert.deepEqual(dma(2000,16),{alerts:125,wait:7.5})
  assert.deepEqual(dma(1000,1),{alerts:1000,wait:0})
  assert.equal(new Set([0,1,2].map(row=>resolveDevice(row,2))).size,3)
  assert.equal(resolveDevice(0,3),null)
  assert.equal(probe(false,true),'无匹配')
  assert.equal(probe(true,false),'延后探测')
  assert.equal(probe(true,true),'已绑定')
})

test('a live empty queue, a short read, and end of input have different results',()=>{
  assert.deepEqual(charRead('AB',6,false),{out:'AB',rest:''})
  assert.deepEqual(charRead('AB',1,true),{out:'A',rest:'B'})
  assert.equal(charRead('',2,false).out,'EAGAIN')
  assert.equal(charRead('',2,true).out,'EOF')
})

test('BIO merge requires all three conditions and MMIO ownership uses a closed interval',()=>{
  assert.ok(pairBio(0,8,true).merge)
  assert.ok(!pairBio(1,8,true).merge)
  assert.ok(!pairBio(0,4,true).merge)
  assert.ok(!pairBio(0,8,false).merge)
  assert.deepEqual(reserve(95,16),{end:110,overlap:1,inside:true})
  assert.equal(reserve(96,16).overlap,0)
  assert.ok(!reserve(127,2).inside)
  for(let start=0;start<128;start++)for(let len=1;len<=32;len++){
    const conflict=Array.from({length:len},(_,i)=>i+start).filter(n=>n>=32&&n<=95)
    assert.equal(reserve(start,len).overlap,conflict.length)
  }
})

test('early boot and module lifetimes model availability separately from references',()=>{
  assert.equal(bootDriver(0,false),'内建可用')
  assert.equal(bootDriver(1,false),'根盘不可达')
  assert.equal(bootDriver(1,true),'早期可加载')
  assert.equal(bootDriver(2,true),'未构建')
  assert.equal(references(false,false,true).core,1)
  assert.equal(references(false,false,false).disk,1)
  assert.equal(linkModule(false,true).fixed,0)
  assert.deepEqual(linkModule(true,false),{fixed:3,init:'回滚',during:1,after:0})
  assert.equal(linkModule(true,true).after,2)
  assert.ok(candidateIndex(0,2)&&!candidateIndex(1,2))
  assert.ok(compatible(false,true,true).ok)
  assert.ok(!compatible(true,true,true).ok)
  assert.ok(!compatible(false,false,false).ok)
})

test('mount aliases, open references and path walk follow separate rules',()=>{
  assert.deepEqual(mountStats(true,true),{mounts:3,instances:2})
  assert.deepEqual(linkLifetime(false,false,true),{nlink:0,held:true,follow:false})
  assert.equal(linkLifetime(false,true,false).follow,false)
  assert.equal(linkLifetime(false,false,false).held,false)
  assert.equal(pathTarget(false,true,false),'家目录的 q')
  assert.equal(pathTarget(true,false,true),'原树的 q')
  assert.equal(pathTarget(true,true,true),'新树的 q')
  assert.equal(pathTarget(true,true,false),'EACCES')
})

test('dup shares offsets, separate open does not, and pread leaves both untouched',()=>{
  let fd=nextOffset({shared:0,single:0,message:''},3,2)
  fd=nextOffset(fd,5,3)
  assert.deepEqual(fd,{shared:5,single:0,message:'fd 5 → CDE'})
  fd=nextOffset(fd,4,2)
  assert.deepEqual(fd,{shared:5,single:2,message:'fd 4 → AB'})
  fd=nextOffset(fd,'pread',3)
  assert.deepEqual(fd,{shared:5,single:2,message:'pread → BCD'})
  assert.equal(nextOffset(nextOffset(fd,3,5),5,2).message,'fd 5 → EOF')
})

test('mmap on a page warmed by read incurs a fault but no new I/O',()=>{
  const warm=touch({resident:[],ptes:[],io:0,faults:0,message:''},1,false)
  const fault=touch(warm,1,true)
  const hot=touch(fault,1,true)
  assert.deepEqual([warm.io,warm.faults],[1,0])
  assert.deepEqual([fault.io,fault.faults],[1,1])
  assert.deepEqual([hot.io,hot.faults],[1,1])
  assert.deepEqual([touch(hot,2,true).io,touch(hot,2,true).faults],[2,2])
})

test('extent runs split at holes and all Ext2 indirection transitions are exact',()=>{
  assert.deepEqual(runs(layouts[1]),[1,1,2,2,3,3])
  assert.deepEqual(runs(layouts[2]),[1,1,null,null,2,2])
  for(const kb of [1,4]){
    const p=kb*256, double=12+p, triple=12+p+p*p
    assert.deepEqual(ext2Route(11,kb),[11])
    assert.deepEqual(ext2Route(12,kb),[12,0])
    assert.deepEqual(ext2Route(double-1,kb),[12,p-1])
    assert.deepEqual(ext2Route(double,kb),[13,0,0])
    assert.deepEqual(ext2Route(double+p+1,kb),[13,1,1])
    assert.deepEqual(ext2Route(triple-1,kb),[13,p-1,p-1])
    assert.deepEqual(ext2Route(triple,kb),[14,0,0,0])
    assert.throws(()=>ext2Route(triple+p**3,kb),RangeError)
  }
})

test('only committed metadata can be replayed and writeback gives no data guarantee here',()=>{
  assert.equal(recovery(0,true).restored,0)
  for(let stop=1;stop<=4;stop++){
    const {atHome,restored,orderedData}=recovery(stop,true)
    assert.equal(atHome+restored,3)
    assert.ok(orderedData)
    assert.ok(!recovery(stop,false).orderedData)
  }
})

test('procfs self depends on caller and view, seq_file fragments reassemble without loss',()=>{
  assert.equal(new Set([self(0,0),self(0,1),self(1,0),self(1,1)]).size,4)
  for(let size=1;size<=7;size++){
    let pos=0,result=''
    for(let i=0;i<12;i++){
      const r=fragment(pos,size)
      if(r.str==='EOF')break
      result+=r.str;pos=r.end
    }
    assert.equal(result,'A1↵B2789↵C3↵')
    assert.equal(fragment(pos,size).str,'EOF')
  }
})

test('an empty xattr still exists, and ACL masks apply only to named users and groups',()=>{
  assert.equal(xattr(null,'',1).value,'')
  assert.equal(xattr('','sun',1).status,'EEXIST')
  assert.equal(xattr(null,'sun',2).status,'ENODATA')
  assert.equal(xattr('',null,1).value,null)
  assert.equal(acl(1,4,2).allow,false)
  assert.equal(acl(1,6,2).allow,true)
  assert.equal(acl(0,0,2).allow,true)
  assert.equal(acl(2,7,2).allow,false)
  assert.equal(acl(3,0,4).allow,true)
})

test('longest route and UDP overhead distinguish hop, MTU, Ethernet padding and payload',()=>{
  assert.equal(route('192.0.2.127',true).index,1)
  assert.equal(route('192.0.2.128',true).index,0)
  assert.equal(route('192.0.2.187',false).hop,'192.0.2.187')
  assert.equal(route('203.0.113.7',true).index,2)
  assert.deepEqual(lengths(1472,false,1500),{udp:1480,ip:1500,pad:0,frame:1514,fit:true})
  assert.equal(lengths(1472,true,1500).fit,false)
  assert.equal(lengths(1452,true,1500).ip,1500)
  assert.equal(lengths(1,false,1500).frame,60)
})

test('accept preserves listener semantics, transport protocol and network namespace matter',()=>{
  let q=acceptAction({accepted:[],pending:[],message:''},'new')
  q=acceptAction(q,'new')
  q=acceptAction(q,'accept')
  assert.deepEqual(q.pending,[41501])
  assert.deepEqual(q.accepted,[41500])
  q=acceptAction(q,'accept')
  assert.match(acceptAction(q,'accept').message,/EAGAIN/)
  assert.notEqual(demux(6,8010),demux(17,8010))
  assert.equal(demux(6,8011),null)
  assert.deepEqual(namespaceBind(true,true),{ok:false,peer:'甲'})
  assert.deepEqual(namespaceBind(false,true),{ok:true,peer:'乙'})
  assert.equal(namespaceBind(false,false).peer,'无监听')
})

test('pushing valid skb headers preserves payload and tail without crossing allocation bounds',()=>{
  for(let reserved=4;reserved<=88;reserved++){
    let depth=0
    while(true){
      const s=skb(reserved,depth)
      assert.equal(s.data+s.length,s.tail)
      assert.equal(s.tail+s.room,128)
      assert.ok(s.data>=0&&s.room>=0)
      if(!s.canPush)break
      depth++
    }
    assert.equal(depth,reserved<8?0:reserved<28?1:reserved<42?2:3)
  }
})

test('per-queue receive budgets cannot be borrowed, forwarding consumes TTL and sending respects both windows',()=>{
  assert.deepEqual(pollPair(14,true,8).map(q=>q.left),[6,0])
  assert.deepEqual(pollPair(14,false,8).map(q=>q.left),[0,0])
  assert.deepEqual(pollPair(12,false,0).map(q=>q.done),[0,0])
  assert.deepEqual(ipPath(0,1,false).path,['pre','in'])
  assert.equal(ipPath(1,1,true).ttl,null)
  assert.equal(ipPath(1,2,true).ttl,1)
  assert.equal(ipPath(1,2,false).ttl,null)
  assert.deepEqual(ipPath(2,1,false).path,['out','post'])
  assert.equal(sendWindow(7,5,4).available,1)
  assert.equal(sendWindow(3,8,4).available,0)
  assert.equal(sendWindow(0,5,0).available,0)
})

test('peek, normal reads, would-block and orderly EOF on the same stream',()=>{
  const before={bytes:'xy',ended:false,last:'',method:-1}
  assert.equal(receive(before,1,2).bytes,'xy')
  const after=receive(before,2,0)
  assert.equal(receive(after,1,1).last,'EAGAIN')
  assert.equal(receive({...after,ended:true},1,1).last,'0 B · EOF')
})

test('Netlink validates the whole dump including an earlier interrupted flag and DONE status',()=>{
  assert.equal(collect(mail(0).slice(0,4),73).status,'等待完成')
  assert.deepEqual(collect(mail(0),73).rows,['lo','lab0'])
  assert.equal(collect(mail(0),73).status,'可采用')
  assert.equal(collect(mail(1),73).status,'需要重查')
  assert.equal(collect(mail(2),73).status,'结束出错')
  assert.equal(collect(mail(0),71).status,'等待完成')
})
