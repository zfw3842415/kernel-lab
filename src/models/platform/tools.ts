/** n=0, m=1, y=2. Two visible tristates, ordinary depends on, modules enabled. */
export const tristates=['n','m','y']
export const tristateNames=['关闭','模块','内建']
export const configValue=(provider:number,requested:number)=>Math.min(provider,requested)

export function objectPlan(mode:number,edit:number) {
  const built=mode!==0
  const objects=['core.o','bus.o'].map((name,i)=>({
    name,enabled:built,compile:built&&(edit===2||i===edit)
  }))
  const link=objects.some(o=>o.compile)
  return {objects,link,target:mode===1?'demo.ko':mode===2?'built-in.a':'未纳入构建',module:mode===1}
}

/** Read-path waypoints, restricted to ordinary local files that use these helpers. */
export function readWaypoints(cached:boolean,direct:boolean) {
  return {cached:cached&&!direct,filemap:!direct,block:direct||!cached,driver:direct||!cached}
}
export function changeTest(bound:number,index:number,lastIndex:boolean) {
  const old=index<=bound,updated=index<bound,expected=lastIndex?old:updated
  return {old,updated,expected,different:old!==updated}
}

export function locate(origin:number,offset:number,sameBuild:boolean) {
  const sample=origin+offset
  return {sample,usable:sameBuild,instruction:sameBuild?offset/4:null}
}

export function validateLab(target:number,item:number) {
  // A pure data-structure test, x86-specific early boot and device DMA respectively.
  return target>=item
}

export function specialize(literal:boolean,inline:boolean,n:number) {
  const folded=literal&&inline
  return {
    output:n*4+1,folded,call:!inline,
    expr:folded?String(n*4+1):inline?'n × 4 + 1':'slots('+(literal?n:'n')+')'
  }
}

export type JobState={queue:boolean;worker:boolean}
export const queued:JobState={queue:true,worker:false}
export function moveJob(state:JobState,action:'get'|'drop'|'finish'):JobState {
  if(action==='get'&&state.queue)return {...state,worker:true}
  if(action==='drop')return {...state,queue:false}
  if(action==='finish')return {...state,worker:false}
  return state
}
export const jobRefs=({queue,worker}:JobState)=>Number(queue)+Number(worker)

export function loading(space:number,source:number,destination:number) {
  // All sizes in teaching units of 1 MiB. Source [s,s+2), output [d,d+5).
  const overlap=Math.max(0,Math.min(source+2,destination+5)-Math.max(source,destination))
  const excess=Math.max(0,destination+5-space)
  return {overlap,excess,ok:overlap===0&&excess===0}
}
export function checkInit(dynamic:boolean,file:boolean,executable:boolean,interpreter:boolean) {
  const stages=['/init','执行权限',dynamic?'ELF 解释器':'/bin/sh','进入用户态']
  const passed=[file,executable,interpreter,true]
  const error=passed.findIndex(v=>!v)
  return {stages,error,ok:error<0}
}

export function loadSegment(fileKiB:number,memoryKiB:number) {
  const valid=fileKiB<=memoryKiB
  const zeroKiB=valid?memoryKiB-fileKiB:0
  return {valid,zeroKiB,pages:valid?Math.ceil(memoryKiB/4):0}
}

export function relocate(symbol:number,addend:number,place:number,relative:boolean) {
  const value=symbol+addend-(relative?place:0)
  return {value,expression:relative?'S + A − P':'S + A'}
}

export function sampleTrials(count:number,changed:boolean) {
  const base=Array.from({length:count},()=>false)
  const trial=base.map((_,i)=>[3,11,13,20].includes(i+1)||(changed&&(i+1)%6===0))
  return {base,trial,failures:trial.filter(Boolean).length}
}

/** Candidate for next cycle. Stable additionally requires eligibility and a backport. */
export function branchState(stage:number,fix:boolean) {
  const integrated=stage>=1
  const accepted=stage>=2
  const released=stage>=3
  const stable=fix&&stage>=4
  return {integrated,accepted,released,stable}
}

export const patchNotes=[
  {text:'旧条件把下标 count 当成了合法值。',category:0,why:'根因是以后理解修复时仍需要的内容。'},
  {text:'v2 按上轮建议改了示例变量名。',category:1,why:'版次之间的调整帮助当前审阅者比较，通常放在分隔线后。'},
  {text:'只有本地自测，却写上同事的 Reviewed-by。',category:2,why:'没有得到相应评审确认，不能代替他人添加标签。'},
  {text:'count 为 4 时验证 3、4、5 的边界结果。',category:0,why:'简短且有针对性的验证方法便于后来者复核。'},
] as const

/** Nearest-rank percentile of a discrete mixture, without averaging quantiles. */
export function workload(share:number,newPolicy:boolean) {
  if(!Number.isInteger(share)||share<0||share>100)throw RangeError('占比必须是 0 到 100 的整数')
  const entries=[
    {ms:newPolicy?6:7,count:(100-share)*98},
    {ms:newPolicy?7:8,count:(100-share)*2},
    {ms:newPolicy?25:22,count:share*98},
    {ms:newPolicy?60:40,count:share*2}
  ]
  let rank=9900,p99=0
  for(const e of entries) {
    rank-=e.count
    if(rank<=0){p99=e.ms;break}
  }
  const mean=entries.reduce((s,e)=>s+e.ms*e.count,0)/10000
  return {entries,p99,mean}
}
