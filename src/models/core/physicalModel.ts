export function pageOrder(kib:number,page:number) {
  const needed=Math.ceil(kib/page)
  const order=Math.ceil(Math.log2(needed))
  return {needed,order,capacity:2**order,spare:2**order*page-kib}
}

// No automatic NUMA migration. Eight first writes allocate one page each.
export function numa(policy:number,cpu:number) {
  const nodes=Array.from({length:8},(_,i)=>policy===2?i%2:policy)
  const local=nodes.filter(node=>cpu===node).length
  return {nodes,local,remote:8-local}
}

// Small two-level tree with four entries at each level and 4 KiB base pages.
export function translate(vpn:number,offset:number) {
  const high=Math.floor(vpn/4)
  const low=vpn%4
  const pfn=0x20+((vpn*5+3)%16)
  return {high,low,pfn,virtual:vpn*4096+offset,physical:pfn*4096+offset}
}

export function earlyMemory(size:number,alignment:number) {
  const gaps=[[2,8],[20,64]]
  for(const [from,to] of gaps) {
    const start=Math.ceil(from/alignment)*alignment
    if(start+size<=to) return {start,end:start+size,free:50-size}
  }
  return {start:null,end:null,free:50}
}

export function buddies(a:number,b:number,order:number) {
  const width=2**order
  const match=(a^width)===b
  return {match,adjacent:Math.abs(a-b)===width,expected:a^width,upper:match?Math.min(a,b):null}
}

export function slabUse(live:number,slot:number) {
  const capacity=Math.floor(4096/slot)
  const slabs=Math.ceil(live/capacity)
  return {capacity,slabs,slack:slabs*4096-live*72,reusable:slabs*capacity-live,tail:4096%slot}
}

export function invalidate(pages:number,all:boolean) {
  const unaffected=16-pages
  const rangeCost=3*pages
  const broadCost=20+2*unaffected
  return {rangeCost,broadCost,cost:all?broadCost:rangeCost,collateral:all?unaffected:0}
}
