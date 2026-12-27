import {useState} from 'react'
import {Check,FileArchive,Square,X} from 'lucide-react'
import {Actions,Arrow,Badge,Experiment,Label,Options,Scale,Strip,Token,delay,hex,percent,range} from './ui'
import {checkInit,loading,loadSegment,relocate} from './tools'

export function Decompress() {
  const [source,setSource]=useState(2),[dest,setDest]=useState(3)
  const result=loading(12,source,dest)
  return <Experiment tip="移动仍在读取的压缩输入和解压目标，找出既不覆盖输入、又不越出可用空间的布局。"
    tools={<><Scale label="输入起点" min={0} max={10} value={source} onChange={setSource} unit=" MiB"/>
      <Scale label="输出起点" min={0} max={8} value={dest} onChange={setDest} unit=" MiB"/></>}
    color={result.ok?'green':'amber'}
    answer={<><strong>{result.ok?'布局通过，可以继续。':(result.overlap?'重叠 '+result.overlap+' MiB。':'')+(result.excess?'越界 '+result.excess+' MiB。':'')}</strong> 教学模型从预留工作区起点计数，要求完整保留输入。真实解压器还要考虑对齐、重定位、临时区及已消费的数据。</>}>
    <Label aside="可用 [0, 12) MiB">启动工作区 · 每格 1 MiB</Label>
    <div className="pl-memory-map">
      <div className="pl-mem-ticks">{[0,3,6,9,12].map(n=><span key={n} style={{left:percent(n/13)}}>{n}</span>)}</div>
      <div className="pl-region" data-tone="blue"><i style={{left:percent(source/13),width:percent(2/13)}}><FileArchive size={18}/></i></div>
      <div className="pl-region" data-tone={result.ok?'green':'violet'}><i style={{left:percent(dest/13),width:percent(5/13)}}>解压输出</i></div>
      {range(13).map(i=>{
        const match=i>=dest&&i<dest+5
        const overlap=match&&i>=source&&i<source+2
        return <span className="pl-map-mark" key={i} style={{left:percent(i/13)}} data-clash={overlap||(match&&i>=12)}/>
      })}
    </div>
    <div className="pl-row"><Badge>输入 [{source}, {source+2})</Badge><Badge color={result.ok?'green':'violet'}>输出 [{dest}, {dest+5})</Badge><Badge color="amber">斜纹 · 冲突</Badge></div>
    <div className="pl-row pl-links pl-rule"><Token color="blue" caption="压缩映像">startup_32</Token><Arrow color={result.ok?'green':'amber'}/>
      <Token color={result.ok?'green':'plain'} key={String(result.ok)} caption={result.ok?'解压后的入口':'暂不可交接'}>startup_32</Token></div>
  </Experiment>
}

export function Init() {
  const [kind,setKind]=useState(0),[flags,setFlags]=useState([true,true,false])
  const dynamic=kind===1
  const r=checkInit(dynamic,flags[0],flags[1],flags[2])
  return <Experiment tip="给 PID 1 准备一个可执行的 /init。即使文件存在，少了哪一项还会让启动停住？"
    tools={<><Options label="/init 的种类" items={['Shell 脚本','动态 ELF']} value={kind} onChange={setKind}/>
      <Actions>{['文件存在','允许执行',dynamic?'有动态装载器':'有 /bin/sh'].map((title,i)=>
        <button key={i} type="button" className={flags[i]?'mdl-action':'mdl-tonal'} aria-pressed={flags[i]} onClick={()=>setFlags(flags.map((v,j)=>j===i?!v:v))}>
          {flags[i]?<Check size={17}/>:<Square size={16}/>}{title}
        </button>)}</Actions></>}
    color={r.ok?'green':'amber'}
    answer={<><strong>{r.ok?'这条路径可以进入用户态，PID 仍是 1。':'首个阻碍是'+['找不到 /init','缺少执行权限',dynamic?'缺少 ELF 指定的动态解释器':'找不到脚本首行的 /bin/sh'][r.error]+'。'}</strong> 本例只检查初始根的这条路径，假定其他依赖齐全，不展开备用候选。</>}>
    <Label aside="PID 1">初始根文件系统</Label>
    <div className="pl-init">
      {r.stages.map((s,i)=>{
        const good=r.ok||i<r.error,first=i===r.error
        return <div key={i} data-tone={good?'green':first?'amber':'plain'}>
          <i className="pl-pop" style={delay(i)} key={r.error+'-'+s}>{good?<Check size={18}/>:first?<X size={18}/>:i+1}</i>
          <b>{s}</b><small>{good?'通过':first?'阻塞':'未到达'}</small>
        </div>
      })}
    </div>
  </Experiment>
}

export function Segment() {
  const [file,setFile]=useState(4),[memory,setMemory]=useState(6)
  const r=loadSegment(file,memory)
  return <Experiment tip="把 PT_LOAD 的文件大小和内存大小分开调整。试着让文件内容超过段的内存范围。"
    tools={<><Scale label="p_filesz" min={0} max={8} value={file} onChange={setFile} unit=" KiB"/>
      <Scale label="p_memsz" min={1} max={8} value={memory} onChange={setMemory} unit=" KiB"/></>}
    color={r.valid?'green':'amber'}
    answer={<><strong>{r.valid?'覆盖 '+r.pages+' 张虚拟页，尾部补零 '+r.zeroKiB+' KiB。':'段描述无效，p_filesz 不能大于 p_memsz。'}</strong> 按 4 KiB 页、地址对齐且装载偏移为零演示。映射长度不代表立即分配同等物理内存。</>}>
    <Label aside="每格 1 KiB">文件偏移 0x1000 起</Label>
    <Strip compact>{range(8).map(i=><Token key={i} color={i>=file?'plain':i>=memory?'amber':'blue'}>{i<file?'F':'·'}</Token>)}</Strip>
    <div className="pl-elf-arrows">{range(8).map(i=><span key={i}>{i<file?<Arrow down color={i<memory?'blue':'amber'} key={file+'-'+memory} lag={i}/>:i<memory?<b className="pl-pop">0</b>:null}</span>)}</div>
    <div className="pl-elf-pages">
      {[0,1].map(p=><div className="pl-rail" key={p}>
        <Strip compact>{range(4).map(i=>{
          const j=4*p+i
          return <Token key={j+'-'+file+'-'+memory} lag={j/2} color={j>=memory?'plain':!r.valid?'amber':j<file?'blue':'green'}>
            {j>=memory?'·':!r.valid?'×':j<file?'F':'0'}</Token>
        })}</Strip>
        <small>{hex(0x600000+p*4096)}</small>
      </div>)}
    </div>
    <div className="pl-row"><Badge>F 文件内容</Badge><Badge color="green">0 零填充</Badge><Badge color="plain">· 范围外</Badge></div>
  </Experiment>
}

export function Relocation() {
  const [relative,setRelative]=useState(0),[addend,setAddend]=useState(8),[slot,setSlot]=useState(0)
  const place=0x1800+8*slot
  const result=relocate(0x3000,addend,place,!!relative)
  return <Experiment tip="切换绝对与相对两种重定位，再点下方目标槽。写入位置 P 改变，结果也一定变吗？"
    tools={<><Options label="类型定义" value={relative} items={['绝对 S + A','相对 S + A − P']} onChange={setRelative}/>
      <Scale label="显式加数 A" min={-16} max={32} step={4} value={addend} onChange={setAddend}/></>}
    answer={<><strong>在 {hex(place)} 写入 {hex(result.value)}。</strong> {relative?'这里选用扣除 P 的相对公式，写入位置每前移八字节，结果就减八。':'绝对公式只用 S 和 A 计算值，P 决定改在哪里。'} 仅模拟这两种公式，假定结果适合目标字段。</>}>
    <div className="pl-row">
      <Token color="violet" caption="符号值 S">0x3000</Token>
      <Token color="blue" caption="加数 A">{addend}</Token>
      <Token color={relative?'violet':'plain'} caption="位置 P">{hex(place)}</Token>
    </div>
    <div className="pl-row" key={relative+'-'+slot+'-'+addend}><code>{result.expression}</code><Arrow/><Badge color="green">{hex(result.value)}</Badge></div>
    <div className="pl-rela" aria-hidden><svg viewBox="0 0 100 32" preserveAspectRatio="none">
      <path key={slot+'-'+relative} className="pl-trace" pathLength="1" d={'M50 0 C50 22 '+(12.5+slot*25)+' 7 '+(12.5+slot*25)+' 31'}
        stroke="var(--green)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" fill="none"/>
    </svg></div>
    <Strip>{range(4).map(i=><button type="button" key={i} className="pl-slot pl-absolute-field" aria-pressed={i===slot} data-tone={i===slot?'green':'plain'} onClick={()=>setSlot(i)}>
      <small>{hex(0x1800+i*8)}</small><code>{i===slot?hex(result.value):'—'}</code></button>)}</Strip>
    <small className="pl-note">每次只演示一条记录。上行是地址，下行是写入值。</small>
  </Experiment>
}
