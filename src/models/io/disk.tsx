import { useState } from 'react'
import {
  Act, Box, Caption, Chip, Commands, Dial, Lab, Legend, Pick, Pop, Sheet, Txt,
  Wire, mark, range, type Hue,
} from './shared'

export const layouts=[
  [0,1,2,3,4,5],
  [0,1,6,7,3,4],
  [0,1,null,null,2,3],
]
export function runs(map:(number|null)[]){
  let n=0
  return map.map((to,i)=>{
    if(to===null)return null
    const before=map[i-1]
    if(before==null||before+1!==to)n++
    return n
  })
}
export function Extents(){
  const [layout,setLayout]=useState(1),[index,setIndex]=useState(2)
  const map=layouts[layout], ids=runs(map), count=Math.max(...ids.map(n=>n??0))
  const colors:Hue[]=['idle','blue','green','violet']
  const to=map[index]
  return <Lab task="保留六个逻辑块，改变物理排列。" result={count+' 段 · '+(to===null?'读出全零':'物理块 '+(100+to))}
    hue={to===null?'amber':'green'}
    note="两块只有在逻辑与物理位置上都相邻，才可能合成同一连续段。图中忽略记录长度限制等因素。稀疏区间没有物理映射，后续内容即使在盘上相邻，也要另起一段。"
    controls={<>
      <Pick label="磁盘布局" names={['顺排','分散','文件有洞']} value={layout} set={setLayout}/>
      <Dial label="查找逻辑块" hi={5} value={index} set={setIndex}/>
    </>}>
    <Sheet desc={'逻辑块 '+index+(to===null?' 是洞':' 对应物理块 '+(100+to))+'，文件合计 '+count+' 段'} h={166}>
      <Txt x={8} y={11} align="start" c="idle" bold>文件中的顺序</Txt>
      <Txt x={8} y={153} align="start" c="idle" bold>磁盘块号</Txt>
      {map.map((t,i)=>t===null?null:<Wire key={i} a={[35+58*i,56]} b={[26+44*t,105]} vertical
        c={colors[ids[i]??0]} off={index!==i} dots/>)}
      {map.map((t,i)=><Chip key={i} x={35+58*i} y={40} label={t===null?'洞 '+i:i} w={51}
        c={colors[ids[i]??0]} edge={index===i} dash={t===null}/>)}
      {range(8).map(i=><Chip key={i} x={26+44*i} y={120} label={100+i} w={40} c={colors[ids[map.indexOf(i)]??0]} edge={i===to} mono/>)}
    </Sheet>
    <Legend items={range(count).map(i=>[colors[i+1],'连续段 '+(i+1)])}/>
  </Lab>
}

export function ext2Route(n:number,blockKiB:number){
  const width=blockKiB*256
  if(n<12)return [n]
  n-=12
  if(n<width)return [12,n]
  n-=width
  if(n<width*width)return [13,Math.floor(n/width),n%width]
  n-=width*width
  if(n>=width**3)throw new RangeError('block beyond indirect tree')
  return [14,Math.floor(n/(width*width)),Math.floor(n/width)%width,n%width]
}
export function Indirect(){
  const [b,setB]=useState(1), [n,setN]=useState(1036)
  const kb=b?4:1, width=kb*256
  const marks=[11,12,width+12,width*width+width+12]
  const path=ext2Route(n,kb), depth=path.length-1
  const max=marks[3]+width+1
  function size(v:number){
    const slots=v?1024:256
    setB(v)
    setN(Math.min(n,12+slots+slots**2+slots+1))
  }
  const xs=range(path.length+1).map(i=>36+i*288/path.length)
  return <Lab task="从二次间接首块退一块，再前进一块。寻址要查几个槽位？"
    result={['直接','一次间接','二次间接','三次间接'][depth]+' · '+path.length+' 个槽位'}
    note={'每个索引块容纳 '+kb+' × 1024 ÷ 4 = '+width+' 个指针。前 12 块直达，此后依次跨过 '+width+' 块和 '+width**2+' 块。这里只算寻址结构，不预测设备读取次数。'}
    controls={<>
      <Pick label="文件系统块大小" names={['1 KiB','4 KiB']} value={b} set={size}/>
      <Dial label="逻辑块号" value={n} set={setN} hi={max}/>
      <Commands label="跳到边界">
        {marks.map((v,i)=><Act key={i} run={()=>setN(v)}>{['直接末块','一次首块','二次首块','三次首块'][i]}</Act>)}
        <Act run={()=>setN(n-1)} disabled={n===0}>−1</Act><Act main run={()=>setN(n+1)} disabled={n===max}>+1</Act>
      </Commands>
    </>}>
    <Sheet desc={'逻辑块 '+n+' 的指针槽位依次是 '+path.join('、')} h={144}>
      <Txt x={5} y={13} align="start" c="idle" bold>inode 的 15 个槽位</Txt>
      {range(15).map(i=><Box x={7+23.3*i} y={30} w={19} h={19} r={5} key={i}
        c={i===path[0]?'blue':i<12?'idle':'violet'} solid={i===path[0]}/>)}
      <Wire a={[16+23.3*path[0],51]} b={[36,85]} vertical dots/>
      {path.map((_,i)=><Wire key={i} a={[xs[i]+30,109]} b={[xs[i+1]-31,109]} c="green" dots/>)}
      <g key={depth}>
        {path.map((v,i)=><Pop delay={80*i} key={i}><Chip x={xs[i]} y={109} small={i?'索引 '+i:'inode'}
          label={v} w={63} c={i?'violet':'blue'} mono edge/></Pop>)}
      </g>
      <Chip x={324} y={109} w={63} c="green" label="数据" edge/>
    </Sheet>
    <Caption>从 0 编号，依次查找槽位 {path.join(' → ')}。</Caption>
  </Lab>
}

export function recovery(stop:number,ordered:boolean){
  const commit=stop>=1, atHome=Math.max(0,stop-1)
  const restored=commit?3-atHome:0
  return {commit,atHome,restored,orderedData:ordered&&commit}
}
export function Journal(){
  const [stop,setStop]=useState(2), [mode,setMode]=useState(0)
  const {commit,atHome,restored,orderedData}=recovery(stop,!mode)
  const result=!commit?'未提交 · 不恢复新名':restored?'重放补齐 '+restored+' 处':'已全部写回'
  return <Lab task="调整断电位置，让恢复恰好补上一处元数据。" result={result} hue={commit?'green':'amber'}
    note={!commit?'日志里即使已经能看到新记录，没有有效提交也不能据此重放。这里假定新事务尚未修改任何原位元数据。':orderedData?'假设新文件在 ordered 模式下创建，相关新分配块的数据先于提交落盘。这里只统计重放后发生改变的位置，实际可能重放已写回的记录。':'writeback 对正文的顺序约束较弱。即使元数据恢复完整，也无法只凭这个提交推断新正文一定落盘。'}
    controls={<>
      <Dial label="断电时点" value={stop} hi={4} set={setStop} format={k=>k?'已提交，原位 '+(k-1)+'/3':'提交之前'}/>
      <Pick label="数据策略" value={mode} names={['ordered','writeback']} set={setMode}/>
    </>}>
    <Sheet desc={result+'，'+(orderedData?'相关数据已先行落盘':'此处无法确认正文持久性')} h={167}>
      {['目录','inode','位图'].map((label,i)=>{
        const x=133+i*86, home=i<atHome
        return <g key={i}>
          <Txt x={x} y={13} bold>{label}</Txt>
          <Wire a={[x,60]} b={[x,101]} vertical c={mark(commit&&!home,'green')} dots/>
          <Chip x={x} y={45} label={commit?'已提交':'无提交'} w={80} c={commit?'violet':'amber'}/>
          <Pop key={result+i}><Chip x={x} y={116} w={80} label={home?'已写回':commit?'补写':'旧值'} c={home?'blue':commit?'green':'idle'} edge={!home&&commit}/></Pop>
        </g>
      })}
      <Txt x={39} y={45} bold>日志</Txt>
      <Txt x={39} y={116} bold>原位</Txt>
      <Txt x={180} y={154} c={orderedData?'green':'amber'}>正文 · {orderedData?'相关新块已先写入':'仅据提交状态无法确定'}</Txt>
    </Sheet>
  </Lab>
}
