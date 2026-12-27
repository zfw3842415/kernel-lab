import {memo,type ReactNode} from 'react'

// Top faces live in their own xy plane. Extruded sides are always vertical in
// screen space, even as the camera angle, elevation and layer spacing change.
export const baseAngle=39
export const basePitch=.485
export function projection(angle:number,pitch:number){
  const rad=angle*Math.PI/180,s=Math.sin(rad),c=Math.cos(rad)
  return [c,pitch*s,-s,pitch*c,0,0].map(x=>+x.toFixed(5)).join(' ')
}
const camera='matrix('+projection(baseAngle,basePitch)+')'
const sequence=(n:number)=>Array.from({length:n},(_,i)=>i)
const loc=(x:number,y:number)=>'translate('+x+' '+y+')'
const swatches={
  cap:['#6198ff','#286ff0','#0a54de','#063993','#084bcb','#286de0'],
  glass:['#eff7ff','#fbfcff','#cbddfa','#8faee4','#aecafa','#d2e4ff'],
  board:['#73dfb1','#39be83','#179d69','#066842','#12835a','#23a06b'],
  foot:['#fefefe','#edf4ff','#d2e1fe','#7394cc','#9bb8ea','#d2e4ff'],
  gold:['#ffe06a','#ffbe17','#fda718','#c97600','#ea9305','#ffd343'],
  dark:['#526580','#364d72','#314266','#1a2c4e','#2a4066','#334a73'],
  red:['#ff917c','#fc6255','#ea4335','#9e221a','#bc3224','#f45b42'],
}
type Skin=keyof typeof swatches
function Materials(){
  return <defs>
    {(Object.keys(swatches) as Skin[]).map(n=>{
      const [a,b,c,d,e,f]=swatches[n]
      return <g key={n}>
        <linearGradient id={'k-top-'+n} x1=".05" y1=".08" x2=".97" y2=".91">
          <stop stopColor={a}/><stop offset=".65" stopColor={b}/><stop offset="1" stopColor={c}/>
        </linearGradient>
        <linearGradient id={'k-side-'+n} x1="0" y1=".9" x2=".88" y2=".1">
          <stop stopColor={e}/><stop offset=".2" stopColor={f}/><stop offset=".41" stopColor={e}/><stop offset=".5" stopColor={d}/><stop offset="1" stopColor={e}/>
        </linearGradient>
      </g>
    })}
    <radialGradient id="k-ambient"><stop stopColor="#3c68ae" stopOpacity=".42"/><stop offset=".5" stopColor="#4463b3" stopOpacity=".2"/><stop offset="1" stopColor="#4971bb" stopOpacity="0"/></radialGradient>
    <linearGradient id="k-wire" x1="0" x2=".95" y1=".2" y2=".85"><stop stopColor="#8fb7ff" stopOpacity=".3"/><stop offset=".46" stopColor="#699aed"/><stop offset="1" stopColor="#78a9f4" stopOpacity=".42"/></linearGradient>
    <linearGradient id="k-cap-inset" x1="0" x2=".9" y1="0" y2="1"><stop stopColor="#1f6ee5"/><stop offset=".9" stopColor="#124dce"/></linearGradient>
    <pattern id="k-perf" width="7.5" height="7.5" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.45" fill="#063484" opacity=".45"/><circle cx="3" cy="4" r="1.05" fill="#a6caff" opacity=".48"/></pattern>
    <pattern id="k-grill" width="7.5" height="8" patternUnits="userSpaceOnUse"><rect width="4" height="7" rx="1.3" x="2" y="0" fill="#124a82"/><rect width="3.6" height="5.9" rx="1" x="2" y="0" fill="#82a0cb"/></pattern>
    <pattern id="k-contacts" x="0" y="0" width="10" height="18" patternUnits="userSpaceOnUse"><rect width="6.8" height="17" x="1" rx="1.5" fill="#e98409"/><rect width="6.8" height="15" x="1" rx="1.1" fill="url(#k-top-gold)"/></pattern>
    <pattern id="k-pcb" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.4" fill="#198f67"/><path d="M10 26V15L15 10H26M18 26V19L20 17H26" fill="none" stroke="#89e3b2" strokeWidth="1.3"/></pattern>
    <g id="k-mount">
      <circle r="8.5" fill="#0f765d" opacity=".56"/><circle r="7" fill="url(#k-top-gold)"/>
      <circle r="3.35" fill="#204d63"/><path d="M-2.4 2.4A3.2 3 0 0 0 2.5 2.3" stroke="#fff3b2" fill="none" strokeWidth="1"/>
    </g>
    <g id="k-terminal-mark" strokeLinejoin="round" strokeLinecap="round" strokeWidth="18.5" stroke="currentColor" fill="none">
      <path d="M-50 -31L-15 0 -50 31 M12 31H57"/>
    </g>
    <g id="k-dimm"><rect width="58" height="24" rx="4" x="-29" y="-10" fill="#076946"/>
      <rect width="56" height="21" rx="4" x="-28" y="-10" fill="url(#k-top-dark)"/>
      {sequence(9).map(i=><path key={i} d={'M'+(i*5.5-22)+' -9v-4m0 23v4'} stroke="#ffe49e" strokeWidth="2.4"/>)}
      <circle cx="-21" cy="3" r="1.5" fill="#c9e2fd"/><path stroke="#8396b6" strokeWidth="1" d="M-14 -4h30M-14 0H7"/>
    </g>
    <g id="k-pair"><rect width="13" height="5" rx="1.5" fill="#b2c3ce"/><rect width="7" height="5" x="3" rx="1" fill="#475f85"/></g>
    <g id="k-port"><rect width="20" height="20" x="-10" y="-10" rx="4" fill="#dbebff"/><rect width="16" height="13" x="-8" y="-6.5" rx="3" fill="#61769c"/><path strokeWidth="2" stroke="#ffc632" d="M-5 0H5"/></g>
  </defs>
}
function Plane({children,x=0,y=0}:{children:ReactNode;x?:number;y?:number}){
  return <g transform={loc(x,y)}><g data-kl-plane="" transform={camera}>{children}</g></g>
}
function Brick({name,w,h=w,r=18,z=12,skin,children}:{name:string;w:number;h?:number;r?:number;z?:number;skin:Skin;children?:ReactNode}){
  return <g>
    <defs><rect id={'k-shape-'+name} width={w} height={h} rx={r} x={-w/2} y={-h/2}/></defs>
    <g data-kl-solid="" transform={camera}>
      <g fill={'url(#k-side-'+skin+')'}>
        {sequence(Math.ceil(z/1.5)).map(i=><use key={i} data-drop={z-i*1.5} href={'#k-shape-'+name} transform={'translate('+((z-i*1.5)*Math.sin(baseAngle*Math.PI/180)/basePitch)+' '+((z-i*1.5)*Math.cos(baseAngle*Math.PI/180)/basePitch)+')'}/>)}
      </g>
      <use href={'#k-shape-'+name} fill={'url(#k-top-'+skin+')'}/>
      <rect x={1.5-w/2} y={1.5-h/2} width={w-3} height={h-3} rx={r-1.5} stroke="#fff" strokeOpacity=".48" strokeWidth="2.5" fill="none"/>
      {children}
    </g>
  </g>
}
function Foot(){
  return <g>
    <Plane y={33}><rect width="424" height="424" x="-212" y="-212" fill="url(#k-ambient)"/></Plane>
    <Brick name="base" w={294} z={19} r={36} skin="foot">
      <rect x="-134" y="-134" width="268" height="268" rx="27" fill="#c7dafa" stroke="#b5cff5" strokeWidth="2"/>
    </Brick>
    <g transform={loc(0,-7)}>
      <Brick name="board" w={270} r={24} z={9} skin="board">
        <rect x="-124" y="-124" width="248" height="248" rx="14" fill="url(#k-pcb)" opacity=".65"/>
        {sequence(4).map(i=><g key={i} transform={'rotate('+90*i+')'}>
          <use href="#k-mount" x="-114" y="114"/>
          <rect x="-45" y="116" width="90" height="17" fill="url(#k-contacts)"/>
          <use href="#k-dimm" x="-62" y="91"/><use href="#k-dimm" x="9" y="91"/>
          <use href="#k-pair" x="57" y="80"/><use href="#k-pair" x="57" y="90"/>
          <use href="#k-pair" x="67" y="110"/>
        </g>)}
        <rect width="145" height="145" x="-72.5" y="-72.5" rx="10" fill="#187e5d"/>
        <rect width="118" height="118" x="-59" y="-59" rx="9" fill="#50aa87"/>
      </Brick>
    </g>
  </g>
}
function Kernel(){
  return <g>
    <Plane y={44}><rect width="336" height="336" x="-168" y="-168" fill="url(#k-ambient)"/></Plane>
    <Brick name="core" w={253} z={17} r={29} skin="glass">
      <rect x="-116" y="-116" width="232" height="232" rx="19" stroke="#b7cef4" strokeWidth="1.6" fill="#ebf3ff"/>
      {sequence(4).map(i=><g key={i} transform={'rotate('+i*90+')'}>
        <use href="#k-mount" x="-104" y="104"/>
        {sequence(8).map(j=><path key={j} d={'M'+(j*8-32)+' 52v17l5 5v33'} stroke="#89b4f0" strokeWidth="2.2" fill="none"/>)}
        <path fill="none" stroke="#6f9fe0" strokeWidth="2.5" d="M47 58V76L51 80V110M61 62V74L66 79V99H80M66 66V71L80 85"/>
        <rect fill="url(#k-contacts)" x="-35" y="108" width="70" height="15"/>
        <use href="#k-pair" x="-80" y="105"/><use href="#k-pair" x="-61" y="105"/>
      </g>)}
      <rect x="-91" y="-91" width="182" height="182" rx="17" fill="#97b4e4"/>
      <rect x="-84" y="-84" width="168" height="168" rx="13" fill="#c5d8fd"/>
      {sequence(4).map(i=><g key={i} transform={'rotate('+i*90+')'}>
        <rect x="-90" y="64" width="76" height="30" fill="url(#k-grill)" rx="3"/>
        <rect x="-87" y="60" width="72" height="30" rx="6" fill={'url(#k-top-'+(['red','gold','board','cap'][i])+')'}/>
        <path d="M-81 64H-22" stroke="#fff" opacity=".6" strokeWidth="2" strokeLinecap="round"/>
        {sequence(3).map(j=><circle key={j} r="2.7" cx={-78+j*10} cy="81" fill="white" opacity=".84"/>)}
      </g>)}
    </Brick>
    <g transform={loc(0,-9)}><Brick name="cpu" w={126} r={16} z={10} skin="gold">
      <rect x="-53" y="-53" width="106" height="106" rx="11" fill="#ffe06c" stroke="#ffe9ad" strokeWidth="2"/>
      <rect x="-36" y="-36" width="72" height="72" rx="11" fill="#e99c03"/>
    </Brick></g>
  </g>
}
function Terminal(){
  return <g>
    <Plane y={65}><rect width="284" height="284" x="-142" y="-142" fill="url(#k-ambient)"/></Plane>
    <Brick name="key" w={209} z={32} r={34} skin="cap">
      <rect width="195" height="195" x="-97.5" y="-97.5" rx="28" fill="none" stroke="#a4cbff" strokeOpacity=".45" strokeWidth="1.7"/>
      <rect width="160" height="150" x="-80" y="-75" rx="20" fill="url(#k-cap-inset)" stroke="#72a4ff" strokeWidth="1.6"/>
      <rect width="48" height="7" x="25" y="83" rx="3" fill="url(#k-perf)"/>
      <circle cx="-64" cy="-58" r="4.2" fill="#ff7165"/><circle cx="-51" cy="-58" r="4.2" fill="#ffce3c"/><circle cx="-38" cy="-58" r="4.2" fill="#7cdd8d"/>
      <path d="M-79 -43H79" stroke="#a8cbff" strokeWidth="1.5" opacity=".48"/>
      <use href="#k-terminal-mark" color="#073992" transform="translate(1 22) scale(.86)"/>
      <use href="#k-terminal-mark" color="#b1d1ff" transform="translate(0 18) scale(.86)"/>
      <use href="#k-terminal-mark" color="white" transform="translate(0 14) scale(.86)"/>
    </Brick>
    <Plane y={15}>
      <g className="kl-lights">
        {['#fb7371','#ffd253','#45df90'].map((fill,i)=><rect key={i} width="9" height="8" x={-57+14*i} y={103.4} rx="4" fill={fill} transform="matrix(1 0 .85 1 -88 0)"/>)}
      </g>
    </Plane>
  </g>
}
function Circuit(){
  return <g>
    <g fill="none" stroke="url(#k-wire)" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
      <path id="wire-r" d="M350 353 520 258Q529 253 540 258L568 272Q578 277 588 272L641 242"/>
      <path d="M351 369 514 277Q524 272 535 277L561 290Q571 295 583 290L618 271"/>
      <path id="wire-l" d="M315 333 160 269Q150 265 143 270L105 293Q96 299 86 294L17 264"/>
      <path d="M313 353 167 291Q158 287 149 292L109 316Q100 321 92 317L57 303"/>
      <path d="M447 341 501 365Q510 369 520 364L602 318M460 350 446 358Q437 364 447 369L499 394Q511 400 521 395L546 380"/>
      <path d="M295 361 206 409Q196 415 185 410L104 374"/>
      <path d="M289 329 201 378Q190 384 179 379L68 333"/>
    </g>
    {[[618,271,5],[546,380,6],[602,318,4],[104,374,6],[68,333,4],[57,303,5],[17,264,6],[641,242,6]].map(([x,y,r])=>
      <ellipse key={x} cx={x} cy={y} rx={r} ry={r*.6} fill="#81aaf6"/>)}
    <g transform={loc(580,235)}><Brick name="stub1" w={34} z={11} r={8} skin="red"/></g>
    <g transform={loc(108,344)}><Brick name="stub2" w={31} z={12} r={7} skin="cap"/></g>
    <g transform={loc(542,334)}><Brick name="stub3" w={25} z={8} r={7} skin="gold"/></g>
    <g transform={loc(81,234)}><Brick name="stub4" w={37} z={12} r={8} skin="board"/></g>
  </g>
}
function Posts({y=0,height=63,share=true}:{y?:number;height?:number;share?:boolean}){
  return <g transform={loc(0,y)}>
    {[-1,1].map(side=><g key={side} transform={loc((share?126:109)*side,side<0?12:-10)}>
      <rect width="6" height={height} x="-3" fill="#fdb92b"/>
      <rect width="2.2" height={height} x="-2.5" fill="#ffedaa"/>
      <ellipse rx="3" ry="1.8" cy={height} fill="#da8d06"/>
    </g>)}
  </g>
}
export const Chip=memo(function Chip(){
  return <svg className="kl-machine" viewBox="0 0 662 472" fill="none" aria-hidden="true" focusable="false">
    <Materials/><Circuit/>
    <g transform={loc(330,320)}>
      <g className="kl-stack-2"><Foot/></g>
      <g className="kl-pins kl-pins-2"><Posts y={-50} height={60}/></g>
      <g className="kl-stack-1"><g transform={loc(0,-82)}><Kernel/></g></g>
      <g className="kl-pins kl-pins-1"><Posts y={-124} height={58} share={false}/></g>
      <g className="kl-stack-0"><g transform={loc(0,-181)}><Terminal/></g></g>
    </g>
  </svg>
})
