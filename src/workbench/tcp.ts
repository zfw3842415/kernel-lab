/** Unidirectional sender, no window scaling or SACK. All four segments fit the send window. */
export const isn=1000,remote=7000,segment=100,segments=4
export type Message={src:'client'|'server';kind:'SYN'|'SYN + ACK'|'ACK'|'DATA'|'RTO'|'重传';seq:number;ack?:number;bytes:number;lost?:boolean;detail:string}
export type WireFrame={left:string;right:string;ack:number;received:number[];next:number;sent:number;events:Message[];message?:Message;goals:string[]}
const first=isn+1
export function wire(loss:boolean){
  const frames:WireFrame[]=[]
  const state:WireFrame={left:'CLOSED',right:'LISTEN',ack:isn,received:[],next:isn,sent:0,events:[],goals:[]}
  const save=(msg?:Message,credit?:string)=>{
    if(msg){state.events.push(msg);state.message=msg}
    if(credit)state.goals.push(credit)
    frames.push({...state,received:[...state.received],events:[...state.events],goals:[...state.goals]})
  }
  save()
  state.left='SYN-SENT';state.right='SYN-RECEIVED';state.next=first
  save({src:'client',kind:'SYN',seq:isn,bytes:0,detail:'客户端送出初始序列号 1000。SYN 也占用一个序列号，因此首个数据字节从 1001 开始。'})
  state.left='ESTABLISHED';state.ack=first
  save({src:'server',kind:'SYN + ACK',seq:remote,ack:first,bytes:0,detail:'服务端确认客户端的 SYN，并给出自己的初始序列号 7000。客户端收到后进入 ESTABLISHED。'})
  state.right='ESTABLISHED'
  save({src:'client',kind:'ACK',seq:first,ack:remote+1,bytes:0,detail:'服务端收到对自身 SYN 的确认，两端连接建立。纯 ACK 不消耗数据序列号。'},'open')
  const data=(k:number,repeat=false)=>{
    const seq=first+segment*k,lost=loss&&k===1&&!repeat
    if(!repeat){state.next=seq+segment;state.sent++}
    if(!lost)state.received.push(k)
    save({src:'client',kind:repeat?'重传':'DATA',seq,ack:remote+1,bytes:segment,lost,detail:lost?'第 2 段在传输中丢失，发送方暂时不知道。接收端不会为这个未到达的报文单独发送 ACK。':
      repeat?'使用原序列号重新发送缺失的 100 字节。接收端现在拥有所有连续字节，发送端还要等累计确认。':
        '第 '+(k+1)+' 段携带字节 '+seq+' 到 '+(seq+segment-1)+'。'+(loss&&k>1?'接收端暂存乱序数据。':'接收端按序收到这段数据。')})
    if(lost)return
    const before=state.ack
    while(state.received.includes((state.ack-first)/segment))state.ack+=segment
    const gap=state.ack===before
    save({src:'server',kind:'ACK',seq:remote+1,ack:state.ack,bytes:0,detail:gap?'还有空洞。累计确认仍停在 1101，表示下一个期望收到的字节。':repeat?'空洞补齐，ACK 直接前进到 1401，之前暂存的乱序数据同样得到确认。':'ACK 前进到 '+state.ack+'。接收端已经连续收到该序号之前的字节。'},repeat?'recover':gap&&!state.goals.includes('gap')?'gap':undefined)
  }
  for(let k=0;k<segments;k++)data(k)
  if(loss){
    save({src:'client',kind:'RTO',seq:state.ack,bytes:0,detail:'只收到两次重复 ACK。简化模型等待重传定时器到期，准备重传最早未确认段。这一步没有报文上网。'})
    data(1,true)
  }
  return frames
}
