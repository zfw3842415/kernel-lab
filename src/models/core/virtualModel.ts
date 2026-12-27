// All offsets and pages are synthetic. No addresses are dereferenced.
export function touch(seen:number[],i:number) {
  return seen.includes(i)?seen:[...seen,i]
}
export function layout(late:boolean,index:number) {
  const base=late?9:4
  const byte=index*4096+0x120
  return {base,address:base*4096+byte,fileOffset:0x2000+byte}
}

export const blankMap={privateMode:true,writer:'A',cache:'A',synced:'A'}
export function modifyMap(state:typeof blankMap,op:'write'|'sync') {
  if(op==='sync') return {...state,synced:state.cache}
  return {...state,writer:'B',cache:state.privateMode?state.cache:'B'}
}

export const indexedRegions=[
  {name:'A',virt:1,file:4,length:3},
  {name:'B',virt:7,file:6,length:3},
]
export function rangeQuery(key:'virt'|'file',page:number) {
  return indexedRegions.map(r=>page>=r[key]&&page<r[key]+r.length)
}

export const allWritable=[true,true,true,true,true,true]
export function permissions(access:boolean[]) {
  const groups:{a:number;b:number;write:boolean}[]=[]
  access.forEach((write,i)=>{
    const last=groups[groups.length-1]
    if(last && last.write===write) last.b++
    else groups.push({a:i,b:i+1,write})
  })
  return groups
}

export function fileAxis(filePage:number,delta:number) {
  const a=3*4096+32
  const b=filePage*4096+delta
  return {a,b,samePage:filePage===3,sameByte:a===b}
}

export const intact=[true,true,true,true]
export function partialUnmap(selected:boolean[]) {
  let regions=0
  const pages=selected.map((live,i)=>{
    if(live && !selected[i-1]) regions++
    return live?10+i:null
  })
  return {regions,pages}
}

export function reversePage(filePage:number,view:number) {
  const entries=[{name:'A',base:100,file:7,count:4},{name:'B',base:20,file:9,count:2},{name:'C',base:30,file:2,count:4}]
  return entries.map(({name,base,file,count},i)=>{
    const candidate=filePage>=file&&filePage<file+count
    const present=candidate&&(i!==1||view===0)
    return {name,candidate,present,virtual:base+filePage-file}
  })
}

export function heap(step:number) {
  const brk=0x3c00+step*256
  const end=Math.ceil(brk/4096)*4096
  return {brk,end,pages:(end-0x3000)/4096}
}

export function pageFault(region:number,write:boolean) {
  if(!region) return 'no-vma'
  if(region===1 && write) return 'denied'
  if(region===3) return 'beyond'
  return write?'allocate':'zero'
}

export const twins={p:65,q:65,pFrame:7,qFrame:7,copies:0,reused:0}
export function copyOnWrite(s:typeof twins,child:boolean) {
  const shared=s.pFrame===s.qFrame
  const next={...s,copies:s.copies+Number(shared),reused:s.reused+Number(!shared)}
  if(child) return {...next,q:66,qFrame:shared?8:s.qFrame}
  return {...next,p:67,pFrame:shared?8:s.pFrame}
}

export function recovery(canFault:boolean,mapped:boolean,fixup:boolean) {
  if(canFault&&mapped) return 'retry'
  return fixup?'recover':'fault'
}

export function userTransfer(left:number,stream:boolean) {
  const sent=16-left
  const error=sent===0 || (!stream&&sent!==16)
  return {sent,error,reported:error?'−EFAULT':stream?sent+' B':'进入校验'}
}
