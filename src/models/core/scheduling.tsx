import {useState} from 'react'
import {Cells, Demo, Equation, Hint, Lanes, Links, Pick, Range, Tag, pct, seq, tone, type Piece, type Track} from './ui'
import {dispatch, fairChoice, groupBudget, identity, openFiles, realtime, wakeState, weightShare} from './schedModel'

export function Nice() {
  const [a,setA]=useState(0)
  const [b,setB]=useState(0)
  const {wa,wb,share}=weightShare(a,b)
  const part=(n:number)=>(100*n).toFixed(1)+'%'
  return <Demo goal="让同组线程 A 获得约四分之三的时间" done={Math.abs(share-.75)<.01} outcome={'A 占 '+part(share)}
    tip="同一 CPU 上两者持续计算且不受组配额限制。调高 B 的 nice 数值会降低它的权重。圆环表示长期份额，无法据此预测每次切换。"
    controls={<><Range label="A 的 nice" value={a} max={10} set={setA}/><Range label="B 的 nice" value={b} max={10} set={setB}/></>}>
    <div className="kc-share">
      <div style={tone('blue')}><b>A</b><span>权重 {wa}</span><strong>{part(share)}</strong></div>
      <svg viewBox="0 0 120 120" aria-label="两个线程分摊 1 个 CPU" role="img">
        <circle cx="60" cy="60" r="48" stroke="var(--violet)"/>
        <circle cx="60" cy="60" r="48" stroke="var(--blue)" transform="rotate(-90 60 60)" pathLength="100" strokeDasharray={100*share+' 100'}/>
        <text x="60" y="65" textAnchor="middle">1 CPU</text>
      </svg>
      <div style={tone('violet')}><b>B</b><span>权重 {wb}</span><strong>{part(1-share)}</strong></div>
    </div>
  </Demo>
}

export function State() {
  const [ready,setReady]=useState(6)
  const [now,setNow]=useState(3)
  const {start,delay,phase}=wakeState(ready,now)
  const text={sleep:'S · 阻塞等待',ready:'R · 已就绪',running:'R · 执行中'}[phase]
  return <Demo goal="让 A 唤醒后等 3 个单位，再把时钟移到执行期" done={delay===3&&phase==='running'}
    outcome={text} tip="示意 CPU 只在第 4、8 个时间点重新选人。唤醒发生在挑选之前。竖线是采样时刻，就绪和执行中都会显示 R。"
    controls={<><Range label="写端唤醒 A" value={ready} min={2} max={8} set={setReady}/><Range label="观察时刻" value={now} max={11} set={setNow}/></>}>
    <Lanes max={12} markers={[4,8]} unit="时间" cursor={now} tracks={[
      ['线程 A',[[0,ready,'阻塞','amber'],[ready,start,'就绪','violet'],[start,12,'执行','green']]],
      ['CPU',[[0,start,'B','blue'],[start,12,'A','green']]],
    ]}/>
    <Hint><Tag hue="violet">唤醒 t={ready}</Tag><Tag hue="green">调入 t={start}</Tag> 等待 {delay} 个单位</Hint>
  </Demo>
}

export function Pids() {
  const [scope,setScope]=useState(0)
  const [member,setMember]=useState(0)
  const {tgid,tid}=identity(!!scope,!!member)
  const hue=(target:number)=>target===member?'blue':'grey'
  return <Demo goal="在内层找到外层线程 8311，比较两个编号" done={tid===12} outcome={'TID '+tid}
    tip="图中两条线分别追踪组长和组员。切换观察位置会改变数字，同一组内的 getpid 仍然相同。"
    controls={<><Pick label="观察位置" items={['外层','内层']} value={scope} set={setScope}/>
      <Pick label="查询对象" items={['组长','组员']} value={member} set={setMember}/></>}>
    <Links label="同一线程在两层中的编号"
      left={[[ '外层组长','8300',hue(0)],['外层组员','8311',hue(1)]]}
      right={[[ '内层组长','1',hue(0)],['内层组员','12',hue(1)]]}
      paths={[[0,0,hue(0),!!member],[1,1,hue(1),!member]]}/>
    <Hint><Tag>getpid() = {tgid}</Tag><Tag hue="violet">gettid() = {tid}</Tag></Hint>
  </Demo>
}

export function ForkFiles() {
  const [independent,setOpen]=useState(1)
  const [count,setCount]=useState(2)
  const [closed,setClosed]=useState(0)
  const {parent,read,beforeExec,child}=openFiles(!independent,count,!!closed)
  return <Demo goal="让孩子在 exec 时关闭描述符，父进程读到 DE" done={read==='DE'&&closed===1} outcome={'父读 '+read}
    tip="先让孩子读取文件，再 exec 并退出。父进程 wait 后读两个字节。关闭孩子的描述符不会把已经改变的共享偏移倒退回去。"
    controls={<>
      <Pick label="孩子的打开文件" value={independent} items={['继承','另开']} set={setOpen}/>
      <Range label="孩子先读" min={1} max={4} unit=" B" value={count} set={setCount}/>
      <Pick label="exec 处理" value={closed} items={['保留','关闭']} set={setClosed}/>
    </>}>
    <Cells label="父读取位置" items={Array.from('ABCDEF',(s,i)=>[s,i>=parent&&i<parent+2?'green':'grey',String(i)])}/>
    <Equation items={[['孩子已读',beforeExec],['exec 后',child===null?'已关闭':'偏移 '+child,'violet'],['父起点',String(parent),'green']]}/>
  </Demo>
}

export function Wakeup() {
  const [cpu,setCpu]=useState(0)
  const [delay,setDelay]=useState(4)
  const {arrival,start,delay:wait}=dispatch(cpu,delay)
  const lanes:Track[]=seq(2).map(i=>['CPU '+i,[[0,i?4:7,'已有任务','grey'],...(i===cpu?[[start,start+3,'42','green'] as Piece]:[])]])
  return <Demo goal="把线程 42 的唤醒到调入延迟降到 2 μs" done={wait===2} outcome={'等待 '+wait+' μs'}
    tip="t=2 时 CPU 0 发起唤醒。两颗核最早分别在 7 和 4 μs 切换，远端还需等通知到达。这里只模拟两条既定路径的时间线。"
    controls={<>
      <Pick label="目标 CPU" items={['本地 0','远端 1']} value={cpu} set={setCpu}/>
      <Range label="跨核通知延迟" min={1} max={6} unit=" μs" value={delay} set={setDelay}/>
    </>}>
    <Lanes tracks={[...lanes,['线程 42',[[2,arrival,'传递','amber'],[arrival,start,'等核','violet'],[start,start+3,'运行','green']]]]}
      max={12} markers={[2,4,7,10]} cursor={start} unit="μs"/>
    <Hint><Tag hue="amber">通知到达 {arrival} μs</Tag><Tag hue="green">开始运行 {start} μs</Tag></Hint>
  </Demo>
}

export function Fair() {
  const [progress,setProgress]=useState(4)
  const [length,setLength]=useState(1)
  const {times,average,deadlines,eligible,winner}=fairChoice(progress,length)
  return <Demo goal="让 C 的截止时间最早，却由 B 获选" done={winner===1 && !eligible[2] && deadlines[2]<11}
    outcome={'选择 '+'ABC'[winner]}
    tip="等权实体在同一层开始新请求。圆点是当前虚拟运行时间，线段终点是截止时间 D。点超过虚线 V 就暂不合格。忽略当前片段保护，同分按字母顺序。"
    controls={<>
      <Range label="C 的虚拟进度" value={progress} min={2} max={10} set={setProgress}/>
      <Range label="C 的请求长度" value={length} min={1} max={6} set={setLength}/>
    </>}>
    <div className="kc-eligible">
      {times.map((v,i)=><div key={i} style={tone(!eligible[i]?'grey':winner===i?'green':'blue')}>
        <b>{'ABC'[i]}</b>
        <div>
          <em style={{left:pct(average/16)}}/>
          <span style={{left:pct(v/16),width:pct((deadlines[i]-v)/16)}}/>
        </div>
        <small>D {deadlines[i]} · {!eligible[i]?'未到':winner===i?'获选':'合格'}</small>
      </div>)}
    </div>
    <Hint><Tag>V = {average.toFixed(2)}</Tag> A、B、C 进度分别为 {times.join('、')}</Hint>
  </Demo>
}

export function RealTime() {
  const [round,setRound]=useState(0)
  const [quantum,setQuantum]=useState(3)
  const [urgent,setUrgent]=useState(1)
  const {sequence,firstB}=realtime(!!round,quantum,urgent)
  return <Demo goal="让 H 打断 A 的首个时间片，B 在 t=5 首次运行" done={firstB===5&&urgent>0&&quantum>2}
    outcome={firstB<0?'B 一直等待':'B 首次 t='+firstB}
    tip="A、B 同优先级且一直就绪，H 若存在就在 t=2 到达。每格为一个时间单位。RR 的 A 被抢占后只补完余额，FIFO 没有固定轮转片长。"
    controls={<>
      <Pick label="同级策略" items={['FIFO','RR']} value={round} set={setRound}/>
      <Range label="RR 片长" value={quantum} min={2} max={6} set={setQuantum}/>
      <Range label="H 占用时长" value={urgent} max={4} set={setUrgent}/>
    </>}>
    <Cells label="CPU 时间槽" columns={7} items={sequence.map((v,i)=>[v,v==='H'?'amber':v==='B'?'green':'blue','t='+i])}/>
    <Hint><Tag>A · 40 级</Tag><Tag hue="green">B · 40 级</Tag><Tag hue="amber">H · 60 级</Tag></Hint>
  </Demo>
}

export function Budget() {
  const [limit,setLimit]=useState(80)
  const [index,setIndex]=useState(0)
  const workers=[1,2,4][index]
  const {run,wait,used,spare}=groupBudget(limit,workers)
  return <Demo goal="让两条并行线程共同等待 40 ms" done={workers===2&&wait===40} outcome={'受限 '+wait+' ms'}
    tip="所有线程从周期起点开始持续计算，各占一颗 CPU。它们共同消耗 100 ms 周期中的一份预算。忽略突发额度、分发和调度成本。"
    controls={<>
      <Range label="组预算" value={limit} min={20} max={200} step={20} unit=" ms" set={setLimit}/>
      <Pick label="并行线程" items={['1 条','2 条','4 条']} value={index} set={setIndex}/>
    </>}>
    <Lanes max={100} unit="ms" markers={[25,50,75]} cursor={run}
      tracks={seq(workers).map(i=>['CPU '+i,[[0,run,'运行','blue'],[run,100,'受限','amber']]])}/>
    <Hint><Tag>{workers} × {run} = {used} CPU·ms</Tag> 本周期剩余 {spare} CPU·ms</Hint>
  </Demo>
}
