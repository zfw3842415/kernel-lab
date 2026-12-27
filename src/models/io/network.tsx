import { useState } from 'react'
import {
  Act, Box, Caption, Chip, Commands, Dial, Dot, Lab, Legend, Path, Pick,
  Pop, Reset, Sheet, Txt, Wire, mark, range, type Hue,
} from './shared'

const destinations=['192.0.2.41','192.0.2.187','203.0.113.7']
const routes=['192.0.2.128/25','192.0.2.0/24','0.0.0.0/0']
export function route(ip:string,special:boolean){
  const local=ip.startsWith('192.0.2.')
  if(local&&special&&Number(ip.split('.')[3])>=128)return {index:0,hop:'192.0.2.1'}
  return local?{index:1,hop:ip}:{index:2,hop:'192.0.2.254'}
}
export function NextHop(){
  const [index,setIndex]=useState(1),[special,setSpecial]=useState(1)
  const ip=destinations[index], match=route(ip,!!special)
  const toGateway=match.hop!==ip
  return <Lab task="固定目标 .187，撤掉更具体的 /25 路由。" result={'交给 '+match.hop} hue="green"
    note={'假设单一路由表、同一以太网出口，选匹配前缀最长的一项。'+(toGateway?'查询网关的链路地址，帧发给网关。':'直连路由命中，查询目标自己的链路地址。')+'本例不做地址转换，IP 目的地址仍为 '+ip+'。'}
    controls={<>
      <Pick label="目标地址" names={['本段 .41','本段 .187','外网段 .7']} value={index} set={setIndex}/>
      <Pick label="经 .1 的 /25 路由" names={['撤掉','保留']} value={special} set={setSpecial}/>
    </>}>
    <Sheet desc={'去往 '+ip+'，命中 '+routes[match.index]+'，下一跳 '+match.hop} h={166}>
      {routes.map((label,i)=>{
        const selected=i===match.index, y=28+i*55
        return <g key={label}>
          <Wire a={[148,y]} b={[216,y]} c={mark(selected)} dots/>
          <Chip x={76} y={y} w={145} label={!i&&!special?'未安装':label} mono c={mark(selected,'blue')} edge={selected}/>
          <Chip x={286} y={y} w={138} label={['网关 .1','目标自己','网关 .254'][i]}
            small={['指定网关','直连链路','默认路由'][i]} c={mark(selected)} edge={selected}/>
        </g>
      })}
      <Dot x={182} y={28+match.index*55} label="→" c="green" r={14}/>
    </Sheet>
    <Caption>IP 目标 {ip}，本机 192.0.2.10/24。</Caption>
  </Lab>
}

export function lengths(data:number,v6:boolean,mtu:number){
  const udp=data+8, ip=udp+(v6?40:20)
  const pad=Math.max(0,46-ip)
  return {udp,ip,pad,frame:14+ip+pad,fit:ip<=mtu}
}
export function Encap(){
  const [data,setData]=useState(1472), [version,setVersion]=useState(0),[mtu,setMtu]=useState(1)
  const limit=mtu?1500:1280
  const packet=lengths(data,!!version,limit)
  const sizes=[packet.frame,packet.ip,packet.udp,data]
  const colors:Hue[]=[packet.fit?'green':'amber','violet','blue','green']
  const labels=['以太网','IP','UDP','正文']
  return <Lab task="在 MTU 1500 下将 1472 B 的 UDP 正文切换到 IPv6。"
    result={packet.fit?'单帧 '+packet.frame+' B':'IP 超限 '+(packet.ip-limit)+' B'} hue={packet.fit?'green':'amber'}
    note={'假定没有 IP 选项、扩展头或 VLAN。以太网统计含 14 B 首部与必要的 '+packet.pad+' B 填充，不含 FCS。'+(packet.fit?'MTU 约束 IP 包，网帧可以比它长。':'此处帧长仅为未拆分的需求值。需要缩小负载或按协议处理超限情况。')}
    controls={<>
      <Dial label="UDP 正文" hi={1500} value={data} set={setData} unit=" B"/>
      <Pick label="IP 版本" names={['IPv4','IPv6']} value={version} set={setVersion}/>
      <Pick label="出口 MTU" names={['1280','1500']} value={mtu} set={setMtu}/>
      <Commands label="试用边界数据">
        <Act run={()=>setData(1)}>最小示例</Act><Act main run={()=>setData(limit-(version?48:28))}>恰好装满</Act>
        <Act run={()=>setData(limit-(version?48:28)+1)}>多 1 B</Act>
      </Commands>
    </>}>
    <Sheet desc={labels.map((l,i)=>l+' '+sizes[i]+' 字节').join('，')} h={175}>
      {labels.map((label,i)=><g key={label}>
        <Box x={5+39*i} y={6+32*i} w={350-49*i} h={163-42*i} r={17} c={colors[i]} edge/>
        <Txt x={18+39*i} y={22+32*i} align="start" c={colors[i]} bold>{label} {i===0?'+14':i===1?version?'+40':'+20':i===2?'+8':''}</Txt>
        <Pop key={sizes[i]}><Txt x={341-i*10} y={22+32*i} align="end" mono c={colors[i]} bold>{sizes[i]} B</Txt></Pop>
      </g>)}
    </Sheet>
    <Caption>嵌套框表示封装关系，宽度不按字节比例。</Caption>
  </Lab>
}

type Pending={accepted:number[];pending:number[];message:string}
const ports=[41500,41501,41502]
const initial:Pending={accepted:[],pending:[],message:'监听 fd 3'}
export function acceptAction(queue:Pending,event:'new'|'accept'):Pending{
  const {pending,accepted}=queue
  if(event==='new'){
    const port=ports[pending.length+accepted.length]
    return !port?queue:{accepted,pending:[...pending,port],message:'就绪 · '+port}
  }
  if(!pending.length)return {...queue,message:'暂无连接 · EAGAIN'}
  return {accepted:[...accepted,pending[0]],pending:pending.slice(1),message:'新 fd '+(accepted.length+4)+' ↔ '+pending[0]}
}
export function Accept(){
  const [q,setQ]=useState(initial)
  return <Lab task="先让两个连接就绪，再连续调用三次 accept。" result={q.message} hue={q.message.includes('EAGAIN')?'amber':'blue'}
    note="假定同一客户端使用不同源端口，服务器地址和端口相同。这里只画已经完成握手的队列，按入队顺序接受。非阻塞监听描述符留在原处，已接受的连接各获一个新描述符。"
    controls={<Commands label="模拟非阻塞监听">
      <Act run={()=>setQ(v=>acceptAction(v,'new'))} disabled={q.pending.length+q.accepted.length===3}>新连接就绪</Act>
      <Act main run={()=>setQ(v=>acceptAction(v,'accept'))}>accept</Act>
      <Reset run={()=>setQ(initial)}/>
    </Commands>}>
    <Sheet desc={'监听 fd 3，等待接受 '+q.pending.length+' 个，已接受 '+q.accepted.length+' 个'} h={181}>
      <Chip x={58} y={36} w={109} label="fd 3" small="监听 8200" edge/>
      <Path d="M115 36H139" c="blue" dots/>
      <Box x={140} y={11} w={214} h={49} c="blue" edge dash/>
      <Txt x={245} y={76} c="idle">待接受 {q.pending.length} / 3</Txt>
      {range(3).map(i=><Box key={i} x={6+119*i} y={89} h={80} w={110}
        c={mark(i<q.accepted.length)} dash={i>=q.accepted.length} edge/>)}
      {range(3).map(i=><Txt key={i} x={61+119*i} y={106} c={mark(i<q.accepted.length)} bold>
        {i<q.accepted.length?'fd '+(i+4):'空'}
      </Txt>)}
      {ports.map((p,i)=>{
        const accepted=q.accepted.indexOf(p), waiting=q.pending.indexOf(p)
        if(accepted<0&&waiting<0)return null
        return <Chip key={p} x={waiting<0?61+119*i:177+70*waiting} y={waiting<0?142:36} label={p} mono w={62} c={waiting<0?'green':'blue'} edge/>
      })}
    </Sheet>
    <Legend items={[['blue','就绪队列'],['green','连接描述符'],['idle','空槽']]}/>
  </Lab>
}

export function demux(protocol:number,port:number){
  if(protocol===6)return port===8010?'连接甲':null
  if(protocol===17)return port===8010?'队列乙':port===8011?'队列丙':null
  return null
}
export function Dispatch(){
  const [transport,setTransport]=useState(1),[slot,setSlot]=useState(0)
  const protocol=transport?17:6, port=8010+slot, dest=demux(protocol,port)
  return <Lab task="保持端口 8010，仅改变 IP 首部中的协议号。" result={dest?'交给'+dest:'无匹配套接字'} hue={dest?'green':'amber'}
    note="假设目的为本机，数据校验通过，TCP 的其他连接字段也与既有连接相符。协议号先区分处理程序，端口再参与端点查找。UDP 和 TCP 可以使用相同的端口数字。"
    controls={<>
      <Pick label="IP 协议号" value={transport} set={setTransport} names={['6 · TCP','17 · UDP']}/>
      <Pick label="目的端口" value={slot} set={setSlot} names={['8010','8011','8012']}/>
    </>}>
    <Sheet desc={'协议号 '+protocol+'，端口 '+port+'，'+(dest||'查找失败')} h={170}>
      {[0,1].map(i=><g key={i}>
        <Wire a={[80,85]} b={[125,36+78*i]} off={i!==transport} dots/>
        <Chip x={160} y={36+78*i} w={73} label={i?'UDP':'TCP'} small={i?'17':'6'} c={mark(i===transport,'blue')}/>
      </g>)}
      {['连接甲','队列乙','队列丙'].map((name,i)=><g key={name}>
        <Wire a={[198,i===0?36:114]} b={[248,28+i*57]} c={mark(name===dest)} dots/>
        <Chip x={302} y={28+i*57} w={109} label={name} small={i===2?'8011':'8010'} c={mark(name===dest)} edge={name===dest}/>
      </g>)}
      <Chip x={42} y={85} w={77} label="IPv4" small="本机地址"/>
      {!dest&&<Pop><Txt x={160} y={154} bold c="amber">端口未命中</Txt></Pop>}
    </Sheet>
  </Lab>
}

export function namespaceBind(same:boolean,samePort:boolean){
  return {ok:!(same&&samePort),peer:same?'甲':samePort?'乙':'无监听'}
}
export function Loopback(){
  const [space,setSpace]=useState(0), [different,setDifferent]=useState(0)
  const {ok,peer}=namespaceBind(!space,!different)
  const y=space?116:56
  return <Lab task="让两个服务都使用 127.0.0.1:8080。" result={ok?'两个监听都成功':'乙 · EADDRINUSE'} hue={ok?'green':'amber'}
    note="假设甲已监听，使用同一地址族和协议，回环启用，未启用端口复用。探针始终从乙所在的命名空间访问本地 8080。换到另一个网络命名空间后，这个地址不再指向甲的回环接口。"
    controls={<>
      <Pick label="乙使用的网络命名空间" value={space} names={['跟甲共享','独立']} set={setSpace}/>
      <Pick label="乙请求的端口" value={different} names={['8080','8081']} set={setDifferent}/>
    </>}>
    <Sheet desc={'两个网络空间'+(space?'相互独立':'合并使用')+'，乙侧探针访问 8080 得到 '+peer} h={166}>
      <Box x={5} y={6} w={350} h={space?70:154} r={22} c="blue" edge/>
      {space===1&&<Box x={5} y={85} w={350} h={76} r={22} c="violet" edge/>}
      <Txt x={20} y={28} align="start" c="blue" bold>空间 A</Txt>
      {space===1&&<Txt x={20} y={107} align="start" c="violet" bold>空间 B</Txt>}
      <Path d={space?peer==='无监听'?'M148 120H182':'M148 120H222':'M149 55H222'} c={peer==='无监听'?'amber':'green'} dots/>
      {peer==='无监听'&&<Txt x={193} y={120} c="amber" bold size={22}>×</Txt>}
      <Chip x={117} y={y} w={83} label="探针" small="lo:8080" c="green" edge/>
      <Chip x={276} y={43} w={119} label="甲 · 8080" small="监听" c="blue" edge={peer==='甲'}/>
      <Chip x={276} y={121} w={119} label={'乙 · '+(different?'8081':'8080')} small={ok?'监听':'端口冲突'} c={ok?'violet':'amber'} edge={peer==='乙'}/>
    </Sheet>
    <Caption>乙侧探针访问 127.0.0.1:8080 → {peer==='无监听'?peer:'服务'+peer}。</Caption>
  </Lab>
}
