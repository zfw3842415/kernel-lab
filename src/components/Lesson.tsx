import {ExpandButton,usePresentation} from './Presentation'
import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight,BookOpen,CheckCircle2,ChevronDown,ChevronLeft,ChevronRight,Circle,Clock,FlaskConical,GraduationCap,List,MousePointer2,NotebookPen,Play,Share2,Star} from 'lucide-react'
import {bookLink,chapter,chapterLabel,chapterLink,estimate,group,labLink,lessonLink,nextUnit,prevUnit} from '../course'
import {byId,questions} from '../content'
import {relatedLab} from '../labs'
import {copy,note,toggle,useStudy,visit} from '../store'
import {origin} from '../site'
import type {Unit} from '../model'
import {Scene} from '../models/Scene'
import {Choice} from './Inputs'
import {Rich,Tip} from './Shared'
import {InLesson} from './Questions'
import {Discover,ReadCode,Steps} from './LessonSections'
import {DropdownMenu,DropdownMenuTrigger,DropdownMenuContent,DropdownMenuItem,DropdownMenuLabel,DropdownMenuSeparator} from './ui/dropdown-menu'
import '../styles/lesson.css'
import '../styles/lesson-more.css'

function jump(key:string){
  const el=document.getElementById(key)
  if(el)el.scrollIntoView({block:'start',behavior:document.documentElement.classList.contains('reduce')||window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
const indexes=[
  ['model','交互演示'],['steps','案例拆解'],['explain','工作原理'],['topics','逐项深入'],['example','计算与示例'],['source','版本与源码'],['quiz','随堂练习'],['note','我的笔记'],
]
function Sidebar({u}:{u:Unit}){
  const c=chapter(u.id)
  const {done}=useStudy()
  const [active,select]=useState('model')
  const available=indexes.filter(([k])=>k!=='topics'||u.topics.length>0)
  const side=useRef<HTMLElement>(null)
  useLayoutEffect(()=>{
    const menu=side.current
    if(!menu)return
    const measure=()=>menu.parentElement?.style.setProperty('--outline-h',menu.offsetHeight+'px')
    measure()
    const observer=new ResizeObserver(measure)
    observer.observe(menu)
    return()=>observer.disconnect()
  },[])
  useEffect(()=>{
    let id=0
    const read=()=>{
      id=0
      const current=indexes.filter(([k])=>{
        const el=document.getElementById(k)
        return el&&el.getBoundingClientRect().top<Math.max(181,innerHeight*.22)
      }).at(-1)
      select(current?.[0]??'model')
    }
    const update=()=>{if(!id)id=requestAnimationFrame(read)}
    read()
    window.addEventListener('scroll',update,{passive:true})
    window.addEventListener('resize',update)
    return()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update);cancelAnimationFrame(id)}
  },[])
  return <aside ref={side} className="lesson-side">
    <Choice label="本章课程" className="kl-hide-label" value={u.id} options={c.units.map(t=>[t.id,t.id+'　'+t.name+(done.includes(t.id)?'　✓':'')])} onChange={v=>location.hash=lessonLink(v)}/>
    <div className="lesson-index">
      <span>本节内容</span>
      <nav aria-label="本节内容">{available.map(([k,label])=><button key={k} aria-current={active===k?'location':undefined} onClick={()=>jump(k)}>{label}</button>)}</nav>
      <a href={chapterLink(c.id)}><ArrowLeft size={16}/>{chapterLabel(c.id)} 目录</a>
    </div>
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild><button className="kl-btn secondary small lesson-outline" aria-label="本节内容"><List size={17}/>本节<ChevronDown size={15}/></button></DropdownMenuTrigger>
      <DropdownMenuContent align="end" collisionPadding={12} onCloseAutoFocus={e=>{if(document.activeElement?.closest('[role="menu"]'))e.preventDefault()}}>
        <DropdownMenuItem asChild><a href={chapterLink(c.id)}><ArrowLeft size={16}/>{chapterLabel(u.id)} · {c.name}</a></DropdownMenuItem>
        <DropdownMenuSeparator/><DropdownMenuLabel>本节内容</DropdownMenuLabel>
        {available.map(([k,label])=><DropdownMenuItem key={k} aria-current={active===k?'page':undefined} onSelect={()=>requestAnimationFrame(()=>jump(k))}>{label}</DropdownMenuItem>)}
      </DropdownMenuContent>
    </DropdownMenu>
  </aside>
}
function Interactive({u}:{u:Unit}){
  const view=usePresentation()
  const {ref,large}=view
  return <section id="model" className="lesson-demo" ref={ref} data-full={large} aria-label="交互演示" role={large?'dialog':undefined} aria-modal={large||undefined}>
    <div className="demo-frame">
      <div className="demo-header"><span><MousePointer2 size={18}/>交互演示</span><span>教学模型</span>
        <ExpandButton label="专注演示" view={view}/>
      </div>
      <div className="lesson-scene"><Scene id={u.id}/></div>
    </div>
  </section>
}
function Notebook({u}:{u:Unit}){
  const {notes}=useStudy()
  const value=notes[u.id]??''
  return <section className="lesson-note" id="note">
    <h2><NotebookPen size={24}/>我的笔记</h2>
    <textarea aria-label="我的笔记" placeholder="记下你的预测、观察到的结果，或想再读一次的源码位置…" rows={4} maxLength={4000} value={value} onChange={e=>note(u.id,e.target.value)}/>
    <div><span>自动保存在本机浏览器</span><span>{value.length} / 4000</span></div>
  </section>
}
export default function Lesson({u,sub}:{u:Unit;sub?:string}){
  const {id}=u
  const c=chapter(id),l=byId.get(id)!,g=group(id),prev=prevUnit(id),next=nextUnit(id)
  const {stars,done}=useStudy()
  const star=stars.includes(id),finished=done.includes(id)
  const end=u===c.units.at(-1)
  const related=relatedLab(id)
  useEffect(()=>visit(id),[id])
  useEffect(()=>{
    if(!sub){window.scrollTo({top:0,behavior:'instant'});return}
    const key=indexes.some(([k])=>k===sub)?sub:'topic-'+sub
    let stop=false
    function align(){
      const el=document.getElementById(key)
      if(el&&!stop){el.scrollIntoView({block:'start',behavior:'instant'})}
    }
    const cancel=()=>{stop=true}
    const ro=new ResizeObserver(align)
    const demo=document.getElementById('model')
    if(demo)ro.observe(demo)
    const f=requestAnimationFrame(align)
    const t=window.setTimeout(()=>ro.disconnect(),6500)
    const keys=['touchstart','wheel','pointerdown','keydown']
    keys.forEach(k=>window.addEventListener(k,cancel,{passive:true}))
    return()=>{cancelAnimationFrame(f);window.clearTimeout(t);ro.disconnect();keys.forEach(k=>window.removeEventListener(k,cancel))}
  },[id,sub])
  return <main className="wrap kl-lesson" data-tone={g.tone}>
    <Sidebar u={u}/>
    <article>
      <div className="lesson-head">
        <div className="lesson-meta">
          <a href={chapterLink(id)} className="kl-textlink"><ChevronLeft size={18}/>{chapterLabel(id)} · {c.name}</a>
          <p className="lesson-label">
            <span><Clock size={15}/>{estimate(u)} 分钟</span>
            <a className="kl-textlink" href={bookLink(u.page,id)} aria-label={'原书第 '+u.page+(u.last>u.page?'–'+u.last:'')+' 页'}>
              <BookOpen size={16}/><span><em>原书第 </em>{u.page}{u.last>u.page?'–'+u.last:''} 页</span>
            </a>
          </p>
          <div>
            <Tip label={star?'取消收藏':'收藏'}><button className="kl-icon" aria-label={star?'取消收藏':'收藏'} aria-pressed={star} onClick={()=>toggle('stars',id)}><Star size={20} fill={star?'currentColor':'none'}/></button></Tip>
            <Tip label="写笔记"><button className="kl-icon" aria-label="写笔记" onClick={()=>{jump('note');document.querySelector<HTMLTextAreaElement>('.lesson-note textarea')?.focus({preventScroll:true})}}><NotebookPen size={20}/></button></Tip>
            <Tip label="复制课程链接"><button className="kl-icon" aria-label="复制课程链接" onClick={()=>copy(origin+lessonLink(id),'已复制课程链接')}><Share2 size={19}/></button></Tip>
          </div>
        </div>
        <h1>{l.title.match(/[^，]+，?/gu)?.map((part,i)=><span className="title-phrase" key={i}>{part}</span>)}</h1>
        <p className="kl-rich"><Rich text={l.lead}/></p>
      </div>
      <Interactive u={u}/>
      <div className="lesson-width">
        <section id="steps"><div className="lesson-kicker"><Play size={16}/>案例拆解</div><Steps steps={l.steps}/></section>
        <Discover key={sub} l={l} u={u} sub={sub}/>
        <ReadCode l={l}/>
        <section id="quiz"><div className="kl-section-head"><h2>随堂练习</h2><a className="kl-link" href={'#/practice/'+c.id}><GraduationCap size={20}/>本章练习</a></div>
          <InLesson items={questions.filter(t=>t.unit===id)}/>
        </section>
        <Notebook u={u}/>
        <a className="lesson-extra" href={labLink(related.lab.id,related.id)}><FlaskConical size={24}/><span>相关实验 · {related.lab.name}<b>{related.lab.headline}</b></span><ArrowRight size={20}/></a>
        <div className="lesson-done">
          <button className={'kl-btn large '+(finished?'secondary':'')} aria-pressed={finished} onClick={()=>toggle('done',id)}>
            {finished?<CheckCircle2 size={20}/>:<Circle size={20}/>}{finished?'已学完本节':'标记学完'}</button>
          {end&&<a className="kl-link" href={'#/review/'+c.id}>回顾本章<ChevronRight size={19}/></a>}
        </div>
        <nav className="lesson-nav" aria-label="前后课程">
          {prev?<a href={lessonLink(prev.id)}><small><ChevronLeft size={17}/>上一节</small><b>{prev.id}　{prev.name}</b></a>:<span/>}
          {next?<a href={lessonLink(next.id)}><small>下一节<ChevronRight size={17}/></small><b>{next.id}　{next.name}</b></a>:<a href="#/me"><small>我的学习<ChevronRight size={17}/></small><b>查看学习记录</b></a>}
        </nav>
      </div>
    </article>
  </main>
}
