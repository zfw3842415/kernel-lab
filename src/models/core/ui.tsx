import type {CSSProperties, ReactNode} from 'react'
import {CheckCircle2, MoveRight, RotateCcw, Target, type LucideIcon} from 'lucide-react'
import {Scale, Segments} from '../../components/Inputs'

export type Hue = 'blue'|'violet'|'green'|'amber'|'red'|'grey'
export const tone = (name:Hue):CSSProperties => ({
  '--kc-color': 'var(--'+(name === 'grey' ? 'muted' : name)+')',
  '--kc-fill': 'var(--'+(name === 'grey' ? 'low' : name+'-soft')+')',
} as CSSProperties)
export const seq = (n:number) => Array.from({length:n},(_,i)=>i)
export const pct = (value:number) => (100 * Math.max(0,Math.min(1,value)))+'%'
export const hex = (value:number) => '0x'+value.toString(16).toUpperCase()

type FrameProps = {
  goal:string;done:boolean;outcome:string;tip:string;alert?:boolean
  children:ReactNode;controls:ReactNode
}
export function Demo({goal,done,outcome,tip,alert,children,controls}:FrameProps) {
  const GoalIcon=done?CheckCircle2:Target
  return <>
    <div className="kc-head">
      <div className="kc-aim" data-done={done}><GoalIcon size={19} aria-hidden/><span>{goal}</span></div>
      <output className="kc-result" style={tone(done?'green':alert?'red':'blue')} aria-live="polite" aria-atomic="true">
        <span className="kc-sr">{done?'已达成。':'当前结果。'}</span>{outcome}
      </output>
    </div>
    <div className="kc-stage">{children}</div>
    <div className="kc-controls">{controls}</div>
    <div className="kc-tip">{tip}</div>
  </>
}

export function Pick({label,items,value,set}:{label:string;items:readonly string[];value:number;set:(v:number)=>void}) {
  return <div className="kc-pick"><span>{label}</span>
    <Segments label={label} options={items.map((s,i)=>[String(i),s])} value={String(value)} onChange={v=>set(Number(v))}/>
  </div>
}
export function Range({label,min=0,max,unit,step,value,set,format}:{
  label:string;min?:number;max:number;unit?:string;step?:number;value:number;set:(v:number)=>void;format?:(v:number)=>string
}) {
  return <Scale label={label} min={min} max={max} unit={unit} step={step} value={value} onChange={set} format={format}/>
}
export function Actions({children}:{children:ReactNode}) {return <div className="kc-buttons">{children}</div>}
export function Act({children,on,disabled,primary,reset}:{children:ReactNode;on:()=>void;disabled?:boolean;primary?:boolean;reset?:boolean}) {
  return <button type="button" className={reset?'mdl-reset':primary?'mdl-action':'mdl-tonal'} disabled={disabled} onClick={on}>
    {reset && <RotateCcw size={16} aria-hidden/>}{children}
  </button>
}
export function Reset({on}:{on:()=>void}) {return <Act reset on={on}>重置</Act>}
export function Hint({children}:{children:ReactNode}) {return <div className="kc-hint">{children}</div>}
export function Tag({children,hue='blue'}:{children:ReactNode;hue?:Hue}) {return <b className="kc-tag" style={tone(hue)}>{children}</b>}

export type Device = [icon:LucideIcon,label:string,state:string,hue?:Hue]
export function Chain({nodes,stop=Infinity}:{nodes:Device[];stop?:number}) {
  const key=nodes.map(n=>n[2]).join('/')
  return <div className="kc-chain" style={{gridTemplateColumns:'repeat('+nodes.length+',minmax(0,1fr))'}}>
    {nodes.map(([Icon,label,state,hue='blue'],i)=>
      <div key={i} className="kc-node" style={tone(hue)}>
        {i>0 && <div className="kc-wire" aria-hidden data-off={i>=stop}>
          <MoveRight size={16}/>{i<stop&&<i key={key} style={{animationDelay:(i-1)*210+'ms'}}/>}
        </div>}
        <div className="kc-icon" key={state}><Icon aria-hidden strokeWidth={1.8}/></div>
        <b>{label}</b><span>{state}</span>
      </div>)}
  </div>
}

export type Terminal = [label:string,detail:string,hue?:Hue]
export type Link = [from:number,to:number,hue?:Hue,dashed?:boolean]
export function Links({left,right,paths,label}:{left:Terminal[];right:Terminal[];paths:Link[];label:string}) {
  const row = (items:Terminal[]) => <div className="kc-side">{items.map(([head,detail,hue='blue'],i)=>
    <div key={i} style={tone(hue)}><b>{head}</b><span key={detail}>{detail}</span></div>)}</div>
  return <div className="kc-net" role="group" aria-label={label}>
    {row(left)}
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none">
      {paths.map(([from,to,hue='blue',dashed=false],i)=>{
        const y=(from+.5)*100/left.length, end=(to+.5)*100/right.length
        const d='M0 '+y+' C48 '+y+' 52 '+end+' 100 '+end
        return <g key={i+d+hue+String(dashed)} style={tone(hue)}>
          <path d={d} strokeDasharray={dashed?'4 5':undefined} vectorEffect="non-scaling-stroke"/>
          {!dashed && <path d={d} pathLength="100" className="kc-fly"/>}
        </g>
      })}
    </svg>
    {row(right)}
  </div>
}

export type Tile = [text:string,hue:Hue,detail?:string]
export function Cells({items,label,columns,select,active=[],compact=false}:{items:Tile[];label:string;columns?:number;select?:(i:number)=>void;active?:number[];compact?:boolean}) {
  return <div role="group" aria-label={label} className="kc-cells" data-compact={compact}
    style={{gridTemplateColumns:'repeat('+(columns??items.length)+',minmax(0,1fr))'}}>
    {items.map(([text,hue,detail],i)=>{
      const inside = <><b key={text+hue}>{text}</b>{detail&&<span>{detail}</span>}</>
      const css = {...tone(hue),animationDelay:Math.min(i*18,210)+'ms'}
      return select ? <button type="button" key={i} style={css} onClick={()=>select(i)}
        aria-pressed={active.includes(i)} aria-label={label+' '+text+(detail?' '+detail:'')}>{inside}</button>
        : <div key={i} style={css} data-active={active.includes(i)}>{inside}</div>
    })}
  </div>
}

export type Piece = [from:number,to:number,name:string,hue:Hue]
export type Track = [label:string,pieces:Piece[]]
export function Lanes({tracks,max,markers=[],cursor,unit=''}:{tracks:Track[];max:number;markers?:number[];cursor?:number;unit?:string}) {
  return <div className="kc-lanes">
    {tracks.map(([label,items],i)=><div key={i}>
      <b>{label}</b><div className="kc-track">
        {items.filter(([a,b])=>b>a).map(([a,b,title,hue],j)=><span key={j} style={{...tone(hue),left:pct(a/max),width:pct((b-a)/max)}}
          title={title+' · '+a+' – '+b+unit}><i key={title}>{(b-a)/max>=.165 || (title.length<=2 && (b-a)/max>=.085)?title:''}</i>
          <span className="kc-sr">{title+'，'+a+' 至 '+b+unit}</span></span>)}
        {cursor!==undefined&&<em aria-hidden style={{left:pct(cursor/max)}}/>}
      </div>
    </div>)}
    <div className="kc-axis" data-dense={max >= 10000 && markers.some(n=>n>.75*max)}><span>{unit}</span><div>{[0,...markers,max].map(n=>
      <span key={n} style={{left:pct(n/max)}}>{n}</span>)}</div></div>
  </div>
}

export function Equation({items}:{items:[string,string,Hue?][]}) {
  return <div className="kc-eqn">
    {items.map(([k,v,hue='blue'],i)=><div key={i} style={tone(hue)}><small>{k}</small><b key={v}>{v}</b></div>)}
  </div>
}
