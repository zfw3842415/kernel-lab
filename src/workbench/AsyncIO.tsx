import {useId,useState} from 'react'
import {LayoutGroup,MotionConfig,motion} from 'motion/react'
import {ArrowDown,ArrowRight,Check,Plus} from 'lucide-react'
import {depth,ringStep,slot,startRing,type Flight,type RingOp} from './uring'
import {Caption,Limits,Stage,useQuiet,win} from './shared'
import './modern.css'

const positions=Array.from({length:depth},(_,i)=>i)
function Strip({name,head,tail,jobs,finish}:{name:string;head:number;tail:number;jobs:Flight[];finish?:(n:number)=>void}){
  const quiet=useQuiet()
  const completed=name==='完成队列'
  return <div className="ur-strip" data-tone={finish?'violet':completed?'green':'blue'}>
    <div className="wb-set"><h3>{name}</h3>{finish?<small>任选请求完成</small>:<code>head {head}　tail {tail}</code>}</div>
    <div className="ur-cells">
      {positions.map(i=>{
        const r=finish?jobs[i]:jobs.find((_,j)=>slot(head+j)===i)
        const cue=!finish&&[slot(head)===i?'H':'',slot(tail)===i?'T':''].join('')
        return <div key={i} className="ur-cell">
          {!finish&&<small>{i}<b>{cue}</b></small>}
          {r?<motion.div layoutId={quiet?undefined:'entry-'+r.seq} key={r.seq} className="ur-item"
            transition={{type:'spring',stiffness:310,damping:32,mass:.88}}>
            {finish?<button onClick={()=>finish(r.seq)} aria-label={'完成请求 '+r.seq}><b>#{r.seq}</b><span>完成 <Check size={13}/></span></button>:
            <div><b>#{r.seq}</b><span>{completed?r.bytes+' B':'+'+r.offset}</span></div>}
          </motion.div>:<i aria-hidden="true"/>}
        </div>
      })}
    </div>
  </div>
}
export default function AsyncIO(){
  const [s,set]=useState(startRing)
  const group=useId()
  function act(op:RingOp){
    const [next,goal]=ringStep(s,op)
    set(next)
    if(goal)win('uring',[goal])
  }
  const full=s.tail-s.cHead>=depth
  return <>
    <Stage name="io_uring · 双环队列" reset={()=>set(startRing())}>
      <MotionConfig reducedMotion="user"><LayoutGroup id={group}>
        <div className="wb-panel ur-board">
          <Strip name="提交队列" head={s.head} tail={s.tail} jobs={s.queue}/>
          <div className="ur-actions">
            <button className="kl-btn secondary small" onClick={()=>act({op:'prepare'})} disabled={full}><Plus size={16}/>{full?'请求已满':'准备读取'}</button>
            <button className="kl-btn small" onClick={()=>act({op:'submit'})} disabled={!s.queue.length}><ArrowDown size={16}/>提交 {s.queue.length} 项</button>
          </div>
          <Strip name="执行中" head={0} tail={0} jobs={s.running} finish={seq=>act({op:'finish',seq})}/>
          <Strip name="完成队列" head={s.cHead} tail={s.cTail} jobs={s.ready}/>
          <div className="ur-actions">
            <small>已取回 {s.cHead} 项</small>
            <button className="kl-btn small" disabled={!s.ready.length} onClick={()=>act({op:'consume'})}>取回一项<ArrowRight size={17}/></button>
          </div>
        </div>
      </LayoutGroup></MotionConfig>
      <Caption key={s.message}><b>{s.action}　</b>{s.message}</Caption>
    </Stage>
    <div className="modern-guide">
      <h3>怎样读这张图</h3>
      <p>每格上方标出槽号。H 指向下一项待消费的位置，T 指向下次写入的位置。两者落在同一格时，看计数的差才能区分空环和满环。槽号用计数与 3 按位与求得。</p>
      <p>蓝色条目里的加号表示文件偏移，紫色按钮决定完成顺序，绿色条目给出本次读取的字节数。编号对应应用填入的 <code>user_data</code>，它把完成结果与原始缓冲区关联起来。</p>
      <h3>为什么第三项只有 2048 B</h3>
      <p>文件共 10 KiB。三个独立请求从偏移 0、4096、8192 各读 4096 B。第三项碰到文件结尾，剩余字节不足 4096，第四项的起点则已超过文件末尾。第五项重新从偏移 0 开始，编号仍会递增。</p>
    </div>
    <Limits>这里固定四个槽位，应用最多保留四个未取回的请求。每个请求有独立缓冲区、独立文件偏移，成功产生一个完成项。模型把提交环和 SQE 的间接索引画在同一格，省略内存屏障、部分提交、链接请求、轮询、取消、多次完成和溢出处理。真实 CQE 的 res 也可能是负的错误码。</Limits>
  </>
}
