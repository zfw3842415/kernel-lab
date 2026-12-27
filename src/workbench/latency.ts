// Strictly synthetic pairs. The exit CPU gets one count per completed operation.
export type Lane='all'|'0'|'1'
export type Sample={id:number;tid:number;start:number;end:number;cpu:number;exit:number}
export const samples:Sample[]=[5,10,6,17,7,4,9,2,25,162,4,12,1,6,68,5,7,36,3,9,7,4,132,11].map((d,i)=>{
  const cpu=i%2,exit=i%5===2?1-cpu:cpu
  return {id:i+1,tid:142+(i%4),start:i*200,end:i*200+d,cpu,exit}
})
export const buckets=Array.from({length:8},(_,i)=>({lo:2**i,hi:2**(i+1)-1}))
export const bucket=(d:number)=>Math.floor(Math.log2(d))
export const latency=(sample:Sample)=>sample.end-sample.start
export function histogram(count:number,lane:Lane){
  const prefix=samples.slice(0,count)
  const list=prefix.filter(s=>lane==='all'||s.exit===Number(lane))
  const bars=buckets.map((_,i)=>list.filter(s=>bucket(latency(s))===i))
  const sorted=list.map(latency).sort((a,b)=>a-b)
  const p95=sorted[Math.ceil(sorted.length*.95)-1]??0
  return {bars,list,p95,latest:prefix.at(-1),migrated:list.filter(s=>s.cpu!==s.exit).length}
}
export function histGoal(count:number,lane:Lane,changed:boolean,selected?:number){
  return [
    count>=3&&samples.slice(0,count).some(s=>s.cpu!==s.exit)?'pair':undefined,
    changed&&count===samples.length&&lane==='all'?'merge':undefined,
    selected===7&&histogram(count,lane).bars[7].length>0?'tail':undefined,
  ]
}
