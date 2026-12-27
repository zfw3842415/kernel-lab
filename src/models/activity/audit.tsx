import {useState} from 'react'
import {activity,auditGroups,auditMatch,records,recordsQueue} from './pressure'
import {Axes,Board,Key,Legend,Modes,Pick,Scale} from './kit'
import type {Ink} from './kit'

export function Groups(){
  const [mode,setMode]=useState(1)
  const r=auditGroups(mode)
  const palette:Ink[]=['blue','violet','green']
  return <Board goal="找到不会把两个来源拼成同一事件的分组方式。" outcome={`6 条记录 → ${r.groups.length} 组`} ink={mode===2?'green':'amber'}
    note={mode===2?'本组合成记录来自两台主机各自的一次启动，时间戳都为 12.500。即使序号相同，B 的 SYSCALL 也不能用 A 的 PATH 补全。':
      '六条记录的时间戳都是 12.500。每个合成事件有一条 SYSCALL。如果一组出现多条 SYSCALL，检查是否漏掉了来源或序号。'}
    controls={<Pick label="按哪些字段分组" items={['时间','时间与序号','主机、时间与序号']} value={mode} set={setMode}/>}>
    <div className="ak-records">
      {records.map((record,i)=>{
        const group=r.assignments[i]
        const rank=r.assignments.filter((n,j)=>n<group||(n===group&&j<i)).length
        return <div key={i} data-ak={palette[group]} style={{top:`${rank*100/6}%`,left:`${group*5}%`}}>
          <span>{record.host} · {record.serial}</span>
          <b>{record.type}</b><small>组 {1+group}</small>
        </div>
      })}
    </div>
    <Legend>{r.groups.map((g,i)=><Key key={g} ink={palette[i]}>组 {i+1} · {r.assignments.filter(k=>k===i).length} 条</Key>)}</Legend>
  </Board>
}

export function Conditions(){
  const [user,setUser]=useState(1),[call,setCall]=useState(1),[status,setStatus]=useState(0)
  const rows=auditMatch(!!user,!!call,!!status)
  const ids=activity.filter((_,i)=>rows[i].every(Boolean)).map(r=>r.id)
  return <Board goal="只留下登录者 1001 打开文件失败的记录。" outcome={`命中 ${ids.join('、')}`}
    note="离线合成样本。开启的三列条件须同时满足，橙格表示该项不符。返回值为负表示这里的调用失败，非负文件描述符表示打开成功。"
    controls={<>
      <Modes label="登录身份" items={['全部身份','1001']} value={user} set={setUser}/>
      <Modes label="调用名" items={['全部调用','openat']} value={call} set={setCall}/>
      <Modes label="返回结果" items={['全部结果','失败']} value={status} set={setStatus}/>
    </>}>
    <div className="ak-filter">
      <div><span>行</span><span>auid</span><span>调用</span><span>返回</span><span>选中</span></div>
      {activity.map((r,i)=>{
        const ok=rows[i].every(Boolean)
        return <div key={r.id}><b>{r.id}</b>
          {[r.auid,r.call,r.rc].map((value,j)=><span key={j} data-ak={!rows[i][j]?'amber':[user,call,status][j]?'green':'dim'}>{value}</span>)}
          <b data-ak={ok?'green':'dim'}>{ok?'✓':'–'}</b>
        </div>
      })}
    </div>
  </Board>
}

export function AuditQueue(){
  const [rate,setRate]=useState(90),[cap,setCap]=useState(90)
  const rows=recordsQueue(rate,cap)
  const received=rows.reduce((sum,b)=>sum+b.consumed,0),excess=rows.reduce((sum,b)=>sum+b.excess,0)
  return <Board goal="用每轮 90 条处理能力，求不溢出的最小余量。" outcome={`积压 ${rows[2].queued} · 溢出 ${excess} 条`} ink={excess?'amber':'green'}
    note={`三轮新增 120、120、30 条。模型先消费，再把剩余记录放进有限队列。累计处理 ${received} 条。真实队列满时的行为取决于配置，溢出量不能当作事件丢失数。`}
    controls={<>
      <Scale label="每轮处理能力" min={30} max={150} step={10} value={rate} onChange={setRate} unit=" 条"/>
      <Scale label="轮末可存积压" min={0} max={180} step={10} value={cap} onChange={setCap} unit=" 条"/>
    </>}>
    <Axes limit={240} unit="条" rows={rows.map(b=>({
      title:`第 ${b.batch} 轮`,value:`余 ${b.queued}`,
      bands:[[0,b.consumed,'green'],[b.consumed,b.consumed+b.queued,'blue'],[b.consumed+b.queued,b.arrive+b.start,'amber']]
    }))}/>
    <Legend><Key ink="green">已处理</Key><Key ink="blue">转下轮</Key><Key ink="amber">无法存入</Key></Legend>
  </Board>
}
