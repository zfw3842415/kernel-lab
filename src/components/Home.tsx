import {useEffect,useState} from 'react'
import {ArrowRight,ArrowUpRight,BookOpen,ChevronLeft,ChevronRight,Code2,FlaskConical,Search,Waypoints} from 'lucide-react'
import {Carousel,CarouselContent,CarouselItem,type CarouselApi} from './ui/carousel'
import {labs,goals,type Lab} from '../labs'
import {all,chapterLink,chapters,first,groups,labLink,lessonLink,topicCount,units} from '../course'
import {kernel} from '../site'
import {Machine} from '../machine/Machine'
import {Illustration} from './Illustration'
import {useStudy} from '../store'
import {Heading} from './Shared'

export function Hero(){
  const recent=useStudy().recent[0]
  const target=units.get(recent)??first
  return <section className="kernel-hero" aria-labelledby="kl-heading">
    <div className="hero-copy">
      <div className="hero-over"><span>交互式课程</span><i/>{chapters.length-6} 章 · 6 个附录 · {all.length} 节</div>
      <h1 id="kl-heading">深入 Linux<br/><span>内核架构</span></h1>
      <p>从一个进程出发，看内核如何调度 CPU、分配内存、读写文件和收发数据。</p>
      <div className="hero-ctas">
        <a className="kl-btn large" href={lessonLink(target.id)}>{recent?'继续学习':'开始学习'}<ArrowRight size={20}/></a>
        <a className="kl-btn large hero-outline" href="#/course"><BookOpen size={20}/>课程目录</a>
      </div>
      {recent&&<a className="hero-last" href={lessonLink(target.id)}>上次学到 {target.id}　{target.name}</a>}
    </div>
    <Machine/>
  </section>
}
export function LabCard({lab,completed=0}:{lab:Lab;completed?:number}){
  return <a className="lab-card" data-tone={lab.tone} href={labLink(lab.id)}>
    <div className="preview"><Illustration id={lab.id}/><span><ArrowUpRight size={20}/></span></div>
    <div className="card-info">
      <h3>{lab.name}</h3><p>{lab.headline}</p>
      <span>{lab.modern?'拓展 · ':''}{completed?'已完成 '+completed+' / '+lab.goals.length:lab.goals.length+' 个任务'}<i/>{lab.label}</span>
    </div>
  </a>
}
const featured=['scheduler','buddy','tcp','vfs','vm','napi','trace','uring','pressure','observe'].map(id=>labs.find(l=>l.id===id)!)
export function Picks(){
  const [api,connect]=useState<CarouselApi>()
  const [arrows,enable]=useState([false,true])
  const {goals:completed}=useStudy()
  useEffect(()=>{
    if(!api)return
    const sync=()=>enable([api.canScrollPrev(),api.canScrollNext()])
    sync();api.on('select',sync).on('reInit',sync)
    return()=>{api.off('select',sync).off('reInit',sync)}
  },[api])
  return <Carousel opts={{align:'start',containScroll:'trimSnaps',duration:28,skipSnaps:false}} setApi={connect} className="picks" aria-label="交互实验">
    <div className="kl-section-head">
      <h2>动手实验</h2>
      <div className="kl-actions"><a href="#/labs" className="kl-link">全部实验 <ArrowRight size={18}/></a>
        <button className="kl-icon" disabled={!arrows[0]} onClick={()=>api?.scrollPrev()} aria-label="上一组实验"><ChevronLeft size={22}/></button>
        <button className="kl-icon" disabled={!arrows[1]} onClick={()=>api?.scrollNext()} aria-label="下一组实验"><ChevronRight size={22}/></button>
      </div>
    </div>
    <CarouselContent className="pick-list">{featured.map(l=><CarouselItem key={l.id} className="pick-item">
      <LabCard lab={l} completed={completed.filter(id=>id.startsWith(l.id+'/')).length}/>
    </CarouselItem>)}</CarouselContent>
  </Carousel>
}
function Routes(){
  const {done}=useStudy()
  return <section className="home-routes">
    <div className="kl-section-head"><h2>按主题学习</h2><a className="kl-link" href="#/course">全部 {all.length} 节<ArrowRight size={18}/></a></div>
    <div className="route-list">
      {groups.map((g,i)=>{
        const list=all.filter(u=>g.ids.includes(u.id.split('.')[0]))
        const read=list.filter(u=>done.includes(u.id)).length
        return <a key={g.id} data-tone={g.tone} href={'#/course/group/'+g.id}>
          <span className="route-key"><b>{String(i+1).padStart(2,'0')}</b></span>
          <div><small>{i===4?'附录 A – F':'第 '+g.ids[0]+' – '+g.ids.at(-1)+' 章'}</small><h3>{g.name}</h3></div>
          <p>{g.desc}</p><div className="route-progress"><span>{read?read+' / ':''}{list.length} 节</span>{read>0&&<progress value={read} max={list.length} aria-label={g.name}/>}</div>
          <ChevronRight size={21}/>
        </a>
      })}
    </div>
  </section>
}
export function Home(){
  return <main className="wrap home">
    <Hero/><Picks/><Routes/>
    <div className="home-tools">
      <div><Waypoints size={31}/><h2>从 {kernel.original} 到 {kernel.version}</h2><p>原书里的 CFS、slab 和 pdflush 在今天怎样工作？对照具体机制，回到相应的课程和内核源码。</p><a href="#/versions" className="kl-textlink">查看版本对照 <ArrowRight size={18}/></a></div>
      <div><Code2 size={31}/><h2>从课文走到源码</h2><p>按子系统、路径和符号找到当前实现。每个入口都关联到具体课程，方便比较调用者和被调用者。</p><a href="#/source" className="kl-textlink">查找内核源码 <Search size={17}/></a></div>
    </div>
    <a className="home-book" href={chapterLink('1')}><BookOpen size={22}/><span>按原书顺序阅读，逐项探索 {topicCount} 个细分知识点</span><ArrowRight size={20}/></a>
  </main>
}
export function Labs(){
  const completed=useStudy().goals
  return <main className="wrap padded">
    <Heading title="内核实验室" over={<><FlaskConical size={18}/> 已完成 {completed.length} / {goals.length} 个任务</>}>每个工作台都能改变参数、观察状态和验证你的判断。所有操作在浏览器内模拟。</Heading>
    <div className="all-labs">{featured.map(lab=><LabCard key={lab.id} lab={lab} completed={completed.filter(id=>id.startsWith(lab.id+'/')).length}/>)}</div>
  </main>
}
