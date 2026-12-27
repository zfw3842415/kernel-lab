import {Fragment,type ReactElement,type ReactNode} from 'react'
import {ArrowUpRight,BookOpen,CheckCircle2,ChevronRight,FileDown,Github,LoaderCircle} from 'lucide-react'
import {Dialog,DialogContent,DialogDescription,DialogHeader,DialogTitle} from './ui/dialog'
import {Tooltip,TooltipContent,TooltipTrigger} from './ui/tooltip'
import {book,repository,author,kernel} from '../site'
import {bookLink,group,lessonLink} from '../course'
import type {Unit} from '../model'

export function Mark({size=36}:{size?:number}){
  return <svg viewBox="0 0 40 40" width={size} height={size} fill="none" aria-hidden="true">
    <path fill="#34a853" d="M3.9 24 18 16.8a4 4 0 0 1 3.8 0L36 24a3.7 3.7 0 0 1 0 6.6L21.8 38a4 4 0 0 1-3.7 0L4 30.6A3.7 3.7 0 0 1 4 24Z"/>
    <path fill="#fbbc04" d="M3.9 16.8 18 9.5a4 4 0 0 1 3.8 0L36 16.8a3.7 3.7 0 0 1 0 6.6l-14.1 7.3a4 4 0 0 1-3.7 0L4 23.4a3.7 3.7 0 0 1 0-6.6Z"/>
    <path fill="#ea4335" d="M19.9 9.1q.8 0 1.9.5L36 16.8a3.7 3.7 0 0 1 0 6.6l-14.1 7.3q-1 .5-2 .5Z"/>
    <path fill="#4285f4" d="M3.9 9.5 18 2a4 4 0 0 1 3.8 0L36 9.5a3.7 3.7 0 0 1 0 6.6l-14.1 7.3a4 4 0 0 1-3.7 0L4 16.1a3.7 3.7 0 0 1 0-6.6Z"/>
    <path stroke="white" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" d="m13 10 5 2.6-5 2.6M22 15.2h4.5"/>
  </svg>
}
export function Brand(){
  return <a className="kl-brand" aria-label="Kernel Lab 首页" href="#/"><Mark/><span>Kernel <b>Lab</b></span></a>
}
export function Rich({text}:{text:string}){
  return <>{text.split(/(`[^`\n]+`)/).map((s,i)=>i%2===1?<code key={i}>{s.slice(1,-1)}</code>:<Fragment key={i}>{s}</Fragment>)}</>
}
export function Prose({text}:{text:string}){
  return <>{text.trim().split(/\n{2,}/).map((s,i)=><p className="kl-rich" key={i}><Rich text={s}/></p>)}</>
}
export function Modal({title,description,children,close,cls=''}:{title:string;description:string;children:ReactNode;close:()=>void;cls?:string}){
  return <Dialog open onOpenChange={open=>{if(!open)close()}}>
    <DialogContent className={'kl-dialog '+cls}>
      <DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>{description}</DialogDescription></DialogHeader>
      {children}
    </DialogContent>
  </Dialog>
}
export function Tip({label,children}:{label:string;children:ReactElement}){
  return <Tooltip><TooltipTrigger asChild>{children}</TooltipTrigger><TooltipContent sideOffset={5}>{label}</TooltipContent></Tooltip>
}
export function Wait({label='正在载入…'}:{label?:string}){
  return <div className="kl-wait" role="status"><LoaderCircle className="kl-spin" size={21}/>{label}</div>
}
export function Heading({title,over,children,action}:{title:string;over?:ReactNode;children?:ReactNode;action?:ReactNode}){
  return <header className="kl-heading"><div>{over&&<div className="kl-over">{over}</div>}<h1>{title}</h1>{children&&<p>{children}</p>}</div>{action}</header>
}
export function Row({u,heading,label,href,done,side}:{u:Unit;heading?:string;label?:string;href?:string;done?:boolean;side?:ReactNode}){
  return <a className="kl-row" data-tone={group(u.id).tone} href={href??lessonLink(u.id)}>
    <span className="kl-row-num">{u.id}</span><div><strong>{heading??u.name}</strong>{label&&<small>{label}</small>}</div>
    {side}{done&&<CheckCircle2 size={20} aria-label="已学完" color="var(--green)"/>}<ChevronRight size={19}/>
  </a>
}
export function Footer(){
  const local=typeof document!=='undefined'&&Boolean(document.querySelector('meta[name=course-edition]'))
  return <footer className="site-footer wrap">
    <div className="foot-title"><Brand/><span>项目作者 <a href={author} target="_blank" rel="noreferrer">George · @zfw3842415</a></span></div>
    <nav aria-label="项目资料">
      <a href="#/versions">Linux {kernel.version} 对照</a>
      <a href={bookLink(book.first)}><BookOpen size={17}/>原书阅读</a>
      {!local&&<a href="./offline.html" download="Kernel-Lab-Linux.html"><FileDown size={17}/>下载离线版</a>}
      <a href={repository+'/blob/main/SOURCES.md'} target="_blank" rel="noreferrer">参考资料 <ArrowUpRight size={16}/></a>
      <a href={repository} target="_blank" rel="noreferrer"><Github size={17}/>项目源码</a>
    </nav>
    <small>课程依据《{book.title}》编写，{book.author} 著，{book.translator} 译。原书基于 Linux {kernel.original}，课程对照 Linux {kernel.version}。实验为浏览器内的教学模拟。</small>
  </footer>
}
