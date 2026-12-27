import {useEffect,useRef,useState} from 'react'
import {Pause,Play,RotateCcw,SkipBack,SkipForward} from 'lucide-react'
import {Tip} from './Shared'
import {Choice} from './Inputs'
import {Slider} from './ui/slider'
import '../styles/playback.css'

export function Playback({at,last,seek,describe,ms=2000,label='演示',start=0,control,stopAtEnd=true}:{
  at:number;last:number;seek:(i:number)=>void;describe?:(i:number)=>string;ms?:number;label?:string;start?:number;control?:string|number;stopAtEnd?:boolean
}){
  const [play,setPlay]=useState(false)
  const [rate,speed]=useState('1')
  const move=useRef(seek)
  const frame=useRef<HTMLDivElement>(null)
  useEffect(()=>{move.current=seek})
  useEffect(()=>setPlay(false),[control])
  useEffect(()=>{
    if(!play)return
    if(at>=last&&stopAtEnd){setPlay(false);return}
    const t=window.setTimeout(()=>move.current(at>=last?start:at+1),ms/Number(rate))
    return()=>window.clearTimeout(t)
  },[play,at,last,start,rate,ms,stopAtEnd])
  useEffect(()=>{
    const cancel=()=>{if(document.hidden)setPlay(false)}
    document.addEventListener('visibilitychange',cancel)
    const io=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(e=>{if(!e[0]?.isIntersecting)setPlay(false)}):null
    if(frame.current)io?.observe(frame.current)
    return()=>{io?.disconnect();document.removeEventListener('visibilitychange',cancel)}
  },[])
  const title=play?'暂停':at>=last?'重新播放':'播放'
  const go=(v:number)=>{setPlay(false);seek(v)}
  return <div className="kl-playback" ref={frame} role="group" aria-label={label+'播放控制'}>
    <div className="player-buttons">
      <Tip label="上一步"><button aria-label="上一步" disabled={at<=start} className="kl-icon" onClick={()=>go(at-1)}><SkipBack size={18}/></button></Tip>
      <Tip label={title}><button aria-label={title} className="kl-icon player-toggle" onClick={()=>{if(at>=last&&!play)seek(start);setPlay(!play)}}>
        {play?<Pause size={21} fill="currentColor"/>:at>=last?<RotateCcw size={22}/>:<Play size={21} fill="currentColor"/>}</button></Tip>
      <Tip label="下一步"><button aria-label="下一步" disabled={at>=last} className="kl-icon" onClick={()=>go(at+1)}><SkipForward size={18}/></button></Tip>
    </div>
    <div className="player-seek">
      <Slider aria-label={label+'进度'} aria-valuetext={describe?.(at)} min={start} max={last} step={1} value={[at]} onValueChange={v=>go(v[0])}/>
      <span>{at-start+1} / {last-start+1}</span>
    </div>
    <Choice label="播放速度" className="kl-hide-label" options={[['0.5','0.5×'],['1','1×'],['1.5','1.5×'],['2','2×']]} value={rate} onChange={speed}/>
  </div>
}
