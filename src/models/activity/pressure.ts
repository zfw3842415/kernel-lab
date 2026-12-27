import {seq} from './core'

export type FrameState='dirty'|'io'|'clean'|'free'
export type FlushEvent='submit'|'finish'|'reclaim'
export function freshCache():FrameState[]{
  return seq(12).map(i=>i<8?'dirty':i<10?'clean':'free')
}
export function flushFrame(rows:FrameState[],event:FlushEvent){
  const pair:{[K in FlushEvent]:[FrameState,FrameState]}={
    submit:['dirty','io'],finish:['io','clean'],reclaim:['clean','free']
  }
  const [from,to]=pair[event]
  return rows.map(x=>x===from?to:x)
}

// Chapters 17.2–5 illustrate the historical pool with explicit, simplified workloads.
export function parallelJobs(slow:number,fast:number,both:boolean){
  const start=both?0:slow,end=start+fast
  return {start,end,total:Math.max(end,slow)}
}
export function resizePool(size:number,ms:number,starved:boolean){
  const delta=ms<=1000?0:starved?+(size<8):size>2?-1:0
  return {size,delta,next:size+delta}
}

export function wakeRace(safe:boolean,early:boolean){
  // Worker is listed first. In the safe case, status is set before publication under lock.
  const setSleep='标记睡眠',list='入空闲表',send='派活唤醒',run='调度检查'
  const order=early?(safe?[setSleep,list,send,run]:[list,send,setSleep,run]):(safe?[setSleep,list,run,send]:[list,setSleep,run,send])
  const lost=order.indexOf(send)<order.indexOf(setSleep)
  return {order,lost}
}

export function assignPool(available:number,reverse:boolean,stage:number){
  return (reverse?['乙','甲']:['甲','乙']).map((name,i)=>({
    name,worker:i<available?i+1:0,
    state:i>=available?'需重试':['已派发','I/O 在途','已完成'][stage]
  }))
}

// Simplified periodic checks aligned to t=0. Eligibility alone does not start I/O.
export function scan(dirtyAt:number,age:number,interval:number){
  const ready=dirtyAt+age
  const chosen=Math.ceil(ready/interval)*interval
  return {ready,chosen,extra:chosen-ready}
}

export function dirtyStats(pages:number,sent:number,done:number){
  // Four KiB pages. No redirties in this isolated batch.
  const io=Math.min(pages,sent),clean=Math.min(io,done)
  return {dirty:(pages-io)/256,pending:(io-clean)/256,clean:clean/256}
}

export const files=[{name:'A',age:48,pages:4},{name:'B',age:34,pages:5},{name:'C',age:8,pages:4}]
export function ageBudget(age:number,budget:number){
  let left=budget
  const batch=files.map(f=>{
    const eligible=f.age>=age,take=eligible?Math.min(left,f.pages):0
    left-=take
    return {...f,take,eligible}
  })
  return {batch,left,used:budget-left}
}

export const paths=[['/work/a','X'],['/backup/b','Y'],['/view/c','X']] as const
export function syncTarget(file:number){
  const selected=paths[file][1]
  return {selected,targets:paths.map(([,sb])=>sb===selected)}
}

export type Inode={name:string;pages:number;retry:boolean}
export const freshQueue:Inode[]=[{name:'A',pages:8,retry:false},{name:'B',pages:1,retry:false},{name:'C',pages:3,retry:false}]
export function inodeStep(q:Inode[],limit:number,arrive=false){
  if(arrive){
    if(!q.some(x=>x.name==='A'))return [...q,{name:'A',pages:1,retry:false}]
    return q.map(f=>f.name==='A'?{...f,pages:f.pages+1}:f)
  }
  if(!q.length)return q
  const [head,...tail]=q
  if(head.pages>limit)tail.push({...head,pages:head.pages-limit,retry:true})
  return tail
}

export const levels=[6,8,7,8,6,4,7,8,7,4]
export function congestion(inputs:number[],release:number){
  let blocked=false,edges=0
  const flags=inputs.map(level=>{
    const prev=blocked
    if(level>=8)blocked=true
    if(level<=release)blocked=false
    if(prev!==blocked)edges++
    return blocked
  })
  return {flags,edges,blocked}
}

// One-second buckets, target fixed at 200 MiB. Bottleneck is sustained write speed.
export function pressure(input:number,output:number,capped:boolean){
  let backlog=0,delayed=0
  const line=[0]
  for(let i=0;i<10;i++){
    const next=Math.max(0,backlog+input-output)
    backlog=capped?Math.min(next,200):next
    delayed+=next-backlog
    line.push(backlog)
  }
  return {line,delayed,backlog,first:line.findIndex(point=>point>=200)}
}

export function spindle(at:number,hold:number){
  // Motor is stopped at t=2+hold if no additional I/O arrives earlier.
  const extra=at>=2+hold
  const awake=seq(16).map(i=>(i>=2&&i<2+hold)||(i>=at&&i<at+hold))
  return {extra,awake,active:awake.filter(Boolean).length}
}

export const syncOptions=['fdatasync(fd)','fsync(fd)','msync(MS_SYNC)','syncfs(fd)','sync()']
// X contains an existing file and an unrelated directory. The mapped range lies inside the file.
// Values describe the requested scope only. Extra work is possible.
export const syncEntries=['映射区','同文件其余数据','仅时间戳的改动','X 中另一目录','Y 上的文件']
export function syncMask(method:number){
  return [[1,1,0,0,0],[1,1,1,0,0],[1,0,0,0,0],[1,1,1,1,0],[1,1,1,1,1]][method]
}

export function syncCost(x:number,y:number,together:boolean){
  // Independent devices. X and Y have data and fixed journal phases.
  const endX=x+3,startY=together?0:endX,endY=startY+y+4
  return {endX,startY,endY,total:Math.max(endX,endY),saved:endX+y+4-Math.max(endX,endY)}
}

export const records=[
  {host:'A',serial:41,type:'SYSCALL'},{host:'A',serial:42,type:'SYSCALL'},
  {host:'B',serial:41,type:'SYSCALL'},{host:'A',serial:41,type:'CWD'},
  {host:'A',serial:42,type:'PATH'},{host:'A',serial:41,type:'PATH'}
]
export function auditGroups(mode:number){
  // Same timestamp, same boot per host.
  const keys=records.map(r=>mode===0?'12.500':mode===1?String(r.serial):r.host+' · '+r.serial)
  const groups=Array.from(new Set(keys))
  return {groups,assignments:keys.map(key=>groups.indexOf(key))}
}

export const activity=[
  {id:'A',auid:1001,call:'openat',rc:-2},{id:'B',auid:1001,call:'openat',rc:4},
  {id:'C',auid:1002,call:'openat',rc:-2},{id:'D',auid:1001,call:'read',rc:-9}
]
export function auditMatch(user:boolean,call:boolean,failure:boolean){
  return activity.map(r=>[!user||r.auid===1001,!call||r.call==='openat',!failure||r.rc<0])
}

export function recordsQueue(rate:number,capacity:number){
  // Batch arrives, consumer drains, excess over the remaining storage is outside the toy queue.
  let queued=0
  return [120,120,30].map((arrive,i)=>{
    const start=queued
    const consumed=Math.min(rate,arrive+start)
    const excess=Math.max(0,start+arrive-consumed-capacity)
    queued=start+arrive-consumed-excess
    return {batch:i+1,start,arrive,consumed,queued,excess}
  })
}
