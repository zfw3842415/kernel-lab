import { useState } from 'react'
import {
  Act, Box, Caption, Chip, Commands, Dial, Lab, Legend, Path, Pick,
  Pop, Reset, Sheet, Txt, Wire, mark, range, type Hue,
} from './shared'

export function sendWindow(rwnd:number,cwnd:number,flight:number){
  const limit=Math.min(rwnd,cwnd)
  return {limit,available:Math.max(0,limit-flight),bound:rwnd===cwnd?'双重限制':rwnd<cwnd?'接收窗口':'拥塞窗口'}
}
export function Window(){
  const [rwnd,setRwnd]=useState(7), [cwnd,setCwnd]=useState(5), [flight,setFlight]=useState(4)
  const {available,bound}=sendWindow(rwnd,cwnd,flight)
  const span=(n:number)=>n*100+' B'
  return <Lab task="让在途量不变，仅调大接收窗口。还能多发吗？"
    result={bound+' · 可再发 '+span(available)} hue={available?'green':'amber'}
    note={'假设累计确认位置固定，已经发出 '+span(flight)+' 尚未确认。可新增量取两个窗口的较小值，减去在途量，最少为零。图中不计重传、应用供给、发送节奏和零窗口探测。'}
    controls={<>
      <Dial label="接收窗口 rwnd" value={rwnd} hi={10} set={setRwnd} format={span}/>
      <Dial label="拥塞窗口 cwnd" value={cwnd} lo={1} hi={10} set={setCwnd} format={span}/>
      <Dial label="已在途" value={flight} hi={10} set={setFlight} format={span}/>
      <Commands label="尝试窗口边界">
        <Act run={()=>setRwnd(0)}>接收窗口归零</Act>
        <Act main run={()=>setRwnd(10)}>接收窗口开满</Act>
        <Reset run={()=>{setRwnd(7);setCwnd(5);setFlight(4)}}/>
      </Commands>
    </>}>
    <Sheet desc={'接收窗口 '+span(rwnd)+'，拥塞窗口 '+span(cwnd)+'，在途 '+span(flight)+'，可新发 '+span(available)} h={149}>
      {[rwnd,cwnd].map((n,i)=>{
        const c=i?'violet':'blue'
        return <g key={i}>
          <Txt x={4} y={20+40*i} c={c} bold align="start" mono>{i?'cwnd':'rwnd'}</Txt>
          {range(10).map(j=><Box key={j} x={52+j*30} y={6+40*i} w={27} h={27} c={mark(j<n,c)} edge={j<n}/>)}
          <Box x={48+n*30} y={3+40*i} w={3} h={33} solid c={c}/>
        </g>
      })}
      <Txt x={4} y={111} bold align="start">发送</Txt>
      {range(10).map(i=>{
        const c=i<flight?'amber':i<flight+available?'green':'idle'
        return <g key={i}>
          <Box x={52+i*30} y={96} w={27} h={30} c={c} edge={c!=='idle'}/>
          <Pop key={c}><Txt x={65+i*30} y={111} c={c} bold>{c==='amber'?'在':c==='green'?'+':'–'}</Txt></Pop>
        </g>
      })}
      <Txt x={52} y={140} size={13} c="idle" align="start">累计 ACK</Txt>
      <Txt x={350} y={140} size={13} c="idle" align="end">+1000 B</Txt>
    </Sheet>
    <Legend items={[['amber','已在途'],['green','可新发'],['idle','窗口外']]}/>
    <Caption>每格代表 100 B，左端从累计 ACK 指向的字节起算。</Caption>
  </Lab>
}

type BufferState={bytes:string;ended:boolean;last:string;method:number}
const full:BufferState={bytes:'spring',ended:false,last:'等待操作',method:-1}
export function receive(state:BufferState,n:number,method:number):BufferState{
  const data=state.bytes.slice(0,n)
  return {...state,method,bytes:method===2?state.bytes:state.bytes.slice(n),
    last:data?'“'+data+'” · '+data.length+' B':state.ended?'0 B · EOF':'EAGAIN'}
}
export function Receive(){
  const [s,set]=useState(full), [n,setN]=useState(2)
  const run=(m:number)=>set(v=>receive(v,n,m))
  return <Lab task="在副本上预览，再读原描述符，比较剩余字节。" result={s.last} hue={s.last==='EAGAIN'?'amber':'blue'}
    note="fd 9 由 fd 8 复制。两条路径最终读取同一条非阻塞流。MSG_PEEK 预览不前移读位置。对端结束发送后，已经排队的字节仍可读取，直到队列变空。"
    controls={<>
      <Dial label="请求字节" value={n} set={setN} lo={1} hi={5} unit=" B"/>
      <Commands label="通过不同接口接收">
        <Act main run={()=>run(2)}>9 · PEEK</Act><Act run={()=>run(0)}>8 · read</Act>
        <Act run={()=>run(1)}>9 · recv</Act><Act run={()=>set(v=>({...v,ended:true,last:'已收到 FIN',method:-1}))} disabled={s.ended}>对端结束发送</Act>
        <Reset run={()=>{set(full);setN(2)}}/>
      </Commands>
    </>}>
    <Sheet desc={'fd 8、9 引用同一套接字，队列 '+(s.bytes||'空')+'，对端'+(s.ended?'结束发送':'可发送')} h={163}>
      {[0,1].map(i=><g key={i}>
        <Wire a={[64,25+i*57]} b={[102,54]} off={i?s.method<=0:s.method!==0} dots/>
        <Chip x={34} y={25+i*57} w={60} label={'fd '+(8+i)} c={mark(i?s.method>0:s.method===0,'blue')}/>
      </g>)}
      <Chip x={139} y={54} w={73} label="file" small="共享"/>
      <Wire a={[176,54]} b={[195,54]} c="blue"/>
      <Chip x={229} y={54} w={70} label="socket" c="violet" mono/>
      <Wire a={[265,54]} b={[287,54]} c="violet"/>
      <Chip x={320} y={54} w={66} label="sock" mono c="green"/>
      <Path d="M320 72V131H262" c="green" dots/>
      {range(6).map(i=><Box x={6+i*43} y={112} w={38} h={39} key={i}/>)}
      {s.bytes.split('').map((v,i)=><Chip key={v} x={25+i*43} y={131} label={v} w={38} h={39}
        c={i<n?'green':'blue'} edge={i<n} mono size={19}/>)}
    </Sheet>
    <Caption>{s.ended?'已收到 FIN':'对端仍在线'}，队首在左，剩余 {s.bytes.length} B。</Caption>
  </Lab>
}

export type Envelope={seq:number;body:string;intr?:boolean;error?:boolean}
export function mail(mode:number):Envelope[]{
  return [
    {seq:73,body:'lo'},
    {seq:0,body:'通知'},
    {seq:72,body:'旧包'},
    {seq:73,body:'ACK'},
    {seq:73,body:'lab0',intr:mode===1},
    {seq:73,body:'DONE',error:mode===2},
  ]
}
export function collect(messages:Envelope[],seq:number){
  const rows:string[]=[]
  let interrupted=false, status='等待完成'
  for(const msg of messages){
    if(msg.seq!==seq)continue
    if(msg.intr)interrupted=true
    if(msg.error){status='结束出错';break}
    if(msg.body==='DONE'){status=interrupted?'需要重查':'可采用';break}
    if(msg.body!=='ACK')rows.push(msg.body)
  }
  return {rows,status,interrupted}
}
export function Netlink(){
  const [mode,setMode]=useState(1),[read,setRead]=useState(4)
  const messages=mail(mode), received=messages.slice(0,read)
  const r=collect(received,73)
  const c:Hue=r.status==='可采用'?'green':r.interrupted||r.status==='结束出错'?'amber':'blue'
  return <Lab task="收到成功 ACK 后继续读，找出导致清单作废的标志。" result={r.status+' · 暂存 '+r.rows.length+' 项'} hue={c}
    note={r.interrupted?'序号 73 的转储中已有消息带 DUMP_INTR。即便最终 DONE 返回成功，也不能据此采用该清单。应重新发起查询。':'假定已验证内核来源、消息长度与对齐。只收集序号 73 的数据消息，0 为本例的通知，72 属于旧请求。ACK 只表示确认，仍需核验 DONE 状态。'}
    controls={<>
      <Pick label="模拟响应" names={['完整','中途被打断','结束报错']} value={mode} set={v=>{setMode(v);setRead(0)}}/>
      <Commands label="处理消息">
        <Act main run={()=>setRead(read+1)} disabled={read===messages.length}>读下一条</Act>
        <Act run={()=>setRead(messages.length)} disabled={read===messages.length}>读完</Act><Act run={()=>setRead(0)}>重新查询</Act>
      </Commands>
    </>}>
    <Sheet desc={'处理 '+read+' 条，暂存 '+r.rows.join('、')+'，'+r.status} h={168}>
      {messages.map((m,i)=>{
        const x=31+i*59, received=i<read
        const hue:Hue=!received||m.seq!==73?'idle':m.intr||m.error?'amber':m.body==='ACK'?'violet':'green'
        return <g key={i}>
          <Chip x={x} y={28} w={55} label={m.body} small={'#'+m.seq} c={hue} size={14} mono edge={received} dash={m.seq!==73}/>
          {received&&<Wire a={[x,53]} b={[m.seq!==73?61:m.body==='ACK'||m.body==='DONE'?298:180,111]} vertical c={hue} dots/>}
          {(m.intr||m.error)&&received&&<Chip x={x} y={73} w={53} h={24} label={m.intr?'INTR':'错误'} c="amber" size={14}/>}
        </g>
      })}
      <Chip x={61} y={138} w={112} label="另行处理" small={received.filter(m=>m.seq!==73).length+' 条'} c="idle"/>
      <Chip x={180} y={138} w={112} label="暂存区" small={r.rows.join('、')||'空'} c="blue"/>
      <Chip x={298} y={138} w={111} label="控制消息" c={c} small={read===6?'ACK、DONE':read>=4?'ACK':'未读'}/>
    </Sheet>
    <Legend items={[['green','匹配'],['amber','异常'],['violet','成功确认'],['idle','其他或未读']]}/>
  </Lab>
}
