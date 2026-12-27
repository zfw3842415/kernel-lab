import {useState} from 'react'
import {ArrowDown,ArrowRight,Bell,BellOff,Check,Network,Plus} from 'lucide-react'
import {packets,poll,emptyRing,capacity,queued} from './napi'
import {Caption,Metrics,Stage,Limits,win} from './shared'
import {Scale} from '../components/Inputs'
import './receive.css'

const slots=Array.from({length:capacity},(_,i)=>i)
const rad=(v:number)=>2*Math.PI*v/capacity
export default function Receive(){
  const [state,set]=useState(emptyRing)
  const [size,batch]=useState(8),[budget,limit]=useState(3)
  const [old,since]=useState(emptyRing)
  const s=state
  function update(action:'poll'|'push'){
    const next=action==='push'?packets(s,size):poll(s,budget)
    since(s);set(next);win('napi',next.won)
  }
  function reset(){set(emptyRing());since(emptyRing());batch(8);limit(3)}
  const key=s.arrived+'~'+s.polls
  return <>
    <Stage name="NAPI · 单个接收队列" reset={reset}>
      <Metrics items={[[ '中断次数',s.irqs,'amber'],['轮询次数',s.polls,'blue'],['已接收处理',s.rx,'green'],['环满丢包',s.dropped,s.dropped?'red':'green']]}/>
      <div className="wb-panel">
        <div className="rx-stage">
          <div className="rx-ring" role="img" aria-label={'接收环内 '+s.size+' 个包，读指针 '+s.head+'，写指针 '+(s.head+s.size)%capacity}>
            <div className="rx-center">
              <Network size={23}/><strong key={s.size}>{s.size}<small>/16</small></strong>
              <span>待处理</span>
            </div>
            <div className="rx-pointer" style={{rotate:s.rx*360/capacity+'deg'}}><i/></div>
            {slots.map(i=>{
              const added=!queued(old,i)&&queued(s,i)
              const removed=queued(old,i)&&!queued(s,i)
              const delay=added?(capacity+i-old.head-old.size)%capacity:removed?(capacity+i-old.head)%capacity:0
              return <span className="rx-slot" data-fill={queued(s,i)} data-head={s.head===i} key={i} style={{left:50+42*Math.sin(rad(i))+'%',top:50-42*Math.cos(rad(i))+'%'}}>
                <span key={Number(queued(s,i))} data-enter={added?'in':removed?'out':undefined} style={{animationDelay:delay*34+'ms'}}>{i}</span>
              </span>
            })}
          </div>
          <div className="rx-phases">
            <div data-on={s.last==='push'} data-tone="blue">
              <span><Network size={18}/></span><div><b>设备接收</b><small>总到达 {s.arrived}　写入点 {(s.head+s.size)%capacity}</small></div>
            </div>
            <ArrowDown size={16}/>
            <div data-on={!s.scheduled} data-tone="amber">
              <span>{s.scheduled?<BellOff size={18}/>:<Bell size={18}/>}</span><div><b>中断{s.scheduled?'已屏蔽':'已开启'}</b><small>{s.scheduled?'新包只进入接收环':'等待下一批到达'}</small></div>
            </div>
            <ArrowDown size={16}/>
            <div data-on={s.scheduled} data-tone="green">
              <span>{s.scheduled?<ArrowRight size={19}/>:<Check size={19}/>}</span><div><b>{s.scheduled?'等待轮询':'轮询空闲'}</b><small>{s.last==='poll'?'本轮返回 '+s.returned+'　':'当前预算 '+budget+'　'}消费点 {s.head}</small></div>
            </div>
          </div>
        </div>
        <Caption tone={s.dropped>old.dropped?'red':'green'} key={key}>{s.note}</Caption>
      </div>
      <div className="rx-actions">
        <div><Scale label="每批到达量" value={size} min={1} max={24} onChange={batch} unit=" 包"/>
          <button className="kl-btn" onClick={()=>update('push')}><Plus size={18}/>注入 {size} 个包</button></div>
        <div><Scale label="接收预算" value={budget} min={0} max={16} onChange={limit} unit=" 包"/>
          <button className="kl-btn secondary" disabled={!s.scheduled} onClick={()=>update('poll')}>轮询一次<ArrowRight size={18}/></button></div>
      </div>
    </Stage>
    <div className="rx-sum"><h3>包数核对</h3>
      <p>{s.arrived} 到达 = {s.rx} 已处理 + {s.size} 在环内 + {s.dropped} 已丢弃</p>
      <div>{s.arrived>0&&<><i style={{width:100*s.rx/s.arrived+'%'}}/><i style={{width:100*s.size/s.arrived+'%'}}/><i style={{width:100*s.dropped/s.arrived+'%'}}/></>}</div>
    </div>
    <Limits>每包占一个描述符，读写位置从 0 起，蓝色表示有包。假设一次通知后中断被屏蔽，完成时成功重新开启。预算恰好用完且队列已空时，本例选择下一轮再完成。实际驱动也可在满足条件时完成并返回预算减一。此处省略中断合并、发送回收、GRO 及多队列并行。</Limits>
  </>
}
