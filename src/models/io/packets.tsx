import { useState } from 'react'
import {
  Act, Box, Caption, Chip, Commands, Dial, Dot, Lab, Legend, Path, Pick, Pop,
  Reset, Sheet, Txt, mark, range, type Hue,
} from './shared'

const sizes=[8,20,14]
const headers=['UDP','IPv4','以太网']
const cols:Hue[]=['green','violet','amber']
export function skb(reserve:number,depth:number){
  const head=sizes.slice(0,depth).reduce((a,b)=>a+b,0)
  const data=reserve-head, tail=reserve+40
  return {data,tail,length:head+40,room:128-tail,canPush:depth<sizes.length&&data>=sizes[depth]}
}
export function Skb(){
  const [reserve,setReserve]=useState(42), [depth,setDepth]=useState(1)
  const {data,tail,length,room,canPush}=skb(reserve,depth)
  const blocked=depth<3&&!canPush
  const at=(n:number)=>14+n*2.59
  return <Lab task="凑齐三层首部，再把预留空间减少到 41 B 重试。"
    result={blocked?'下一层还差 '+(sizes[depth]-data)+' B':'data '+data+' · len '+length} hue={blocked?'amber':'green'}
    note={'线性、独占且可写的 128 B 数据区，正文固定为 40 B。调节预留量会重新分配示例，逐层加头或去头时正文不动。'+(blocked?'安全的调用方应先补足空间，此处禁用越界操作。':'尾部另有 '+room+' B，不能直接用来补足前部空间。')}
    controls={<>
      <Dial label="初始预留" lo={4} hi={88} value={reserve} unit=" B" set={v=>{setReserve(v);setDepth(0)}}/>
      <Commands label="改变首部边界">
        <Act main run={()=>setDepth(depth+1)} disabled={!canPush}>{depth<3?'加 '+headers[depth]+' 头':'首部已齐'}</Act>
        <Act run={()=>setDepth(depth-1)} disabled={!depth}>去一层头</Act>
        <Reset run={()=>{setReserve(42);setDepth(1)}}/>
      </Commands>
    </>}>
    <Sheet desc={'data 为 '+data+'，tail 为 '+tail+'，长 '+length+'，前余 '+data+'，后余 '+room} h={140}>
      <Box x={at(0)} y={50} w={128*2.59} h={44} r={8} c="idle" edge dash/>
      <Box x={at(reserve)} y={50} w={40*2.59} h={44} r={4} c="blue" edge/>
      <Txt x={at(reserve+20)} y={72} c="blue" bold>正文 40 B</Txt>
      {range(depth).map(i=><Pop key={i}>
        <Box x={at(skb(reserve,i+1).data)} y={50} w={2.59*sizes[i]} h={44} r={4} c={cols[i]} edge/>
        <Txt x={at(skb(reserve,i+1).data+sizes[i]/2)} y={72} c={cols[i]} bold mono>{sizes[i]}</Txt>
      </Pop>)}
      <Box x={at(data)-1.5} y={25} w={3} h={23} solid c={blocked?'red':'green'}/>
      <Box x={at(tail)-1.5} y={96} w={3} h={22} solid c="violet"/>
      <Txt x={Math.max(45,at(data))} y={11} c={blocked?'red':'green'} mono bold>data {data}</Txt>
      <Txt x={Math.min(315,at(tail))} y={129} c="violet" mono bold>tail {tail}</Txt>
    </Sheet>
    <Legend items={[['green','UDP 8 B'],['violet','IPv4 20 B'],['amber','以太网 14 B']]}/>
  </Lab>
}

export function pollPair(n:number,toOne:boolean,budget:number){
  const inputs=toOne?[n,0]:[Math.ceil(n/2),Math.floor(n/2)]
  return inputs.map(count=>({count,done:Math.min(count,budget),left:Math.max(0,count-budget)}))
}
export function Poll(){
  const [n,setN]=useState(14),[same,setSame]=useState(1), [budget,setBudget]=useState(8)
  const [q0,q1]=pollPair(n,!!same,budget)
  const left=q0.left+q1.left
  return <Lab task="保持每个队列的预算为 8，让本轮清空 14 个包。" result={'已收 '+(n-left)+' · 待收 '+left} hue={left?'amber':'green'}
    note={!budget?'预算为 0 时，本次轮询不能做 RX 工作。这里只展示接收路径。':'假设每个接收队列分别由一个 NAPI 实例轮询一次，两个流量相等的流可落在不同队列。预算不能跨队列借用。恰好收满预算时还需处理完成通知的边界。'}
    controls={<>
      <Dial label="到达总量" lo={2} hi={16} step={2} value={n} set={setN} unit=" 个"/>
      <Pick label="硬件分流结果" names={['均分两队','都到 Q0']} value={same} set={setSame}/>
      <Dial label="每次轮询的 RX 预算" value={budget} lo={0} hi={12} set={setBudget}/>
    </>}>
    <Sheet desc={'队列 0 已收 '+q0.done+'、剩 '+q0.left+'，队列 1 已收 '+q1.done+'、剩 '+q1.left} h={148}>
      {[q0,q1].map(({count,done,left},j)=>{
        const y=16+73*j
        return <g key={j}>
          <Txt x={6} y={y} c="blue" bold align="start" mono>Q{j}</Txt>
          <Txt x={50} y={y} align="start" c="green">已收 {done}</Txt>
          <Txt x={347} y={y} align="end" c={left?'amber':'idle'}>剩 {left}</Txt>
          {range(16).map(i=><g key={i}>
            <Box x={13+21*i} y={y+17} w={17} h={25} r={6} c={i>=count?'idle':i>=done?'amber':'green'} edge={i<count}/>
            {i<count&&<Pop key={'done'+(i<done)} delay={i*24}>
              <Txt x={21.5+21*i} y={y+29} c={i<done?'green':'amber'} bold>{i<done?'✓':'·'}</Txt>
            </Pop>}
          </g>)}
          <Box x={9+budget*21} y={y+12} w={3} h={35} c="blue" solid/>
        </g>
      })}
    </Sheet>
    <Legend items={[['blue','各队预算线'],['green','已处理'],['amber','待处理'],['idle','空槽']]}/>
  </Lab>
}

export function ipPath(direction:number,ttl:number,enabled:boolean){
  if(direction===0)return {path:['pre','in'],status:'本地接收',ttl}
  if(direction===2)return {path:['out','post'],status:'本机发出',ttl}
  if(!enabled)return {path:['pre'],status:'禁止转发',ttl:null}
  if(ttl<=1)return {path:['pre'],status:'TTL 耗尽',ttl:null}
  return {path:['pre','fwd','post'],status:'转发成功',ttl:ttl-1}
}
export function Hooks(){
  const [direction,setDirection]=useState(1),[ttl,setTtl]=useState(1),[enabled,setEnabled]=useState(1)
  const out=ipPath(direction,ttl,!!enabled)
  const has=(v:string)=>out.path.includes(v)
  const stopped=out.ttl===null
  return <Lab task="TTL 为 1 时，比较本地交付、转发和本机发出。"
    result={out.status+(stopped?'':' · TTL '+out.ttl)} hue={stopped?'amber':'green'}
    note="普通 IPv4 单播示意，假设路由可用，钩子没有额外拦截。蓝色是进入路径，绿色标出实际交付或出口。只有替其他主机转发才扣减 TTL。本机发送单独经过 OUTPUT。"
    controls={<>
      <Pick label="包的方向" names={['发给本机','经过本机','本机发出']} value={direction} set={setDirection}/>
      <Dial label="初始 TTL" lo={1} hi={8} value={ttl} set={setTtl}/>
      <Pick label="IPv4 转发" names={['关闭','开启']} value={enabled} set={setEnabled}/>
    </>}>
    <Sheet desc={out.status+'，经过 '+out.path.join('、')} h={187}>
      <Path d="M3 84H35" c={mark(has('pre'),'blue')} dots/>
      <Path d="M111 84H137" c={mark(has('pre'),'blue')} dots/>
      <Path d="M154 66V25H209" c={mark(has('in'))} dots/>
      <Path d="M173 84H198" c={mark(has('fwd'))} dots/>
      <Path d="M269 84H307V119" c={mark(has('fwd'))} dots/>
      <Path d="M86 152H130" c={mark(has('out'),'blue')} dots/>
      <Path d="M222 152H266" c={mark(has('out'))} dots/>
      <Path d="M307 163V182H353" c={mark(has('post'))} dots/>
      <Chip x={72} y={84} w={87} label="PRE" c={mark(has('pre'),'blue')} mono/>
      <Dot x={154} y={84} r={20} label={stopped?'×':'R'} c={stopped?'red':mark(has('pre'),'blue')}/>
      <Chip x={257} y={25} w={99} label="INPUT" small="本机上层" mono c={mark(has('in'))}/>
      <Chip x={234} y={84} w={80} label="FORWARD" size={14} c={mark(has('fwd'))} mono/>
      <Chip x={46} y={152} w={82} label="本机上层" c={mark(has('out'),'blue')}/>
      <Chip x={175} y={152} w={94} label="OUTPUT" c={mark(has('out'),'blue')} mono/>
      <Chip x={308} y={141} w={85} label="POST" small="发往链路" c={mark(has('post'))} mono/>
    </Sheet>
    <Caption>PRE 和 POST 分别表示路由前、离开前的钩子。{stopped?'× 表示包在此停止转发。':'R 表示路由判断点。'}</Caption>
  </Lab>
}
