/** Small deterministic teaching models. No live counters or kernel side effects. */
export function recent(sequence:string,capacity:number) {
  if (!Number.isInteger(capacity)||capacity<1) throw RangeError('页框数必须为正整数')
  const stack:string[]=[]
  let faults=0
  return [...sequence].map(page=>{
    const index=stack.indexOf(page)
    let victim=''
    if(index>=0) stack.splice(index,1)
    else {
      faults++
      if(stack.length===capacity) victim=stack.shift()!
    }
    stack.push(page)
    return {page,hit:index>=0,victim,stack:[...stack],faults}
  })
}

export function recovery(scanned:number,reclaimed:number,swapOut:number) {
  if(scanned<0||reclaimed<0||reclaimed>scanned||swapOut<0) throw RangeError('教学采样窗口需要非负计数，回收量不超过本批扫描量')
  return {yieldPercent:scanned?Math.round(100*reclaimed/scanned):null,left:scanned-reclaimed,swapOut}
}

export function swapAreas(request:number,first:'a'|'b'|'only') {
  const free=[3,first==='only'?0:6]
  const order=first==='b'?[1,0]:[0,1]
  const pages:number[][]=[[],[]]
  for(let i=1;i<=request;i++) {
    const device=order.find(k=>free[k]>0)
    if(device===undefined) break
    free[device]--
    pages[device].push(i)
  }
  return {pages,free,unserved:request-pages[0].length-pages[1].length}
}

/** No evictions. One read takes four ticks, independent I/O can overlap. */
export function swapReaders(same:boolean,arrival:number) {
  const firstDone=4
  const secondDone=same?Math.max(firstDone,arrival):arrival+4
  return {reads:same?1:2,firstDone,secondDone,wait:secondDone-arrival}
}

export function zswapPlan(accepted:number,storedKiB:number) {
  const pool=accepted*storedKiB
  return {pool,io:4*(4-accepted),saved:16-pool}
}

export const candidates=['recent','recent','recent','writing','writing','busy','clean','clean'] as const
export function scanBatch(waited:boolean,unlocked:boolean) {
  const outcome=candidates.map(reason=>{
    if(reason==='recent') return '保护'
    if(reason==='writing'&&!waited) return '在写'
    if(reason==='busy'&&!unlocked) return '锁忙'
    return '释放'
  })
  return {outcome,freed:outcome.filter(s=>s==='释放').length}
}

export function prefetch(window:number,local:boolean) {
  const next=local?[42,41,43,46]:[90,130,170,210]
  const batch=Array.from({length:window},(_,i)=>40+i)
  const hits=next.filter(n=>batch.includes(n))
  return {batch,next,hits,extra:window-1-hits.length}
}

export type Reserve={level:number;awake:boolean;front:boolean}
export const levels={min:12,low:24,high:36,top:48}
export const initialWater:Reserve={level:44,awake:false,front:false}
export function adjustReserve({level,awake}:Reserve,delta:number):Reserve {
  const next=Math.min(levels.top,Math.max(0,level+delta))
  return {level:next,awake:next<levels.low||(awake&&next<levels.high),front:next<levels.min}
}

export function slabCounts(held:boolean[]) {
  const empty=[0,4].map(offset=>held.slice(offset,offset+4).every(v=>!v))
  return {empty,eligible:empty.filter(Boolean).length,freed:held.filter(v=>!v).length}
}
