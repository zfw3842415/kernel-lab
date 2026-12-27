import {useState} from 'react'
import {ArrowLeft,ArrowRight,BookOpen,BookOpenCheck,CheckCircle2,ChevronDown,ChevronRight,FlaskConical,GraduationCap,Route,Star} from 'lucide-react'
import {all,chapterLabel,chapterLink,chapterNo,chapters,estimate,first,group,groups,labLink,lessonLink,bookLink,units} from '../course'
import type {Chapter} from '../model'
import {relatedLab} from '../labs'
import {useStudy} from '../store'
import {notes} from '../chapterNotes'
import {byId,questions} from '../content'
import {Choice} from './Inputs'
import {Heading,Row} from './Shared'
import '../styles/course.css'
export const chapterOptions=chapters.map(c=>[c.id,chapterLabel(c.id)+' · '+c.name] as const)
export function Entries({c}:{c:Chapter}){
  const {done,stars}=useStudy()
  return <div className="kl-entries">{c.units.map(u=>
    <Row key={u.id} u={u} done={done.includes(u.id)} label={byId.get(u.id)?.title} side={<>
      {stars.includes(u.id)&&<Star size={17} fill="var(--amber)" color="var(--amber)" aria-label="已收藏"/>}
      <span className="kl-row-side">{estimate(u)} 分钟</span>
    </>}/>
  )}</div>
}
function ChapterCard({c,expanded,show}:{c:Chapter;expanded:boolean;show:()=>void}){
  const {done}=useStudy()
  const n=c.units.filter(u=>done.includes(u.id)).length
  return <section data-tone={group(c.id).tone} className="kl-chapter-card" data-open={expanded}>
    <h2><button onClick={show} aria-expanded={expanded} aria-controls={'list-'+c.id}>
      <span className="chapter-badge">{chapterNo(c.id)}</span>
      <span><small>{chapterLabel(c.id)} · {c.units.length} 节</small><strong>{c.name}</strong></span>
      <span className="chapter-cue">{notes[c.id][0]}</span>
      {n===c.units.length?<CheckCircle2 color="var(--green)" aria-label="已完成"/>:n>0&&<span className="chapter-percent">{n} / {c.units.length}</span>}
      <ChevronDown size={23}/>
    </button></h2>
    <div className="chapter-body" id={'list-'+c.id} hidden={!expanded}>
      <Entries c={c}/><div className="kl-actions">
        <a href={chapterLink(c.id)} className="kl-link"><BookOpen size={18}/>章节导读</a>
        <a href={'#/review/'+c.id} className="kl-link"><BookOpenCheck size={18}/>章节回顾</a>
        <a href={'#/practice/'+c.id} className="kl-link"><GraduationCap size={18}/>本章练习</a>
      </div>
    </div>
  </section>
}
export function Course({g}:{g?:string}){
  const {recent,done}=useStudy()
  const route=groups.find(o=>o.id===g)
  const listed=chapters.filter(c=>!route||route.ids.includes(c.id))
  const scope=listed.flatMap(c=>c.units)
  const target=scope.find(u=>u.id===recent[0])??scope.find(u=>!done.includes(u.id))??scope[0]??first
  const [open,set]=useState([target.id.split('.')[0]])
  const studied=scope.filter(u=>done.includes(u.id)).length
  return <main className="wrap padded kl-catalog">
    <Heading title={route?.name??'课程目录'} over={route?<a className="kl-textlink" href="#/course"><ArrowLeft size={17}/>全部课程</a>:<><Route size={18}/> 19 章 · 6 个附录</>}
      action={<a className="kl-btn large" href={lessonLink(target.id)}>{recent.includes(target.id)?'继续学习':'开始学习'} {target.id} <ArrowRight size={20}/></a>}>
      {route?.desc??'按原书顺序学习，也可以选择一个主题。每节课都有可操作的演示、源码导读和随堂练习。'}
    </Heading>
    <div className="course-pickers">
      <Choice label="学习主题" options={[[ 'all','全部主题'],...groups.map(a=>[a.id,a.name] as const)]} value={route?.id??'all'} onChange={v=>location.hash=v==='all'?'#/course':'#/course/group/'+v}/>
      <Choice label="直达章节" options={[[ 'all','选择章节'],...chapterOptions]} value="all" onChange={v=>{if(v!=='all')location.hash=chapterLink(v)}}/>
      <div className="catalog-progress"><span>已学完 {studied} / {scope.length} 节</span><progress value={studied} max={scope.length} aria-label="学习进度"/></div>
      <button className="kl-link" onClick={()=>set(open.length===listed.length?[]:listed.map(c=>c.id))}>{open.length===listed.length?'全部收起':'全部展开'}</button>
    </div>
    <div className="chapters-list">
      {listed.map(c=><ChapterCard key={c.id} c={c} expanded={open.includes(c.id)} show={()=>set(old=>old.includes(c.id)?old.filter(k=>k!==c.id):[...old,c.id])}/>)}
    </div>
  </main>
}
export function ChapterPage({c,review=false}:{c:Chapter;review?:boolean}){
  const {done,answers}=useStudy()
  const [q,path,summary,extra]=notes[c.id]
  const missed=c.units.filter(u=>!done.includes(u.id))
  const firstUnfinished=missed[0]??c.units[0]
  const {lab,id:goal}=relatedLab(firstUnfinished.id)
  const bank=questions.filter(it=>it.unit.split('.')[0]===c.id)
  const right=bank.filter(it=>answers[it.id]?.correct).length
  const next=chapters[chapters.indexOf(c)+1]
  const g=group(c.id)
  const nextChapter=next?chapterLabel(next.id)+' · '+next.name:'完成回顾，查看学习记录'
  return <main className="narrow padded kl-chapter" data-tone={g.tone}>
    <nav className="course-crumb"><a href="#/course" className="kl-textlink"><ArrowLeft size={17}/>课程目录</a><ChevronRight size={16}/><a href={'#/course/group/'+g.id} className="kl-textlink">{g.name}</a>
      <Choice label="切换章节" options={chapterOptions} value={c.id} onChange={v=>location.hash=review?'#/review/'+v:chapterLink(v)}/>
    </nav>
    <Heading title={c.name} over={<>{chapterLabel(c.id)} · {review?'章节回顾':'章节导读'}</>}>
      已学完 {c.units.length-missed.length} / {c.units.length} 节，已答对 {right} / {bank.length} 题。
    </Heading>
    <section className="chapter-intro">
      <h2>{q}</h2><div className="chapter-path">{path.split(' → ').map((v,i)=><span key={v}>{i>0&&<ArrowRight size={17}/>}{v}</span>)}</div>
      {review?<><p>{summary}</p><p><b>再想一步</b>　{extra}</p></>:null}
      <div className="kl-actions">
        {review?<a className="kl-btn" href={'#/practice/'+c.id}>本章练习 <ArrowRight size={18}/></a>:<a className="kl-btn" href={lessonLink(firstUnfinished.id)}>{missed.length?'从 '+firstUnfinished.id+' 开始':'重新学习'} <ArrowRight size={18}/></a>}
        <a className="kl-link" href={bookLink(review?c.end:c.page)}><BookOpen size={18}/>原书第 {review?c.end:c.page} 页</a>
      </div>
    </section>
    <div className="kl-section-head"><h2>{review?'回看课程':'本章课程'}</h2><a href={'#/practice/'+c.id} className="kl-link"><GraduationCap size={19}/>{bank.length} 道题</a></div>
    <Entries c={c}/>
    <div className="course-end">
      <a href={labLink(lab.id,goal)}><FlaskConical size={22}/><span>相关实验<b>{lab.name}</b></span><ArrowRight size={19}/></a>
      <a href={review?(next?chapterLink(next.id):'#/me'):'#/review/'+c.id}><BookOpenCheck size={22}/><span>{review?'下一步':'章节回顾'}<b>{review?nextChapter:q}</b></span><ArrowRight size={19}/></a>
    </div>
  </main>
}
export function ContinueCourse(){
  const record=useStudy()
  const target=units.get(record.recent[0])??all.find(u=>!record.done.includes(u.id))??first
  return <a href={lessonLink(target.id)} className="kl-btn">{record.recent.length?'继续学习':'开始学习'} {target.id}<ArrowRight size={18}/></a>
}
