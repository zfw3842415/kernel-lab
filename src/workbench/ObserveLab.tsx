import {useState} from 'react'
import {ArrowRight,ChevronsRight,Cpu} from 'lucide-react'
import {Segments} from '../components/Inputs'
import {Playback} from '../components/Playback'
import {bucket,buckets,histogram,histGoal,latency,samples,type Lane} from './latency'
import {Caption,Limits,Metrics,Stage,win} from './shared'
import './modern.css'

const label=(i:number)=>buckets[i].lo+(i===0?'':'–'+buckets[i].hi)
export default function ObserveLab(){
  const [count,set]=useState(0),[lane,filter]=useState<Lane>('all'),[selected,pick]=useState<number|null>(null)
  const [explored,mark]=useState(false)
  const {bars,latest,list,p95}=histogram(count,lane)
  const high=Math.max(...bars.map(b=>b.length),5)
  const index=selected??(latest?bucket(latency(latest)):0)
  function seek(n:number){set(n);pick(null);win('observe',histGoal(n,lane,explored))}
  function change(v:Lane){filter(v);mark(explored||v!=='all');win('observe',histGoal(count,v,explored))}
  function inspect(i:number){pick(i);win('observe',histGoal(count,lane,explored,i))}
  function reset(){set(0);filter('all');pick(null);mark(false)}
  const hit=latest&&latest.cpu!==latest.exit
  return <>
    <Stage name="eBPF · 延迟直方图" reset={reset}>
      <Playback at={count} last={samples.length} label="观测样本" ms={1260} seek={seek} describe={i=>i+' 对事件'}/>
      <div className="wb-panel obs-panel">
        <div className="wb-set"><h3>按返回时的 CPU 计数</h3>
          <Segments label="统计 CPU" options={[[ 'all','合并'],['0','CPU 0'],['1','CPU 1']]} value={lane} onChange={s=>change(s as Lane)}/>
        </div>
        <div className="obs-event">
          <div><span>入口 · sys_enter</span><b>{latest?'CPU '+latest.cpu+' · '+latest.start+' μs':'等待调用'}</b></div>
          <span key={count} data-migrate={!!hit} data-step-motion="event"><Cpu size={18}/>{latest?'TID '+latest.tid:'TID'}<ArrowRight size={15}/></span>
          <div><span>出口 · sys_exit</span><b>{latest?'CPU '+latest.exit+' · '+latest.end+' μs':'等待返回'}</b></div>
        </div>
        <div className="obs-bars" role="group" aria-label="按微秒区间分桶">
          {bars.map((bar,i)=><button key={i} onClick={()=>inspect(i)} aria-label={label(i)+' 微秒，'+bar.length+' 次'} aria-pressed={i===index}>
            <div><span style={{height:100*bar.length/high+'%'}}><b>{bar.length}</b>
              <i data-all={bar.every(s=>s.exit===1)} style={{height:100*bar.filter(s=>s.exit===1).length/(bar.length||1)+'%'}}/></span></div>
            <small>{buckets[i].lo}</small>
          </button>)}
        </div>
        <div className="obs-key"><span>下界 · μs</span><span>CPU 0</span><span>CPU 1</span></div>
        <Caption tone="violet" key={lane+':'+count+':'+index}>
          <b>{label(index)} μs　</b>{!count?'向前推进一次，观察一个线程的起止时间和对应的计数桶。':selected!==null?
            (bars[index].length?'本桶的原始耗时为 '+bars[index].map(latency).join('、')+' μs。':'当前筛选范围内尚无样本落在这个桶。'):
            latest&&<>最新一对事件相差 {latency(latest)} μs。{hit?'线程发生迁移，关联键保持为同一个 TID。':''}{lane==='all'||Number(lane)===latest.exit?'计入 CPU '+latest.exit+' 对应的桶。':'这次返回落在另一个 CPU，当前视图的计数不变。'}</>}
        </Caption>
      </div>
      <div className="obs-controls">
        <span>{count} / {samples.length} 对事件</span>
        <button className="kl-btn secondary small" disabled={count===samples.length} onClick={()=>seek(samples.length)}>统计全部<ChevronsRight size={17}/></button>
      </div>
      <Metrics items={[[ '本视图',list.length+' 次','blue'],['原始 P95',list.length?p95+' μs':'—','violet'],['最长耗时',list.length?Math.max(...list.map(latency))+' μs':'—','amber']]}/>
    </Stage>
    <div className="modern-guide">
      <h3>一条调用，两类存储</h3>
      <p>把模型限定在一类读调用上。在入口以线程 ID 记下起始时间，在返回处按同一个键取回时间、做差并移除。第 3 个样本中，线程进入和返回的 CPU 不同。若只在当前 CPU 私有的表中找起始时间，就会丢掉这次配对。</p>
      <p>统计时用每 CPU 独立的数组。每个桶记录一段耗时内的样本数，在返回所在的 CPU 上增加计数，最后按相同下标合并。这里把 1 到 255 μs 之间的整数按以 2 为底的对数向下取整分桶。</p>
      <h3>能从图上读出精确的 P95 吗</h3>
      <p>图上只保留每个桶的数量。这里额外保存了原始样本，排序后取第 ⌈0.95 × 样本数⌉ 个。若只有直方图，只能判断该值所在区间。点选色柱可核对实际耗时。</p>
    </div>
    <Limits>24 次读调用都是预先构造的样本。这里演示 tracepoint、跨 CPU 关联和 per-CPU map 的分工，未装载 eBPF 程序，也不读取真实进程。模型假设事件无丢失、无嵌套且时间戳可比。真实指标还取决于采样范围、跟踪开销和数据完整性。</Limits>
  </>
}
