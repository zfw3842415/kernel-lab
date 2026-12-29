import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Pause,Play,RotateCcw,SkipBack,SkipForward} from 'lucide-react'
import {Tip} from './Shared'
import {Choice} from './Inputs'
import {Slider} from './ui/slider'
import {followStep,stepClock} from '../lib/stepClock'
import '../styles/playback.css'

export function Playback({at,last,seek,describe,ms=2000,label='演示',start=0,control,stopAtEnd=true}:{
  at:number;last:number;seek:(i:number)=>void;describe?:(i:number)=>string;ms?:number;label?:string;start?:number;control?:string|number;stopAtEnd?:boolean
}){
  const [play,setPlay]=useState(false)
  const [rate,speed]=useState('1')
  const move=useRef(seek)
  const frame=useRef<HTMLDivElement>(null)
  const ring=useRef<SVGCircleElement>(null)
  const clock=useRef({at,control,spent:0})
  useLayoutEffect(()=>{move.current=seek})
  useLayoutEffect(()=>{
    // Count time in the model's units, so changing speed or pausing does
    // not restart the step or run the old timeout in a new scenario.
    const state=clock.current
    const changed=control!==state.control
    if(changed||at!==state.at){
      state.at=at
      state.control=control
      state.spent=0
    }
    const arc=ring.current
    const speed=Number(rate)
    const {offset,remaining,elapsed}=stepClock(ms,state.spent,speed)
    if(arc)arc.style.strokeDashoffset=String(offset)
    if(!play)return
    if(changed||document.hidden||last<=start||(at>=last&&stopAtEnd)){setPlay(false);return}
    const began=performance.now()
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('reduce')
    const picture=frame.current?.closest('.wb-stage')?.querySelector('[data-step-motion]')
    const pauseMotion=!reduced&&picture&&followStep(picture.getAnimations?.({subtree:true})??[],speed)
    const animation=!reduced&&arc?.animate?.(
      [{strokeDashoffset:String(offset)},{strokeDashoffset:'0'}],
      {duration:remaining,fill:'forwards',easing:'linear'}
    )
    const t=window.setTimeout(()=>move.current(at>=last?start:at+1),remaining)
    return()=>{
      window.clearTimeout(t)
      if(animation)animation.cancel()
      if(pauseMotion)pauseMotion()
      state.spent=elapsed(performance.now()-began)
    }
  },[play,at,last,start,rate,ms,stopAtEnd,control])
  useEffect(()=>{
    const pause=()=>setPlay(false)
    const cancel=()=>{if(document.hidden)setPlay(false)}
    const enteringDialog=(event:FocusEvent)=>{
      const modal=event.target instanceof Element&&event.target.closest('[role=dialog],dialog')
      if(modal&&!modal.contains(frame.current))pause()
    }
    const region=frame.current?.closest<HTMLElement>('.wb-board,.lesson-steps')
    const pauseForInput=(event:Event)=>{
      const target=event.target
      if(!(target instanceof Element)||frame.current?.contains(target)||target.closest('[data-expand-view]'))return
      if(event instanceof KeyboardEvent&&event.key==='Tab')return
      if(target.closest('button,input,[role=slider],[data-slot=slider]'))pause()
    }
    region?.addEventListener('pointerdown',pauseForInput,true)
    region?.addEventListener('keydown',pauseForInput,true)
    // Switching tasks in the same workbench keeps the model mounted. Stop
    // the old run before it can complete the next task in the background.
    window.addEventListener('hashchange',pause)
    document.addEventListener('focusin',enteringDialog)
    document.addEventListener('visibilitychange',cancel)
    const io=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(e=>{if(!e[0]?.isIntersecting)setPlay(false)}):null
    if(frame.current)io?.observe(frame.current)
    return()=>{
      io?.disconnect()
      region?.removeEventListener('pointerdown',pauseForInput,true)
      region?.removeEventListener('keydown',pauseForInput,true)
      window.removeEventListener('hashchange',pause)
      document.removeEventListener('focusin',enteringDialog)
      document.removeEventListener('visibilitychange',cancel)
    }
  },[])
  const title=play?'暂停':at>=last?'重新播放':'播放'
  const go=(v:number)=>{setPlay(false);seek(v)}
  return <div className="kl-playback" ref={frame} role="group" aria-label={label+'播放控制'} data-playing={play}>
    <div className="player-buttons">
      <Tip label="上一步"><button aria-label="上一步" disabled={at<=start} className="kl-icon" onClick={()=>go(at-1)}><SkipBack size={18}/></button></Tip>
      <Tip label={title}><button aria-label={title} className="kl-icon player-toggle" disabled={last<=start} onClick={()=>{if(at>=last&&!play)seek(start);setPlay(!play)}}>
        <svg aria-hidden="true" className="player-clock" viewBox="0 0 48 48">
          <circle ref={ring} cx="24" cy="24" r="20.5" pathLength="1" strokeDasharray="1" strokeDashoffset="1"/>
        </svg>
        {play?<Pause size={21} fill="currentColor"/>:at>=last?<RotateCcw size={22}/>:<Play size={21} fill="currentColor"/>}</button></Tip>
      <Tip label="下一步"><button aria-label="下一步" disabled={at>=last} className="kl-icon" onClick={()=>go(at+1)}><SkipForward size={18}/></button></Tip>
    </div>
    <div className="player-seek" onPointerDownCapture={()=>setPlay(false)}>
      <Slider aria-label={label+'进度'} aria-valuetext={describe?.(at)} min={start} max={last} step={1} value={[at]} onValueChange={v=>go(v[0])}/>
      <span>{at-start+1} / {last-start+1}</span>
    </div>
    <Choice label="播放速度" className="kl-hide-label" options={[['0.5','0.5×'],['1','1×'],['1.5','1.5×'],['2','2×']]} value={rate} onChange={speed}/>
  </div>
}
