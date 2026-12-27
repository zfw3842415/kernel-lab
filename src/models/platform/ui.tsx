import {createContext, useContext, type ReactNode} from 'react'
import {ArrowDown, ArrowRight, Lightbulb, RotateCcw} from 'lucide-react'
import {Segments} from '../../components/Inputs'

export {Choice, Scale, Segments} from '../../components/Inputs'
export const Reset = createContext(():void => {})
export type Color = 'blue' | 'green' | 'amber' | 'red' | 'violet' | 'plain'
export const range = (n:number) => Array.from({length:n},(_,i)=>i)
export const hex = (n:number,width=4) => (n<0?'−':'')+'0x'+Math.abs(n).toString(16).toUpperCase().padStart(width,'0')
export const delay = (i:number) => ({animationDelay:i*44+'ms'})
export const percent = (fraction:number) => (fraction*100)+'%'

export function Experiment({tip,tools,children,answer,color='blue'}:{
  tip:ReactNode;tools:ReactNode;children:ReactNode;answer:ReactNode;color?:Color
}) {
  const reset=useContext(Reset)
  return <section className="pl-lab" aria-label="交互实验">
    <div className="pl-invite">
      <p>{tip}</p>
      <button className="mdl-reset pl-reset" type="button" onClick={reset}><RotateCcw size={17}/>重置</button>
    </div>
    <div className="pl-tools">{tools}</div>
    <div className="pl-board">{children}</div>
    <div role="status" aria-live="polite" aria-atomic="true" className="pl-outcome" data-tone={color}>
      <Lightbulb size={21}/><p>{answer}</p>
    </div>
  </section>
}

export function Options({label,items,value,onChange}:{
  label:string;items:string[];value:number;onChange:(i:number)=>void
}) {
  return <Segments label={label} options={items.map((s,i)=>[String(i),s])}
    value={String(value)} onChange={s=>onChange(Number(s))}/>
}

export function Token({color='plain',children,caption,shape='',lag=0}:{
  color?:Color;children:ReactNode;caption?:ReactNode;shape?:''|'round'|'diamond';lag?:number
}) {
  return <span className={'pl-token pl-pop '+(shape?'pl-'+shape:'')} data-tone={color} style={delay(lag)}>
    <b>{children}</b>{caption!==undefined&&<small>{caption}</small>}
  </span>
}
export function Label({children,aside}:{children:ReactNode;aside?:ReactNode}) {
  return <div className="pl-label"><span>{children}</span>{aside!==undefined&&<strong>{aside}</strong>}</div>
}
export function Arrow({down=false,color='blue',lag=0}:{down?:boolean;color?:Color;lag?:number}) {
  const Icon=down?ArrowDown:ArrowRight
  return <Icon aria-hidden size={19} className={'pl-link '+(down?'pl-down':'')} data-tone={color} style={delay(lag)}/>
}
export function Strip({children,columns=0,compact=false}:{children:ReactNode;columns?:number;compact?:boolean}) {
  return <div className={'pl-strip'+(compact?' pl-compact':'')} style={columns?{gridTemplateColumns:'repeat('+columns+',minmax(0,1fr))'}:undefined}>{children}</div>
}
export function Actions({children}:{children:ReactNode}) {
  return <div className="pl-actions">{children}</div>
}
export function Badge({children,color='blue'}:{children:ReactNode;color?:Color}) {
  return <span className="pl-badge" data-tone={color}>{children}</span>
}
export function Tiles({items}:{items:[ReactNode,ReactNode,Color?][]}) {
  return <div className="pl-values">{items.map(([label,value,color],i)=><div key={i} data-tone={color||'blue'}><small>{label}</small><b>{value}</b></div>)}</div>
}
