export const capacity=16
export type Ring={head:number;size:number;arrived:number;rx:number;irqs:number;polls:number;dropped:number;scheduled:boolean;worked:number;returned:number;note:string;won:string[];last?:'push'|'poll'}
export function emptyRing():Ring{
  return {head:0,size:0,arrived:0,rx:0,irqs:0,polls:0,dropped:0,scheduled:false,worked:0,returned:0,note:'接收环为空，中断已开启。注入一批包，让设备通知 CPU。',won:[]}
}
function check(n:number){if(!Number.isInteger(n)||n<0||n>128)throw Error('数量超出范围')}
export function packets(r:Ring,count:number):Ring{
  check(count)
  if(!count)return r
  const placed=Math.min(count,capacity-r.size)
  const lost=count-placed,notify=!r.scheduled
  const note='新收 '+placed+' 个包。'+(notify?'首批包触发一次中断，安排 NAPI 并屏蔽本队列的新中断。':'轮询已调度，本批次没有再产生中断。')+(lost?'环已满，另丢弃 '+lost+' 个包。':'')
  return {...r,size:r.size+placed,arrived:r.arrived+count,dropped:r.dropped+lost,irqs:r.irqs+Number(notify),scheduled:true,last:'push',worked:0,returned:0,note,won:notify&&count>=2?['interrupt']:[]}
}
export function poll(r:Ring,budget:number):Ring{
  check(budget)
  if(!r.scheduled)return r
  const worked=Math.min(r.size,budget),size=r.size-worked
  // If the last batch exactly consumes budget, take an extra poll to report completion.
  const scheduled=worked===budget
  const note=!budget?'预算为 0，只允许本模型未展开的发送完成处理。接收环保持不变，不能调用 napi_complete_done。':
    !scheduled?'本次收 '+worked+' 个，少于预算。成功完成轮询并重新打开中断。':
      size?'用尽本轮预算，仍有 '+size+' 个包等待。保持中断屏蔽，等待下轮处理。':'最后一个包刚好耗尽预算。本模型选择再轮询一次，确认已排空。'
  return {...r,size,head:(r.head+worked)%capacity,rx:r.rx+worked,polls:r.polls+1,scheduled,last:'poll',worked,returned:worked,note,
    won:!scheduled?['finish']:size&&budget>0?['budget']:[]}
}
export function queued(s:Ring,i:number){
  return (capacity+i-s.head)%capacity<s.size
}
