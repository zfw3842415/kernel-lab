import {useState} from 'react'
import {BookCheck, CircleCheck, FileQuestion, FileSearch, ListChecks, Lock, ShieldAlert, ShieldCheck} from 'lucide-react'
import {Act, Actions, Cells, Chain, Demo, Equation, Hint, Lanes, Links, Pick, Range, Reset, Tag, hex, seq, type Link, type Terminal} from './ui'
import {copyOnWrite, heap, pageFault, recovery, twins, userTransfer} from './virtualModel'

export function BreakPoint() {
  const [step,set]=useState(1)
  const {brk,end,pages}=heap(step)
  const bytes=brk-0x3000
  return <Demo goal="找到越过 0x4000 的第一档堆尾" done={brk===0x4100} outcome={'覆盖 '+pages+' 页'}
    tip="从 0x3000 开始观察，每档改变 256 字节。堆尾刚好到 0x4000 时不必增加下一页，越过它才需要扩展按页覆盖范围。"
    controls={<>
      <Range label="程序间断点" value={step} max={8} set={set} format={x=>hex(heap(x).brk)}/>
      <Actions><Act disabled={!step} on={()=>set(step-1)}>−256 B</Act><Act primary disabled={step===8} on={()=>set(step+1)}>+256 B</Act></Actions>
    </>}>
    <Lanes max={8192} markers={[4096]} unit="偏移" cursor={bytes}
      tracks={[['堆尾',[[0,bytes,hex(brk),'violet']]],['覆盖页',[[0,4096,'0x3000','blue'],[4096,end-0x3000,'0x4000','green']]]]}/>
    <Hint>按页结束点 <Tag>{hex(end)}</Tag> 页内剩余 {end-brk} B</Hint>
  </Demo>
}

const reasons={
  'no-vma':['无区域','SIGSEGV','模型不包含自动栈扩展，这个地址没有合法映射。'],
  denied:['禁止写','SIGSEGV','映射只允许读取，写入违反区域权限。'],
  beyond:['超出文件','SIGBUS','假设这是共享的普通文件映射，目标整页已在文件新末尾之外。'],
  allocate:['允许写','准备私有页','首次匿名写入需要可写存储，假设内存充足，可以继续执行。'],
  zero:['允许读','读到零','匿名区域首次读取可由零填充内容满足。具体实现可能复用共享零页。'],
}
export function Fault() {
  const [region,setRegion]=useState(1)
  const [write,setWrite]=useState(1)
  const result=pageFault(region,!!write)
  const [check,out,tip]=reasons[result]
  const ok=result==='allocate'||result==='zero'
  return <Demo goal="让第一次匿名写入触发可修复的缺页" done={result==='allocate'} outcome={out} alert={!ok}
    tip={tip+' 这里只推演故障结果，不会实际访问这些地址。'}
    controls={<>
      <Pick label="目标区域" items={['空隙','匿名只读','匿名读写','截短文件']} value={region} set={setRegion}/>
      <Pick label="首次访问" items={['读','写']} value={write} set={setWrite}/>
    </>}>
    <Chain nodes={[[FileSearch,'用户指令',write?'写入':'读取'],[ok?BookCheck:Lock,'区域与来源',check,ok?'blue':'amber'],
      [ok?CircleCheck:ShieldAlert,'处理结果',out,ok?'green':'red']]}/>
    <Hint>假设目标页尚无可用翻译</Hint>
  </Demo>
}

export function Cow() {
  const [s,set]=useState(twins)
  const shared=s.pFrame===s.qFrame
  const frames:Terminal[]=[['物理页 7','值 '+(s.pFrame===7?s.p:s.q),'blue']]
  if(!shared) frames.push(['物理页 8','值 '+(s.qFrame===8?s.q:s.p),'violet'])
  const paths:Link[]=[[0,s.pFrame-7,s.pFrame===7?'blue':'violet'],[1,s.qFrame-7,s.qFrame===7?'blue':'violet']]
  return <Demo goal="让父子都完成写入，只复制一次" done={s.p===67 && s.q===66 && s.copies===1}
    outcome={shared?'共享页 7':s.reused?'第二次复用原页':'已分离'}
    tip="普通私有匿名页在 fork 后共享。先写者复制，后写者的原页此时已经独占。假设其他条件也允许复用，调换先后顺序看看。"
    controls={<Actions>
      <Act primary disabled={s.q===66} on={()=>set(copyOnWrite(s,true))}>子写 66</Act>
      <Act disabled={s.p===67} on={()=>set(copyOnWrite(s,false))}>父写 67</Act>
      <Reset on={()=>set(twins)}/>
    </Actions>}>
    <Links label="父子进程到物理页的映射" left={[[ '父进程','读到 '+s.p,s.pFrame===7?'blue':'violet'],
      ['子进程','读到 '+s.q,s.qFrame===7?'blue':'violet']]} right={frames} paths={paths}/>
    <Hint><Tag>实际复制 {s.copies} 次</Tag><Tag hue="green">独占复用 {s.reused} 次</Tag></Hint>
  </Demo>
}

export function KernelFault() {
  const [canWait,setWait]=useState(1)
  const [mapped,setMapped]=useState(1)
  const [fixup,setFixup]=useState(1)
  const result=recovery(!!canWait,!!mapped,!!fixup)
  const label={retry:'重试访问',recover:'按约定报错',fault:'内核故障路径'}[result]
  return <Demo goal="让页面无法补齐，但仍能按访问约定报告失败" done={result==='recover'&&!mapped} outcome={label} alert={result==='fault'}
    tip={result==='retry'?'假设用户地址合法、允许缺页等待，且页面可以补齐。试着改变目标地址的状态。':
      result==='recover'?'无法走正常补页路径，特定受保护指令仍可通过异常表记录进入恢复逻辑。':
      '模型没有匹配的恢复点。真实内核需要按体系结构处理严重故障。这里只比较判断条件。'}
    controls={<>
      <Pick label="用户区域" items={['已失效','可补齐']} value={mapped} set={setMapped}/>
      <Pick label="常规缺页处理" items={['禁止','允许']} value={canWait} set={setWait}/>
      <Pick label="指令的恢复记录" items={['无','有']} value={fixup} set={setFixup}/>
    </>}>
    <Chain nodes={[[FileQuestion,'内核访存',mapped?'尚未驻留':'无有效区域'],
      [ListChecks,'补页判断',result==='retry'?'可补页':canWait?'地址失效':'上下文受限',result==='retry'?'green':'amber'],
      [result==='fault'?ShieldAlert:ShieldCheck,'下一步',label,result==='fault'?'red':'green']]}/>
    <Hint>数据地址在用户空间 · 指令在内核中执行</Hint>
  </Demo>
}

export function Transfer() {
  const [left,setLeft]=useState(6)
  const [stream,setStream]=useState(1)
  const {sent,error,reported}=userTransfer(left,!!stream)
  return <Demo goal="只传到 13 字节，让固定记录接口拒绝解析" done={sent===13&&!stream}
    outcome={reported} alert={error&&stream===1}
    tip="辅助函数返回未复制的字节数。这里约定固定记录缺一个字节也报错，允许短传输的流式接口有进展时报告已完成量。"
    controls={<>
      <Range label="未复制字节" max={16} value={left} set={setLeft} unit=" B"/>
      <Pick label="上层接口" items={['固定记录','流式读写']} value={stream} set={setStream}/>
    </>}>
    <Cells label="目标缓冲区的字节" compact columns={8} items={seq(16).map(i=>[String(i),i<sent?'green':'amber'])}/>
    <Equation items={[['请求','16 B'],['已复制',sent+' B','green'],['返回余量',left+' B','amber']]}/>
  </Demo>
}
