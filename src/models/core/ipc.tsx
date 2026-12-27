import {useState} from 'react'
import {Act, Actions, Cells, Demo, Equation, Hint, Links, Pick, Reset, Tag, seq, tone, type Hue, type Link, type Terminal} from './ui'
import {book, bookingOpen, exchange, freshQueue, newBooking, pipeStart, pipeTransfer, rcu, readers, slotPhases} from './ipcModel'

export function Tickets() {
  const [s,set]=useState(()=>newBooking())
  const total=s.confirmed.filter(Boolean).length
  const owner=s.seen.findIndex((v,i)=>v===1&&!s.confirmed[i])
  const settled=s.seen.every((v,i)=>v===0||s.confirmed[i])
  const state=(i:number)=>s.confirmed[i]?'预订成功':s.seen[i]===0?'没有余票':s.seen[i]===1?'读到 1':bookingOpen(s,i)?'尚未读取':'等待锁'
  const paths:Link[]=s.seen.flatMap((v,i)=>v===null?[]:[[i,0,total===2?'red':i?'violet':'blue',s.confirmed[i]] as Link])
  return <Demo goal="用同一把锁让两人都完成判断，且只预订成功一次" done={s.active&&settled&&total===1}
    outcome={'成功 '+total+' 次'} alert={total===2}
    tip={total===2?'两人都按旧值 1 提交。票数仍为零，成功次数却是 2。切换到加锁模式，再试同样的交错。':
      '先依次点 A 读取、B 读取，再让双方提交。加锁后读取和提交由同一人持锁，另一人要等到释放。切换方式会重置票数。'}
    controls={<>
      <Pick label="保护方式" items={['无锁','互斥锁']} value={Number(s.active)} set={n=>set(newBooking(!!n))}/>
      <Actions>{[0,1].map(i=><Act key={i} primary={i===0} disabled={!bookingOpen(s,i)} on={()=>set(book(s,i))}>
        {'AB'[i]+' '+(s.seen[i]===null?'读取':s.confirmed[i]||s.seen[i]===0?'完成':'提交')}
      </Act>)}<Reset on={()=>set(newBooking(s.active))}/></Actions>
    </>}>
    <Links label="两个线程竞争最后一张票" left={[[ '线程 A',state(0)],['线程 B',state(1),'violet']]}
      paths={paths} right={[[ '余票 '+s.left,s.active?(owner>=0?'持锁 '+ 'AB'[owner]:'锁空闲'):'无锁',total===2?'red':'green']]}/>
    <Hint>余票 + 成功数 = <Tag hue={s.left+total===1?'green':'red'}>{s.left+total}</Tag> 应保持为 1</Hint>
  </Demo>
}

export function Rcu() {
  const [s,set]=useState(readers)
  const waiting=Number(s.a===1)+Number(s.b===1)
  const canCollect=s.current===2&&!waiting&&!s.retired
  const versions:Terminal[]=[['旧配置 v1',s.retired?'已回收':s.current===1?'已发布':'等宽限期',s.retired?'grey':'blue'],
    ['新配置 v2',s.current===2?'已发布':'准备中',s.current===2?'green':'grey']]
  const paths:Link[]=[]
  const held:Terminal[]=[s.a,s.b].map((v,i)=>{
    if(v) paths.push([i,v-1,v===1?'blue':'green'])
    return ['读者 '+'AB'[i],v?'持有 v'+v:'读段外',!v?'grey':v===1?'blue':'green']
  })
  return <Demo goal="让 B 读着 v2，同时安全回收旧版本" done={s.concurrent}
    outcome={s.retired?'v1 已回收':s.current===1?'当前 v1':'旧读者 '+waiting+' 人'}
    tip={s.retired?(s.concurrent?'旧配置回收时，B 在读新版本，不属于必须先退出的旧读者。':'回收已完成。重置后，在回收之前先让 B 进入新读段。'):canCollect?'发布前的读者都已离开。这里把确认宽限期结束和清理并为一个动作，假设没有额外引用。':
      '初始 A 持有 v1。发布新版本后，已经进入读段的人仍读原版本。模拟读者退出和再次进入，对比两条引用。'}
    controls={<Actions>
      <Act primary disabled={s.current===2} on={()=>set(rcu(s,'publish'))}>发布 v2</Act>
      <Act on={()=>set(rcu(s,'a'))}>{s.a?'A 退出':'A 进入'}</Act>
      <Act on={()=>set(rcu(s,'b'))}>{s.b?'B 退出':'B 进入'}</Act>
      <Act disabled={!canCollect} on={()=>set(rcu(s,'collect'))}>确认宽限期并回收</Act>
      <Reset on={()=>set(readers)}/>
    </Actions>}>
    <Links label="读段仍在使用的配置版本" left={held} right={versions} paths={paths}/>
  </Demo>
}

export function Semaphore() {
  const [s,set]=useState(freshQueue)
  const writing=s.slots[s.tail]===1
  const reading=s.slots[s.head]===3
  const colors:Hue[]=['grey','violet','green','blue']
  const free=s.slots.filter(v=>!v).length
  const ready=s.slots.filter(v=>v===2).length
  return <Demo goal="让一个槽处于读取中，另一个已就绪" done={ready===1&&reading}
    outcome={ready+' 可读 · '+free+' 空闲'}
    tip="生产者先占空槽，写完才发布。消费者取到就绪许可，读完再归还空槽。模型按环形顺序取放，正在读写的槽暂时没有可用许可。"
    controls={<Actions>
      <Act primary disabled={s.slots[s.tail]>1} on={()=>set(exchange(s,true))}>{writing?'发布槽 '+s.tail:'申请空槽'}</Act>
      <Act disabled={s.slots[s.head]<2} on={()=>set(exchange(s,false))}>{reading?'读完归还':'取得记录'}</Act>
      <Reset on={()=>set(freshQueue)}/>
    </Actions>}>
    <div className="kc-slots">{s.slots.map((stage,i)=><div key={i} style={tone(colors[stage])}>
      <b>槽 {i}</b>
      <div className="kc-owner">
        {slotPhases.map((label,k)=><span key={label} className={stage===k?'is-current':''}>{label}</span>)}
        <i aria-hidden style={{left:stage*25+'%'}}/>
      </div>
    </div>)}</div>
    <Equation items={[['可用许可',String(free+ready),'green'],['读写中',String(2-free-ready),'violet'],['已消费',String(s.done)]]}/>
  </Demo>
}

export function Pipe() {
  const [s,set]=useState(pipeStart)
  return <Demo goal="读空管道，并让读端收到 EOF" done={s.result==='EOF'}
    outcome={s.result==='未读取'?'待读取':s.result==='等待读取'?'阻塞中':'读取 '+s.result}
    tip={s.waiting?'缓存已空，仍有写端引用。关闭最后的写端可让挂起的读取返回 EOF，补写数据也能唤醒它。':
      '初始两份写端引用，已有 AB 和 CD 两次写入。每次最多读取 3 字节。关闭写端后还要读尽缓存才能收到 EOF。'}
    controls={<Actions>
      <Act primary disabled={s.waiting||s.result==='EOF'} on={()=>set(pipeTransfer(s,'read'))}>读 3 B</Act>
      <Act disabled={!s.writers} on={()=>set(pipeTransfer(s,'close'))}>关闭一份写端</Act>
      <Act disabled={!s.writers||s.bytes.length>4} on={()=>set(pipeTransfer(s,'write'))}>补写 XY</Act>
      <Reset on={()=>set(pipeStart)}/>
    </Actions>}>
    <Hint><Tag hue={s.writers?'violet':'grey'}>写端引用 {s.writers}</Tag> 读端从左侧取出字节</Hint>
    <Cells label="管道内字节" items={seq(6).map(i=>[s.bytes[i]||'·',s.bytes[i]?i<3?'blue':'violet':'grey'])}/>
    <Hint>剩余 {s.bytes.length} B · 示意容量 6 B</Hint>
  </Demo>
}
