import {useState} from 'react'
import {ArrowDown,ArrowRight,GitFork,LockKeyhole,MemoryStick} from 'lucide-react'
import {access,memory,forkMemory,hex,addressFor,initialAddress,decode,baseVpn,codeVpn,type Op,type Process} from './vm'
import {Stage,Caption,Limits,EventList,win} from './shared'
import {Scale,Segments,Choice} from '../components/Inputs'
import './address.css'
const positions=['PGD','PUD','PMD','PTE','页内偏移']
const addresses=[
  ['private','私有区 · 初始地址'],['other','私有区 · 相邻页'],['code','只读代码区'],['bad','未映射地址'],
] as const
const demo:Record<string,string>={private:initialAddress,other:addressFor(baseVpn+2,0x128),code:addressFor(codeVpn,0x70),bad:'0xDEAD1000'}
const processes:Process[]=['P','Q']

export default function Address(){
  const [vm,put]=useState(memory)
  const [process,choose]=useState<Process>('P')
  const [op,setOp]=useState<Op>('read')
  const [input,edit]=useState(initialAddress)
  const [log,record]=useState<[string,string][]>([])
  const [message,say]=useState('先以 P 进程读取初始地址。改变页内偏移，观察同一虚拟页能否复用上次的翻译。')
  const [hit,skip]=useState(false)
  const [status,report]=useState('等待访问')
  const [round,again]=useState(0)
  const addr=decode(input)
  const entry=addr&&vm.tables[process][addr.vpn]
  const matched=addresses.find(([k])=>demo[k].toLowerCase()===input.trim().toLowerCase())
  function reset(){
    skip(false);put(memory());choose('P');setOp('read');edit(initialAddress);record([]);report('等待访问');say('地址空间已经复位。先读入一页，再对比 fork 前后的页表。');again(v=>v+1)
  }
  function run(){
    const out=access(vm,process,input,op)
    skip(out.hit);put(out.vm);record(out.log);again(v=>v+1)
    report(out.error?'访问受阻':out.cow?'写时复制':out.fault?'首次缺页':out.hit?'TLB 命中':'页表命中')
    say(out.error||out.log.at(-1)![1])
    win('vm',out.won)
  }
  function fork(){
    skip(false);put(forkMemory(vm));choose('Q');setOp('write');again(v=>v+1)
    report('fork 完成')
    const info='父进程的已映射页暂时与 Q 共享，双方只读。本模型清空翻译缓存并切换到 Q，下一次访问将尝试写入。'
    say(info);record([['fork',info]])
  }
  function changeAddress(v:string){
    skip(false);edit(v)
  }
  return <>
    <Stage name="x86-64 · 四级页表" reset={reset}>
      <div className="addr-actions">
        <label>虚拟地址<input value={input} onChange={e=>changeAddress(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')run()}} spellCheck={false} maxLength={18} aria-invalid={!addr} placeholder="0x7F1234567128"/></label>
        <Choice label="示例地址" value={matched?.[0]??'custom'} options={matched?addresses:[...addresses,['custom','自定义地址']]} onChange={v=>{if(demo[v])changeAddress(demo[v])}}/>
      </div>
      <div className="wb-panel addr-panel">
        <div className="wb-set"><h3>48 位地址分解</h3><small>{!addr?'无效地址':addr.area==='private'?'私有文件映射':addr.area==='code'?'只读代码':'未映射'}</small></div>
        {addr?<div className="addr-bits">{[...addr.fields,addr.offset].map((v,i)=><div key={i} data-tone={(['blue','green','violet','amber','red'] as const)[i]}>
          <div><small>{positions[i]}</small><b>{v}</b></div>
          <div className="bit-strip" aria-label={'二进制 '+v.toString(2).padStart(i===4?12:9,'0')}>{v.toString(2).padStart(i===4?12:9,'0').split('').map((bit,index)=><i key={index} data-bit={bit}>{bit}</i>)}</div>
        </div>)}</div>:<p role="alert" className="addr-error">请输入 0 至 0x7FFFFFFFFFFF 的十六进制地址。</p>}
        <Scale label="页内偏移" min={0} max={4095} unit=" B" value={addr?.offset??0} disabled={!addr} onChange={v=>{if(addr)changeAddress(addressFor(addr.vpn,v))}}/>
        <div className="addr-inputs">
          <Segments label="当前进程" value={process} options={vm.forked?[[ 'P','父进程 P'],['Q','子进程 Q']]:[[ 'P','进程 P']]} onChange={v=>{choose(v as Process);skip(false)}}/>
          <Segments label="访问类型" value={op} options={[[ 'read','读取'],['write','写入']]} onChange={v=>setOp(v as Op)}/>
        </div>
      </div>
      <div className="kl-actions">
        <button className="kl-btn" disabled={!addr} onClick={run}>访问<ArrowRight size={17}/></button>
        <button className="kl-btn secondary" onClick={fork} disabled={vm.forked}><GitFork size={17}/>fork 子进程</button>
      </div>
      <div className="address-flow" key={round}>
        <div className="addr-tlb"><b>{process} · TLB</b>
          {vm.tlb[process].length?vm.tlb[process].map(n=><code key={n} data-active={n===addr?.vpn}>VPN {hex(n)}</code>):<span>空</span>}
        </div>
        {hit?<div className="addr-shortcut">TLB 命中，跳过四级页表遍历</div>:<div className="addr-path" data-active={log.length>0&&log[0][0]!=='fork'}>
          {positions.slice(0,4).map((s,i)=><div key={s} style={{animationDelay:100*i+'ms'}}><b>{s}</b><span>{addr?.fields[i]??'—'}</span></div>)}
        </div>}
        <div className="addr-tables">
          {processes.map(k=>{
            const v=addr&&vm.tables[k][addr.vpn]
            return <div key={k} data-active={process===k} data-tone={k==='P'?'blue':'violet'}>
              <div><b>{k} 页表</b>{v&&!v.writable&&<LockKeyhole size={15} aria-label="只读"/>}</div>
              <ArrowDown size={20}/><strong>{v?'PFN '+hex(v.pfn):k==='Q'&&!vm.forked?'尚未创建':'未驻留'}</strong>
              <small>{v?v.value+' · '+(v.writable?'可写':'只读'):'—'}</small>
            </div>
          })}
        </div>
        <div className="addr-output"><MemoryStick size={19}/>当前映射 <b>{addr&&entry?addressFor(entry.pfn,addr.offset):'—'}</b></div>
      </div>
      <Caption tone={status==='访问受阻'?'red':'blue'}><b>{status}　</b>{message}</Caption>
    </Stage>
    {log.length>0&&<EventList entries={log}/>}
    <details className="wb-formula"><summary>查看映射范围与物理地址公式 <ArrowRight size={17}/></summary>
      <p>基础页为 4096 字节。VPN 是虚拟地址右移 12 位后的值。物理地址 = PFN × 4096 + 页内偏移。修改低 12 位不会改变 VPN。</p>
      <code>私有区　[{addressFor(baseVpn)}, {addressFor(baseVpn+4)})</code>
      <code>代码区　[{addressFor(codeVpn)}, {addressFor(codeVpn+1)})</code>
      <p>在范围外访问会失败。在只读代码区内写入也会失败。私有区的读入页先以只读形式映射，写入时才建立可写副本。</p>
    </details>
    <Limits>只演示低半区用户地址。四级模式下 P4D 折叠，表项索引每级占 9 位。每个进程只有 4 个模拟 TLB 条目，模型以页级标记跟踪写入，固定为私有文件映射。省略大页、页表页缓存、跨核失效和真实设备等待。</Limits>
  </>
}
