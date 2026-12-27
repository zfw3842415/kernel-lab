import {useState} from 'react'
import {Bell,CheckCircle2,CircuitBoard,ClipboardList,Cpu,FileText,Inbox,LockKeyhole,MemoryStick,MessageSquareText,MousePointer2,Radio,Timer,TriangleAlert} from 'lucide-react'
import {bufferWrites,complete,copied,emptyTasklet,fileBytes,initialCompletion,irqLine,messages,poll,readAt,seq,tasklet} from './core'
import {Act,Actions,Board,Chain,Fork,Key,Legend,Modes,Pick,Reset,Scale,Tiles} from './kit'

export function Buffered(){
  const [limit,setLimit]=useState(5),[mode,setMode]=useState(0),[flush,setFlush]=useState(0)
  const r=bufferWrites(limit,!!mode,!!flush)
  const crossed=messages.length-r.pending.length
  return <Board goal="让换行触发提交，再检查最后一个 f。" outcome={`${r.sent.length} 次 write · 暂存 ${r.pending.length} B`}
    note="每次向库缓冲区添加 1 B，↵ 代表换行。这里每次提交都完整写入，进入内核后仍可能停留在页缓存。"
    controls={<>
      <Scale label="容量" min={2} max={8} value={limit} unit=" B" onChange={setLimit}/>
      <Pick label="策略" items={['满时交付','满或换行交付']} value={mode} set={setMode}/>
      <Modes label="末尾操作" items={['不刷新','fflush']} value={flush} set={setFlush}/>
    </>}>
    <Legend><Key ink="blue">已提交</Key><Key ink="amber">仍在库中</Key></Legend>
    <Tiles cols={8} items={[...messages].map((text,i)=>({text,ink:i<crossed?'blue':'amber'}))}/>
    <div className="ak-batches">
      <MessageSquareText size={21} aria-hidden/><span>内核收到</span>
      {r.sent.length?r.sent.map((s,i)=><b key={`${i}-${s}`}>{s}</b>):'暂无'}
    </div>
  </Board>
}

export function Cursor(){
  const [offset,setOffset]=useState(0)
  const [state,setState]=useState({cursor:0,first:0,data:'',label:''})
  function read(label:string,fixed=false){
    setState(s=>({...readAt(s.cursor,fixed?offset:null),label}))
  }
  const s=state
  return <Board goal="A 先读，再让 B 定位读。A 下次从哪里开始？" outcome={`共享位置 ${s.cursor}`}
    note="B 使用 dup 得到的描述符。每次最多读 2 B，蓝框指向普通 read 下次读取的位置，青色表示最近返回的数据。"
    controls={<>
      <Scale label="B 的 pread 偏移" value={offset} onChange={setOffset} min={0} max={12}/>
      <Actions><Act kind="action" on={()=>read('A read')}>A read</Act><Act on={()=>read('B read')}>B read</Act>
        <Act on={()=>read('B pread',true)}>B pread</Act><Reset on={()=>{setState({cursor:0,first:0,data:'',label:''});setOffset(0)}}/></Actions>
    </>}>
    <Tiles cols={6} items={[...fileBytes].map((text,i)=>({text,sub:i,ink:i>=s.first&&i<s.first+s.data.length?'green':'dim',marked:i===s.cursor}))}/>
    <Legend><Key ink={s.cursor===12?'blue':'dim'}>EOF 12</Key><Key ink="green">{s.label?`${s.label} → ${s.data||'0 B（EOF）'}`:'等待首次读取'}</Key></Legend>
  </Board>
}

export function CopyPath(){
  const [length,setLength]=useState(8),[available,setAvailable]=useState(5),[fault,setFault]=useState(0)
  const r=copied(length,available,!!fault)
  return <Board goal="缩短文件余量，再让目标区域无法复制。" outcome={r.rc===-1?'−1 · EFAULT':`返回 ${r.rc} B`} ink={r.rc<0?'red':'green'}
    note={r.missed?`模型假设已进入复制阶段。copy_to_user 报告 ${r.missed} B 未复制，驱动按全失败处理。`:
      '这里模拟普通文件和全部成功或完全失败的复制。余量为零时没有复制请求，真实路径也可能先检查参数。'}
    controls={<>
      <Scale label="请求" min={1} max={12} unit=" B" value={length} onChange={setLength}/>
      <Scale label="文件余量" min={0} max={12} unit=" B" value={available} onChange={setAvailable}/>
      <Modes label="复制结果" items={['可写','复制失败']} value={fault} set={setFault}/>
    </>}>
    <Chain nodes={[{icon:Cpu,name:'入口参数',value:`count ${length}`},{icon:FileText,name:'计划复制',value:`${r.planned} B`,ink:'violet'},
      {icon:r.missed?TriangleAlert:MemoryStick,name:'用户收到',value:`${r.received} B`,ink:r.missed?'red':'green'}]}/>
    <Tiles cols={6} compact items={seq(12).map(i=>({text:i>=length?'·':i>=r.planned?'—':r.missed?'×':fileBytes[i],ink:i<r.planned?r.missed?'red':'green':'dim'}))}/>
  </Board>
}

export function SharedIRQ(){
  const [source,setSource]=useState(0),[clear,setClear]=useState(1)
  const r=irqLine(source+1,!!clear)
  return <Board goal="让两台设备同时请求，再保留请求电平。" outcome={r.pending?'电平仍高 · 再次待处理':`${r.claimed} 台认领 · 电平已低`} ink={r.pending?'amber':'green'}
    note="共享电平 IRQ 的简化模型。两个处理函数分别读取自己的设备状态，控制器收到结束确认也不能替设备消除请求原因。"
    controls={<>
      <Modes label="请求源" items={['A','B','A 和 B']} value={source} set={setSource}/>
      <Pick label="认领之后" items={['保留设备请求','清除设备请求']} value={clear} set={setClear}/>
    </>}>
    <Fork root={{name:'共享 IRQ',value:r.pending?'再次触发':'分派完成',icon:Radio,ink:r.pending?'amber':'blue'}}
      branches={r.sources.map((v,i)=>({name:`设备 ${i?'B':'A'}`,value:v?'IRQ_HANDLED':'IRQ_NONE',icon:CircuitBoard,ink:v?r.pending?'amber':'green':'dim'}))}/>
  </Board>
}

export function Polling(){
  const [pending,setPending]=useState(12),[budget,setBudget]=useState(4)
  const r=poll(pending,budget)
  return <Board goal="只处理一轮，再补入几个包。观察待办位。" outcome={pending?`还需至少 ${r.rounds} 轮取包`:'队列为空'}
    note="一格一个包。蓝色是下轮预算内的数据，橙色需等待。只计取包轮次，恰好用尽预算时真实 NAPI 可能还需一轮确认。"
    controls={<>
      <Scale label="单轮预算" min={1} max={8} value={budget} onChange={setBudget} unit=" 包"/>
      <Actions><Act kind="action" disabled={!pending} on={()=>setPending(r.left)}>取走 {r.take} 包</Act><Act disabled={pending>12} on={()=>setPending(n=>n+4)}>补 4 包</Act>
        <Reset on={()=>{setPending(12);setBudget(4)}}/></Actions>
    </>}>
    <Legend><Key ink={pending?'blue':'dim'}>待办位 {+!!pending}</Key><Key ink="violet">积压 {pending} 包</Key><Key ink="amber">下轮后余 {r.left}</Key></Legend>
    <Tiles cols={8} items={seq(16).map(i=>({text:i<pending?i+1:'·',ink:i<r.take?'blue':i<pending?'amber':'dim'}))}/>
  </Board>
}

export function Tasklet(){
  const [s,dispatch]=useState(emptyTasklet)
  return <Board goal="连续通知三次，开始回调后再通知一次。" outcome={`回调启动 ${s.calls} 次`}
    note="旧 tasklet 实验。设备在独立队列保存每个事件。假设回调启动时取走当时的整个队列，运行中再次调度会留下新的一轮。"
    controls={<Actions>
      <Act kind="action" on={()=>dispatch(t=>tasklet(t,'enqueue'))}>入队并通知</Act>
      <Act disabled={!!s.active||!s.queue} on={()=>dispatch(t=>tasklet(t,'start'))}>开始回调</Act>
      <Act disabled={!s.active} on={()=>dispatch(t=>tasklet(t,'finish'))}>完成回调</Act>
      <Reset on={()=>dispatch(emptyTasklet)}/>
    </Actions>}>
    <Chain nodes={[{icon:Inbox,name:'独立队列',value:`${s.queue} 件`,ink:s.queue?'blue':'dim'},
      {icon:Cpu,name:'正在执行',value:`${s.active} 件`,ink:s.active?'violet':'dim'},
      {icon:CheckCircle2,name:'累计完成',value:`${s.handled} 件`,ink:s.handled?'green':'dim'}]}/>
    <Legend><Key ink={s.queue?'blue':'dim'}>SCHED = {+!!s.queue}</Key><Key ink={s.active?'violet':'dim'}>RUN = {+!!s.active}</Key>
      <Key ink="dim">通知总数 {s.queue+s.handled+s.active}</Key></Legend>
  </Board>
}

export function Waiters(){
  const [s,set]=useState(initialCompletion)
  const branches=([s.a,s.b] as const).map((status,i)=>({
    name:`等待者 ${i?'B':'A'}`,value:({new:'未到达',passed:'已通过',waiting:'排队中'})[status],
    icon:{new:MousePointer2,waiting:Timer,passed:CheckCircle2}[status],
    ink:({new:'dim',passed:'green',waiting:'amber'} as const)[status]
  }))
  return <Board goal="先发一次完成信号，再让两人依次等待。" outcome={s.all?'持续放行':`可消费 ${s.credits} 次`}
    note="假设唤醒后立即消费。complete 只提供一次通过机会，complete_all 也会放行后到者。重置等价于开始一场全新的实验。"
    controls={<Actions>
      <Act on={()=>set(t=>complete(t,'a'))} disabled={s.a!=='new'}>A 等待</Act>
      <Act on={()=>set(t=>complete(t,'b'))} disabled={s.b!=='new'}>B 等待</Act>
      <Act kind="action" on={()=>set(t=>complete(t,'one'))} disabled={s.all}>complete</Act>
      <Act on={()=>set(t=>complete(t,'all'))} disabled={s.all}>complete_all</Act>
      <Reset on={()=>set(initialCompletion)}/>
    </Actions>}>
    <Fork root={{name:'完成量',value:s.all?'全部通过':s.first?`队首 ${s.first.toUpperCase()}`:`余额 ${s.credits}`,icon:s.all?Bell:s.first?LockKeyhole:ClipboardList}} branches={branches}/>
  </Board>
}
