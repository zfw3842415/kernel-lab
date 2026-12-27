export function product(pages:number,wide:boolean) {
  const exact=pages*4096
  if(!Number.isSafeInteger(exact)||pages<0)throw RangeError('页数不在本例范围')
  const high=Math.floor(exact/2**32)
  const low=exact%2**32
  return {exact,high,low,stored:wide?exact:low}
}
export function splitBytes(value:number,little:boolean) {
  const low=value&255,high=value>>>8&255
  return little?[low,high]:[high,low]
}
export function alignedHeader(base:number,length:number) {
  const address=base+1
  return {address,aligned:address%4===0,readable:length>=5,decoded:length>=5?0x01020304:null}
}

export function coveredPages(pageSize:number,offset:number,length:number) {
  if(offset<0||pageSize<=offset||length<0)throw RangeError('页大小、偏移或长度无效')
  const count=length===0?0:Math.ceil((offset+length)/pageSize)
  return Array.from({length:count},(_,i)=>{
    const start=i===0?offset:0
    const end=Math.min(pageSize,offset+length-i*pageSize)
    return {start,end,bytes:end-start}
  })
}

export const abiMaps=[
  {title:'x86-64 · C 函数',regs:['rdi','rsi','rdx','rcx','r8','r9'],number:'无',result:'rax'},
  {title:'x86-64 · 系统调用',regs:['rdi','rsi','rdx','r10','r8','r9'],number:'eax',result:'rax'},
  {title:'arm64 · 系统调用',regs:['x0','x1','x2','x3','x4','x5'],number:'w8',result:'x0'}
] as const

/** Model strscpy's returned length and bytes up to NUL. Tail bytes are unspecified. */
export function cString(text:string,capacity:number) {
  if(!Number.isInteger(capacity)||capacity<0) throw RangeError('容量必须是非负整数')
  const input=Array.from(new TextEncoder().encode(text.split('\0')[0]))
  const truncated=input.length>=capacity
  const written=capacity===0?[]:[...input.slice(0,capacity-1),0]
  return {input,written,truncated,returned:truncated?'-E2BIG':String(input.length)}
}

export function snapshot(ready:boolean,scheduled:boolean) {
  const resumed=ready&&scheduled
  return {
    current:resumed?'A':'B',
    taskA:!ready?'等待':resumed?'运行':'就绪',
    taskB:resumed?'就绪':'运行',
    resumed
  }
}

export function walkAddress(address:number,huge:boolean,five:boolean) {
  if(!Number.isSafeInteger(address)||address<0||address>=2**47)throw RangeError('本例仅覆盖低半区')
  const indexes=[48,39,30,21,12].map(shift=>Math.floor(address/2**shift)%512)
  const [l5,l4,l3,l2,l1]=indexes
  return {pgd:five?l5:l4,p4d:five?l4:null,pud:l3,pmd:l2,pte:huge?null:l1,
    offset:address%(huge?2**21:2**12)}
}

/** Fold an unsigned pair of network-order words the way RFC 1071 describes. */
export function internetSum(a:number,b:number) {
  const sum=(a&65535)+(b&65535)
  const carry=sum>>>16,low=sum&65535
  const folded=low+carry
  return {sum,carry,low,folded,checksum:(~folded)&65535}
}
