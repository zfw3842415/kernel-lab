export type Phase='wait'|'run'|'idle'
export type Rows=[Phase[],Phase[]]
export type Pattern='sample'|'separate'|'together'|'sleep'|'none'
const patterns:Record<Pattern,[string,string]>={
  sample:['rwwwrrrrrw','rrwwrrwwrr'],
  separate:['wwwwrrrrrr','rrrrwwwwrr'],
  together:['rrwwwwrrrr','rrwwwwrrrr'],
  sleep:['wwwrrrrrrr','iiirrrrrrr'],
  none:['rrrrrrrrrr','rrrrrrrrrr']
}
const parse=(r:string)=>Array.from(r,c=>c==='r'?'run':c==='w'?'wait':'idle') as Phase[]
export function pattern(name:Pattern):Rows{
  const [a,b]=patterns[name]
  return [parse(a),parse(b)]
}
export function paint(rows:Rows,row:number,column:number,phase:Phase):Rows{
  return rows.map((cells,n)=>n===row?cells.map((v,i)=>i===column?phase:v):cells) as Rows
}
export function pressure(rows:Rows){
  const slots=rows[0].map((_,i)=>{
    const at=rows.map(r=>r[i])
    const waits=at.filter(p=>p==='wait').length
    const some=waits>0
    const full=some&&!at.includes('run')
    return {waits,some,full,sleep:full&&at.includes('idle')}
  })
  const some=slots.filter(s=>s.some).length,full=slots.filter(s=>s.full).length
  const total=slots.reduce((n,s)=>n+s.waits,0)
  return {slots,some,full,total,goals:[
    some===8&&full===0&&rows.every(row=>row.filter(p=>p==='wait').length===4)?'separate':undefined,
    full===4&&some===4&&slots.filter(s=>s.waits===2).length===4?'together':undefined,
    slots.some(s=>s.sleep)?'idle':undefined
  ]}
}
