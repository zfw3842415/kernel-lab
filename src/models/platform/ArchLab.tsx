import {useState} from 'react'
import {ArrowDown,ArrowLeftRight,CodeXml,Cpu,FileCode2,LockKeyhole} from 'lucide-react'
import {Actions,Arrow,Badge,Choice,Experiment,Label,Options,Scale,Strip,Token,delay,hex,percent,range} from './ui'
import {abiMaps,alignedHeader,cString,coveredPages,internetSum,product,snapshot,splitBytes,walkAddress} from './arch'

export function Architecture() {
  const [cpu,setCpu]=useState(0),[pick,setPick]=useState(0)
  const target=pick?'C':'B'
  const name=cpu?'arm64':'x86'
  return <Experiment tip="选择目标架构和下一任务。分清是谁决定运行对象，又是谁负责交接内核栈。"
    tools={<><Options label="构建目标" items={['x86-64','arm64']} value={cpu} onChange={setCpu}/>
      <Options label="调度器已选" items={['运行 B','运行 C']} value={pick} onChange={setPick}/></>}
    answer={<><strong>从 A 切换到 {target}。</strong> 调度结果决定恢复谁，构建目标决定用哪套机器实现。切换上面的架构，相当于换一份内核构建。</>}>
    <div className="pl-arch-map">
      <div className="pl-rail">
        <Label aside="通用路径">kernel/sched/core.c</Label>
        <div className="pl-row pl-links"><Token shape="round">A</Token><Arrow/><Token color="blue">context_switch</Token><Arrow/>
          <Token color="green" key={target} shape="round">{target}</Token></div>
      </div>
      <div className="pl-row"><Arrow down key={name}/><code>{cpu?'通用宏 → __switch_to':'switch_to'}</code></div>
      <div className="pl-ports">
        {['x86','arm64'].map((path,i)=><div className="pl-port" key={path} data-tone={i===cpu?'blue':'plain'}>
          <FileCode2 size={22}/><code>arch/{path}/<wbr/>{i===0?<>include/asm/<wbr/>switch_to.h</>:<>kernel/<wbr/>process.c</>}</code>
          <b>{i===cpu?'编入目标':'此构建跳过'}</b>
        </div>)}
      </div>
      <div className="pl-row pl-pop" key={target+name}><Cpu size={22}/><Badge color="green">{cpu?'SP':'RSP'} → {target} 的内核栈</Badge></div>
    </div>
  </Experiment>
}

export function Width() {
  const [blocks,setBlocks]=useState(256),[wide,setWide]=useState(0)
  const pages=blocks*4096
  const p=product(pages,!!wide)
  const lost=p.exact!==p.stored
  return <Experiment tip="拖过 1,048,576 页的边界。比较先做 32 位乘法和先把一个因子扩为 64 位。"
    tools={<><Scale label="页数" value={blocks} min={248} max={264} format={n=>(n*4096).toLocaleString('en-US')} onChange={setBlocks}/>
      <Options label="运算位宽" value={wide} items={['先乘再扩','先扩再乘']} onChange={setWide}/></>}
    color={lost?'amber':'green'}
    answer={<><strong>{lost?'高 32 位的 1 已在乘法时丢失。':'本次保留了完整的乘积。'}</strong> 数学值是 {p.exact.toLocaleString('en-US')} 字节。结果变量即使为 u64，也只能保存表达式已经算出的数。</>}>
    <Label aside="每格 32 位"><code>{wide?'(u64)pages × bytes':'pages × bytes'}</code></Label>
    <div className="pl-word-grid">
      <Token color={lost?'amber':'blue'} caption="数学乘积 · 高位">{hex(p.high,8)}</Token>
      <Token color="blue" caption="数学乘积 · 低位">{hex(p.low,8)}</Token>
      <div className="pl-row" key={String(lost)+wide}>{lost?<Badge color="amber">丢弃进位</Badge>:<Arrow down color={wide?'green':'plain'}/>}</div>
      <Arrow down color="green"/>
      <Token key={'high'+wide+p.high} color={lost?'amber':'green'} caption="写入 u64 高位">{hex(wide?p.high:0,8)}</Token>
      <Token key={p.low} color="green" caption="写入 u64 低位">{hex(p.low,8)}</Token>
    </div>
    <div className="pl-row"><Badge color={lost?'amber':'green'}>保存结果 {p.stored.toLocaleString('en-US')} B</Badge></div>
  </Experiment>
}

export function Alignment() {
  const [base,setBase]=useState(0),[length,setLength]=useState(5)
  const r=alignedHeader(4096+base,length)
  const field=['7F','04','03','02','01']
  return <Experiment tip="移动包头起点，观察四字节长度字段是否跨过对齐边界。再让输入少一个字节。"
    tools={<><Scale label="包头起点" value={base} min={0} max={3} onChange={setBase} format={n=>hex(4096+n)}/>
      <Scale label="包头可读长度" min={1} max={5} onChange={setLength} value={length} unit=" B"/></>}
    color={r.readable?'green':'amber'}
    answer={<><strong>{r.readable?'小端读取得到 0x01020304。':'输入不满五字节，先拒绝读取。'}</strong> 字段从 {hex(r.address)} 开始，{r.aligned?'恰好四字节对齐。':'不满足四字节对齐。'} 处理非对齐不能代替检查可读范围。</>}>
    <Label aside="每格 1 B">低地址 → 高地址</Label>
    <div className="pl-byte-ruler">
      <div><small>0x1000</small><small>0x1004</small></div>
      <Strip compact>{range(8).map(i=>{
        const j=i-base,exists=j>=0&&j<5
        return <Token key={i+'-'+base+'-'+length} lag={i/2} color={!exists?'plain':j===0?'violet':j<length?'blue':'amber'}>{exists?(j<length?field[j]:'?'):'·'}</Token>
      })}</Strip>
      <div className="pl-bracket" style={{left:percent((base+1)/8)}}>32 位字段</div>
    </div>
    <div className="pl-row"><Badge color="violet">类型 7F</Badge>
      <Badge color={r.aligned?'green':'amber'}>起点 mod 4 = {r.address%4}</Badge>
      <Badge color={r.readable?'green':'amber'}>{r.readable?'可以解码':'缺少 '+(5-length)+' B'}</Badge></div>
  </Experiment>
}

export function Pages() {
  const [power,setPower]=useState(0),[offset,setOffset]=useState(3500),[length,setLength]=useState(9000)
  const page=4096*4**power
  const parts=coveredPages(page,offset,length)
  return <Experiment tip="让读区间从页中间开始，调节基础页大小。蓝色区域只覆盖实际访问的字节。"
    tools={<><Options label="基础页大小" items={['4 KiB','16 KiB','64 KiB']} value={power} onChange={setPower}/>
      <Scale label="页内偏移" value={offset} min={0} max={4000} step={100} unit=" B" onChange={setOffset}/>
      <Scale label="长度" value={length} min={0} max={12000} step={500} unit=" B" onChange={setLength}/></>}
    answer={<><strong>覆盖 {parts.length} 张虚拟页。</strong> {length===0?'长度为零，没有访问。':'相对首个页首，最后一个字节是 '+(offset+length-1)+'。'} 已经驻留的页可能不引起任何缺页。</>}>
    <Label aside={'每行 '+page+' B'}>虚拟页内覆盖范围</Label>
    <div className="pl-page-lines">
      {(parts.length?parts:[{start:0,end:0,bytes:0}]).map(({start,end,bytes},i)=>
        <div className="pl-page-line" key={i}><span>{length?'页 '+i:'空'}</span>
          <div><i style={{left:percent(start/page),width:percent((end-start)/page)}}/></div>
          <code>{bytes} B</code>
        </div>)}
    </div>
    <div className="pl-row pl-rule"><code>{parts.length?parts.map(p=>p.bytes).join(' + ')+' = '+length+' B':'0 B'}</code></div>
  </Experiment>
}

export function Abi() {
  const [target,setTarget]=useState(1),[index,setIndex]=useState(3)
  const abi=abiMaps[target]
  return <Experiment tip="点选参数编号，再切换调用约定。看看第四个整数参数在三个入口各占哪个寄存器。"
    tools={<Choice label="调用接口" options={abiMaps.map((item,i)=>[String(i),item.title])}
      value={String(target)} onChange={v=>setTarget(+v)}/>}
    answer={<><strong>第 {index+1} 个参数 → {abi.regs[index]}。</strong> {index===3&&target===1?'syscall 要使用 rcx 保存用户返回地址，所以此处由 r10 携带参数。':'这里仅比较直接的整数和指针类参数，结构体、浮点和兼容 ABI 另有规则。'}</>}>
    <Label aside={target===0?'普通函数':'调用号 · '+abi.number}>六个逻辑参数</Label>
    <Strip>{range(6).map(i=><button type="button" key={i} className="pl-slot" aria-label={'选择第 '+(i+1)+' 个参数'} aria-pressed={i===index} data-tone={i===index?'blue':'plain'} onClick={()=>setIndex(i)}>#{i+1}</button>)}</Strip>
    <div className="pl-arg-guide" aria-hidden><ArrowDown key={target+'-'+index} className="pl-pop" size={22} style={{left:percent((index+.5)/6)}}/></div>
    <Strip compact>{abi.regs.map((s,i)=><Token key={target+'-'+i+'-'+index} lag={i/2} color={index===i?'blue':'plain'}>{s}</Token>)}</Strip>
    <div className="pl-row pl-rule"><Cpu size={20}/><span>{abi.title}</span><Arrow/><Badge color="green">返回 {abi.result}</Badge></div>
  </Experiment>
}

export function StringCopy() {
  const [text,setText]=useState('Linux'),[capacity,setCapacity]=useState(5)
  const {written,truncated,input,returned}=cString(text,capacity)
  return <Experiment tip="输入一段短名字，给结尾的零留一个位置。也试试输入汉字，观察 UTF-8 占用的字节。"
    tools={<><label className="pl-control">源字符串<input value={text} maxLength={12} spellCheck={false} autoComplete="off" onChange={e=>setText(e.target.value)}/></label>
      <Scale label="目标容量" min={0} max={10} unit=" B" value={capacity} onChange={setCapacity}/></>}
    color={truncated?'amber':'green'}
    answer={<><strong>strscpy 返回 {returned}。</strong> {capacity===0?'容量为零，不能写入终止符。':truncated?'只留下 '+(written.length-1)+' 个内容字节。按字节截断可能切开一个多字节字符。':'完整保留 '+input.length+' 个内容字节。'} 终止符之后的空位没有补零保证。</>}>
    <Label aside={'完整保存需 '+(input.length+1)+' B'}>源字节 · 十六进制</Label>
    <div className="pl-octets">{[...input,0].map((v,i)=><code key={i} data-tone={i===input.length?'green':i<capacity-1?'blue':'amber'}>{hex(v,2).slice(2)}</code>)}</div>
    <div className="pl-row" key={capacity+'-'+text}><Arrow down/><Badge color="plain">最多复制 {Math.max(0,capacity-1)} 个内容字节</Badge></div>
    <div className="pl-octets pl-buffer">{capacity?range(capacity).map(i=><code key={i+'-'+written[i]} className="pl-pop" style={delay(i)} data-tone={written[i]===undefined?'plain':written[i]===0?'green':'blue'}>{written[i]===undefined?'··':hex(written[i],2).slice(2)}</code>):<Badge color="amber">无可写位置</Badge>}</div>
    <div className="pl-row"><Badge>已复制</Badge><Badge color="green">00 终止符</Badge><Badge color="amber">未写入</Badge></div>
  </Experiment>
}

export function Context() {
  const [ready,setReady]=useState(0),[scheduled,setScheduled]=useState(1)
  const r=snapshot(!!ready,!!scheduled)
  return <Experiment tip="让数据到达，再决定是否调度 A。观察用户现场与内核等待点各在什么时候派上用场。"
    tools={<><Options label="数据状态" items={['数据未到','数据就绪']} value={ready} onChange={setReady}/>
      <Options label="调度偏好" items={['优先 B','优先 A']} value={scheduled} onChange={setScheduled}/></>}
    answer={<><strong>current = {r.current}。</strong> {!ready?'A 在内核里等待数据，即使偏好 A 也不能调度它。':r.resumed?'A 先恢复内核里的调用链，退出时才用到保存的用户现场。':'数据已经到达，A 只是就绪，还没有接回 CPU。'} 两个任务各有自己的内核栈。</>}>
    <div className="pl-context">
      <div className="pl-context-head" style={{left:r.resumed?'25%':'75%'}}><Cpu size={21}/>CPU</div>
      {['A','B'].map((s,i)=>{
        const on=r.current===s
        return <div className="pl-rail" data-tone={on?'blue':'plain'} key={s}>
          <Label aside={i?r.taskB:r.taskA}>线程 {s}</Label>
          <Token color="violet" caption="保存的用户现场">U{s}</Token>
          <Token color={on?'blue':'plain'} caption={i?'内核调用点':'内核等待点'}>K{s}</Token>
          <div className="pl-row" key={String(on)}>{on?<Badge><ArrowLeftRight size={16}/>当前执行</Badge>:<Badge color="plain"><LockKeyhole size={14}/>保留栈</Badge>}</div>
        </div>
      })}
    </div>
  </Experiment>
}

export function Bits() {
  const [word,setWord]=useState(0x1201),[little,setLittle]=useState(1)
  const bytes=splitBytes(word,!!little)
  return <Experiment tip="点一个位翻转它，再切换存储顺序。上下两行分别控制高、低八位。"
    tools={<><Options label="内存字节顺序" items={['大端','小端']} value={little} onChange={setLittle}/>
      <Actions><button type="button" className="mdl-tonal" onClick={()=>setWord(0x0101)}>换成 0x0101</button><button type="button" className="mdl-tonal" onClick={()=>setWord(0x1201)}>换成 0x1201</button></Actions></>}
    answer={<><strong>{hex(word)} 在低地址放 {hex(bytes[0],2)}。</strong> {bytes[0]===bytes[1]?'高低字节相同，换序后看不出差别，试着翻转一位。':'换序只改变两个字节在内存中的位置，数值和字节内的位权保持不变。'}</>}>
    <Label aside={hex(word)}>数值 · 右端是每组最低位</Label>
    {[15,7].map(top=><Strip compact key={top}>{range(8).map(i=>{
      const bit=top-i,active=!!(word&(1<<bit))
      return <button type="button" className="pl-slot" key={bit} aria-label={'翻转第 '+bit+' 位'} aria-pressed={active}
        data-tone={top===15?'violet':'blue'} onClick={()=>setWord(n=>n^(1<<bit))}><small>{bit}</small>{active?'1':'0'}</button>
    })}</Strip>)}
    <Label aside="高地址">低地址</Label>
    <div className="pl-byte-order">{[0,1].map(i=><div key={i} style={{transform:'translateX('+((little?i:1-i)*100)+'%)'}}>
      <Token color={i?'violet':'blue'} caption={i?'高八位':'低八位'}>{hex(splitBytes(word,true)[i],2)}</Token></div>)}</div>
  </Experiment>
}

export function PageWalk() {
  const [huge,setHuge]=useState(0),[five,setFive]=useState(0),[page,setPage]=useState(1027)
  const address=page*4096+0x210
  const info=walkAddress(address,!!huge,!!five)
  const stages:[string,number|null][]=[['PGD',info.pgd],['P4D',info.p4d],['PUD',info.pud],['PMD',info.pmd],['PTE',info.pte]]
  return <Experiment tip="把 PMD 变成大页叶项。原先用于选择 PTE 的九位会并到哪里？"
    tools={<><Options label="x86-64 硬件层数" value={five} items={['四级','五级']} onChange={setFive}/>
      <Options label="映射粒度" items={['4 KiB','2 MiB']} value={huge} onChange={setHuge}/>
      <Scale label="虚拟地址" min={0} max={2047} value={page} format={n=>hex(n*4096+0x210,8)} onChange={setPage}/></>}
    answer={<><strong>在 {huge?'PMD':'PTE'} 停下，页内偏移 {hex(info.offset)}。</strong> {five?'五级模型逐级寻址。':'P4D 折叠，不额外查表。'} 这里固定低十二位为 0x210，列出转换缓存未命中时的示例层次。</>}>
    <Label aside={hex(address,8)}>x86-64 · 低地址区</Label>
    <div className="pl-walk">
      {stages.map(([title,n],i)=>{
        const leaf=(i===3&&!!huge)||(i===4&&!huge)
        return <div key={title} className="pl-rail">
          <Token color={n===null?'plain':leaf?'green':'blue'} key={String(n)+title+leaf} lag={i} caption={n===null?(i===1?'折叠':'跳过'):n}>{title}</Token>
          <span className="pl-walk-pin" data-tone={n===null?'plain':leaf?'green':'blue'}>{n===null?'·':leaf?'叶项':'↓'}</span>
        </div>
      })}
    </div>
    <div className="pl-offset"><div data-tone={huge?'green':'violet'}>{huge?'偏移高 9 位':'PTE 索引'}<b>{page%512}</b></div><div data-tone="green">偏移低 12 位<b>0x210</b></div></div>
  </Experiment>
}

export function Checksum() {
  const [a,setA]=useState(15),[b,setB]=useState(3),[wrap,setWrap]=useState(1)
  const {sum,carry,low,folded,checksum}=internetSum(a*4096,b*4096)
  const output=wrap?checksum:65535-low
  return <Experiment tip="移动两个 16 位字的高四位，试着丢掉进位，再用反码加法规约检验结果。"
    tools={<><Scale label="字 A" value={a} min={0} max={15} onChange={setA} format={n=>hex(n*4096)}/>
      <Scale label="字 B" value={b} min={0} max={15} onChange={setB} format={n=>hex(n*4096)}/>
      <Options label="进位处理" items={['丢进位','回卷进位']} value={wrap} onChange={setWrap}/></>}
    color={output===checksum?'green':'amber'}
    answer={<><strong>{output===checksum?'校验通过。':'结果偏差 1。'}</strong> {carry?'最高位溢出的 1 需要绕回最低位再相加。':'这两个字相加没有溢出，两种做法暂时得到同一个值。'} 正确折叠值与正确校验和相加应为 0xFFFF。</>}>
    <div className="pl-rail pl-narrow">
      <Label aside={hex(sum,5)}>原始和</Label>
      <div className="pl-add">
        <Token color={carry?(wrap?'blue':'amber'):'plain'} caption="进位">{carry}</Token>
        <Token color="violet" caption="低 16 位">{hex(low)}</Token>
        <svg key={carry+'-'+wrap+'-'+sum} viewBox="0 0 240 42" preserveAspectRatio="none" aria-hidden>
          <path d="M40 0 V14 Q40 30 56 30 H176 Q192 30 192 16 V6" className="pl-trace" pathLength="1" stroke={carry&&wrap?'var(--blue)':'var(--outline)'} fill="none" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/>
          {carry&&wrap?<path d="M184 12 L192 2 L200 12" stroke="var(--blue)" strokeWidth="2.5" fill="none"/>:<path d="M104 21 L119 38 M119 21 L104 38" stroke="var(--muted)" strokeWidth="3"/>}
        </svg>
      </div>
      <div className="pl-row pl-links"><Token color="blue" caption={wrap?'折叠结果':'截断结果'}>{hex(wrap?folded:low)}</Token>
        <Arrow/><Token color={output===checksum?'green':'amber'} caption="取反后">{hex(output)}</Token></div>
      <div className="pl-row"><CodeXml size={18}/><code>{hex(folded)} + {hex(output)} = {hex(folded+output)}</code></div>
    </div>
  </Experiment>
}
