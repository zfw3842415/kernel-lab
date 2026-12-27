/** Toy, x86-64, lower half, four hardware levels, private file-backed mappings. */
export type Process='P'|'Q'
export type Op='read'|'write'
export type PTE={pfn:number;writable:boolean;value:string}
export type Table=Record<number,PTE>
export const initialAddress='0x7f1234567128'
export const baseVpn=Number(0x7f1234564000n>>12n)
export const codeVpn=0x400
export const hex=(n:number|bigint,digits=0)=>'0x'+n.toString(16).toUpperCase().padStart(digits,'0')
export const addressFor=(vpn:number,offset=0)=>hex((BigInt(vpn)<<12n)+BigInt(offset))
export function decode(input:string){
  if(!/^(?:0[xX])?[\da-fA-F]{1,16}$/.test(input.trim()))return null
  const address=BigInt('0x'+input.trim().replace(/^0x/i,''))
  if(address>=1n<<47n)return null
  const vpn=Number(address>>12n),offset=Number(address&4095n)
  const fields=[39,30,21,12].map(k=>Number(address>>BigInt(k)&511n))
  const area=vpn===codeVpn?'code':vpn>=baseVpn&&vpn<baseVpn+4?'private':'none'
  return {address,vpn,offset,fields,area} as const
}
export type VM={forked:boolean;tables:Record<Process,Table>;tlb:Record<Process,number[]>;next:number;history?:{p:Process;vpn:number;offset:number};version:number}
export type Access={vm:VM;hit:boolean;cow:boolean;fault:boolean;error:string;physical?:string;before?:number;pfn?:number;log:[string,string][];won:string[]}
export function memory():VM{
  return {tables:{P:{},Q:{}},forked:false,tlb:{P:[],Q:[]},next:0xa42,version:0}
}
export function forkMemory(state:VM):VM{
  if(state.forked)return state
  const table=Object.fromEntries(Object.entries(state.tables.P).map(([k,pte])=>[k,{...pte,writable:false}]))
  return {...state,forked:true,tables:{P:table,Q:{...table}},tlb:{P:[],Q:[]},history:undefined}
}
export function access(state:VM,p:Process,input:string,op:Op):Access{
  const a=decode(input)
  const out:Access={vm:state,hit:false,cow:false,fault:false,error:'',log:[],won:[]}
  const fail=(why:string)=>{out.error=why;out.log.push(['停止',why]);return out}
  if(!a)return fail('请输入 0 至 0x7FFFFFFFFFFF 的十六进制用户地址。')
  if(!state.forked&&p==='Q')return fail('先在父进程中执行 fork。')
  const {vpn,offset,area,fields}=a
  out.log.push(['取址',p+' · '+hex(a.address)+'，页内偏移 '+offset+' B。'])
  if(area==='none')return fail('地址不在模型的任一映射中。缺页处理找不到可访问区域，进程会收到 SIGSEGV。')
  if(area==='code'&&op==='write')return fail('代码区不允许写入，无法通过复制获得写权限。')
  const other=p==='P'?'Q':'P'
  const vm={...state,tlb:{...state.tlb},tables:{...state.tables,[p]:{...state.tables[p]}}}
  let entry=state.tables[p][vpn]
  const writing=op==='write'
  out.hit=state.tlb[p].includes(vpn)&&(!writing||entry.writable)
  if(out.hit)out.log.push(['TLB 命中','翻译缓存中已有允许本次访问的条目，跳过页表遍历。'])
  else out.log.push(['硬件翻译','按 '+fields.join(' → ')+' 索引页表，检查存在位和访问权限。'])
  if(!entry){
    out.fault=true
    entry={pfn:vm.next++,writable:area==='private'&&writing,value:'原始页'}
    out.log.push(['缺页','地址属于有效区域，准备一个文件页或可写私有副本，建立映射后重新执行指令。'])
    if(!writing&&p==='P'&&area==='private')out.won.push('miss')
  }else if(writing&&!entry.writable){
    out.fault=true
    const shared=state.tables[other][vpn]?.pfn===entry.pfn
    out.before=entry.pfn
    out.cow=true
    entry={...entry,writable:true,pfn:vm.next++}
    out.log.push(['写时复制','写保护触发缺页。把 '+hex(out.before)+' 的内容复制到 '+hex(entry.pfn)+'，替换本进程的页表项并重试。'])
    if(shared&&p==='Q')out.won.push('cow')
  }
  if(writing)entry={...entry,value:p+' 写入 #'+ ++vm.version}
  const prev=state.history
  if(prev?.p===p&&prev.vpn===vpn&&prev.offset!==offset&&out.hit)out.won.push('tlb')
  vm.tables[p][vpn]=entry
  vm.tlb[p]=[vpn,...state.tlb[p].filter(n=>n!==vpn)].slice(0,4)
  vm.history={p,vpn,offset}
  out.pfn=entry.pfn
  out.physical=addressFor(entry.pfn,offset)
  out.log.push(['访问完成','PFN '+hex(entry.pfn)+' × 4096 + '+offset+' = '+out.physical+'。'])
  out.vm=vm
  return out
}
