import {ExpandButton} from '../components/Presentation'
import {useEffect,useState,type ReactNode} from 'react'
import {ArrowRight,Info,RotateCcw} from 'lucide-react'
import {credit} from '../store'
import type {LabId} from '../labs'
import type {Tone} from '../site'
import {Rich} from '../components/Shared'

export function win(id:LabId,goals:(string|undefined)[]){
  goals.forEach(g=>{if(g)credit(id+'/'+g)})
}
export function useQuiet(){
  const check=()=>typeof window==='undefined'||matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('reduce')
  const [quiet,set]=useState(check)
  useEffect(()=>{
    const sync=()=>set(check())
    const m=matchMedia('(prefers-reduced-motion: reduce)')
    m.addEventListener('change',sync)
    const changes=new MutationObserver(sync)
    changes.observe(document.documentElement,{attributes:true,attributeFilter:['class']})
    return()=>{changes.disconnect();m.removeEventListener('change',sync)}
  },[])
  return quiet
}
export function Stage({name,reset,children,after}:{name:string;reset:()=>void;children:ReactNode;after?:ReactNode}){
  return <div className="wb-stage">
    <div className="wb-bar"><h2>{name}</h2>{after}<button className="kl-link" onClick={reset} aria-label="重置实验"><RotateCcw size={16}/><span>重置</span></button><ExpandButton/></div>
    {children}
  </div>
}
export function Metrics({items}:{items:[label:string,value:ReactNode,tone?:Tone][]}){
  return <dl className="wb-metrics" data-size={items.length}>
    {items.map(([name,value,tone])=><div key={name} data-tone={tone}><dt>{name}</dt><dd key={String(value)}>{value}</dd></div>)}
  </dl>
}
export function Caption({children,tone='blue'}:{children:ReactNode;tone?:Tone}){
  return <div className="wb-caption" data-tone={tone} role="status"><Info size={18}/><div>{children}</div></div>
}
export function Limits({children}:{children:ReactNode}){
  return <div className="wb-limits"><h3>模型边界</h3><p>{children}</p></div>
}
export function EventList({entries}:{entries:readonly (readonly [string,string])[]}){
  return <ol className="wb-log">{entries.map(([tag,info],i)=><li key={i+tag}>
    <span>{i+1}</span><b>{tag}</b><p className="kl-rich"><Rich text={info}/></p>
  </li>)}</ol>
}
export function Advance({last,next,replay=false}:{last:boolean;next:()=>void;replay?:boolean}){
  return <button className="kl-btn" disabled={last&&!replay} onClick={next}>{last?'重新推演':'推进一步'} {last?<RotateCcw size={18}/>:<ArrowRight size={18}/>}</button>
}
export const decimal=(n:number,places=2)=>String(Number(n.toFixed(places)))
