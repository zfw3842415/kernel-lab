import {useState} from 'react'
import {Database, FileText, PencilLine} from 'lucide-react'
import {Act, Actions, Cells, Chain, Demo, Equation, Hint, Lanes, Links, Pick, Range, Reset, Tag, hex, seq, type Link, type Terminal, type Track} from './ui'
import {allWritable, blankMap, fileAxis, indexedRegions, intact, layout, modifyMap, partialUnmap, permissions, rangeQuery, reversePage, touch} from './virtualModel'

export function Sparse() {
  const [visited,set]=useState<number[]>([])
  const [writes,count]=useState(0)
  const write=(i:number)=>{set(touch(visited,i));count(writes+1)}
  const reset=()=>{set([]);count(0)}
  return <Demo goal="在 16 页里写 4 次，恰好占用 3 页" done={writes===4&&visited.length===3}
    outcome={visited.length*4+' KiB 驻留'}
    tip="点击页号完成一次写入。重复写同一页不会增加驻留量。模型忽略预取、回收和大页，只统计首次触及的基本页。"
    controls={<Actions><Act primary on={()=>write(0)}>写第 0 页</Act><Act on={()=>write(15)}>写第 15 页</Act><Reset on={reset}/></Actions>}>
    <Cells label="写入页" columns={4} select={write} active={visited}
      items={seq(16).map(i=>[String(i),visited.includes(i)?'green':'grey'])}/>
    <Hint><Tag>虚拟范围 64 KiB</Tag> 已写 {writes} 次 · 涉及 {visited.length} 页</Hint>
  </Demo>
}

export function Maps() {
  const [late,setLate]=useState(0)
  const [index,setIndex]=useState(0)
  const {base,address,fileOffset}=layout(!!late,index)
  return <Demo goal="在第二次运行中找到文件字节 0x3120" done={!!late&&fileOffset===0x3120}
    outcome={'VA '+hex(address)}
    tip="映射长 3 页，文件起点为第 2 页，基本页为 4 KiB。选定页面后始终再前进 0x120 字节。竖线标出本次选中的虚拟页。"
    controls={<><Pick label="运行次数" items={['第一次','第二次']} value={late} set={setLate}/>
      <Pick label="区域内页序号" items={['第 0 页','第 1 页','第 2 页']} value={index} set={setIndex}/></>}>
    <Lanes max={14} markers={[4,7,9,12]} unit="页" cursor={base+index} tracks={[
      ['第一次',[[4,7,'r-xp',late?'grey':'blue']]],
      ['第二次',[[9,12,'r-xp',late?'violet':'grey']]],
    ]}/>
    <Equation items={[['映射基址',hex(base*4096)],['段内偏移',hex(index*4096+0x120),'violet'],['文件偏移',hex(fileOffset),'green']]}/>
  </Demo>
}

export function Shared() {
  const [m,set]=useState(blankMap)
  const dirty=m.cache!==m.synced
  return <Demo goal="让另一个视图看到 B，并完成一次同步" done={m.synced==='B'} outcome={dirty?'可见，待同步':m.synced==='B'?'已同步 B':'已同步 A'}
    tip={m.privateMode?'私有写只会修改自己的内容。切换映射方式会重建初始示例。':
      '第二个视图共享同一文件。这里假设显式同步前没有后台写回，同步成功才更新右侧读数。'}
    controls={<>
      <Pick label="写者的映射" items={['私有','共享']} value={Number(!m.privateMode)} set={v=>{const privateMode=v===0;if(m.privateMode!==privateMode) set({...blankMap,privateMode})}}/>
      <Actions>
        <Act primary disabled={m.writer==='B'} on={()=>set(modifyMap(m,'write'))}>写入 B</Act>
        <Act disabled={!dirty} on={()=>set(modifyMap(m,'sync'))}>同步修改</Act>
        <Reset on={()=>set(blankMap)}/>
      </Actions>
    </>}>
    <Chain stop={m.writer==='A'||m.privateMode?1:dirty?2:3} nodes={[
      [PencilLine,'写者视图',m.writer,'violet'],[FileText,'另一视图',m.cache],[Database,'同步结果',m.synced,m.synced==='B'?'green':'grey'],
    ]}/>
    <Hint><Tag hue={m.privateMode?'violet':'blue'}>{m.privateMode?'MAP_PRIVATE':'MAP_SHARED'}</Tag> 首字节的三个观察点</Hint>
  </Demo>
}

export function Indexes() {
  const [axis,setAxis]=useState(0)
  const [page,setPage]=useState(2)
  const key=axis?'file':'virt'
  const hits=rangeQuery(key,page)
  const tracks:Track[]=indexedRegions.map((r,i)=>['VMA '+r.name,[[r[key],r[key]+r.length,'['+r[key]+','+(r[key]+r.length)+')',hits[i]?'green':'grey']]])
  return <Demo goal="找出 A 与 B 共同覆盖的文件页" done={hits.every(Boolean)}
    outcome={'命中 '+hits.filter(Boolean).length+' 段'}
    tip="竖线是待查页的中心。切换索引后，横轴从虚拟页号变成文件页号。同一进程的两段虚拟区间不重叠，文件范围却可以交叠。"
    controls={<><Pick label="按哪种页号查找" value={axis} set={setAxis} items={['虚拟页','文件页']}/>
      <Range label="查询页号" value={page} max={10} set={setPage}/></>}>
    <Lanes max={11} markers={[2,4,6,8]} unit="页" tracks={tracks} cursor={page+.5}/>
    <Hint>{hits.some(Boolean)?hits.map((hit,i)=>hit&&<Tag key={i} hue="green">{'AB'[i]} 命中</Tag>):'当前页不属于这两个区间'}</Hint>
  </Demo>
}

export function Permissions() {
  const [access,set]=useState(allWritable)
  const runs=permissions(access)
  const change=(index:number)=>set(access.map((value,i)=>i===index?!value:value))
  const middle=access.every((write,i)=>write===(i!==2&&i!==3))
  return <Demo goal="只让中间的第 2、3 页变为只读" done={middle}
    outcome={runs.length+' 段 VMA'}
    tip="逐页点击切换读写权限。假设文件页连续且其他内部条件都允许合并，连续同色的一段只需一条 VMA 记录。"
    controls={<Actions>
      <Act primary on={()=>set(access.map((x,i)=>i%2===0?x:!x))}>反转奇数页</Act>
      <Act on={()=>set(access.map(()=>false))}>全部只读</Act>
      <Reset on={()=>set(allWritable)}/>
    </Actions>}>
    <Cells label="切换只读" items={access.map((w,i)=>[String(i),w?'blue':'amber',w?'读写':'只读'])}
      select={change} active={seq(6).filter(i=>!access[i])}/>
    <Lanes max={6} markers={[1,2,3,4,5]} unit="页" tracks={[['合并后',runs.map(g=>[g.a,g.b,g.write?'RW':'R',g.write?'blue':'amber'])]]}/>
    <Hint>只读页 {access.filter(w=>!w).length} 个<Tag>相邻权限边界 {runs.length-1} 处</Tag></Hint>
  </Demo>
}

export function FileOffset() {
  const [base,setBase]=useState(2)
  const [offset,setOffset]=useState(0)
  const {a,b,samePage,sameByte}=fileAxis(base,offset)
  const entries:Terminal[]=[['文件页 3','字节 '+a,'blue']]
  if(!samePage) entries.push(['文件页 '+base,'字节 '+b,'violet'])
  const links:Link[]=[[0,0,'blue'],[1,samePage?0:1,'violet']]
  if(samePage) entries[0]=['文件页 3',sameByte?'共同字节 '+a:'两处字节',sameByte?'green':'amber']
  return <Demo goal="让两个不同虚拟地址落到同一文件字节" done={sameByte}
    outcome={sameByte?'同一字节':samePage?'同页不同位置':'不同文件页'}
    tip="甲从文件第 3 页开始映射，取页内偏移 32。乙的虚拟基址固定为 0x8000，可以分别改变文件起点和页内位置。"
    controls={<>
      <Range label="乙的文件起始页" value={base} min={1} max={5} set={setBase}/>
      <Range label="乙的页内偏移" unit=" B" value={offset} max={64} step={8} set={setOffset}/>
    </>}>
    <Links label="两个进程指向文件缓存页" left={[[ '甲 · 0x1020','文件 '+a],['乙 · '+hex(0x8000+offset),'文件 '+b,'violet']]}
      right={entries} paths={links}/>
  </Demo>
}

export function Unmap() {
  const [mapped,set]=useState(intact)
  const change=(k:number)=>set(mapped.map((b,i)=>i===k?!b:b))
  const {pages,regions}=partialUnmap(mapped)
  return <Demo goal="只移除虚拟页 1，保留文件页 12 的对应关系" done={mapped.every((v,i)=>v===(i!==1))}
    outcome={regions+' 段映射'}
    tip="点击任一虚拟页解除或恢复它。下排是原文件页号。解除中间映射后，右段仍从原来的文件偏移继续，文件本身保持完整。"
    controls={<Actions>
      <Act primary on={()=>change(1)}>{mapped[1]?'移除':'恢复'}虚拟页 1</Act>
      <Act on={()=>set(mapped.map(()=>false))}>解除全部</Act>
      <Reset on={()=>set(intact)}/>
    </Actions>}>
    <div className="kc-unmap">
      <Cells label="虚拟页" items={mapped.map((v,i)=>['V'+i,v?'blue':'grey',v?'映射':'空隙'])}
        select={change} active={seq(4).filter(i=>mapped[i])}/>
      <div>{mapped.map((v,i)=><i key={i} data-live={v}/>)}</div>
      <Cells label="原文件页" compact items={pages.map((n,i)=>['F'+(10+i),n===null?'grey':'violet'])}/>
    </div>
    <Hint>虚拟页 2 → <Tag hue={pages[2]?'green':'grey'}>{pages[2]?'文件页 12':'未映射'}</Tag></Hint>
  </Demo>
}

export function Reverse() {
  const [page,setPage]=useState(7)
  const [view,setView]=useState(0)
  const rows=reversePage(page,view)
  const candidates=rows.filter(r=>r.candidate).length
  const actual=rows.filter(r=>r.present).length
  const links:Link[]=rows.flatMap((r,i)=>r.candidate?[[0,i,r.present?'green':'amber',!r.present] as Link]:[])
  return <Demo goal="找到两个候选，但只确认一个实际文件映射" done={candidates===2&&actual===1}
    outcome={candidates+' 个候选 · '+actual+' 个命中'}
    tip="按文件页找候选，再检查进程翻译。实线仍指向文件内容，虚线只有区间关系。A 与 C 在各自的范围内均已建立文件翻译。"
    controls={<>
      <Range label="待回收的文件页" value={page} min={2} max={10} set={setPage}/>
      <Pick label="进程 B 的页表" items={['文件页','未触及','已私有写']} value={view} set={setView}/>
    </>}>
    <Links label="文件到候选 VMA 与实际页表映射" left={[[ '文件页 '+page,'反向查找','violet']]}
      right={rows.map((r,i)=>[r.name+' · '+['[7,11)','[9,11)','[2,6)'][i],!r.candidate?'范围外':r.present?'虚拟页 '+r.virtual:view===1?'尚无翻译':'匿名副本',
        r.present?'green':r.candidate?'amber':'grey'])} paths={links}/>
  </Demo>
}
