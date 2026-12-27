import type {Tone} from '../site'

export const lanes=[['sys','read()'],['cpu','CPU 0'],['task','读线程'],['io','块设备']] as const
export type Lane=typeof lanes[number][0]
export const kinds:Record<string,[string,Tone]>={
  call:['调用','blue'],cpu:['执行','blue'],other:['其他工作','violet'],run:['运行','green'],block:['阻塞','amber'],
  ready:['就绪','violet'],request:['设备请求','red'],copy:['复制','green'],exit:['返回','blue'],
}
export type Interval={lane:Lane;start:number;end:number;kind:string;name:string;info:string}
export const laneName=(id:string)=>lanes.find(([n])=>n===id)?.[1]??id
const track=(lane:Lane,start:number,end:number,kind:string,name:string,info:string):Interval=>({lane,start,end,kind,name,info})
export const warm=[
  track('sys',0,2,'call','进入 read','从线程发出系统调用开始计时。这里模拟普通文件的缓冲读取。'),
  track('cpu',0,18,'cpu','CPU 处理读请求','这段时间读线程一直在这颗 CPU 上运行，包含系统调用内的工作。'),
  track('task',0,18,'run','运行','没有因为存储请求而被切走，线程运行时间与本次调用时长相同。'),
  track('sys',2,7,'call','页缓存命中','内核在页缓存中找到有效数据，无需发起块请求。'),
  track('sys',7,16,'copy','拷贝到用户空间','从已经驻留的页复制目标字节，更新文件位置。'),
  track('sys',16,18,'exit','read 返回','在第 18 μs 返回。本次设备轨为空，命中缓存仍需查找和复制。'),
]
export const cold=[
  track('sys',0,10,'call','查找与提交','页缓存里缺目标数据，文件系统准备向后端设备请求数据。'),
  track('cpu',0,12,'cpu','读线程执行','CPU 先执行查找、提交和等待准备。注意设备请求和线程切出的起点不同。'),
  track('task',0,12,'run','运行','请求提交前后都需要少量 CPU 工作。'),
  track('io',10,180,'request','设备请求','从下发到完成共 170 μs，前 2 μs 与线程仍在运行的时间重叠。'),
  track('sys',10,214,'call','系统调用尚未返回','这段墙钟时间包含提交后的处理、阻塞和唤醒后的排队。CPU 不必一直执行这个调用。'),
  track('task',12,180,'block','阻塞等待读取','线程在第 12 μs 被切出，直到第 180 μs 完成事件将它唤醒，阻塞时长为 168 μs。'),
  track('cpu',12,214,'other','其他工作','CPU 可执行其他任务，也可能处理设备中断。这一段不能全部计入 read 线程的 CPU 时间。'),
  track('task',180,214,'ready','就绪，等待 CPU','数据已经可用。读线程从被唤醒到调度切入又等了 34 μs。'),
  track('task',214,230,'run','继续运行','线程切回 CPU，重新检查数据状态，再完成数据复制和返回。'),
  track('cpu',214,230,'cpu','读线程恢复执行','第二段运行用时 16 μs，与前一段相加为 28 μs。'),
  track('sys',214,228,'copy','复制结果','请求完成后继续处理就绪的缓存数据。'),
  track('sys',228,230,'exit','read 返回','总时长 230 μs，按读线程拆分为运行 28、阻塞 168、就绪 34 μs。跨轨道区间不能直接相加。'),
]
export function analyze(spans:Interval[]){
  const total=Math.max(...spans.map(s=>s.end))
  const sum=(kind:string)=>spans.filter(s=>s.lane==='task'&&s.kind===kind).reduce((n,s)=>n+s.end-s.start,0)
  return {total,running:sum('run'),blocked:sum('block'),ready:sum('ready'),hasTask:spans.some(s=>s.lane==='task')}
}
export function traceWin(mode:string,item:Interval){
  if(mode==='warm'&&item.kind==='exit')return 'hit'
  if(mode==='cold'&&item.kind==='block')return 'disk'
  if(mode==='cold'&&item.kind==='ready')return 'ready'
}
export function csv(items:Interval[]){
  return ['lane,start_us,end_us,kind,name',...items.map(s=>[s.lane,s.start,s.end,s.kind,s.name.replaceAll(',','，')].join(','))].join('\n')+'\n'
}
function parseCsv(raw:string){
  const [head,...lines]=raw.split(/\r?\n/)
  if(head.trim().toLowerCase()!=='lane,start_us,end_us,kind,name')throw Error('CSV 首行需要 lane,start_us,end_us,kind,name。可下载样本作参考。')
  return lines.filter(line=>line.trim()).map(line=>{
    const [lane,start,end,kind,...name]=line.split(',').map(v=>v.trim())
    return {lane,start:start?Number(start):NaN,end:end?Number(end):NaN,kind,name:name.join(',')}
  })
}
export function parseTrace(input:string):Interval[]{
  const raw=input.trim()
  if(!raw||raw.length>512000)throw Error('请选择非空且小于 500 KB 的样本。')
  let rows:unknown
  if(raw[0]==='['||raw[0]==='{'){
    try{const obj=JSON.parse(raw);rows=Array.isArray(obj)?obj:obj?.spans}
    catch{throw Error('JSON 格式不正确。请检查引号、逗号和括号。')}
  }else rows=parseCsv(raw)
  if(!Array.isArray(rows)||rows.length<1||rows.length>120)throw Error('样本应包含 1 至 120 个时间区间。')
  const result=rows.map((v,i)=>{
    if(!v||typeof v!=='object'||!lanes.some(([id])=>id===v.lane)||typeof v.kind!=='string'||!Object.hasOwn(kinds,v.kind))throw Error('第 '+(i+1)+' 个区间的轨道或类型不受支持。')
    if(!Number.isFinite(v.start)||!Number.isFinite(v.end)||v.start<0||v.end<=v.start||v.end>1e9)throw Error('第 '+(i+1)+' 个时间区间无效。请使用从 0 开始的相对微秒数，终点必须大于起点。')
    if(typeof v.name!=='string'||!v.name.trim()||v.name.length>64)throw Error('每个区间需要 1 至 64 个字符的名称。')
    const info=typeof v.info==='string'&&v.info.trim()?v.info.slice(0,320):'本机导入的时间区间。轨道含义和计时精度以采集方式为准。'
    return track(v.lane,v.start,v.end,v.kind,v.name.trim(),info)
  }).sort((a,b)=>a.start-b.start)
  const end:Partial<Record<Lane,number>>={}
  for(const v of result){
    if(v.start<(end[v.lane]??0))throw Error(laneName(v.lane)+' 轨道存在重叠区间。请拆分并发事件后再导入。')
    end[v.lane]=v.end
  }
  return result
}
