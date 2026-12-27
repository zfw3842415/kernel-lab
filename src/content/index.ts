import {lessons} from './data'
import {readings} from '../reading'
import {all,chapter,chapterLabel,group} from '../course'
import type {Lesson,Unit} from '../model'
export {lessons}
export const byId=new Map(lessons.map(l=>[l.id,l]))
export const questions=lessons.flatMap(l=>l.questions.map((q,i)=>({id:l.id+'-'+i,i,unit:l.id,title:l.title,q})))
export type Item=typeof questions[number]
export const byQuestion=new Map(questions.map(it=>[it.id,it]))
const normal=(x:string)=>x.normalize('NFKC').toLowerCase().replace(/[\s\-_/、：·]+/g,'')
const equivalents=[
 ['进程控制块','taskstruct','pcb'],['页表','pagetable'],['虚拟文件系统','vfs'],['inode','索引节点','索引结点'],
 ['页缓存','pagecache','页高速缓存'],['缺页','pagefault','缺页异常'],['写时复制','cow','copyonwrite'],
 ['多代lru','mglru'],['中断','irq'],['伙伴','buddy'],['进程间通信','ipc'],['tlb','快表'],
 ['内存区域','vmarea','vma'],['完全公平','cfs'],['eevdf','虚拟截止时间'],['slub','slab'],
 ['调度','scheduler','sched'],['网络','network'],['互斥','mutex'],['系统调用','syscall'],['可执行文件','elf'],
 ['就绪队列','runqueue'],['计时','clocksource'],['双向链表','listhead'],['内存管理','mm'],['工作队列','workqueue'],
 ['进程','process'],['透明大页','thp'],['自旋锁','spinlock'],['审计','audit'],['目录项','dentry'],['实时','realtime'],
]
function indexUnit(u:Unit,l?:Lesson){
  const c=chapter(u.id)
  const deep=readings[u.id]
  return {u,title:normal(u.name+' '+(l?.title??'')),scope:normal(chapterLabel(u.id)+' '+c.name+' '+group(u.id).name),
    topic:u.topics.map(([id,t])=>({t:normal(t),id})),
    code:normal([...(l?.source??[]),l?.example.code,...deep.stops.flatMap(([p,,sym])=>[p,sym])].join(' ')),
    body:normal([l?.lead,l?.now,...(l?.details??[]),...(l?.parts.flat()??[]),l?.example.result,...(l?.steps.flat()??[]),deep.question,deep.answer,...deep.stops.map(s=>s[3])].join(' '))}
}
let cached:ReturnType<typeof indexUnit>[]|undefined
export type Match={u:Unit;score:number;topic?:string}
export function search(input:string,chapterFilter='all'):Match[]{
  const query=input.normalize('NFKC').trim().toLowerCase()
  const terms=query.split(/\s+/).map(normal).filter(Boolean).slice(0,10).map(t=>[t,...(equivalents.find(s=>s.includes(t))??[]).filter(w=>w!==t)])
  const page=query.match(/^(?:(?:pdf|p)\.?\s*|第\s*)(\d+)\s*页?$/i)
  const id=query.replace(/^第\s*/,'').replace(/\s*[章节]$/,'')
  cached??=all.map(u=>indexUnit(u,byId.get(u.id)))
  const result:Match[]=[]
  for(const {u,title,scope,topic,code,body} of cached){
    const c=chapter(u.id)
    if(chapterFilter!=='all'&&c.id!==chapterFilter)continue
    if(page){
      const p=Number(page[1])
      if(p>=u.page&&p<=u.last||p>=c.page&&p<u.page&&c.units[0]===u||p===c.end&&c.units.at(-1)===u){
        result.push({u,score:95,topic:u.topics.slice().reverse().find(t=>t[2]<=p)?.[0]})
      }
      continue
    }
    if(/^(?:[a-f]|\d+)(?:\.\d+){0,2}$/i.test(id)){
      if(u.id.toLowerCase()===id||c.id.toLowerCase()===id)result.push({u,score:128})
      else if(topic.some(t=>t.id.toLowerCase()===id))result.push({u,score:127,topic:id.toUpperCase()})
      continue
    }
    let score=0,detail:string|undefined
    for(const words of terms){
      let best=0,at:string|undefined
      for(const [i,w] of words.entries()){
        const t=topic.find(t=>t.t.includes(w))
        const v=(title.includes(w)?24:t?18:code.includes(w)?12:scope.includes(w)?9:body.includes(w)?5:0)-(i?3:0)
        if(v>best){best=v;at=t?.id}
      }
      if(!best){score=-1;break}
      detail??=at;score+=best
    }
    if(score>=0)result.push({u,score,topic:detail})
  }
  return result.sort((a,b)=>b.score-a.score)
}
