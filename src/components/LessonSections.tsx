import {useState,type CSSProperties} from 'react'
import {ArrowRight,ArrowUpRight,BookOpen,Check,ChevronDown,ChevronRight,Code2,Copy,ExternalLink,FileCode,GitBranch,Layers} from 'lucide-react'
import {Playback} from './Playback'
import {Example} from './Example'
import {Prose,Rich,Tip} from './Shared'
import type {Lesson,Unit} from '../model'
import {bookLink} from '../course'
import {copy} from '../store'
import {lines} from '../locations'
import {readings,fileUrl,hrefFor} from '../reading'
import {kernel} from '../site'

export function Steps({steps}:{steps:Lesson['steps']}){
  const [i,seek]=useState(0)
  const track={
    '--edge':50/steps.length+'%',
    '--position':i/Math.max(1,steps.length-1)
  } as CSSProperties
  return <div className="lesson-steps">
    <div className="step-track" style={track} role="group" aria-label="选择案例步骤">{steps.map(([k],j)=>
      <button key={j} aria-label={'第 '+(j+1)+' 步 '+k} aria-current={j===i?'step':undefined} data-past={j<i} onClick={()=>seek(j)}>
        <i>{j<i?<Check size={15} strokeWidth={2.7}/>:j+1}</i><span>{k}</span>
      </button>
    )}</div>
    <div className="step-content" aria-live="polite" aria-atomic="true">
      {steps.map(([actor,value,info],j)=>
        <div key={j} aria-hidden={i!==j} data-position={j<i?'past':j===i?'current':'future'}>
          <small>{actor}</small>
          <strong><Rich text={value}/></strong>
          <Prose text={info}/>
        </div>
      )}
    </div>
    <Playback at={i} last={steps.length-1} seek={seek} label="案例" describe={j=>steps[j][0]} ms={3250}/>
  </div>
}

export function Discover({l,u,sub}:{l:Lesson;u:Unit;sub?:string}){
  const [expanded,setExpanded]=useState(()=>u.topics.filter(t=>t[0]===sub).map(t=>t[0]))
  const full=expanded.length===u.topics.length
  return <>
    <section className="lesson-text" id="explain">
      <div className="lesson-kicker"><Layers size={17}/>工作原理</div>
      {l.parts.map(([name,p],index)=><div className="concept" key={index}><h2>{name}</h2><Prose text={p}/></div>)}
    </section>
    {u.topics.length>0&&<section className="lesson-topics" id="topics">
      <div className="kl-section-head"><h2>逐项深入</h2><button className="kl-link" onClick={()=>setExpanded(full?[]:u.topics.map(t=>t[0]))}>{full?'全部收起':'全部展开'}<ChevronDown size={17}/></button></div>
      {u.topics.map(([key,name,page],index)=>{
        const open=expanded.includes(key)
        return <div key={key} className="lesson-topic" id={'topic-'+key} data-open={open}>
          <h3><button aria-expanded={open} aria-controls={'more-'+key} onClick={()=>setExpanded(old=>old.includes(key)?old.filter(v=>v!==key):[...old,key])}>
            <span>{key}</span><span>{name}</span><ChevronDown size={21}/>
          </button></h3>
          <div id={'more-'+key} hidden={!open}><Prose text={l.details[index]}/>
            <a className="kl-textlink" href={bookLink(page,l.id)}><BookOpen size={16}/>对照原书第 {page} 页<ChevronRight size={16}/></a>
          </div>
        </div>
      })}
    </section>}
    <section id="example">
      <div className="lesson-kicker"><FileCode size={18}/>计算与示例</div><h2>{l.example.label}</h2>
      <Example lesson={l}/>
    </section>
  </>
}

export function SourceLink({path,sym,n}:{path:string;sym:string;n:number}){
  return <div className="source-anchor">
    <a href={hrefFor(path,n)} target="_blank" rel="noreferrer">
      <Code2 size={21}/><span><b>{sym}</b><small>{path}#L{n}</small></span><ArrowUpRight size={18}/>
    </a>
    <Tip label="复制源码位置"><button className="kl-icon" aria-label="复制源码位置" onClick={()=>copy(hrefFor(path,n),'已复制源码链接')}><Copy size={17}/></button></Tip>
  </div>
}
export function ReadCode({l}:{l:Lesson}){
  const [path,sym]=l.source,r=readings[l.id]
  const [at,set]=useState(0)
  const stop=r?.stops[at]
  return <section id="source" className="lesson-source">
    <div className="lesson-kicker"><GitBranch size={17}/>版本与源码</div>
    <h2>对照 Linux {kernel.version}</h2>
    <Prose text={l.now}/>
    <SourceLink sym={sym} n={lines[l.id]} path={path}/>
    {r&&<div className="read-through">
      <h3>{r.question}</h3>
      <div className="source-sequence" role="group" aria-label="精读位置">
        {r.stops.map(([,,name],i)=><button key={i} aria-pressed={i===at} onClick={()=>set(i)}><span>{i+1}</span><code>{name}</code></button>)}
      </div>
      <div className="read-stop" key={at} aria-live="polite">
        <Prose text={stop[3]}/>
        <div className="kl-actions"><a className="kl-textlink" href={hrefFor(stop[0],stop[1])} target="_blank" rel="noreferrer">
          <span>{stop[0]}#L{stop[1]}</span><ExternalLink size={16}/>
        </a>{at<r.stops.length-1&&<button className="kl-link" onClick={()=>set(at+1)}>下一处<ArrowRight size={17}/></button>}</div>
      </div>
      <details><summary>查看推理结果<ChevronDown size={20}/></summary><Prose text={r.answer}/></details>
    </div>}
    <div className="lesson-ref">
      {l.refs.filter(([,url])=>url!==kernel.blobs+path&&url!==fileUrl(l.id,path)).map(([label,url],j)=>
        <a className="kl-textlink" key={j} href={url} target="_blank" rel="noreferrer">{label}<ArrowUpRight size={16}/></a>
      )}
      <a className="kl-textlink" href="#/source">源码索引<ArrowRight size={16}/></a>
    </div>
  </section>
}
