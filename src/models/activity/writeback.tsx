import {useState} from 'react'
import {File,FolderSync,HardDrive} from 'lucide-react'
import {seq} from './core'
import {ageBudget,congestion,freshQueue,inodeStep,levels,paths,pressure,spindle,syncCost,syncEntries,syncMask,syncOptions,syncTarget} from './pressure'
import {Act,Actions,Axes,Board,Fork,Key,Legend,Modes,Pick,Plot,Reset,Scale,Tiles} from './kit'

export function Budget(){
  const [age,setAge]=useState(30),[limit,setLimit]=useState(6)
  const r=ageBudget(age,limit)
  return <Board goal="扩大预算，让所有到龄的页都能入选。" outcome={`选中 ${r.used} 页 · 剩余预算 ${r.left} 页`}
    note="按 A、B、C 的年龄顺序处理，允许把一个文件拆到多轮。本例把预算设为硬上限，真实回写会受批次粒度和后端条件影响。"
    controls={<>
      <Scale label="年龄门槛" min={0} max={50} unit=" s" value={age} onChange={setAge}/>
      <Scale label="本轮预算" min={1} max={13} unit=" 页" value={limit} onChange={setLimit}/>
    </>}>
    <div className="ak-files">{r.batch.map(f=><div key={f.name}><span>{f.name} · {f.age} s</span>
      <Tiles cols={5} compact items={seq(f.pages).map(i=>({text:i<f.take?'✓':f.eligible?'待':'·',ink:i<f.take?'green':f.eligible?'amber':'dim'}))}/>
      <b>{f.take}/{f.pages}</b>
    </div>)}</div>
    <Legend><Key ink="green">本轮</Key><Key ink="amber">预算不足</Key><Key ink="dim">未到龄</Key></Legend>
  </Board>
}

export function Filesystem(){
  const [file,setFile]=useState(0),[method,setMethod]=useState(0)
  const r=syncTarget(file)
  const included=method===0?r.targets:paths.map((_,i)=>i===file)
  return <Board goal="从不同挂载入口发起同步，观察哪些路径一起亮起。" outcome={method?`目标文件 ${paths[file][0]}`:`文件系统 ${r.selected}`}
    note="/view 是 X 的另一个挂载入口，三个路径指向不同文件。syncfs 按文件系统选取，fsync 只要求同步传入文件，底层也可能附带提交别的事务。"
    controls={<>
      <Pick label="文件描述符指向" items={paths.map(([p])=>p)} value={file} set={setFile}/>
      <Modes label="同步范围" items={['syncfs','fsync']} value={method} set={setMethod}/>
    </>}>
    <Fork root={{name:method?'fsync(fd)':'syncfs(fd)',value:paths[file][0],icon:FolderSync}}
      branches={paths.map(([p,sb],i)=>({name:`文件系统 ${sb}`,value:p,icon:File,ink:included[i]?'green':'dim'}))}/>
    <Legend><Key ink="green">目标内 {included.filter(Boolean).length} 个示例文件</Key><Key ink="dim">范围外</Key></Legend>
  </Board>
}

export function InodeList(){
  const [limit,setLimit]=useState(3),[q,setQ]=useState(freshQueue)
  const total=q.reduce((sum,f)=>sum+f.pages,0)
  return <Board goal="先交付大文件的一部分，再让小文件得到机会。" outcome={`队列剩 ${total} 页`}
    note="教学队列把每次未写完的对象排到末尾。A 新写一页时会合并到原记录，已离队则重新加入。这里只计提交，不推断设备已经完成。"
    controls={<>
      <Scale label="每次最多提交" min={1} max={8} unit=" 页" value={limit} onChange={setLimit}/>
      <Actions>
        <Act kind="action" disabled={!q.length} on={()=>setQ(t=>inodeStep(t,limit))}>{q.length?`处理 ${q[0].name}`:'队列已空'}</Act>
        <Act on={()=>setQ(t=>inodeStep(t,limit,true))}>A 再写 1 页</Act><Reset on={()=>{setQ(freshQueue);setLimit(3)}}/>
      </Actions>
    </>}>
    <div className="ak-queue">
      {q.map((f,i)=><div key={f.name} data-ak={i===0?'blue':f.retry?'amber':'violet'} style={{left:`${i*100/3}%`}}>
        <small>{i===0?'队首':f.retry?'再排队':'待处理'}</small>
        <b>{f.name}</b><span>{f.pages} 页</span></div>)}
      {!q.length&&<span>所有记录都已出队</span>}
    </div>
    <Legend><Key ink="blue">{q.length?`下一次取 ${Math.min(q[0].pages,limit)} 页`:'无待提交页'}</Key>
      <Key ink="amber">等待续写 {q.filter(x=>x.retry).length} 个对象</Key></Legend>
  </Board>
}

export function Hysteresis(){
  const [off,setOff]=useState(4),[pos,setPos]=useState(6)
  const series=levels.slice(0,pos)
  const r=congestion(series,off),single=congestion(series,7)
  return <Board goal="旧拥塞模型。把解除线调到 7，再降回 4，比较状态切换次数。" outcome={`状态切换 ${r.edges} 次`} ink={r.blocked?'amber':'green'}
    note={`到 8 就进入拥塞，降到 ${off} 或更低才解除。相同占用数可对应不同状态。若每次回落到 7 都解除，当前会切换 ${single.edges} 次。`}
    controls={<>
      <Scale label="解除线" min={3} max={7} value={off} onChange={setOff}/>
      <Scale label="观察到第几个样本" min={1} max={levels.length} value={pos} onChange={setPos}/>
    </>}>
    <div className="ak-hysteresis" aria-label="占用数和拥塞状态">
      <i className="ak-enter"/><i className="ak-exit" style={{bottom:`${off*10}%`}}/>
      {levels.map((n,i)=><div key={i} data-ak={i>=pos?'dim':r.flags[i]?'amber':'green'} style={{height:`${n*10}%`}}>
        <b>{n}</b><span>{i>=pos?'·':r.flags[i]?'拥':'通'}</span>
      </div>)}
    </div>
    <Legend><Key ink="amber">进入 ≥ 8</Key><Key ink="green">解除 ≤ {off}</Key>
      <Key ink={r.blocked?'amber':'green'}>当前{r.blocked?'拥塞':'畅通'}</Key></Legend>
  </Board>
}

export function Throttle(){
  const [input,setInput]=useState(120),[output,setOutput]=useState(80),[cap,setCap]=useState(1)
  const r=pressure(input,output,!!cap)
  const peak=Math.max(300,(input-output)*10)
  return <Board goal="调高产生速率，比较限制写入前后的积压曲线。" outcome={r.first<0?'10 秒内未触线':`第 ${r.first} 秒首次达线`}
    note={`横轴为秒，纵轴为 MiB，橙线是 200 MiB 教学目标。末尾积压 ${r.backlog} MiB，推迟产生 ${r.delayed} MiB。模型每秒结算一次，实际节流会动态调整。`}
    controls={<>
      <Scale label="想要写入" min={40} max={160} step={10} unit=" MiB/s" value={input} onChange={setInput}/>
      <Scale label="设备能力" min={40} max={160} step={10} unit=" MiB/s" value={output} onChange={setOutput}/>
      <Modes label="超出目标后" items={['继续写','限制写入']} value={cap} set={setCap}/>
    </>}>
    <Plot line={r.line} max={peak} threshold={200} labels={['0','2','4','6','8','10 s']} ink={r.backlog>200?'red':'blue'}/>
    <Legend><Key ink="amber">200 MiB</Key><Key ink="blue">每秒净变化 {input-output>0?'+':''}{input-output} MiB（无约束）</Key></Legend>
  </Board>
}

export function DiskSleep(){
  const [at,setAt]=useState(10),[hold,setHold]=useState(4)
  const r=spindle(at,hold)
  return <Board goal="历史省电实验。把写入提前到磁盘仍在转的时刻。" outcome={`启动 ${r.extra?2:1} 次 · 旋转 ${r.active} s`}
    note={`第 2 秒读盘，若没有后续活动，盘会在第 ${2+hold} 秒先停转。同刻写入按重新启动算。只演示旧思路，今天 vm.laptop_mode 已忽略设置。`}
    controls={<>
      <Scale label="写入时刻" min={3} max={10} unit=" s" value={at} onChange={setAt}/>
      <Scale label="活动后保持旋转" min={1} max={6} unit=" s" value={hold} onChange={setHold}/>
    </>}>
    <Tiles cols={8} items={r.awake.map((on,i)=>({text:i,sub:i===2?'读':i===at?'写':on?'转':'停',marked:i===at,
      ink:i===2?'blue':i===at?'violet':on?'green':'dim'}))}/>
    <Legend><Key ink="blue">第 2 秒读</Key><Key ink="violet">第 {at} 秒写</Key><Key ink={r.extra?'amber':'green'}>{r.extra?'需要重启磁盘':'共用本次旋转'}</Key></Legend>
  </Board>
}

export function SyncScope(){
  const [method,setMethod]=useState(1),[goal,setGoal]=useState(2)
  const mask=syncMask(method),covered=!!mask[goal]
  return <Board goal="选一个目标，找到刚好覆盖它的最小请求范围。" outcome={covered?'请求覆盖目标':'目标在请求范围外'} ink={covered?'green':'amber'}
    note="已有文件位于 X，映射为共享可写，指定范围小于文件。仅考虑完成时要求同步的内容，fdatasync 仍需必要元数据。实际工作量可能更大。"
    controls={<>
      <Pick label="想要同步的内容" items={syncEntries} value={goal} set={setGoal}/>
      <Pick label="调用" items={syncOptions} value={method} set={setMethod}/>
    </>}>
    <div className="ak-scope">
      {syncEntries.map((entry,i)=><div key={entry} data-ak={mask[i]?'green':'dim'} data-focus={i===goal||undefined}>
        <span>{i===goal?'◎':'·'}</span><span>{entry}</span><b>{mask[i]?'✓ 覆盖':'范围外'}</b>
      </div>)}
    </div>
  </Board>
}

export function SyncWait(){
  const [x,setX]=useState(12),[y,setY]=useState(8),[mode,setMode]=useState(1)
  const r=syncCost(x,y,!!mode)
  return <Board goal="切换两种组织方式，比较总耗时和最后完成的路径。" outcome={`总计 ${r.total} ms · 节省 ${r.saved} ms`}
    note="每条路径先写数据再做元数据工作，X 和 Y 的后段分别固定为 3、4 ms。橙线是统一等待点。若设备或日志共享，实际并行度会受限。"
    controls={<>
      <Scale label="X 数据阶段" min={2} max={20} value={x} onChange={setX} unit=" ms"/>
      <Scale label="Y 数据阶段" min={2} max={20} value={y} onChange={setY} unit=" ms"/>
      <Pick label="组织方式" items={['等 X 完成再发 Y','两边先发起']} value={mode} set={setMode}/>
    </>}>
    <Axes limit={48} unit="ms" guide={r.total} rows={[
      {title:'后端 X',value:`${r.endX} ms`,bands:[[0,x,'blue'],[x,r.endX,'violet']],points:[[r.endX,'green']]},
      {title:'后端 Y',value:`${r.endY} ms`,bands:[[r.startY,r.startY+y,'blue'],[r.startY+y,r.endY,'violet']],points:[[r.endY,'green']]}
    ]}/>
    <Legend><Key ink="blue">数据</Key><Key ink="violet">元数据</Key>
      <Key ink="green"><HardDrive size={16} aria-hidden/>{r.endX===r.endY?'同时完成':`${r.endX>r.endY?'X':'Y'} 最后完成`}</Key></Legend>
  </Board>
}
