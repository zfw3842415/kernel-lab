export const depth=4
export type Flight={seq:number;offset:number;bytes:number}
export type RingState={
  head:number;tail:number;cHead:number;cTail:number
  queue:Flight[];running:Flight[];ready:Flight[]
  action:string;message:string
}
export type RingOp={op:'prepare'|'submit'|'consume'}|{op:'finish';seq:number}
export const slot=(k:number)=>k&(depth-1)
function request(n:number):Flight{
  const offset=slot(n-1)*4096
  return {seq:n,offset,bytes:Math.max(0,Math.min(4096,10240-offset))}
}
export function startRing():RingState{
  return {head:0,tail:3,cHead:0,cTail:0,queue:[1,2,3].map(request),running:[],ready:[],
    action:'准备完毕',message:'应用已放入 3 个独立读请求。把它们一起提交，随后任选一个先完成。'}
}
export function ringStep(s:RingState,op:RingOp):[RingState,string?]{
  switch(op.op){
    case 'prepare':{
      // Application admission limit, separate from kernel queue limits.
      if(s.tail-s.cHead>=depth)return [s]
      const req=request(s.tail+1)
      return [{...s,queue:[...s.queue,req],tail:s.tail+1,
        action:'准备 #'+req.seq,message:'SQ 尾位置 '+s.tail+' 映射到槽 '+slot(s.tail)+'。请求读取偏移 '+req.offset+' 处的 4096 字节。'},
        s.tail>=depth?'wrap':undefined]
    }
    case 'submit':{
      if(!s.queue.length)return [s]
      return [{...s,head:s.tail,running:[...s.running,...s.queue],queue:[],
        action:'提交 '+s.queue.length+' 项',message:'内核已消费这批 SQE，提交队列的头向前移动。请求已被接受，实际完成时间仍可能不同。'},
        s.queue.length>=3?'batch':undefined]
    }
    case 'finish':{
      const req=s.running.find(r=>r.seq===op.seq)
      if(!req)return [s]
      const out=s.running.some(r=>r.seq<req.seq)
      const why=req.bytes===4096?'读满一个块。':req.bytes===0?'从文件末尾之后开始读，返回 0。':'距文件末尾仅剩 2048 字节，得到一次短读。'
      return [{...s,running:s.running.filter(r=>r!==req),ready:[...s.ready,req],cTail:s.cTail+1,
        action:'#'+req.seq+' 完成',message:why+'完成项通过 user_data = '+req.seq+' 找到原请求。'+(out?'提交更早的请求仍在执行。':'应用还需消费这条 CQE。')},
        out?'order':undefined]
    }
    case 'consume':{
      if(!s.ready.length)return [s]
      const [req,...ready]=s.ready
      return [{...s,cHead:s.cHead+1,ready,action:'取回 #'+req.seq,
        message:'应用读出 res = '+req.bytes+'，把 CQ 头推进一格。现在可以复用与此次请求关联的缓冲区。'}]
    }
  }
}
