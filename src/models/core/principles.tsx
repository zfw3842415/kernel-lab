import {useState} from 'react'
import {Archive, Boxes, CodeXml, FileCode2, FileSearch, Power, Server, SquareTerminal, Unplug} from 'lucide-react'
import {Act, Actions, Cells, Chain, Demo, Equation, Hint, Lanes, Links, Pick, Range, Reset, Tag, hex, seq, type Link} from './ui'
import {decode, freshRequest, message, moduleStart, moveRequest, reconfigure, serviceCost, shortRead, toggleModule} from './introModel'

export function ReadTail() {
  const [offset,setOffset]=useState(3072)
  const [size,setSize]=useState(0)
  const amount=[512,1024,4096][size]
  const {delivered,end}=shortRead(offset,amount)
  return <Demo goal="把文件最后 904 字节一次读完" done={offset===4096 && delivered===904}
    outcome={'返回 '+delivered+' B'}
    tip={delivered===0?'请求长度大于零，起点已在文件末尾或更远。':
      delivered<amount?'浅色请求区越过文件末尾。返回量只包含绿色区段，文件位置按实际读到的字节推进。':
      '文件固定 5000 字节。拖动起点，让请求越过文件末尾，比较返回量和请求上限。'}
    controls={<>
      <Range label="读取起点" max={6144} step={256} unit=" B" value={offset} set={setOffset}/>
      <Pick label="请求上限" items={['512 B','1 KiB','4 KiB']} value={size} set={setSize}/>
    </>}>
    <Lanes max={10240} markers={[4096,8192]} unit="B" cursor={5000} tracks={[
      ['文件',[[0,5000,'5000 B','violet']]],
      ['请求',[[offset,offset+amount,amount+' B','blue']]],
      ['交付',[[offset,end,delivered+' B','green']]],
    ]}/>
    <Hint>竖线为文件末尾<Tag>读取后偏移 {end} B</Tag></Hint>
  </Demo>
}

export function Service() {
  const [mode,setMode]=useState(0)
  const [hits,setHits]=useState(4)
  const daemon=mode===2
  const {requests,total}=serviceCost(daemon,hits)
  return <Demo goal="用 FUSE 把 10 次查询的额外往返压到 200 μs 以内" done={daemon && total<=200}
    outcome={total+' μs'} tip={daemon?'绿色代表缓存命中，紫色查询需要守护进程回复，串行往返各记 100 μs。这里只计算用户服务的额外工作。':
      '内置实现和已装入模块都在内核中执行。两者没有本例的用户服务往返成本，但仍有本地工作。'}
    controls={<>
      <Pick label="文件系统实现" items={['内置','模块','FUSE']} value={mode} set={setMode}/>
      <Range label="命中次数" value={hits} max={10} set={setHits}/>
    </>}>
    <Chain stop={hits===10?2:undefined} nodes={[[FileSearch,'查询','10 次'],[Boxes,'内核',10-hits+' 次未命中'],
      [daemon?Server:Archive,daemon?'用户服务':mode?'内核模块':'内置实现',hits===10?'未调用':daemon?requests+' 次往返':'内核内处理',hits===10?'grey':daemon?'violet':'green']]}/>
    <Cells label="查询编号" compact columns={5} items={seq(10).map(i=>[String(i+1),i<hits?'green':daemon?'violet':'blue',i<hits?'缓存':daemon?'往返':'本地'])}/>
  </Demo>
}

export function Handoff() {
  const [r,set]=useState(freshRequest)
  const refs=Number(r.creator)+Number(r.consumer)
  const submitted=r.consumer||r.used||r.rejected
  const paths:Link[]=[]
  if(r.creator) paths.push([0,0,'blue'])
  if(r.consumer) paths.push([1,0,'violet'])
  return <Demo goal="成功入队，再让双方都交还引用" done={r.used&&refs===0} outcome={'引用 '+refs}
    alert={r.rejected}
    tip={!refs?'最后一份引用已经交还，对象可以清理。重置后试试另一种释放顺序。':
      r.rejected?'失败路径已退回队列预留的引用。创建方仍须单独交还自己的引用。':
      '创建方先为消费者取得引用再提交。成功后两方可按任意顺序释放，本例假定没有其他引用。'}
    controls={<Actions>
      <Act primary disabled={submitted} on={()=>set(moveRequest(r,'submit'))}>提交入队</Act>
      <Act disabled={submitted} on={()=>set(moveRequest(r,'reject'))}>模拟入队失败</Act>
      <Act disabled={!submitted||!r.creator} on={()=>set(moveRequest(r,'release'))}>创建方放手</Act>
      <Act disabled={!r.consumer} on={()=>set(moveRequest(r,'finish'))}>消费完成</Act>
      <Reset on={()=>set(freshRequest)}/>
    </Actions>}>
    <Links label="请求 R 的持有者" paths={paths}
      left={[[ '创建方',r.creator?'持有 1 份':'已交还',r.creator?'blue':'grey'],
        ['消费者',r.consumer?'持有 1 份':r.used?'已完成':r.rejected?'入队失败':'未持有',r.consumer?'violet':r.rejected?'red':'grey']]}
      right={[[ '请求 R',refs?'存活 · '+refs:'已回收',refs?'green':'grey']]}/>
  </Demo>
}

export function Record() {
  const [size,setSize]=useState(3)
  const [endian,setEndian]=useState(1)
  const value=decode(size,!!endian)
  return <Demo goal="从偏移 1 读出 0x12345678" done={value===0x12345678}
    outcome={value===null?'缺 '+(5-size)+' B':hex(value)} alert={value===null}
    tip="第 0 字节是类型。先补齐记录，再选择长度字段的字节序。图中位移表示每个字节对最终整数的贡献。"
    controls={<>
      <Range label="已有记录" min={1} max={5} unit=" B" value={size} set={setSize}/>
      <Pick label="字段字节序" items={['小端','大端']} value={endian} set={setEndian}/>
    </>}>
    <Cells label="记录字节" items={message.map((b,i)=>[i<size?b.toString(16).toUpperCase().padStart(2,'0'):'—',
      i===0?'grey':i>=size?'red':'blue',i===0?'类型':'位移 '+(endian?4-i:i-1)*8])}/>
    <Equation items={[['可用字段',size-1+' B'],['需要','4 B','violet'],['长度检查',value===null?'不通过':'通过',value===null?'red':'green']]}/>
  </Demo>
}

export function ModuleBuild() {
  const [s,set]=useState(moduleStart)
  const isModule=s.config===1
  const live=s.config===2||s.loaded
  return <Demo goal="把 FUSE 构建为模块，再模拟装入" done={s.loaded} outcome={s.loaded?'模块运行中':live?'已内置':isModule?'模块未装入':'未构建'}
    tip="假定依赖都满足。切换配置等同于换到该构建的初始系统。只有 m 会生成这个可单独装入的模块。"
    controls={<>
      <Pick label="CONFIG_FUSE_FS" items={['n','m','y']} value={s.config} set={v=>{if(s.config!==v)set(reconfigure(v))}}/>
      <Actions><Act primary disabled={!isModule} on={()=>set(toggleModule(s))}>{s.loaded?'模拟卸载':'模拟装入'}</Act></Actions>
    </>}>
    <Chain stop={!s.config?1:!live?2:3} nodes={[[FileCode2,'构建入口','fs/fuse/'],
      [CodeXml,'构建结果',['未加入','fuse.ko','内置'][s.config],s.config?'violet':'grey'],
      [live?Power:isModule?SquareTerminal:Unplug,'运行状态',live?'已提供':'不可用',live?'green':'grey']]}/>
    <Hint>配置选择 <Tag>{['跳过目录','obj-m','obj-y'][s.config]}</Tag> 实际装入状态还需运行时证据</Hint>
  </Demo>
}
