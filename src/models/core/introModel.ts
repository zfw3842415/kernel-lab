// Teaching cases run locally without calling a host kernel.
export function shortRead(start:number, requested:number, size=5000) {
  const delivered=Math.min(requested,Math.max(0,size-start))
  return {delivered,end:start+delivered,remaining:Math.max(0,size-start-delivered)}
}

export function serviceCost(useDaemon:boolean,hits:number) {
  const requests=useDaemon?10-hits:0
  return {requests,total:requests*100}
}

export const freshRequest={creator:true,consumer:false,used:false,rejected:false}
export type Request = typeof freshRequest
export function moveRequest(r:Request,action:'submit'|'reject'|'release'|'finish'):Request {
  if(action==='release') return {...r,creator:false}
  if(action==='finish') return r.consumer ? {...r,consumer:false,used:true} : r
  if(!r.creator||r.consumer||r.rejected||r.used) return r
  return action==='submit'?{...r,consumer:true}:{...r,rejected:true}
}

export const message = [0x07,0x78,0x56,0x34,0x12]
export function decode(size:number,bigEndian:boolean) {
  if(size<5) return null
  const bytes=message.slice(1)
  if(!bigEndian) bytes.reverse()
  return bytes.reduce((value,b)=>value*256+b,0)
}

export type BuildChoice = {config:number;loaded:boolean}
export const moduleStart:BuildChoice={config:0,loaded:false}
export function reconfigure(choice:number):BuildChoice {
  return {config:choice,loaded:false}
}
export function toggleModule(choice:BuildChoice):BuildChoice {
  return choice.config===1?{...choice,loaded:!choice.loaded}:choice
}
