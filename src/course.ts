import {chapters} from './outline'
import type {Unit} from './model'
import type {Tone} from './site'
export {chapters}
type Part={id:string;name:string;tone:Tone;ids:string[];desc:string}
export const groups:Part[]=[
  {id:'core',name:'进程与内存',tone:'blue',ids:['1','2','3','4','5'],desc:'从进程调度开始，追踪地址映射、物理页分配与并发访问。'},
  {id:'io',name:'设备与文件',tone:'green',ids:['6','7','8','9','10','11'],desc:'沿着文件描述符找到设备，理解驱动、文件系统与权限。'},
  {id:'events',name:'网络与事件',tone:'amber',ids:['12','13','14','15'],desc:'让一次通信穿过套接字、系统调用、中断和定时器。'},
  {id:'state',name:'缓存与回收',tone:'red',ids:['16','17','18','19'],desc:'观察内存中的变化何时写入存储，怎样释放空间并留下审计记录。'},
  {id:'tools',name:'架构与开发',tone:'violet',ids:['A','B','C','D','E','F'],desc:'学习读源码、配置和构建内核，理解启动、ELF 与补丁协作。'},
]
export const all=chapters.flatMap(ch=>ch.units)
export const units=new Map(all.map(u=>[u.id,u]))
export const byChapter=new Map(chapters.map(c=>[c.id,c]))
export const chapterId=(id:string)=>id.split('.')[0]
export const chapter=(id:string)=>byChapter.get(chapterId(id))!
export const group=(id:string)=>groups.find(g=>g.ids.includes(chapterId(id)))!
export const chapterLabel=(id:string)=>/^[A-F]/.test(id)?'附录 '+chapterId(id):'第 '+chapterId(id)+' 章'
export const chapterNo=(id:string)=>chapterId(id).padStart(2,'0')
export const chapterLink=(id:string)=>'#/course/'+chapterId(id)
export const lessonLink=(id:string,section?:string)=>'#/lesson/'+id+(section?'/'+section:'')
export const bookLink=(page:number,id?:string)=>'#/book/'+page+(id?'/'+id:'')
export const labLink=(id:string,task?:string)=>'#/lab/'+id+(task?'/'+task:'')
export const unitForPage=(page:number):Unit|undefined=>all.find(u=>u.page<=page&&u.last>=page)
export const topicCount=all.reduce((n,u)=>n+u.topics.length,0)
export const prevUnit=(id:string)=>all[all.findIndex(u=>u.id===id)-1]
export const nextUnit=(id:string)=>all[all.findIndex(u=>u.id===id)+1]
export const estimate=(u:Unit)=>Math.min(24,6+u.topics.length+Math.ceil((u.last-u.page)/7))
export const sum=(items:readonly number[])=>items.reduce((a,b)=>a+b,0)
export const isUnit=(id:string)=>units.has(id)
export const first=all[0]
