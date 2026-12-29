import {useState} from 'react'
import {Database,File,HardDrive,Library,MemoryStick} from 'lucide-react'
import {blockState,folioLookup,prefetch,seq,span} from './core'
import type {Ink} from './kit'
import {Actions,Act,Board,Chain,Key,Legend,Modes,Pick,Reset,Scale,Tiles} from './kit'
import {flushFrame,freshCache} from './pressure'

export function ByteSpan(){
  const [first,setFirst]=useState(6),[length,setLength]=useState(5)
  const r=span(first,length,8)
  return <Board goal="移动写入起点，找出跨入第二页的第一个字节。" outcome={`覆盖 ${r.chunks.length} 页 · ${length} B`}
    note="把基础页缩成 8 B，三行是同一文件的三个连续页索引。橙色字节已被甲改写，乙从同一份缓存读这段时可见更新。"
    controls={<>
      <Scale label="写入起点" value={first} min={0} max={14} unit=" B" onChange={setFirst}/>
      <Scale label="写入长度" value={length} min={1} max={10} unit=" B" onChange={setLength}/>
    </>}>
    <Tiles cols={8} items={seq(24).map(i=>({text:i,ink:i>=first&&i<first+length?'amber':'dim',marked:i===first}))}/>
    <Legend>{r.chunks.map(c=><Key key={c.index} ink="amber">页 {c.index} · 页内 +{c.offset} · {c.size} B</Key>)}</Legend>
  </Board>
}

export function PartialBlocks(){
  const [first,setFirst]=useState(3),[idx,setIdx]=useState(1)
  const chunk=[2,4,8][idx]
  const r=span(first,3,chunk)
  return <Board goal="同样写入 3 B，改变块大小和对齐位置。" outcome={`触及 ${r.chunks.length} 块`}
    note={`小模型的一页有 16 B。橙色部分改写，蓝色为所触及块内要保留的 ${r.chunks.length*chunk-3} B。实际是否先读旧内容还取决于缓存、映射和文件系统。`}
    controls={<>
      <Scale label="页内起点" value={first} min={0} max={13} unit=" B" onChange={setFirst}/>
      <Modes label="块大小" items={['2 B','4 B','8 B']} value={idx} set={setIdx}/>
    </>}>
    <div className="ak-blocks">
      {seq(16/chunk).map(n=>{
        const found=r.chunks.find(x=>x.index===n)
        return <div key={n} style={{gridColumn:`span ${chunk}`}} data-ak={found?'blue':'dim'}>
          <span>块 {n}</span>
          <Tiles cols={chunk} items={seq(chunk).map(i=>{
            const pos=n*chunk+i
            return {text:pos,ink:pos>=first&&pos<first+3?'amber':found?'blue':'dim'}
          })}/>
        </div>
      })}
    </div>
    <Legend><Key ink="amber">改写</Key><Key ink="blue">保留</Key><Key ink="dim">未触及</Key></Legend>
  </Board>
}

export function Mapping(){
  const [index,setIndex]=useState(5),[order,setOrder]=useState(2)
  const width=1<<order
  const r=folioLookup(index,width)
  return <Board goal="移动页索引，找出仍会命中同一 folio 的邻页。" outcome={`folio 内偏移 ${r.delta} B`}
    note={`基础页为 4096 B，文件偏移为 ${index} × 4096 + 100。这里把连续缓存假设成统一阶数，XArray 的多个索引可指向同一对象。`}
    controls={<>
      <Scale label="基础页索引" value={index} min={0} max={11} onChange={setIndex}/>
      <Pick label="每个 folio 覆盖" items={['1 个基础页','2 个基础页','4 个基础页']} value={order} set={setOrder}/>
    </>}>
    <Chain nodes={[{name:'文件偏移',value:`${4096*index+100} B`,icon:File},{name:'i_pages',value:`索引 ${index}`,icon:Library,ink:'violet'},
      {name:'folio',value:`页 ${r.base}–${r.last}`,icon:MemoryStick,ink:'green'}]}/>
    <Tiles cols={4} compact items={seq(12).map(i=>({text:i,ink:i>=r.base&&i<=r.last?'green':'dim',marked:i===index}))}/>
  </Board>
}

export function Readahead(){
  const [stride,setStride]=useState(1),[order,setOrder]=useState(1)
  const r=prefetch(stride,1<<order)
  const windowLabel='预读窗口（含当前页）'
  return <Board goal="保持读取步长为 1 页，比较三种窗口的命中次数和未用页数。" outcome={`命中 ${r.hits.length}/5 · 共取 ${r.cache.size} 页`}
    note={`访问 ${r.requests.join(' → ')}。未命中时从当前页起装入固定窗口，无淘汰。结束时有 ${r.wasted.length} 页暂未使用。真实预读会按访问历史调整。`}
    controls={<>
      <Scale label="读取步长" value={stride} min={1} max={3} unit=" 页" onChange={setStride}/>
      <div className="ak-prefetch-window">
        <span aria-hidden="true">{windowLabel}</span>
        <Modes label={windowLabel} value={order} set={setOrder} items={['1 页','2 页','4 页']}/>
      </div>
    </>}>
    <Tiles cols={8} items={seq(16).map(i=>({text:i,sub:r.hits.includes(i)?'中':r.misses.includes(i)?'读':r.cache.has(i)?'余':'·',
      ink:r.hits.includes(i)?'green':r.misses.includes(i)?'blue':r.cache.has(i)?'amber':'dim'}))}/>
    <Legend><Key ink="blue">读入 {r.misses.length}</Key><Key ink="green">命中 {r.hits.length}</Key><Key ink="amber">未用 {r.wasted.length}</Key></Legend>
  </Board>
}

export function BlockWrite(){
  const [blocks,set]=useState([1,0,1,0])
  const dirty=blocks.filter(x=>x&1).length,io=blocks.filter(x=>x&2).length
  const inks:Ink[]=['dim','amber','blue','violet']
  return <Board goal="提交后再点同一块，随后完成旧请求。" outcome={`脏块 ${dirty} · 在途 ${io}`}
    note="点选一个块会修改它。每块只允许一笔旧请求在途，提交清掉当时的脏标记。完成只结束那笔 I/O，此后的改动仍需新一轮提交。"
    controls={<Actions>
      <Act kind="action" disabled={!blocks.includes(1)} on={()=>set(xs=>xs.map(x=>blockState(x,'submit')))}>提交可写块</Act>
      <Act disabled={!io} on={()=>set(xs=>xs.map(x=>blockState(x,'finish')))}>完成在途请求</Act>
      <Reset on={()=>set([1,0,1,0])}/>
    </Actions>}>
    <div className="ak-select-blocks">
      {blocks.map((s,i)=><button key={i} type="button" data-ak={inks[s]} onClick={()=>set(xs=>xs.map((x,n)=>n===i?blockState(x,'write'):x))}>
        <Database size={20} aria-hidden/><span>改写块 {i}</span><b>{['干净','待提交','在途','在途又写脏'][s]}</b>
      </button>)}
    </div>
    <Legend><Key ink="amber">脏位 {blocks.map(x=>x&1).join(' ')}</Key><Key ink="blue">在途 {blocks.map(x=>x>>1).join(' ')}</Key></Legend>
  </Board>
}

export function Reclaim(){
  const [rows,set]=useState(freshCache)
  const free=rows.filter(v=>v==='free').length
  const dirty=rows.filter(v=>v==='dirty').length
  return <Board goal="先回写，再回收。哪一步改变空闲容量？" outcome={`驻留 ${12-free} MiB · 空闲 ${free} MiB`}
    note="每格代表 1 MiB 文件缓存。所有干净缓存都假设可回收，忽略引用、锁和再次修改。设备完成后数据变干净，内存仍然驻留。"
    controls={<Actions>
      <Act kind="action" on={()=>set(q=>flushFrame(q,'submit'))} disabled={!dirty}>提交脏数据</Act>
      <Act on={()=>set(q=>flushFrame(q,'finish'))} disabled={!rows.includes('io')}>设备完成</Act>
      <Act on={()=>set(q=>flushFrame(q,'reclaim'))} disabled={!rows.includes('clean')}>回收干净缓存</Act>
      <Reset on={()=>set(freshCache())}/>
    </Actions>}>
    <Tiles cols={6} items={rows.map(v=>({
      text:v==='free'?'·':v==='io'?<HardDrive size={20} aria-hidden/>:<MemoryStick size={20} aria-hidden/>,
      sub:{dirty:'待写',io:'在途',clean:'干净',free:'空闲'}[v],ink:({dirty:'amber',io:'blue',clean:'green',free:'dim'} as const)[v]
    }))}/>
  </Board>
}
