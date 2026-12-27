import {useId} from 'react'
import {Check} from 'lucide-react'
import {Select, SelectTrigger, SelectContent, SelectItem, SelectValue} from './ui/select'
import {Slider} from './ui/slider'

type Picker={
  label:string
  value:string
  options:readonly (readonly [string,string])[]
  onChange:(value:string)=>void
  disabled?:boolean
  className?:string
}
export function Choice({label,value,options,onChange,disabled,className}:Picker){
  const id=useId()
  return <div className={'kl-choice '+(className??'')}>
    <label htmlFor={id}>{label}</label>
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger id={id} aria-label={label}><SelectValue placeholder="请选择">
        {options.find(o=>o[0]===value)?.[1]}
      </SelectValue></SelectTrigger>
      <SelectContent position="popper" sideOffset={2} collisionPadding={10} align="start" avoidCollisions>
        {options.map(([id,title])=><SelectItem key={id} value={id} textValue={title}>{title}</SelectItem>)}
      </SelectContent>
    </Select>
  </div>
}
export function Segments({label,value,options,onChange,disabled,className}:Picker){
  return <div className={'kl-segments '+(className??'')} role="group" aria-label={label}>
    {options.map(([id,title])=><button key={id} type="button" aria-pressed={value===id} onClick={()=>onChange(id)} disabled={disabled}>
      <span className="kl-check" aria-hidden><Check size={17} strokeWidth={2.5}/></span>{title}</button>)}
  </div>
}
export function Scale({label,value,min,max,unit='',step=1,onChange,disabled,className,format}:{
  label:string;value:number;min:number;max:number;unit?:string;step?:number
  onChange:(value:number)=>void;disabled?:boolean;className?:string;format?:(n:number)=>string
}){
  const text=format?format(value):String(value)+unit
  return <div className={'kl-scale '+(className??'')}>
    <div><span>{label}</span><output>{text}</output></div>
    <Slider value={[value]} step={step} min={min} max={max} aria-label={label} aria-valuetext={text} disabled={disabled} onValueChange={v=>{if(v.length)onChange(v[0])}}/>
  </div>
}
