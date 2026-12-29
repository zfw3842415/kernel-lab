import {useState,type CSSProperties} from 'react'
import {Archive,CheckCircle2,Cpu,HardDrive,Inbox,Timer} from 'lucide-react'
import {seq} from './core'
import {assignPool,dirtyStats,parallelJobs,resizePool,scan,wakeRace} from './pressure'
import {Axes,Board,Chain,Fork,Key,Legend,Modes,Pick,Scale,Tiles} from './kit'

export function HeadOfLine(){
  const [both,setBoth]=useState(0),[a,setA]=useState(80),[b,setB]=useState(10)
  const r=parallelJobs(a,b,!!both)
  return <Board goal="旧 pdflush 推演。为两块盘增加一名工作者。" outcome={`B 等 ${r.start} ms · 整批 ${r.total} ms`}
    note={`两个请求同时到达，假设工作者阻塞到自己的请求完成。B 在第 ${r.end} ms 结束。这里观察排队，现代异步提交并不要求每笔请求占住一名工作者。`}
    controls={<>
      <Scale label="盘 A 服务时间" min={20} max={100} step={5} unit=" ms" value={a} onChange={setA}/>
      <Scale label="盘 B 服务时间" min={5} max={40} step={5} unit=" ms" value={b} onChange={setB}/>
      <Modes label="工作者人数" items={['一人','两人']} value={both} set={setBoth}/>
    </>}>
    <Axes limit={140} unit="ms" guide={r.total} rows={[
      {title:'盘 A',value:`${a} ms`,bands:[[0,a,'blue']],points:[[a,'blue']]},
      {title:'盘 B',value:`${r.end} ms`,bands:[[0,r.start,'amber'],[r.start,r.end,'green']],points:[[r.end,'green']]}
    ]}/>
    <Legend><Key ink="blue">A 工作</Key><Key ink="amber">B 排队</Key><Key ink="green">B 工作</Key></Legend>
  </Board>
}

export function PoolSize(){
  const [workers,setWorkers]=useState(3),[ms,setMs]=useState(1200),[mode,setMode]=useState(0)
  const r=resizePool(workers,ms,!mode)
  return <Board goal="历史线程池。比较短尖峰与持续紧张。" outcome={`${r.size} 人 → ${r.next} 人`}
    note="把旧 pdflush 的一次检查简化为持续超过 1 秒才尝试调整一名，最少 2 人、最多 8 人。实际还要满足空闲链表和线程状态等条件。"
    controls={<>
      <Scale label="检查前人数" min={2} max={8} value={workers} onChange={setWorkers}/>
      <Scale label="状态持续" min={100} max={2000} step={100} unit=" ms" value={ms} onChange={setMs}/>
      <Pick label="观察状态" items={['一直无人空闲','持续有多余空闲者']} value={mode} set={setMode}/>
    </>}>
    <Tiles cols={4} items={seq(8).map(i=>{
      const add=i>=r.size&&i<r.next,remove=i<r.size&&i>=r.next,keep=i<r.size
      return {text:i<Math.max(r.size,r.next)?<Cpu size={21} aria-hidden/>:'·',sub:add?'新增':remove?'退出':keep?`W${i+1}`:'空位',
        ink:add?'green':remove?'amber':keep?'blue':'dim'}
    })}/>
    <Legend><Key ink={r.delta?'green':'dim'}>{r.delta?'通过简化检查':ms<=1000?'持续时间尚短':mode?'已在下限':'达到上限'}</Key></Legend>
  </Board>
}

export function Wakeup(){
  const [safe,setSafe]=useState(1),[early,setEarly]=useState(1)
  const r=wakeRace(!!safe,!!early)
  return <Board goal="旧工作者睡前登记。找出会覆盖唤醒的交错。" outcome={r.lost?'工作已到 · 唤醒丢失':'工作者可运行'} ink={r.lost?'red':'green'}
    note={r.lost?'先暴露空闲记录，又在被唤醒后强行标记睡眠。如果没有条件复查，已有工作仍可能被搁置。':
      '早到指提交者在刚能看到空闲记录时派活，晚到指工作者让出 CPU 后才派活。安全顺序还依赖锁、内存顺序和条件检查。'}
    controls={<>
      <Pick label="工作者协议" items={['先入表，后标记睡眠','先标记睡眠，后入表']} value={safe} set={setSafe}/>
      <Modes label="派活时刻" items={['晚到','早到']} value={early} set={setEarly}/>
    </>}>
    <div className="ak-race">
      {r.order.map((action,i)=>{
        const send=action==='派活唤醒'
        return <div key={action} data-ak={send?'violet':r.lost&&action==='标记睡眠'?'red':'blue'} style={{'--slot':i,'--col':i%2,'--row':Math.floor(i/2)} as CSSProperties}>
          <small>{i+1}</small><span>{send?'提交者':'工作者'}</span><b>{action}</b>
        </div>
      })}
    </div>
    <Legend><Key ink="violet">派活改变状态</Key><Key ink={r.lost?'red':'green'}>{r.lost?'被后写覆盖':'可领取已发布工作'}</Key></Legend>
  </Board>
}

export function Workers(){
  const [count,setCount]=useState(1),[order,setOrder]=useState(0),[stage,setStage]=useState(0)
  const rows=assignPool(count,!!order,stage)
  const total=rows.filter(r=>r.worker).length
  return <Board goal="旧空闲池。交换甲乙顺序，再观察设备完成数。" outcome={`派发 ${total} · 完成 ${stage===2?total:0}`}
    note="两名提交者在锁内依次取走空闲记录。这里让分配成功的任务同步推进，未领取者需要重试。阶段切换不会把同一份空闲记录再分一次。"
    controls={<>
      <Scale label="可用工作者" min={0} max={2} value={count} onChange={setCount}/>
      <Modes label="竞争顺序" items={['甲先','乙先']} value={order} set={setOrder}/>
      <Pick label="观察时刻" items={['刚派发','已提交 I/O','设备已确认']} value={stage} set={setStage}/>
    </>}>
    <Fork root={{name:'初始空闲池',value:`${count} 个名额`,icon:Inbox}}
      branches={rows.map(r=>({name:r.worker?`${r.name} → W${r.worker}`:`${r.name} · 无名额`,value:r.state,
        icon:!r.worker?Timer:[Archive,HardDrive,CheckCircle2][stage],ink:!r.worker?'dim':stage===2?'green':'violet'}))}/>
  </Board>
}

export function AgeScan(){
  const [at,setAt]=useState(2),[age,setAge]=useState(30),[interval,setInterval]=useState(5)
  const r=scan(at,age,interval)
  return <Board goal="先把变脏时刻调到第 5 秒，再调到第 6 秒，比较额外等待时间。" outcome={`最早在 ${r.chosen} s 符合`}
    note={`检查从 0 秒起每 ${interval} 秒发生一次。到龄后还等 ${r.extra} 秒才碰上检查。实际回写有其他触发来源，符合年龄也不代表已经写完。`}
    controls={<>
      <Scale label="变脏时刻" min={0} max={10} value={at} onChange={setAt} unit=" s"/>
      <Scale label="年龄要求" min={5} max={30} value={age} onChange={setAge} unit=" s"/>
      <Scale label="检查间隔" min={4} max={10} value={interval} onChange={setInterval} unit=" s"/>
    </>}>
    <Axes limit={50} unit="s" guide={r.ready} rows={[
      {title:'积累年龄',value:`${r.ready} s`,bands:[[at,r.ready,'amber']],points:[[at,'amber']]},
      {title:'周期检查',value:`${r.chosen} s`,points:seq(Math.floor(50/interval)).map(i=>[(i+1)*interval,(i+1)*interval===r.chosen?'green':'dim'])},
      {title:'额外等待',value:`${r.extra} s`,bands:[[r.ready,r.chosen,'violet']],points:[[r.chosen,'green']]}
    ]}/>
    <Legend><Key ink="amber">到龄 {r.ready} s</Key><Key ink="green">首次符合 {r.chosen} s</Key></Legend>
  </Board>
}

export function DirtyStats(){
  const [sent,setSent]=useState(64),[done,setDone]=useState(0)
  const r=dirtyStats(96*256,sent*256,done*256)
  return <Board goal="先把「已提交」调到 0，再调回 64 MiB。完成量仍为零，Dirty 去了哪里？" outcome={`仍待完成 ${r.dirty+r.pending} MiB`}
    note={`每格 8 MiB，基础页按 4 KiB 算。nr_dirty 为 ${r.dirty*256} 页，nr_writeback 为 ${r.pending*256} 页。只跟踪这批 96 MiB，不考虑再次写脏。`}
    controls={<>
      <Scale label="已提交" min={0} max={96} step={8} value={sent} onChange={n=>{setSent(n);setDone(Math.min(done,n))}} unit=" MiB"/>
      <Scale label="其中已完成" min={0} max={Math.max(8,sent)} step={8} value={done} onChange={setDone} disabled={!sent} unit=" MiB"/>
    </>}>
    <Chain nodes={[
      {name:'Dirty',value:`${r.dirty} MiB`,ink:r.dirty?'amber':'dim'},
      {name:'Writeback',value:`${r.pending} MiB`,ink:r.pending?'blue':'dim'},
      {name:'已完成',value:`${r.clean} MiB`,ink:r.clean?'green':'dim'}
    ]}/>
    <Tiles cols={6} compact items={seq(12).map(i=>({text:i*8<done?'✓':i*8<sent?'→':'D',ink:i*8<done?'green':i*8<sent?'blue':'amber'}))}/>
  </Board>
}
