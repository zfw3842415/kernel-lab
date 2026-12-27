/** One CPU. Three always-runnable peers, no slice truncation until a request completes.
 * Virtual clock is the weighted mean of all vruntimes. Wall time is integral ms. */
export const names=['A','B','C'] as const
export const normal:Parameter[]=[{weight:1,request:3},{weight:1,request:3},{weight:1,request:2}]
export const maxTime=24
export type Parameter={weight:number; request:number}
export type Run={task:number;start:number;end:number}
export type Job=Parameter&{task:number;served:number;v:number;lag:number;deadline:number;eligible:boolean;skipped:boolean}
export type Frame={t:number;clock:number;jobs:Job[];chosen:number;history:Run[];locked:boolean}
const negligible=1e-9
export function computeCPU(parameters:Parameter[],length=maxTime):Frame[]{
  if(parameters.length!==names.length||parameters.some(({weight,request})=>![weight,request].every(n=>Number.isInteger(n)&&n>0&&n<=12))||!Number.isInteger(length)||length<1||length>240)throw Error('调度参数超出范围')
  const served=[0,0,0],history:Run[]=[],frames:Frame[]=[]
  const total=parameters.reduce((n,p)=>n+p.weight,0)
  let running=-1
  for(let t=0;t<=length;t++){
    const clock=t/total
    const jobs=parameters.map(({weight,request},task)=>{
      const v=served[task]/weight
      const lag=weight*(clock-v)
      const deadline=(Math.floor(served[task]/request)+1)*request/weight
      return {task,weight,request,served:served[task],v,lag,deadline,eligible:lag>=-negligible,skipped:false}
    })
    const locked=running!==-1
    if(!locked)running=jobs.filter(j=>j.eligible).sort((a,b)=>a.deadline-b.deadline||a.v-b.v||a.task-b.task)[0].task
    const chosen=running
    for(const j of jobs)j.skipped=!locked&&!j.eligible&&j.deadline+negligible<jobs[chosen].deadline
    frames.push({t,clock,jobs,chosen,locked,history:history.map(x=>({...x}))})
    if(!locked)history.push({task:chosen,start:t,end:t+1})
    else history[history.length-1].end++
    if(++served[chosen]%jobs[chosen].request===0)running=-1
  }
  return frames
}
export function cpuWins(frames:Frame[],until:number){
  const goals:string[]=[]
  const [a,b,c]=frames[until].jobs
  if(until>=1&&c.request<Math.min(a.request,b.request)&&frames[0].chosen===2)goals.push('priority')
  if(until===maxTime&&b.weight===2*a.weight&&a.served>0&&b.served===a.served*2)goals.push('weight')
  if(frames.slice(0,until+1).some(f=>f.jobs.some(j=>j.skipped)))goals.push('eligible')
  return goals
}
