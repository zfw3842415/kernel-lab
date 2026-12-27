export type Block={base:number;order:number;used:boolean}
export type Event={kind:'split'|'merge'|'alloc'|'free'|'fail';base:number;order:number;blocks:Block[]}
export const pages=32
export const span=(b:Block)=>2**b.order
export const buddyOf=(b:Block)=>b.base^span(b)
export function pool():Block[]{return [{base:0,order:5,used:false}]}
export function scatter():Block[]{return Array.from({length:pages},(_,base)=>({base,order:0,used:base%2===0}))}
export const available=(blocks:Block[])=>blocks.reduce((n,b)=>b.used?n:n+span(b),0)
export const biggest=(blocks:Block[])=>Math.max(0,...blocks.filter(b=>!b.used).map(span))
export function allocate(blocks:Block[],order:number):Event[]{
  if(!Number.isInteger(order)||order<0||order>5)throw Error('请输入 0 至 5 的阶数')
  const steps:Event[]=[]
  const hit=blocks.filter(b=>!b.used&&b.order>=order).sort((a,b)=>a.order-b.order||a.base-b.base)[0]
  if(!hit)return [{kind:'fail',base:-1,order,blocks}]
  const base=hit.base
  let index=blocks.indexOf(hit)
  for(let k=hit.order;k>order;){
    --k
    blocks=[...blocks.slice(0,index),{base,order:k,used:false},{base:base+2**k,order:k,used:false},...blocks.slice(index+1)]
    steps.push({kind:'split',base,order:k,blocks})
  }
  blocks=blocks.map((b,i)=>index===i?{...b,used:true}:b)
  steps.push({kind:'alloc',base,order,blocks})
  return steps
}
export function release(blocks:Block[],base:number):Event[]{
  const hit=blocks.find(b=>b.used&&b.base===base)
  if(!hit)throw Error('请选择一个占用块的起点')
  let order=hit.order
  blocks=blocks.map(b=>b===hit?{...b,used:false}:b)
  const steps:Event[]=[{kind:'free',base,order,blocks}]
  while(order<5){
    const other=base^2**order
    if(!blocks.some(b=>b.base===other&&b.order===order&&!b.used))break
    base=Math.min(base,other)
    order++
    blocks=[...blocks.filter(b=>b.base<base||b.base>=base+2**order),{base,order,used:false}].sort((a,b)=>a.base-b.base)
    steps.push({kind:'merge',base,order,blocks})
  }
  return steps
}
export function buddyWins(log:Event[]){
  const last=log.at(-1)
  if(!last)return []
  const won:string[]=[]
  if(last.kind==='alloc'&&last.order===1&&log.filter(o=>o.kind==='split').length===4)won.push('split')
  if(last.kind==='fail'&&last.order===3&&available(last.blocks)===16)won.push('fragment')
  if(last.kind==='merge'&&last.order===5)won.push('merge')
  return won
}
