import { createContext, useContext, type CSSProperties, type ReactNode } from 'react'
import { ArrowRight, Check, RotateCcw, AlertCircle } from 'lucide-react'
import { Scale, Segments } from '../../components/Inputs'

export type Hue = 'blue'|'green'|'red'|'amber'|'violet'|'idle'
export const ink = (c:Hue) => c==='idle'?'var(--muted)':'var(--'+c+')'
export const soft = (c:Hue) => c==='idle'?'var(--low)':'var(--'+c+'-soft)'
export const range = (n:number) => Array.from({length:n},(_,i)=>i)
export const num = (n:number) => Math.round(n*100)/100
export const mark = (state:boolean, good:Hue='green', bad:Hue='idle'):Hue => state ? good : bad

// An unchanged diagram stays still. Only a new result or a different route
// starts another signal, without remounting the nodes or the controls.
const IOResult=createContext('')
type FrameProps = {
  task:string
  result:string
  note:string
  hue?:Hue
  controls:ReactNode
  children:ReactNode
}
export function Lab({task,result,note,hue='blue',controls,children}:FrameProps) {
  const Badge=hue==='green'?Check:hue==='amber'||hue==='red'?AlertCircle:ArrowRight
  return <section className="io-wrap" aria-label={task}><div className="io-lab">
    <div className="io-top"><div>{task}</div>
      <output aria-live="polite" aria-atomic="true" style={{color:ink(hue),background:soft(hue)}}>
        <Badge size={18} strokeWidth={2.4} aria-hidden="true"/><span key={result} className="io-flash">{result}</span>
      </output>
    </div>
    <div className="io-board"><IOResult.Provider value={result}>{children}</IOResult.Provider></div>
    <div className="io-controls">{controls}</div>
    <p className="io-note">{note}</p>
  </div></section>
}

type PickProps = {label:string;names:string[];value:number;set:(n:number)=>void}
export function Pick({label,names,value,set}:PickProps){
  return <div className="io-pick"><div>{label}</div><Segments label={label} value={String(value)}
    options={names.map((name,i)=>[String(i),name] as const)} onChange={v=>set(Number(v))}/></div>
}
type DialProps = {label:string;value:number;set:(n:number)=>void;lo?:number;hi:number;unit?:string;step?:number;format?:(n:number)=>string}
export function Dial({label,value,set,lo=0,hi,unit,step,format}:DialProps){
  return <Scale label={label} value={value} onChange={set} min={lo} max={hi} unit={unit} step={step} format={format}/>
}
export function Commands({label,children}:{label:string;children:ReactNode}){
  return <div className="io-commands" aria-label={label} role="group">{children}</div>
}
type ButtonProps={children:ReactNode;run:()=>void;disabled?:boolean;main?:boolean}
export function Act({children,run,disabled=false,main=false}:ButtonProps){
  return <button type="button" className={main?'mdl-action':'mdl-tonal'} onClick={run} disabled={disabled}>{children}</button>
}
export function Reset({run}:{run:()=>void}){
  return <button type="button" className="mdl-reset" onClick={run}><RotateCcw size={16} aria-hidden="true"/>重置</button>
}

export function Legend({items}:{items:[Hue,string][]}) {
  return <div className="io-key">{items.map(([c,v],i)=><span key={i}><i style={{background:ink(c)}}/>{v}</span>)}</div>
}
export function Sheet({h=138,desc,children}:{h?:number;desc:string;children:ReactNode}){
  return <svg className="io-sheet" role="img" aria-label={desc} viewBox={'0 0 360 '+h}>{children}</svg>
}

type TextProps={x:number;y:number;children:ReactNode;c?:Hue;size?:number;align?:'start'|'middle'|'end';mono?:boolean;bold?:boolean}
export function Txt({x,y,children,c,size=15,align='middle',mono=false,bold=false}:TextProps){
  return <text x={x} y={y} textAnchor={align} dominantBaseline="central"
    fill={c?ink(c):'var(--ink)'} fontFamily={mono?'var(--mono)':'var(--ui)'}
    fontWeight={bold?670:530} fontSize={size}>{children}</text>
}
type BoxProps={x:number;y:number;w:number;h?:number;r?:number;c?:Hue;edge?:boolean;dash?:boolean;solid?:boolean}
export function Box({x,y,w,h=30,r=8,c='idle',edge,dash,solid}:BoxProps){
  return <rect className="io-block" x={x} y={y} width={Math.max(w,0)} height={h}
    rx={Math.min(r,Math.max(w,0)/2,h/2)} fill={solid?ink(c):soft(c)} stroke={edge?ink(c):undefined}
    strokeWidth={1.3} strokeDasharray={dash?'4 4':undefined}/>
}
// Chip and Dot are positioned by their centres, Box is positioned by top left.
type ChipProps={x:number;y:number;w:number;label:string|number;small?:string;h?:number;c?:Hue;edge?:boolean;mono?:boolean;size?:number;dash?:boolean}
export function Chip({x,y,w,h,label,small,c='blue',edge=false,mono=false,size=15,dash=false}:ChipProps){
  const height=h??(small?48:32)
  return <g className="io-node" style={{transform:'translate('+x+'px,'+y+'px)'}}>
    <Box x={-w/2} y={-height/2} w={w} h={height} c={c} r={small?13:10} edge={edge} dash={dash}/>
    <Txt x={0} y={small?-9:0} c={c} bold mono={mono} size={size}>{label}</Txt>
    {small&&<Txt x={0} y={10} size={13}>{small}</Txt>}
  </g>
}
export function Dot({x,y,r=16,label,c='blue',solid=false}:{x:number;y:number;r?:number;label?:string|number;c?:Hue;solid?:boolean}){
  return <g className="io-node" style={{transform:'translate('+x+'px,'+y+'px)'}}>
    <circle r={r} fill={solid?ink(c):soft(c)} stroke={ink(c)} strokeWidth={1.3}/>
    {label!==undefined&&<Txt x={0} y={0} c={c} mono size={14} bold>{label}</Txt>}
  </g>
}
type XY = [number,number]
export function Path({d,c='blue',off=false,dots=false}:{d:string;c?:Hue;off?:boolean;dots?:boolean}){
  const active=!off&&c!=='idle'
  const result=useContext(IOResult)
  return <g>
    <path d={d} fill="none" stroke={active?ink(c):'var(--line)'} opacity={active?.72:1}
      strokeDasharray={active?undefined:'4 5'} strokeWidth={active?2.5:1.8} strokeLinecap="round"/>
    {active&&<path key={result+'|'+c+'|'+d} d={d} pathLength={1}
      className={dots?'io-train io-sparks':'io-train'} fill="none"
      stroke={ink(c)} strokeWidth={dots?5:3.5} strokeLinecap="round"/>}
  </g>
}
type WireProps={a:XY;b:XY;c?:Hue;vertical?:boolean;off?:boolean;dots?:boolean}
export function Wire({a,b,c,vertical,off,dots}:WireProps){
  const x=(a[0]+b[0])/2, y=(a[1]+b[1])/2
  const curve=vertical?[a[0],y,b[0],y]:[x,a[1],x,b[1]]
  return <Path d={'M'+a.join(' ')+' C'+curve.join(' ')+' '+b.join(' ')} c={c} off={off} dots={dots}/>
}
export function Pop({children,delay=0}:{children:ReactNode;delay?:number}){
  return <g className="io-pop" style={{'--io-delay':delay+'ms'} as CSSProperties}>{children}</g>
}
export function Caption({children}:{children:ReactNode}){
  return <div className="io-caption">{children}</div>
}
