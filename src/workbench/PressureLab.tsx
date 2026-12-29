import {useState} from 'react'
import {CirclePause,MoveRight,Minus} from 'lucide-react'
import {Segments} from '../components/Inputs'
import {pattern,paint,pressure,type Pattern,type Phase,type Rows} from './pressure'
import {Caption,Limits,Metrics,Stage,win} from './shared'
import './modern.css'

const title={wait:'等 I/O',run:'可运行',idle:'休眠'}
const marks={wait:CirclePause,run:MoveRight,idle:Minus}
const windows=[[0,1,2,3,4],[5,6,7,8,9]]
const options=[['wait','等 I/O'],['run','可运行'],['idle','休眠']] as const
const patterns:[Pattern,string][]=[['separate','交错等待'],['together','同时等待'],['sleep','一条休眠'],['none','清除等待']]
export default function PressureLab(){
  const [rows,set]=useState<Rows>(()=>pattern('sample'))
  const [pen,select]=useState<Phase>('wait')
  const [focus,point]=useState(2)
  const {slots,some,full,total}=pressure(rows)
  const here=slots[focus]
  function update(next:Rows){
    set(next)
    win('pressure',pressure(next).goals)
  }
  function preset(p:Pattern){update(pattern(p));point(2)}
  function edit(r:number,i:number){
    point(i)
    const phase=rows[r][i]===pen&&pen!=='run'?'run':pen
    update(paint(rows,r,i,phase))
  }
  return <>
    <Stage name="PSI · I/O 停顿" reset={()=>{preset('sample');select('wait')}}>
      <Metrics items={[[ 'some',some*10+'%','amber'],['full',full*10+'%','red'],['等待总和',total*100+' ms','blue']]}/>
      <div className="wb-panel psi-chart">
        <div className="wb-set"><h3>编辑线程状态</h3><small>每格 100 ms</small></div>
        <Segments label="绘制状态" options={options} value={pen} onChange={v=>select(v as Phase)}/>
        <div className="psi-table">
          {windows.map((indices,half)=><div key={half} className="psi-window">
          {rows.map((r,k)=><div key={k}><b>{k?'B':'A'}</b>{indices.map(i=>{
            const phase=r[i]
            const Icon=marks[phase]
            return <button key={i} data-phase={phase} data-selected={focus===i} onClick={()=>edit(k,i)}
              aria-label={'线程 '+(k?'B':'A')+' 第 '+(i+1)+' 格，'+title[phase]} title={i*100+'–'+(i+1)*100+' ms · '+title[phase]}>
              <Icon size={18} key={phase}/>
            </button>
          })}</div>)}
          {(['some','full'] as const).map(t=><div className="psi-output" key={t} data-tone={t==='some'?'amber':'red'}>
            <b>{t}</b>{indices.map(i=><button key={i} aria-label={t+' 第 '+(i+1)+' 格，'+(slots[i][t]?'计入':'不计入')} aria-pressed={focus===i}
              data-stall={slots[i][t]} onClick={()=>point(i)}><i/></button>)}
          </div>)}
          <div className="psi-ruler"><span>{half*500}</span><span>{half*500+500} ms</span></div>
          </div>)}
        </div>
        <Caption key={focus+rows.flat().join()} tone={here.full?'red':here.some?'amber':'green'}>
          <b>{focus*100}–{(focus+1)*100} ms　</b>
          A {title[rows[0][focus]]}，B {title[rows[1][focus]]}。{here.sleep?'休眠的线程不参与竞争。另一条正在等 I/O，计入 some 和 full。':here.full?'两条线程同时停顿，some 和 full 各增加 100 ms。':here.some?'仍有任务可运行，仅计入 some。':'没有 I/O 等待，两种压力都不增加。'}
        </Caption>
      </div>
      <div className="psi-presets">{patterns.map(([v,t])=><button key={v} className="kl-btn secondary small" onClick={()=>preset(v)}>{t}</button>)}</div>
      <p className="wb-faint">先选状态，再点上方 A 或 B 的格子。重复点击同种等待或休眠状态可恢复为可运行。点击下方统计条只查看对应时段。</p>
    </Stage>
    <div className="modern-guide"><h3>把两个线程的等待加在一起会怎样</h3>
      <p>A 等待 {rows[0].filter(x=>x==='wait').length*100} ms，B 等待 {rows[1].filter(x=>x==='wait').length*100} ms。相加得到 {total*100} ms，扣除重叠的 {(total-some)*100} ms，至少有一条线程停顿的时间为 {some*100} ms。</p>
      <p>这个窗口内 <code>some total</code> 的增量为 {some*100000} μs，<code>full total</code> 的增量为 {full*100000} μs。选“交错等待”和“同时等待”作对比。两者累计的线程等待相同，应用完全停下来的时间却不同。</p>
      <h3>在本机对照</h3><p>若系统支持 PSI，读取 <code>/proc/pressure/io</code> 可见系统级 I/O 压力。cgroup v2 下的 <code>io.pressure</code> 只统计对应组。比较两个采样时刻的 total 差值时，分母也要使用微秒。</p>
    </div>
    <Limits>模型只用单 CPU、两个线程与一秒窗口。休眠代表没有等待 I/O 的非活跃任务。这里计算窗口内的时间占比，不能直接当作内核的 avg10、avg60、avg300 衰减平均值。多 CPU 还涉及各 CPU 状态和非空闲时间的加权。不同资源的 full 判定也有差别。</Limits>
  </>
}
