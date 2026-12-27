export type Booking = {active:boolean;left:number;seen:(number|null)[];confirmed:boolean[]}
export function newBooking(active=false):Booking {
  return {active,left:1,seen:[null,null],confirmed:[false,false]}
}
export function bookingOpen(s:Booking,i:number) {
  return !s.confirmed[i]&&s.seen[i]!==0&&(!s.active||s.seen[1-i]!==1||s.confirmed[1-i])
}
export function book(s:Booking,i:number):Booking {
  if(!bookingOpen(s,i)) return s
  if(s.seen[i]===null) return {...s,seen:s.seen.map((v,j)=>j===i?s.left:v)}
  return {...s,left:0,confirmed:s.confirmed.map((v,j)=>i===j||v)}
}

export const readers={a:1,b:0,current:1,retired:false,concurrent:false}
export function rcu(s:typeof readers,op:'publish'|'a'|'b'|'collect') {
  if(op==='publish') return {...s,current:2}
  if(op==='collect') return !s.retired&&s.current===2&&s.a!==1&&s.b!==1?{...s,retired:true,concurrent:s.b===2}:s
  return {...s,[op]:s[op]?0:s.current}
}

export const slotPhases=['空闲','写入中','可读','读取中'] as const
export const freshQueue={slots:[0,0],head:0,tail:0,done:0}
export function exchange(s:typeof freshQueue,producer:boolean) {
  const index=producer?s.tail:s.head
  const phase=s.slots[index]
  if((phase<2)!==producer) return s
  const slots=s.slots.map((st,i)=>i===index?(st+1)%4:st)
  return {slots,head:phase===3?1-s.head:s.head,tail:phase===1?1-s.tail:s.tail,done:s.done+Number(phase===3)}
}

export const pipeStart={bytes:'ABCD',writers:2,result:'未读取',waiting:false}
export function pipeTransfer(s:typeof pipeStart,op:'read'|'close'|'write'):typeof pipeStart {
  if(op==='read') {
    if(s.bytes) return {...s,bytes:s.bytes.slice(3),result:s.bytes.slice(0,3),waiting:false}
    return {...s,result:s.writers?'等待读取':'EOF',waiting:s.writers>0}
  }
  if(!s.writers) return s
  const next=op==='close'?{...s,writers:s.writers-1}:s.bytes.length>4?s:{...s,bytes:s.bytes+'XY'}
  return s.waiting?pipeTransfer(next,'read'):next
}
