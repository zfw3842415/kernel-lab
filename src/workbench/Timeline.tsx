import {useEffect,useRef,useState} from 'react'
import {ArrowRight,ChevronRight,Download,FileDown,FileUp,Search,ZoomIn,ZoomOut} from 'lucide-react'
import {toast} from 'sonner'
import {files,zip} from 'virtual:kernel-trace-example'
import {analyze,cold,kinds,lanes,laneName,parseTrace,traceWin,warm,type Interval} from './trace'
import {Caption,Limits,Metrics,Stage,decimal,win,useQuiet} from './shared'
import {Playback} from '../components/Playback'
import {Choice,Segments} from '../components/Inputs'
import {download} from '../store'
import './timeline.css'
const modeOptions=[['warm','热缓存'],['cold','冷缓存']] as const
const asMicros=(n:number)=>n>0&&n<.001?String(Number((n*1e3).toPrecision(3)))+' ns':decimal(n,3)+' μs'
const duration=(s:Interval)=>asMicros(s.end-s.start)
export default function Timeline(){
  const [mode,change]=useState('cold'),[at,set]=useState(0)
  const [local,load]=useState<Interval[]>([])
  const [name,filename]=useState(''),[err,fail]=useState('')
  const [zoom,magnify]=useState(1)
  const file=useRef<HTMLInputElement>(null)
  const scroller=useRef<HTMLDivElement>(null)
  const quiet=useQuiet()
  const intervals=mode==='warm'?warm:mode==='cold'?cold:local
  const stats=analyze(intervals)
  const {total}=stats
  const divisor=total>=1e6?1e6:total>=1e3?1e3:total>=1?1:.001
  const unit=divisor===1?'μs':divisor===1e3?'ms':divisor===1e6?'s':'ns'
  const tick=(i:number)=>String(Number((total*i/(zoom*4*divisor)).toPrecision(4)))
  const pct=(n:number)=>(100*n/total)+'%'
  const active=intervals[at]
  const events=intervals.map((it,i)=>[String(i),asMicros(it.start)+' · '+laneName(it.lane)+' · '+it.name] as const)
  function seek(i:number){
    set(i)
    win('trace',[traceWin(mode,intervals[i])])
  }
  function choose(v:string){change(v);set(0);magnify(1);fail('')}
  function reset(){choose('cold')}
  useEffect(()=>{
    const el=scroller.current
    if(!el)return
    const inner=el.querySelector<HTMLElement>('.trace-inner')
    if(!inner)return
    function follow(animate:boolean){
      const pos=inner!.clientWidth*active.start/total
      const right=el!.scrollLeft+el!.clientWidth
      if(zoom===1||pos<el!.scrollLeft+2||pos+32>right)
        el!.scrollTo({left:Math.max(0,pos-el!.clientWidth*.16),behavior:!animate||quiet?'instant':'smooth'})
    }
    follow(true)
    const observer=new ResizeObserver(()=>follow(false))
    observer.observe(inner)
    return()=>observer.disconnect()
  },[active,quiet,zoom,total])
  async function accept(f:File){
    try{
      if(f.size>512000)throw Error('样本应小于 500 KiB。')
      const parsed=parseTrace(await f.text())
      load(parsed);filename(f.name);choose('local')
      toast.success('已在本机读取 '+parsed.length+' 个区间')
    }catch(e){fail(e instanceof Error?e.message:'读取失败，请选择 CSV 或 JSON。')}
  }
  const stat=(v:number)=>stats.hasTask?asMicros(v):'未采集'
  return <>
    <Stage name="read() · 事件时间线" reset={reset}>
      <div className="trace-top">
        <Segments label="样本" value={mode} onChange={choose} options={local.length?[...modeOptions,['local','本地样本']]:modeOptions}/>
        <button className="kl-link" onClick={()=>file.current?.click()}><FileUp size={17}/>导入样本</button>
        <input type="file" hidden ref={file} accept=".csv,.json,text/csv,application/json" onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)void accept(f)}}/>
      </div>
      {err&&<p role="alert" className="trace-err">{err}</p>}
      <Metrics items={[[ '从零到终点',asMicros(total),'blue'],['线程运行',stat(stats.running),'green'],['线程阻塞',stat(stats.blocked),'amber'],['就绪排队',stat(stats.ready),'violet']]}/>
      {intervals.length>1&&<Playback label="事件" at={at} last={intervals.length-1} seek={seek} ms={2900} describe={i=>events[i][1]} control={mode+name}/>}
      <div className="wb-panel trace-view">
        <div className="trace-tools"><span title={mode==='local'?name:undefined}>{mode==='local'?name:'教学样本'}</span><small>刻度 · {unit}</small>
          <button className="kl-icon" aria-label="缩小时间线" disabled={zoom===1} onClick={()=>magnify(zoom/2)}><ZoomOut size={18}/></button>
          <b>{zoom}×</b>
          <button className="kl-icon" aria-label="放大时间线" disabled={zoom>=16} onClick={()=>magnify(zoom*2)}><ZoomIn size={18}/></button>
        </div>
        <div className="trace-layout">
          <div className="trace-labels">{lanes.map(([id,label])=><span key={id}>{label}</span>)}</div>
          <div className="trace-scroll" tabIndex={0} role="region" aria-label="时间线轨道" ref={scroller} onKeyDown={e=>{
            if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
            e.preventDefault()
            const i=Math.max(0,Math.min(intervals.length-1,at+(e.key==='ArrowLeft'?-1:1)))
            seek(i)
            e.currentTarget.querySelector<HTMLButtonElement>('[data-interval="'+i+'"]')?.focus({preventScroll:true})
          }}>
            <div className="trace-inner" style={{width:100*zoom+'%'}}>
              <div className="trace-ticks">{Array.from({length:zoom*4+1},(_,i)=><span key={i} style={{left:100*i/(zoom*4)+'%'}}>{tick(i)}</span>)}</div>
              {lanes.map(([id])=><div className="trace-lane" key={id} style={{backgroundSize:25/zoom+'% 100%'}}>
                {!intervals.some(it=>it.lane===id)&&<small>{mode==='local'?'未采集':'无请求'}</small>}
                {intervals.map((it,i)=>{
                  if(it.lane!==id)return null
                  const ratio=(it.end-it.start)/total
                  return <button key={i} data-interval={i} onClick={()=>seek(i)} data-tone={kinds[it.kind][1]}
                    style={{left:pct(it.start),width:pct(it.end-it.start)}} aria-label={laneName(it.lane)+' · '+it.name+'，'+duration(it)} title={it.name+' · '+duration(it)} aria-pressed={i===at}>
                    <span>{ratio*zoom>.18?it.name:kinds[it.kind][0]}</span>
                  </button>
                })}
              </div>)}
              <div className="trace-crossline" style={{left:pct(active.start)}}/>
            </div>
          </div>
        </div>
        <div className="trace-active" data-tone={kinds[active.kind][1]} key={mode+at}>
          <div><strong>{active.name}</strong><b>{duration(active)}</b></div>
          <small>{laneName(active.lane)}　{asMicros(active.start)} → {asMicros(active.end)}</small>
          <p role="status">{active.info}</p>
        </div>
      </div>
      <Choice label="选择时间区间" value={String(at)} options={events} onChange={v=>seek(+v)}/>
      <Caption>{mode==='local'?'只汇总已标注的线程状态区间。没有对应标注时，不推断 CPU 或设备时长。':'按区间起点排序。点选区间或按左右方向键切换事件，比较同一时刻其他轨道的工作。横向重叠的时间不能相加。'}</Caption>
    </Stage>
    <div className="wb-actions">
      <a href={zip} download="trace-lab.zip" className="kl-btn"><Download size={17}/>下载追踪实验包</a>
      <button className="kl-link" onClick={()=>download('read-cold.csv',files['cold.csv'],'text/csv')}><FileDown size={17}/>CSV 样本</button>
      <button className="kl-link" onClick={()=>download('read-cold.json',files['cold.json'],'application/json')}><FileDown size={17}/>JSON 样本</button>
    </div>
    <details className="wb-formula">
      <summary><Search size={17}/>怎样导入自己的测量？<ChevronRight size={17}/></summary>
      <p>解压实验包，按 README 使用 C 或 Python 读取临时文件。程序只测用户态调用时长，输出可直接导入。每个文件最多 500 KiB、120 个区间，仅在本机解析。</p>
      <code>lane,start_us,end_us,kind,name<br/>sys,0,16.8,call,read 4096 B</code>
      <p>CSV 按上方列序。JSON 可用数组或带 spans 数组的对象。每段包含 lane、start、end、kind、name，可附 info。时间为相对微秒，单一轨道内不能有重叠区间。</p>
      <p>轨道标识为 sys、cpu、task 和 io。类型可用 {Object.keys(kinds).join('、')}。线程统计只取 task 轨道上的 run、block、ready。</p>
      <a className="kl-textlink" href="#/lesson/13.3">复习系统调用入口 <ArrowRight size={16}/></a>
    </details>
    <Limits>内置的冷、热缓存时序是人为设计的教学样本，设备与线程活动可能重叠。导入功能读取课程定义的 CSV 和 JSON，不直接解析 ftrace 原文、Perfetto 二进制文件或内核转储。导入的样本不计入内置任务进度。</Limits>
  </>
}
