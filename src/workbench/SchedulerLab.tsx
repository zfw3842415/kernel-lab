import {useMemo,useState} from 'react'
import {ChevronRight,FastForward} from 'lucide-react'
import {computeCPU,cpuWins,maxTime,names,normal,type Parameter} from './scheduler'
import {Caption,Metrics,Stage,Limits,decimal,win} from './shared'
import {Playback} from '../components/Playback'
import {Scale,Segments} from '../components/Inputs'
import './scheduler.css'
const tones=['blue','green','violet'] as const
const presets={initial:normal,weight:[1,2,1].map(weight=>({weight,request:3})),lead:[1,5,5].map(request=>({request,weight:1}))}
const pct=(n:number)=>100*n/maxTime+'%'
export default function Scheduler(){
  const [params,change]=useState(normal)
  const [t,tick]=useState(0)
  const frames=useMemo(()=>computeCPU(params),[params])
  const {clock,history,jobs,chosen,locked}=frames[t]
  const max=Math.max(...jobs.map(j=>j.deadline),clock,6)
  const marker=(n:number)=>3+94*n/max+'%'
  const missed=jobs.find(j=>j.skipped)
  function seek(n:number){tick(n);win('scheduler',cpuWins(frames,n))}
  function configure(next:Parameter[]){tick(0);change(next)}
  function update(i:number,key:keyof Parameter,n:number){
    configure(params.map((p,k)=>k===i?{...p,[key]:n}:p))
  }
  return <>
    <Stage name="EEVDF · 单核运行队列" reset={()=>configure([...normal])}>
      <Metrics items={[[ '已运行',t+' ms'],['虚拟时间 V',decimal(clock),'green'],[t===maxTime?'下一毫秒':locked?'继续运行':'下一个任务','任务 '+names[chosen],tones[chosen]]]}/>
      <div className="wb-panel cpu-chart">
        <div className="wb-set"><h3>实际 CPU 时间</h3><small>点选色块，回到该次请求</small></div>
        <div className="cpu-gantt">
          {history.map(({task,start,end})=><button key={start} data-tone={tones[task]} onClick={()=>seek(start)} title={names[task]+' · '+start+'–'+end+' ms'} aria-label={names[task]+' 在 '+start+' 至 '+end+' 毫秒'} style={{left:pct(start),width:pct(end-start)}}>{names[task]}</button>)}
          {t<maxTime&&<i data-tone={tones[chosen]} style={{left:pct(t),width:pct(1)}}/>}
          <span style={{left:pct(t)}}/>
        </div>
        <div className="cpu-ticks">{[0,4,8,12,16,20,24].map(x=><span key={x} style={{left:pct(x)}}>{x}</span>)}</div>
        <div className="wb-set"><h3>调度资格与截止时间</h3><small>圆点 v　短线 D　虚线 V</small></div>
        <div className="cpu-jobs">{jobs.map((j,i)=><div key={i} className="cpu-job" data-tone={tones[i]} data-running={i===chosen}>
          <span>{names[i]}</span>
          <div className="cpu-virtual" aria-label={'进度 '+decimal(j.v)+'，截止 '+decimal(j.deadline)}>
            <div className="cpu-fair" style={{width:marker(clock)}}/>
            <div className="cpu-lane" style={{left:marker(j.v),width:94*(j.deadline-j.v)/max+'%'}}/>
          </div>
          <div><b>{j.served} ms</b><small>v {decimal(j.v)} · D {decimal(j.deadline)}</small></div>
          <strong>{i===chosen?'选中':j.eligible?'合格':'超前'}</strong>
        </div>)}</div>
        <Caption tone={missed?'amber':tones[chosen]} key={t}>
          {missed?<><b>{names[missed.task]} 暂不合格。</b> 它的 D 为 {decimal(missed.deadline)}，比 {names[chosen]} 的 {decimal(jobs[chosen].deadline)} 更早，但 v 高于 V，先由合格的 {names[chosen]} 运行。</>:locked?
            <><b>{names[chosen]} 还在执行当前请求。</b> 这里让请求运行到结束，下一个选择点才重新比较资格。</>:<><b>{names[chosen]} 的虚拟截止时间为 {decimal(jobs[chosen].deadline)}。</b> 合格候选者里它排在最前面。{t===maxTime?'已到达 24 ms，结果见上方各任务的累计时间。':'推进 1 ms 看它的实际时间和虚拟时间如何改变。'}</>}
        </Caption>
      </div>
      <Playback at={t} seek={seek} last={maxTime} ms={735} label="CPU 调度" describe={n=>n+' 毫秒'} control={JSON.stringify(params)}/>
    </Stage>
    <div className="wb-actions">
      <button className="kl-btn" disabled={t===maxTime} onClick={()=>seek(maxTime)}><FastForward size={17}/>运行到 24 ms</button>
      <button className="kl-btn secondary" onClick={()=>configure(presets.weight)}>权重示例</button>
      <button className="kl-btn secondary" onClick={()=>configure(presets.lead)}>资格示例</button>
    </div>
    <div className="wb-set"><h3>调整请求</h3><small>修改参数会回到起点</small></div>
    <div className="cpu-settings">{params.map((p,i)=>
      <div key={i} data-tone={tones[i]}>
        <div><b>任务 {names[i]}</b><span>权重</span>
          <Segments label={'任务 '+names[i]+' 的权重'} value={p.weight+''} options={[[ '1','1'],['2','2'],['3','3']]} onChange={v=>update(i,'weight',+v)}/>
        </div>
        <Scale label={names[i]+' 的请求'} min={1} max={6} value={p.request} unit=" ms" onChange={n=>update(i,'request',n)}/>
      </div>)}</div>
    <details className="wb-formula"><summary>怎么算出这次选择 <ChevronRight size={17}/></summary>
      <p>任务的虚拟进度 v 等于累计执行时间除以相对权重 w。三个任务同时到达且一直可运行，V 是全部 v 按 w 加权后的均值，这里也等于 {t} ÷ {params.reduce((n,p)=>n+p.weight,0)} ≈ {decimal(clock)}。</p>
      <p>每次请求开始时设置 D = 起点 v + 请求长度 ÷ w。选择点先判断 lag = w × (V − v) 是否非负，再看 D。D 相同时，本模型先比较 v，仍相同则按 A、B、C 排序。</p>
      {jobs.map((j,i)=><code key={i}>{names[i]}　lag = {j.weight} × ({decimal(clock)} − {decimal(j.v)}) ≈ {decimal(j.lag)}</code>)}
    </details>
    <Limits>三个普通任务在同一公平队列中持续运行，按整毫秒计时。为单独演示资格和截止时间，模型固定请求长度，允许一次请求运行完毕。实际内核还会处理抢占、保护区间、分组和睡眠实体等条件。</Limits>
  </>
}
