import {memo} from 'react'
import type {LabId} from '../labs'
const n=(k:number)=>Array.from({length:k},(_,i)=>i)
const tones=['#4285f4','#25a564','#fbbc04','#ea4335','#9c6cee','#1955cf']
function Queue(){
  const rows=[[0,5,0],[5,3,1],[8,2,2],[10,6,0],[16,3,1],[19,4,2],[23,4,0]]
  return <g transform="translate(22,34)">
    {n(3).map(i=><g key={i} transform={'translate(0,'+i*35+')'}>
      <rect x="7" width="236" height="26" rx="13" fill="white" opacity=".82"/>
      <circle cx="21" cy="13" r="7" fill={tones[i]}/>
      {n(8).map(k=><circle key={k} cx={41+k*26} cy="13" r="1.7" fill="#91b9ff"/>)}
    </g>)}
    {rows.map(([start,d,row])=><g key={start} transform={'translate('+(40+7.26*start)+' '+(35*row+2)+')'}>
      <rect width={d*7.26+1} height="22" rx="6" fill={tones[row]}/>
      <path stroke="white" opacity=".46" strokeWidth="2.8" d={'M5 5h'+(d*7.26-10)} strokeLinecap="round"/>
    </g>)}
    <g className="ill-scan"><path d="M135 -10V103" stroke="#15458b" strokeWidth="2.4" strokeLinecap="round"/>
      <path fill="#15458b" d="M130 -12Q129 -16 133 -16H137Q141 -16 140 -12L135 -5Z"/>
      <circle cx="135" cy="104" r="3.2" fill="#15458b"/></g>
  </g>
}
function Buddy(){
  return <g transform="translate(143 65) scale(.97 .52) rotate(36)">
    {n(16).map(i=>{
      const x=i%4,y=Math.floor(i/4),up=i===6||i===9
      return <g key={i} transform={'translate('+(x*41-80)+' '+(y*41-80)+')'}>
        <rect width="36" height="36" x="12" y="16" rx="7" fill="#7caa96" opacity=".25"/>
        <g className={up?'ill-lift':''}>
          {n(up?12:7).reverse().map(k=><rect key={k} width="36" height="36" x={k*1.18} y={k*1.62} rx="7" fill={k?up?'#cb8600':'#207958':up?'#ffbf18':x<2&&y<2?'#42ad73':'#7dd9ad'}/>)}
          <rect width="33" height="33" x="1.5" y="1.5" rx="6" fill="none" stroke="white" opacity=".57" strokeWidth="1.5"/>
          {up&&<path d="M10 18H26M18 10V26" stroke="white" strokeWidth="3.8" strokeLinecap="round"/>}
        </g>
      </g>
    })}
  </g>
}
function Pages(){
  return <>
    {n(3).map(i=><g key={i} transform={'translate('+(35+i*86)+' '+(i===1?19:37)+')'}>
      <rect x="-2" y="-2" width="48" height="99" rx="12" fill="white" opacity=".9"/>
      {n(4).map(j=><rect key={j} width="35" height="17" x="4.5" y={j*22+6} rx="5" fill={[1,3,0][i]===j?['#9265e4','#3173e6','#21a56f'][i]:'#dbcbf8'}/>)}
    </g>)}
    <path stroke="#794acd" strokeWidth="3" fill="none" d="M74 73H88Q100 73 100 85V88Q100 99 111 99H125M160 100H172Q186 100 186 86V65Q186 52 199 52H212" strokeLinecap="round"/>
    <circle cx="98" cy="78" r="5" fill="white" stroke="#794acd" strokeWidth="2"/>
    <circle cx="186" cy="79" r="5" fill="white" stroke="#794acd" strokeWidth="2"/>
  </>
}
function Folder(){
  return <g transform="translate(145 89) rotate(-6)">
    <path d="M-69-40Q-69-55-55-55H-19Q-12-55-6-49L3-39H56Q70-39 70-24V36H-69Z" fill="#e58e08"/>
    <g className="ill-file">
      <rect x="-43" y="-45" width="96" height="74" rx="8" fill="#ed7364" transform="rotate(8)"/>
      <rect x="-52" y="-42" width="93" height="72" rx="7" fill="white"/>
      <path d="M-39-27H16M-39-16H0" stroke="#9eb7ed" strokeLinecap="round" strokeWidth="5"/>
    </g>
    <rect x="-69" y="-4" width="139" height="56" rx="13" fill="#df8409"/>
    <path d="M-70 2Q-72-10-59-10H60Q74-10 72 3L68 36Q67 49 54 49H-54Q-66 49-67 36Z" fill="#ffbb14"/>
    <circle cx="52" cy="32" r="22" fill="#1768e6"/><path stroke="white" d="M43 32L49 38 61 25" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" fill="none"/>
  </g>
}
function Network(){
  return <g transform="translate(145 81)">
    {[-81,81].map(x=><g transform={'translate('+x+' 0)'} key={x}>
      <rect x="-25" y="-51" width="50" height="102" rx="14" fill={x<0?'#ee5346':'#3274e6'}/>
      {[-30,0,30].map(y=><g key={y}><rect x="-18" y={y-10} width="36" height="20" rx="7" fill="white" opacity=".88"/><circle cx="-8" cy={y} r="3.4" fill={x<0?'#ee5346':'#3274e6'}/></g>)}
    </g>)}
    <path d="M-43-31H43L36-37M43 0H-43L-36-6M-43 31H43L36 25" stroke="#b43b2b" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <g className="ill-scan"><rect x="-21" y="-42" width="29" height="21" rx="6" fill="#f9ab00"/><rect x="-12" y="21" width="31" height="21" rx="6" fill="#34a853"/></g>
    <rect x="4" y="-10" width="29" height="20" rx="6" fill="#fc6b5a"/>
  </g>
}
function Ring(){
  return <g transform="translate(145 80)">
    <g className="ill-ring">{n(14).map(i=><rect key={i} x="-9" y="-61" width="18" height="25" rx="5" fill={i<7?'#29aa69':i===7?'#ea4335':'white'} transform={'rotate('+i*360/14+')'}/>)}</g>
    <path d="M0-25 -14 1Q-16 5-11 5H-2L-4 22 15-5H2L6-23Z" fill="#06874e"/>
  </g>
}
function Track(){
  return <g transform="translate(36,25)">
    <rect width="218" height="110" rx="19" fill="white" opacity=".84"/>
    {n(11).map(i=><path key={i} d={'M'+(19+i*18)+' 15v80'} stroke="#aac7f5" strokeDasharray="3 4" strokeWidth="1.4"/>)}
    <path stroke="#6da4ff" strokeWidth="2" d="M14 58H204"/>
    <path stroke="#4383ed" strokeWidth="4" d="M14 44L33 44 36 20 45 44 51 24 55 44H125L135 15 140 44H174L181 28 187 44H203" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    {[0,1,2,3].map(i=><rect key={i} x={16+47*i} y={i===1?81:65} width="42" height="13" rx="5" fill={tones[i]}/>)}
    <path className="ill-scan" d="M77 8V101" stroke="#0e478f" strokeWidth="2.4"/>
  </g>
}
function AsyncQueue(){
  return <g transform="translate(145 82)">
    {[-52,52].map((x,r)=><g key={r} transform={'translate('+x+' 0)'}>
      <g className="ill-ring">{n(10).map(i=><rect key={i} x="-9" y="-51" width="18" height="25" rx="6" fill={i<(r?3:7)?(r?'#1a9a66':'#7455d9'):'white'} transform={'rotate('+i*36+')'}/>)}</g>
    </g>)}
    <rect x="-38" y="-14" width="76" height="28" rx="14" fill="#5839b9"/>
    <path stroke="white" strokeWidth="4" d="M-22 0H21M13 -7 21 0 13 7" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </g>
}
function Stalls(){
  return <g transform="translate(34 28)">
    <rect width="222" height="108" rx="16" fill="#fff" opacity=".9"/>
    {[0,1,2].map(r=><g key={r} transform={'translate(10 '+(11+r*31)+')'}>
      {n(10).map(i=><rect key={i} width="17.1" x={i*20.5} height="24" rx="5" fill={r===2?([3,4,8].includes(i)?'#ed5244':'#ffedba'):((r?[3,4,5,6,8]:[1,2,3,4,8]).includes(i)?'#f9ab00':'#70c89b')}/>)}
    </g>)}
    <path className="ill-scan" stroke="#744916" strokeWidth="2.4" strokeDasharray="6 3" d="M79 2V104"/>
  </g>
}
function Histogram(){
  return <g transform="translate(38 26)">
    {[0,1,2,3].map(i=><path key={i} d={'M0 '+(101-29*i)+' H214'} stroke="#9dbcfb" strokeDasharray="3 4"/>)}
    {[29,61,91,74,46,23,9,16].map((v,i)=><g key={i} transform={'translate('+(i*27+3)+' '+(101-v)+')'}>
      <rect y={0} width="20" height={v} rx="6" fill="#1a73e8"/><rect className={i===2?'ill-lift':''} y={0} width="20" height={v*.48} rx="5" fill="#9c6cee"/>
    </g>)}
    <path d="M1 109H215" stroke="#5984d8" strokeWidth="3" strokeLinecap="round"/>
    <circle cx="202" cy="73" r="5" fill="#ea4335"/>
  </g>
}
export const Illustration=memo(function Illustration({id}:{id:LabId}){
  const Model={scheduler:Queue,buddy:Buddy,vm:Pages,vfs:Folder,tcp:Network,napi:Ring,trace:Track,uring:AsyncQueue,pressure:Stalls,observe:Histogram}[id]
  return <svg className="ill" viewBox="0 0 290 164" aria-hidden="true"><Model/></svg>
})
