const weights = [1024,820,655,526,423,335,272,215,172,137,110]
export function weightShare(a:number,b:number) {
  const wa=weights[a],wb=weights[b],share=wa/(wa+wb)
  return {wa,wb,share}
}

// This diagram permits a switch only at t = 4, 8 or 12.
export function wakeState(ready:number,now:number) {
  const start=Math.ceil(ready/4)*4
  const phase=now<ready?'sleep':now<start?'ready':'running'
  return {start,delay:start-ready,phase} as const
}

export function identity(inner:boolean,member:boolean) {
  const tgid=inner?1:8300
  return {tgid,tid:member?(inner?12:8311):tgid}
}

// Serial execution: child first, parent reads two bytes after wait.
export function openFiles(shared:boolean,bytes:number,closeOnExec:boolean) {
  const data='ABCDEF'
  const parent=shared?bytes:0
  return {parent,read:data.slice(parent,parent+2),beforeExec:data.slice(0,bytes),child:closeOnExec?null:bytes}
}

export function dispatch(cpu:number,remoteDelay:number) {
  const arrival=2+(cpu===1?remoteDelay:0)
  const start=Math.max(arrival,cpu===0?7:4)
  return {arrival,start,delay:start-2}
}

export function fairChoice(progress:number,request:number) {
  const times=[4,5,progress]
  const total=times.reduce((a,b)=>a+b,0)
  const deadlines=[12,11,progress+request]
  const eligible=times.map(t=>t*times.length<=total)
  const winner=[0,1,2].filter(i=>eligible[i]).sort((a,b)=>deadlines[a]-deadlines[b])[0]
  return {times,average:total/3,eligible,deadlines,winner}
}

// A and B stay runnable. One higher-priority job arrives at t=2.
export function realtime(roundRobin:boolean,quantum:number,urgent:number) {
  let task='A',balance=quantum
  const sequence=Array.from({length:14},(_,t)=>{
    if(t>=2 && t<2+urgent) return 'H'
    const selected=task
    if(roundRobin && --balance===0) {
      balance=quantum
      task=task==='A'?'B':'A'
    }
    return selected
  })
  return {sequence,firstB:sequence.indexOf('B')}
}

export function groupBudget(limit:number,workers:number) {
  const run=Math.min(100,limit/workers)
  return {run,wait:100-run,used:run*workers,spare:limit-run*workers}
}
