import type {LucideIcon} from 'lucide-react'
import {ArrowDown,ArrowRight,RotateCcw} from 'lucide-react'
import type {ReactNode} from 'react'
import {Choice,Segments} from '../../components/Inputs'
import {bound,seq} from './core'

export {Scale} from '../../components/Inputs'
export type Ink='blue'|'green'|'violet'|'amber'|'red'|'dim'
type Children={children:ReactNode}
type Switcher={items:string[];value:number;set:(n:number)=>void;label:string}
export function Pick({items,value,set,label}:Switcher){
  return <Choice label={label} value={String(value)} options={items.map((x,i)=>[String(i),x] as const)} onChange={x=>set(+x)}/>
}
export function Modes({items,value,set,label}:Switcher){
  return <Segments label={label} value={String(value)} options={items.map((x,i)=>[String(i),x] as const)} onChange={x=>set(+x)}/>
}
export function Act({children,on,disabled,kind='tonal'}:Children&{on:()=>void;disabled?:boolean;kind?:'action'|'tonal'|'reset'}){
  return <button type="button" className={`mdl-${kind}`} onClick={on} disabled={disabled}>{children}</button>
}
export function Reset({on}:{on:()=>void}){
  return <Act kind="reset" on={on}><RotateCcw size={17} aria-hidden/>重置</Act>
}
export function Actions({children}:Children){return <div className="ak-actions">{children}</div>}
export function Key({ink,children}:Children&{ink:Ink}){return <span className="ak-key" data-ak={ink}>{children}</span>}
export function Legend({children}:Children){return <div className="ak-legend">{children}</div>}

export function Board({goal,outcome,note,controls,children,ink='blue'}:Children&{
  goal:string;outcome:ReactNode;note:ReactNode;controls:ReactNode;ink?:Ink
}){
  return <div className="ak-scene">
    <div className="ak-heading"><span>{goal}</span><output data-ak={ink} aria-live="polite" aria-atomic="true">{outcome}</output></div>
    <div className="ak-stage">{children}</div>
    <div className="ak-controls">{controls}</div>
    <div className="ak-note">{note}</div>
  </div>
}

export type Chip={text:ReactNode;ink?:Ink;sub?:ReactNode;marked?:boolean}
export function Tiles({items,cols,compact=false}:{items:Chip[];cols:number;compact?:boolean}){
  return <div className={`ak-tiles${compact?' ak-compact':''}`} style={{gridTemplateColumns:`repeat(${cols},minmax(0,1fr))`}}>
    {items.map(({text,sub,ink='dim',marked},i)=><div key={i} data-ak={ink} className="ak-chip" data-marked={marked||undefined}>
      <b key={`${ink}-${String(text)}-${String(sub)}`}>{text}</b>{sub!=null&&<small>{sub}</small>}</div>)}
  </div>
}
export type NodeSpec={name:string;icon?:LucideIcon;ink?:Ink;value:ReactNode}
export function Vertex({name,icon:Icon,value,ink='blue'}:NodeSpec){
  return <div className="ak-node" data-ak={ink}>
    {Icon&&<Icon size={23} aria-hidden/>}<span>{name}</span><b key={String(value)}>{value}</b>
  </div>
}
function Rail({ink='blue',blocked}:{ink?:Ink;blocked:boolean}){
  return <div aria-hidden className="ak-rail" data-ak={ink} data-stop={blocked||undefined}>
    <svg preserveAspectRatio="none" viewBox="0 0 60 10"><path d="M0 5 H60" pathLength="100"/></svg>
    <ArrowRight size={18} strokeWidth={2.4}/><ArrowDown size={18} strokeWidth={2.4}/>
  </div>
}
export function Chain({nodes}:{nodes:NodeSpec[]}){
  return <div className="ak-chain">{nodes.map((n,i)=><div className="ak-link" key={i}>
    {i>0&&<Rail key={String(n.value)} ink={n.ink} blocked={n.ink==='dim'||n.ink==='red'}/>}<Vertex {...n}/>
  </div>)}</div>
}
export function Fork({root,branches}:{root:NodeSpec;branches:NodeSpec[]}){
  return <div className="ak-fork"><Vertex {...root}/><div>
    {branches.map((n,i)=><div key={i} className="ak-branch">
      <Rail key={String(n.value)} ink={n.ink} blocked={n.ink==='dim'||n.ink==='red'}/><Vertex {...n}/></div>)}
  </div></div>
}

type Axis={title:string;value:ReactNode;bands?:[number,number,Ink][];points?:[number,Ink][]}
const pct=(v:number,limit:number)=>`${bound(v/limit*100,0,100)}%`
export function Axes({limit,rows,unit='',guide}:{limit:number;rows:Axis[];unit?:string;guide?:number}){
  return <div className="ak-axes">
    {rows.map(({title,value,bands,points},i)=><div key={i} className="ak-axis">
      <span>{title}</span>
      <div className="ak-ruler" aria-hidden>
        {bands?.map(([start,end,ink],j)=>end>start&&<i className="ak-band" key={j} data-ak={ink} style={{left:pct(start,limit),width:pct(end-start,limit)}}/>)}
        {guide!=null&&<em style={{left:pct(guide,limit)}}/>}
        {points?.map(([v,ink],j)=><i key={j} className="ak-pin" data-ak={ink} style={{left:pct(v,limit)}}/>)}
      </div>
      <b>{value}</b>
    </div>)}
    <div className="ak-axis ak-ticks" aria-hidden><i/><div><span>0</span><span>{limit/2}</span><span>{limit} {unit}</span></div><i/></div>
  </div>
}

export function Orbit({mod,mark,hand,caption,children}:{mod:number;mark:number;hand:number;caption:string}&Children){
  return <div className="ak-orbit-layout">
    <div className="ak-orbit">
      <svg viewBox="0 0 200 200" aria-hidden>
        <circle cx="100" cy="100" r="76" fill="var(--paper)"/>
        {seq(mod).map(i=><path key={i} d={i%(mod/4)?'M100 10 V16':'M100 6 V19'} transform={`rotate(${360*i/mod} 100 100)`}
          stroke={i%(mod/4)?'var(--muted)':'var(--ink)'} strokeWidth={i%(mod/4)?2:3} strokeLinecap="round"/>)}
        <g className="ak-arrow" style={{transform:`rotate(${mark*360/mod}deg)`}}>
          <circle cx="100" cy="14" r="6" fill="var(--amber)"/></g>
        <g className="ak-arrow" style={{transform:`rotate(${hand*360/mod}deg)`}}>
          <path d="M100 50 V22" stroke="var(--blue)" strokeWidth="5" strokeLinecap="round"/>
          <path d="M100 11 L108 27 H92 Z" fill="var(--blue)"/></g>
      </svg>
      <span><b>{hand%mod}</b>{caption}</span>
    </div>
    <div className="ak-readouts">{children}</div>
  </div>
}
export function Pair({label,children,ink='dim'}:Children&{label:string;ink?:Ink}){
  return <div className="ak-pair" data-ak={ink}><span>{label}</span><b>{children}</b></div>
}

// The geometry uses a normalized viewBox. Labels stay in HTML at all container widths.
export function Plot({line,max,threshold,labels,ink='blue'}:{
  line:number[];max:number;threshold:number;labels:string[];ink?:Ink
}){
  const y=(v:number)=>100-100*v/max
  const coords=line.map((v,i)=>`${500*i/(line.length-1)},${y(v)}`).join(' ')
  return <div className="ak-plot" data-ak={ink}>
    <div className="ak-y"><span>{max}</span><span>0</span></div>
    <div className="ak-graph">
      <svg viewBox="0 0 500 100" preserveAspectRatio="none" aria-hidden>
        <polygon points={`0,100 ${coords} 500,100`} fill="currentColor" opacity={0.12}/>
        <polyline points={coords} fill="none" stroke="currentColor" strokeWidth={3} vectorEffect="non-scaling-stroke"/>
        <path d={`M0 ${y(threshold)} H500`} stroke="var(--amber)" strokeDasharray="5 4" strokeWidth="2" vectorEffect="non-scaling-stroke"/>
      </svg>
      {line.map((v,i)=><i key={i} style={{left:pct(i,line.length-1),top:pct(max-v,max)}}/>)}
    </div>
    <div className="ak-x">{labels.map((label,i)=><span key={label} style={{left:pct(i,labels.length-1)}}>{label}</span>)}</div>
  </div>
}
