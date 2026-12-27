import {useEffect,useRef,useState} from 'react'
import {ArrowRight,ChevronLeft,ChevronRight,Layers3,Play,RotateCcw,X} from 'lucide-react'
import {Chip,projection,baseAngle,basePitch} from './Chip'
const points=[
  ['用户程序发起读取','read(fd, buf, 4096) 请求读取 4 KiB。',0],
  ['进入内核','VFS 找到已打开的文件，查询页缓存。',1],
  ['等待存储设备','本例未命中缓存，读线程让出 CPU。',2],
  ['数据就绪','读取完成，线程被唤醒，等待再次调度。',1],
  ['返回用户程序','复制完成，read 在本例中返回 4096。',0],
] as const
function project(el:HTMLDivElement,angle:number,pitch:number){
  const t='matrix('+projection(angle,pitch)+')'
  el.querySelectorAll<SVGGElement>('[data-kl-solid],[data-kl-plane]').forEach(g=>g.setAttribute('transform',t))
  const r=angle*Math.PI/180,s=Math.sin(r)/pitch,c=Math.cos(r)/pitch
  el.querySelectorAll<SVGUseElement>('[data-drop]').forEach(u=>{
    const d=Number(u.dataset.drop)
    u.setAttribute('transform','translate('+(d*s).toFixed(3)+' '+(d*c).toFixed(3)+')')
  })
}
const bound=(v:number,min:number,max:number)=>Math.max(min,Math.min(v,max))
export function Machine(){
  const scene=useRef<HTMLDivElement>(null)
  const [step,seek]=useState(-1),[folded,fold]=useState(false),[rotated,rotate]=useState(false)
  const view=useRef({angle:baseAngle,pitch:basePitch})
  const dragging=useRef<{start:number;y:number;angle:number;pitch:number;id:number}|null>(null)
  const frame=useRef(0)
  function aim(a:number,p:number){
    const angle=bound(a,13,77),pitch=bound(p,.31,.58)
    view.current={angle,pitch}
    rotate(Math.abs(angle-baseAngle)>.2||Math.abs(pitch-basePitch)>.002)
    if(frame.current)return
    frame.current=requestAnimationFrame(()=>{
      frame.current=0
      if(scene.current)project(scene.current,view.current.angle,view.current.pitch)
    })
  }
  useEffect(()=>()=>cancelAnimationFrame(frame.current),[])
  function reset(){aim(baseAngle,basePitch);fold(false);seek(-1)}
  const item=points[step]
  return <div ref={scene} className={'machine-view'+(folded?' folded':'')+(item?' tracing':'')} data-focus={item?.[2]}>
    <div className="machine-field" role="img" aria-label="上层用户程序、中层内核和下层硬件的三层模型。左右拖动或用方向键调整视角，双击复位。" tabIndex={0}
      onPointerDown={e=>{
        if(e.button!==0||!e.isPrimary)return
        dragging.current={start:e.clientX,y:e.clientY,...view.current,id:e.pointerId}
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={e=>{
        const d=dragging.current
        if(!d||d.id!==e.pointerId)return
        aim(d.angle+(e.clientX-d.start)*.18,d.pitch+(e.clientY-d.y)*.0014)
      }}
      onLostPointerCapture={()=>{dragging.current=null}}
      onDoubleClick={reset}
      onKeyDown={e=>{
        if(e.key==='Home')reset()
        if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
        e.preventDefault()
        aim(view.current.angle+(e.key==='ArrowLeft'?-6:e.key==='ArrowRight'?6:0),view.current.pitch+(e.key==='ArrowUp'?.036:e.key==='ArrowDown'?-.036:0))
      }}>
      <Chip/>
    </div>
    {!item&&<div className="chip-controls">
      {rotated&&<button className="kl-icon" title="复位视角" aria-label="复位视角" onClick={reset}><RotateCcw size={19}/></button>}
      <button className="kl-icon" title={folded?'展开层次':'合拢层次'} aria-label={folded?'展开层次':'合拢层次'} onClick={()=>fold(v=>!v)}><Layers3 size={20}/></button>
      <button className="chip-walk" onClick={()=>{fold(false);seek(0)}}><Play size={15} fill="currentColor"/> 演示 read()</button>
    </div>}
    {item&&<div className="chip-detail">
      <div className="chip-message" aria-live="polite">
        <b><i/>{item[0]}</b>
        <span>{item[1]}</span>
      </div>
      <div className="chip-step">
        <span>{step+1} / {points.length}</span>
        <button className="kl-icon" disabled={!step} onClick={()=>seek(s=>s-1)} aria-label="上一步"><ChevronLeft size={19}/></button>
        {step===points.length-1?<a className="chip-walk" href="#/lab/trace">查看时间线 <ArrowRight size={16}/></a>:<button className="kl-icon chip-forward" onClick={()=>seek(s=>s+1)} aria-label="下一步"><ChevronRight size={19}/></button>}
        <button className="kl-icon" onClick={()=>seek(-1)} aria-label="退出演示"><X size={18}/></button>
      </div>
    </div>}
  </div>
}
