import {useState} from 'react'
import {Cpu} from 'lucide-react'
import {arithmetic,broadcast,counter,machinePercent,periodic,processTimers,quietTicks,seq,timerResolution,wheel} from './core'
import {Axes,Board,Key,Legend,Modes,Orbit,Pair,Pick,Scale,Tiles} from './kit'

export function Resolution(){
  const [fine,setFine]=useState(0),[request,setRequest]=useState(5),[delay,setDelay]=useState(1.5)
  const r=timerResolution(request,delay,!!fine)
  return <Board goal="把到期精度调高，观察调度等待是否消失。" outcome={`多等 ${r.late} ms`}
    note={`对齐网格引入 ${arithmetic(r.fire-request)} ms，到期后仍等 ${delay} ms。这里把低精度模式简化为 4 ms 对齐，高精度模式理想化为精确到期。`}
    controls={<>
      <Scale label="睡眠请求" min={1} max={12} step={0.5} unit=" ms" value={request} onChange={setRequest}/>
      <Scale label="到期后排队" min={0} max={4} step={0.5} unit=" ms" value={delay} onChange={setDelay}/>
      <Modes label="计时方式" items={['节拍对齐','高精度']} value={fine} set={setFine}/>
    </>}>
    <Axes limit={16} unit="ms" guide={request} rows={[
      {title:'目标',value:request,points:[[request,'blue']]},
      {title:'到期',value:r.fire,points:fine?[[r.fire,'green']]:[4,8,12,16].map(n=>[n,n===r.fire?'green':'dim'])},
      {title:'恢复',value:r.resumed,bands:[[request,r.fire,'green'],[r.fire,r.resumed,'amber']],points:[[r.resumed,'amber']]}
    ]}/>
    <Legend><Key ink="green">定时器误差</Key><Key ink="amber">排队等待</Key></Legend>
  </Board>
}

export function TimerWheel(){
  const [delay,setDelay]=useState(10),[elapsed,setElapsed]=useState(3)
  const r=wheel(delay,elapsed)
  return <Board goal="把实际推进调到 0 拍，从刻度 26 越过 31 和 0，走到到期刻度。" outcome={r.reached?'已到期':`还差 ${delay-elapsed} 拍`} ink={r.reached?'green':'blue'}
    note="5 位计数器演算。两点距离须小于半圈。用当前值减目标值并取模，结果在 0 到 15 内就表示已经到期。"
    controls={<>
      <Scale label="设定延迟" min={1} max={15} value={delay} onChange={setDelay} unit=" 拍"/>
      <Scale label="实际推进" min={0} max={16} value={elapsed} onChange={setElapsed} unit=" 拍"/>
    </>}>
    <Orbit mod={32} hand={r.start+elapsed} mark={r.start+delay} caption="当前刻度">
      <Pair label="起点">26</Pair>
      <Pair label="到期刻度" ink="amber">{r.due}</Pair>
      <Pair label="模 32 差值" ink={r.reached?'green':'blue'}>{(r.now-r.due+32)%32}</Pair>
    </Orbit>
  </Board>
}

export function ClockSource(){
  const [cycles,setCycles]=useState(6),[rate,setRate]=useState(1)
  const mhz=[2,4,8][rate]
  const r=counter(cycles,mhz),lost=(cycles-r.delta)/16
  return <Board goal="把采样间隔增加整整 16 个周期。" outcome={lost?`漏掉 ${lost} 整圈`:'间隔小于一圈'} ink={lost?'red':'green'}
    note={`初值 13，4 位计数。读到 ${r.now}，模差为 ${r.delta}。计数器每 ${16/mhz} μs 绕一圈，单凭首尾读数无法知道漏了几圈。`}
    controls={<>
      <Scale label="实际经过" min={1} max={36} unit=" 周期" value={cycles} onChange={setCycles}/>
      <Modes label="时钟源频率" items={['2 MHz','4 MHz','8 MHz']} value={rate} set={setRate}/>
    </>}>
    <Orbit mod={16} mark={13} hand={13+cycles} caption="采样读数">
      <Pair label="上次采样" ink="amber">13</Pair>
      <Pair label="按模差推算" ink={lost?'red':'blue'}>{r.inferred} μs</Pair>
      <Pair label="实际间隔" ink="green">{r.actual} μs</Pair>
    </Orbit>
  </Board>
}

export function Periodic(){
  const [now,setNow]=useState(37),[period,setPeriod]=useState(10)
  const r=periodic(20,now,period)
  const grid=seq(1+Math.floor(60/period)).map(i=>20+period*i)
  return <Board goal="把本次处理时刻推迟，看看下一次是否跟着走。" outcome={`两种安排相差 ${r.relative-r.fixed} ms`}
    note={`从 20 ms 起沿原相位前推 ${r.count} 个间隔，找到严格晚于现在的截止点。另一种策略从此刻重新计时，保证完整休息一周期。`}
    controls={<>
      <Scale label="本次处理时刻" min={20} max={60} unit=" ms" value={now} onChange={setNow}/>
      <Scale label="周期" min={5} max={20} unit=" ms" value={period} onChange={setPeriod}/>
    </>}>
    <Axes limit={80} unit="ms" guide={now} rows={[
      {title:'原计划',value:`+${period}`,points:grid.map(n=>[n,n<=now?'dim':'blue'])},
      {title:'保持相位',value:r.fixed,bands:[[now,r.fixed,'green']],points:[[r.fixed,'green']]},
      {title:'重新起算',value:r.relative,bands:[[now,r.relative,'violet']],points:[[r.relative,'violet']]}
    ]}/>
    <Legend><Key ink="amber">现在 {now} ms</Key><Key ink="dim">已到期</Key><Key ink="blue">后续计划</Key></Legend>
  </Board>
}

export function NoHz(){
  const [kind,setKind]=useState(1),[tasks,setTasks]=useState(0),[wake,setWake]=useState(36)
  const r=quietTicks(kind,tasks,wake)
  return <Board goal="增加一个可运行任务，再比较 IDLE 和 FULL。" outcome={`跳过 ${r.saved} 个节拍`}
    note="选定支持动态节拍的 CPU，没有其他阻碍。一个刻度 4 ms，到点工作到达后恢复忙碌。FULL 允许单任务时停节拍，并不消除设备中断。"
    controls={<>
      <Pick label="模式" items={['周期节拍','NO_HZ_IDLE','NO_HZ_FULL']} value={kind} set={setKind}/>
      <Scale label="起初可运行任务" min={0} max={2} value={tasks} onChange={setTasks}/>
      <Scale label="新工作到达" min={4} max={40} step={4} unit=" ms" value={wake} onChange={setWake}/>
    </>}>
    <Tiles cols={5} items={r.visible.map((active,i)=>{
      const t=(i+1)*4
      return {text:`${t} ms`,sub:t===wake?'新工作':active?'保留':'跳过',ink:t===wake?'amber':active?'blue':'dim',marked:t===wake}
    })}/>
  </Board>
}

export function TickBroadcast(){
  const [second,setSecond]=useState(12),[mode,setMode]=useState(0)
  const r=broadcast(second,!!mode)
  return <Board goal="让 CPU 2 和 CPU 3 同时到期，再让 CPU 1 的本地设备保持运行。" outcome={`广播需要 ${r.batches.length} 批`}
    note="CPU 2、3 在深度空闲时停掉本地事件设备。简化的一次性广播只通知当批到期者，橙线标出广播侧最先要设置的时间。"
    controls={<>
      <Scale label="CPU 2 期限" min={8} max={24} unit=" ms" value={second} onChange={setSecond}/>
      <Pick label="CPU 1 本地设备" items={['暂停，交给广播','保持运行']} value={mode} set={setMode}/>
    </>}>
    <Axes limit={24} unit="ms" guide={r.batches[0]} rows={r.due.map((d,i)=>({
      title:`CPU ${i+1}`,value:r.targets[i]===null?'本地':`第 ${1+r.batches.indexOf(d)} 批`,
      points:[[d,r.targets[i]===null?'violet':'blue']]
    }))}/>
    <Legend>{r.batches.map(t=><Key key={t} ink="blue">{t} ms → {r.targets.flatMap((d,i)=>d===t?[`CPU ${i+1}`]:[]).join('、')}</Key>)}</Legend>
  </Board>
}

export function Itimers(){
  const [sleep,setSleep]=useState(4),[user,setUser]=useState(2),[kernel,setKernel]=useState(1),[limit,setLimit]=useState(3)
  const r=processTimers(sleep,user,kernel,limit)
  return <Board goal="只增加睡眠时间，看哪种时钟继续走。" outcome={`${r.fired.filter(Boolean).length} 个定时器到期`}
    note="单线程依次睡眠、用户计算、内核执行。三条横轴分别累计各自的时间，橙线是同一个一次性到期值。忽略信号投递延迟。"
    controls={<>
      <Scale label="睡眠" min={0} max={6} unit=" s" value={sleep} onChange={setSleep}/>
      <Scale label="用户态" min={0} max={6} unit=" s" value={user} onChange={setUser}/>
      <Scale label="内核态" min={0} max={6} unit=" s" value={kernel} onChange={setKernel}/>
      <Scale label="到期值" min={1} max={12} unit=" s" value={limit} onChange={setLimit}/>
    </>}>
    <Axes limit={18} guide={limit} unit="s" rows={r.totals.map((total,i)=>{
      const start=i===0?sleep:0
      return {title:['REAL','VIRTUAL','PROF'][i],value:`${total} s ${r.fired[i]?'✓':'–'}`,
        bands:[[0,start,'blue'],[start,start+user,'green'],[start+user,total,'violet']]}
    })}/>
    <Legend><Key ink="blue">睡眠</Key><Key ink="green">用户</Key><Key ink="violet">内核</Key><Key ink="amber">到期 {limit} s</Key></Legend>
  </Board>
}

export function Accounting(){
  const [a,setA]=useState(90),[b,setB]=useState(70),[cpus,setCpus]=useState(4)
  const r=machinePercent(a,b,cpus)
  return <Board goal="保持线程负载不变，只改变机器规模。" outcome={`单核 ${r.total}% · 整机 ${arithmetic(r.normalized)}%`}
    note={`1 秒窗口内，A、B 各占一颗逻辑 CPU，共消耗 ${r.seconds} CPU 秒。整机容量为 ${cpus} CPU 秒。每行只画本进程的占用，未考虑配额。`}
    controls={<>
      <Scale label="线程 A" min={0} max={100} step={5} value={a} unit="%" onChange={setA}/>
      <Scale label="线程 B" min={0} max={100} step={5} value={b} unit="%" onChange={setB}/>
      <Scale label="逻辑 CPU 数" min={2} max={8} value={cpus} onChange={setCpus}/>
    </>}>
    <div className="ak-cpus">
      {seq(cpus).map(i=>{
        const n=[a,b][i]??0
        return <div key={i} data-ak={i<2?i?'violet':'blue':'dim'}>
          <Cpu size={18} aria-hidden/><b>CPU {i}</b><span className="ak-slots" aria-hidden><i style={{width:`${n}%`}}/></span>
          <span>{n*10} ms</span>
        </div>
      })}
    </div>
  </Board>
}
