import {useState} from 'react'
import {Act, Actions, Cells, Demo, Equation, Hint, Lanes, Pick, Range, Tag, hex, seq, tone, type Piece} from './ui'
import {buddies, earlyMemory, invalidate, numa, pageOrder, slabUse, translate} from './physicalModel'

export function Pages() {
  const [size,setSize]=useState(12)
  const [mode,setMode]=useState(0)
  const page=mode?16:4
  const {needed,order,capacity,spare}=pageOrder(size,page)
  return <Demo goal="找出一次需要 5 页、却要申请 8 页的请求" done={needed===5&&capacity===8}
    outcome={order+' 阶 · '+capacity+' 页'} tip="每格是一个基本页。蓝色格写出了该页的有效 KiB，黄色是整页空余。右下读数也计入最后一个有效页内部的剩余空间。"
    controls={<><Range label="请求大小" value={size} min={1} max={32} set={setSize} unit=" KiB"/>
      <Pick label="基本页" value={mode} items={['4 KiB','16 KiB']} set={setMode}/></>}>
    <Cells label="伙伴块内各页" columns={Math.min(4,capacity)}
      items={seq(capacity).map(i=>[i<needed?String(Math.min(page,size-i*page)):'空',i<needed?'blue':'amber','页 '+i])}/>
    <Equation items={[['实际需要',needed+' 页'],['块容量',capacity*page+' KiB','violet'],['空余',spare+' KiB','amber']]}/>
  </Demo>
}

export function Placement() {
  const [policy,setPolicy]=useState(0)
  const [cpu,setCpu]=useState(0)
  const {nodes,local,remote}=numa(policy,cpu)
  return <Demo goal="让节点 1 上的计算线程全部访问本地页" done={cpu===1&&!remote}
    outcome={remote+' 页远端'}
    tip="假设两节点都有足够内存。首次写入选项重新放置 8 个页，计算线程迁移不会自动搬页。每个格子显示页号和实际所在节点。"
    controls={<>
      <Pick label="首次写入与策略" value={policy} set={setPolicy} items={['节点 0','节点 1','交错']}/>
      <Pick label="计算线程位置" value={cpu} set={setCpu} items={['节点 0','节点 1']}/>
    </>}>
    <Cells label="数组页面" columns={4} items={nodes.map((n,i)=>['P'+i,n===cpu?'green':'amber','N'+n+' · '+(n===cpu?'本地':'远端')])}/>
    <Hint><Tag hue="green">本地 {local}/8</Tag><Tag hue="amber">跨节点 {remote}/8</Tag></Hint>
  </Demo>
}

export function Translation() {
  const [vpn,setPage]=useState(2)
  const [offset,setOffset]=useState(64)
  const {high,low,pfn,virtual,physical}=translate(vpn,offset)
  return <Demo goal="选中二级索引 1、3，并检查32 字节偏移" done={high===1&&low===3&&offset===32}
    outcome={'PA '+hex(physical)}
    tip="微型页表每级 4 项，高、低各取两位索引。页帧号来自示意表，低 12 位偏移原样保留。试试只改偏移。"
    controls={<>
      <Range label="虚拟页号" value={vpn} max={15} set={setPage}/>
      <Range label="页内偏移" value={offset} max={128} step={8} unit=" B" set={setOffset}/>
    </>}>
    <div className="kc-tablepath">
      <div><span>第一级</span><Cells label="高位索引" active={[high]} items={seq(4).map(i=>[String(i),i===high?'blue':'grey'])}/></div>
      <div><span>第二级</span><Cells label="低位索引" active={[low]} items={seq(4).map(i=>[String(i),i===low?'violet':'grey'])}/></div>
    </div>
    <Hint><Tag>VA {hex(virtual)}</Tag> → <Tag hue="violet">PFN {hex(pfn)}</Tag> + 页内 {hex(offset)}</Hint>
  </Demo>
}

export function Boot() {
  const [size,setSize]=useState(4)
  const [order,setOrder]=useState(0)
  const alignment=[1,4,8][order]
  const {start,end,free}=earlyMemory(size,alignment)
  const allocation:Piece[]=start!==null&&end!==null?[[start,end,'元数据','green']]:[]
  return <Demo goal="在 [24,32) MiB 放入 8 MiB 元数据" done={start===24&&end===32}
    outcome={start===null?'无连续区间':free+' MiB 余量'} alert={start===null}
    tip="本模型从低地址寻找第一段可放下且对齐的空间。固件占用 [0,2)，内核占用 [8,20)。选择大请求，比较空闲总量与最大连续区间。"
    controls={<><Range label="所需空间" value={size} min={2} max={48} step={2} unit=" MiB" set={setSize}/>
      <Pick label="起点对齐" items={['1 MiB','4 MiB','8 MiB']} value={order} set={setOrder}/></>}>
    <Lanes max={64} markers={[8,20,32,48]} cursor={start??undefined} unit="MiB" tracks={[
      ['已占用',[[0,2,'固件','amber'],[8,20,'内核','violet']]],
      ['可选',[[2,8,'6','blue'],[20,64,'44 MiB','blue']]],
      ['新保留',allocation],
    ]}/>
    <Hint>对齐 {alignment} MiB<Tag hue={start===null?'red':'green'}>{start===null?'保留失败':'['+start+', '+end+') MiB'}</Tag></Hint>
  </Demo>
}

export function BuddyPairs() {
  const [order,setOrder]=useState(2)
  const [which,setWhich]=useState(1)
  const [other,setOther]=useState(2)
  const width=2**order
  const a=which*width,b=other*width
  const {match,adjacent,expected,upper}=buddies(a,b,order)
  return <Demo goal="选择两个相邻且同属一个父块的空闲块" done={match} outcome={match?'可合成 '+(order+1)+' 阶':'不能合并'}
    alert={!match&&adjacent}
    tip="点上排选第一个块，点下排选另一个。两个块都空闲且在同一区域。只看相邻会漏掉父块的对齐要求。"
    controls={<><Pick label="当前块阶数" value={order} set={setOrder} items={['0 阶','1 阶','2 阶']}/>
      <Actions><Act on={()=>{setWhich(1);setOther(2)}}>试试中间两块</Act></Actions></>}>
    <div className="kc-pairs">
      {[which,other].map((value,i)=><Cells key={i} label={i?'第二块':'第一块'} select={i?setOther:setWhich} active={[value]}
        items={seq(4).map(j=>[j*width+'–'+((j+1)*width-1),j!==value?'grey':!i?'blue':match?'green':'amber','页框'])}/>)}
      <div><span>父块 0</span><span>父块 1</span></div>
    </div>
    <Hint><Tag>{a} XOR {width} = {expected}</Tag>{match?'合并后起点 '+upper:which===other?'选到了同一块':adjacent?'相邻，但跨越父块':'两块不相邻'}</Hint>
  </Demo>
}

export function Slabs() {
  const [slotIndex,setSlot]=useState(0)
  const [live,setLive]=useState(36)
  const slot=slotIndex?128:96
  const {capacity,slabs,slack,reusable,tail}=slabUse(live,slot)
  return <Demo goal="把第二组调到刚好有一个活对象" done={live===capacity+1} outcome={slabs+' 组 · '+reusable+' 个空槽'}
    tip="每组只有 4096 字节，单个对象有效内容 72 字节。先填满第一组再启用第二组。虚线表示尚未申请，模型忽略额外元数据。"
    controls={<><Range label="活对象" min={1} max={64} value={live} set={setLive}/>
      <Pick label="每槽规格" items={['96 B','128 B']} value={slotIndex} set={setSlot}/></>}>
    <div className="kc-slabrow">{[0,1].map(group=><div key={group} data-unused={group>=slabs}>
      <b>组 {group+1} · {Math.max(0,Math.min(live-group*capacity,capacity))} / {capacity}</b>
      <div style={{gridTemplateColumns:'repeat('+(slotIndex?8:7)+',minmax(0,1fr))'}}>
        {seq(capacity).map(i=><i key={i} data-idle={group*capacity+i>=live} style={{...tone(group*capacity+i<live?(group?'violet':'blue'):'grey'),transitionDelay:i*4+'ms'}}/>)}
      </div>
    </div>)}</div>
    <Hint>每组页尾 {tail} B<Tag hue="violet">总非载荷 {slack} B</Tag> 含未使用槽位</Hint>
  </Demo>
}

export function Tlb() {
  const [count,setCount]=useState(4)
  const [mode,setMode]=useState(0)
  const {rangeCost,broadCost,cost,collateral}=invalidate(count,!!mode)
  return <Demo goal="撤销至少 10 页，并选出成本更低的刷新方式" done={count>=10 && cost===Math.min(rangeCost,broadCost)}
    outcome={'成本 '+cost}
    tip="每格代表已有的一条转换。逐页失效每条计 3，整体失效固定计 20，额外失去的有效条目每条重填计 2。成本是示意值。"
    controls={<><Range label="撤销映射页数" min={1} max={16} value={count} set={setCount}/>
      <Pick label="失效范围" value={mode} set={setMode} items={['逐页','整体']}/></>}>
    <Cells label="TLB 条目" columns={8} compact items={seq(16).map(i=>[String(i),i<count?'blue':mode?'amber':'green',i<count?'撤销':mode?'重填':'保留'])}/>
    <Equation items={[['逐页成本',String(rangeCost)],['整体成本',String(broadCost),'violet'],['额外失效',collateral+' 条','amber']]}/>
  </Demo>
}
