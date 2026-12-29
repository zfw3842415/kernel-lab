import {PresentationContext,usePresentation} from '../components/Presentation'
import {lazy,Suspense} from 'react'
import {ArrowLeft,ArrowRight,ArrowUpRight,BookOpen,Check,ChevronDown,Lightbulb} from 'lucide-react'
import {labs,type Lab} from '../labs'
import {labLink,lessonLink,units} from '../course'
import {Wait} from '../components/Shared'
import {Choice} from '../components/Inputs'
import {useStudy} from '../store'
import './bench.css'
const panels={
  uring:lazy(()=>import('./AsyncIO')),pressure:lazy(()=>import('./PressureLab')),observe:lazy(()=>import('./ObserveLab')),
  scheduler:lazy(()=>import('./SchedulerLab')),buddy:lazy(()=>import('./BuddyLab')),
  vm:lazy(()=>import('./Address')),vfs:lazy(()=>import('./Writeback')),
  tcp:lazy(()=>import('./Stream')),napi:lazy(()=>import('./Receive')),trace:lazy(()=>import('./Timeline')),
}
export default function Bench({lab,task}:{lab:Lab;task?:string}){
  const view=usePresentation()
  const {goals}=useStudy()
  const {id,tone}=lab
  const done=(key:string)=>goals.includes(id+'/'+key)
  const aim=lab.goals.find(g=>g.id===task)??lab.goals[0]
  const n=lab.goals.indexOf(aim)
  const count=lab.goals.filter(g=>done(g.id)).length
  const next=lab.goals.slice(n+1).find(g=>!done(g.id))??lab.goals.find(g=>!done(g.id))
  const nextLab=labs[(labs.indexOf(lab)+1)%labs.length]
  const Panel=panels[id]
  return <main className="wrap wb-page" data-tone={tone}>
    <nav className="wb-nav" aria-label="实验室导航">
      <a className="kl-textlink" href="#/labs"><ArrowLeft size={18}/>全部实验</a>
      <Choice className="kl-hide-label" label="切换实验" value={id} options={labs.map(l=>[l.id,l.name+' · '+l.label])} onChange={v=>location.hash=labLink(v)}/>
    </nav>
    <header className="wb-heading"><h1>{lab.name}</h1><p>{lab.description}</p></header>
    <div className="wb-body">
      <aside className="wb-quests">
        <div className="wb-quest-no"><h2>{lab.modern?'现代拓展':'实验任务'}</h2><span>{count} / {lab.goals.length} 完成</span></div>
        <nav className="wb-task-nav" aria-label="选择实验任务">{lab.goals.map((g,i)=>
          <a key={g.id} href={labLink(id,g.id)} aria-current={g===aim?'step':undefined} aria-label={g.name+(done(g.id)?' 已完成':'')} data-done={done(g.id)}>
            <span>{done(g.id)?<Check size={16}/>:i+1}</span>{g.name}
          </a>
        )}</nav>
        <div className="wb-brief">
          <p aria-live="polite" aria-atomic="true">{aim.prompt}</p>
          <details key={aim.id}><summary><Lightbulb size={17}/>操作提示<ChevronDown size={17}/></summary><p>{aim.hint}</p></details>
          {done(aim.id)&&<a className="wb-pass" href={next?labLink(id,next.id):labLink(nextLab.id)}>
            <Check size={18}/>{next?'已完成，下一项':'全部完成，试试'+nextLab.name}<ArrowRight size={17}/>
          </a>}
        </div>
      </aside>
      <section className="wb-board" ref={view.ref} data-full={view.large} role={view.large?'dialog':undefined} aria-modal={view.large||undefined} aria-label={lab.name+'模拟器'}>
        <PresentationContext.Provider value={view}><Suspense fallback={<Wait label="正在准备实验…"/>}><Panel/></Suspense></PresentationContext.Provider>
      </section>
      <aside className="wb-further">
        <h2><BookOpen size={18}/>相关课程</h2>
        <a className="kl-textlink" href={lessonLink(aim.lesson)}>{aim.lesson}　{units.get(aim.lesson)?.name}<ArrowRight size={17}/></a>
        {lab.links.map(([label,url])=><a className="kl-textlink" href={url} key={url} target="_blank" rel="noreferrer">{label}<ArrowUpRight size={16}/></a>)}
      </aside>
    </div>
  </main>
}
