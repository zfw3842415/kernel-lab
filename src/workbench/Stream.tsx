import {useMemo,useState} from 'react'
import {ArrowDown,ArrowLeft,ArrowRight,Check,FastForward,Monitor,Server,Timer,WifiOff,X} from 'lucide-react'
import {wire,isn,segment,segments,type Message} from './tcp'
import {Playback} from '../components/Playback'
import {Segments} from '../components/Inputs'
import {Caption,Limits,Stage,win} from './shared'
import './stream.css'
const four=Array.from({length:segments},(_,i)=>i)
const detail=(m:Message)=>m.kind==='RTO'?'RTO 到期':m.kind+' · seq '+m.seq+(m.ack?' · ack '+m.ack:'')+(m.bytes?' · '+m.bytes+' B':'')+(m.lost?' · 丢失':'')
export default function Stream(){
  const [loss,drop]=useState(true),[at,move]=useState(0)
  const frames=useMemo(()=>wire(loss),[loss])
  function seek(i:number){move(i);win('tcp',frames[i].goals)}
  function begin(next:boolean){drop(next);move(0)}
  const f=frames[at],msg=f.message
  const direction=msg?.src??'client'
  return <>
    <Stage name="TCP · 单向传输 400 字节" reset={()=>begin(true)}>
      <Segments label="线路条件" options={[[ 'reliable','无丢包'],['loss','丢弃第 2 段']]} value={loss?'loss':'reliable'} onChange={s=>begin(s==='loss')}/>
      <Playback at={at} last={frames.length-1} label="报文" seek={seek} describe={i=>i?detail(frames[i].message!):'开始'} control={String(loss)} ms={2180}/>
      <div className="wb-panel tcp-main">
        <div className="tcp-ends">
          <div><Monitor size={21}/><b>客户端</b><small key={f.left}>{f.left}</small></div>
          <div><Server size={21}/><b>服务端</b><small key={f.right}>{f.right}</small></div>
        </div>
        <div key={'flight-'+at} data-side={direction} data-lost={msg?.lost} data-wait={msg?.kind==='RTO'} className="tcp-flight">
          <span>{!msg?'等待握手':msg.kind==='RTO'?<><Timer size={19}/>等待超时</>:detail(msg)}</span>
          <div data-step-motion="packet">{msg&&msg.kind!=='RTO'&&<>
            <i/>{msg.lost?<WifiOff size={20}/>:direction==='client'?<ArrowRight size={23}/>:<ArrowLeft size={23}/>}
          </>}</div>
        </div>
        <div className="wb-set"><h3>接收端字节流</h3><small>发送方已知 ACK　<b>{at>=2?f.ack:'—'}</b></small></div>
        <div className="tcp-window">{four.map(i=>{
          const arrived=f.received.includes(i)
          const ack=f.ack>=isn+1+(i+1)*segment
          const state=ack?'ack':arrived?'received':i<f.sent?'lost':'none'
          return <div key={i} data-part={state}>
            <small>{isn+1+i*segment}</small>
            <div key={state}>{ack?<Check size={18}/>:arrived?<ArrowDown size={18}/>:state==='lost'?<X size={18}/>:<span>{i+1}</span>}</div>
            <span>{ack?'已确认':arrived?'已收到':state==='lost'?'缺失':'未发送'}</span>
          </div>
        })}</div>
        <Caption key={'caption-'+at} tone={msg?.lost?'red':direction==='server'?'green':'blue'}>{msg?.detail??'初始序列号分别为 1000 与 7000。按播放或逐步推进，检查两个 SYN 如何改变后续序列号。'}</Caption>
      </div>
    </Stage>
    <div className="wb-actions">
      <button className="kl-btn" onClick={()=>seek(Math.min(at+1,frames.length-1))} disabled={at===frames.length-1}>推进报文<ArrowRight size={17}/></button>
      <button className="kl-btn secondary" onClick={()=>seek(3)}>完成握手</button>
      <button className="kl-btn secondary" onClick={()=>seek(frames.length-1)}><FastForward size={16}/>看到结束</button>
    </div>
    <div className="wb-set"><h3>连接时序</h3><small>选择一行回看该时刻</small></div>
    <div className="tcp-record">{frames.slice(1).map((frame,j)=>{
      const m=frame.message!,i=j+1
      return <button key={i} data-past={i<=at} data-side={m.src} data-lost={m.lost} aria-current={at===i?'step':undefined} onClick={()=>seek(i)}>
        <small>{String(i).padStart(2,'0')}</small>
        <span>{m.src==='client'?'客户':'服务'}</span>
        <div>{m.lost?<WifiOff size={17}/>:m.kind==='RTO'?<Timer size={19}/>:m.src==='client'?<ArrowRight size={22}/>:<ArrowLeft size={22}/>}</div>
        <code>{detail(m)}</code>
      </button>
    })}</div>
    <Limits>每段 100 字节，接收端暂存乱序段，立即发送累计确认。四段都能进入发送窗口。丢失第二段后仅有两次重复确认，本模型用 RTO 展示恢复，省略快速恢复、延迟 ACK、SACK、RACK 和拥塞窗口变化。动画速度与网络实际时延无关。</Limits>
  </>
}
