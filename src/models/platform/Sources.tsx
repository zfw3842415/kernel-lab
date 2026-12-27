import {useState} from 'react'
import {Check,FileCode2,FolderTree,GitMerge,Monitor,Route,Unplug,X} from 'lucide-react'
import {Actions,Arrow,Badge,Choice,Experiment,Label,Options,Scale,Strip,Token,delay,hex,percent,range} from './ui'
import {changeTest,configValue,jobRefs,locate,moveJob,objectPlan,queued,readWaypoints,specialize,tristateNames,tristates,validateLab} from './tools'

const readDirs=[
  ['fs/read_write.c','VFS 读取入口，先确定文件和读取操作。'],
  ['include/linux/fs.h','这里声明操作表，读实现时用作索引，不参与运行时的转发。'],
  ['fs/…','具体文件系统的操作表选择缓存读取或适用的直接路径。'],
  ['mm/filemap.c','普通缓存路径在这里查找已缓存的内容。'],
  ['block/','需要向本地块设备请求数据时，才跟进块层。'],
  ['drivers/','设备驱动与本地硬件交互。']
] as const
export function Directories() {
  const [route,setRoute]=useState(0),[focus,setFocus]=useState(3)
  const s=readWaypoints(route===0,route===2)
  const active=[true,false,true,s.filemap,s.block,s.driver]
  return <Experiment tip="切换一次本地文件读取的路线，再点选目录，分辨运行时路径和查源码用的声明。"
    tools={<Options label="文件读取模型" items={['缓存命中','缓存缺失','直接读取']} value={route} onChange={setRoute}/>}
    color={focus===1?'violet':active[focus]?'blue':'amber'}
    answer={<><strong>{readDirs[focus][0]} · {focus===1?'仅看声明':active[focus]?'本例经过':'本例跳过'}。</strong> {readDirs[focus][1]} 直接读取按完整、对齐且无需回退的请求演示。</>}>
    <Label aside={s.cached?'内存已有数据':route===2?'绕过数据页缓存':'需要后备读取'}>源码树 · 关键落点</Label>
    <div className="pl-tree">
      {readDirs.map(([name],i)=>{
        const level=[0,1,1,2,2,3][i]
        return <button type="button" key={name} className="pl-tree-entry" style={{marginLeft:percent(level*.078)}}
          data-tone={i===1?'violet':active[i]?'blue':'plain'} onClick={()=>setFocus(i)} aria-pressed={focus===i}>
          {i!==0&&<i aria-hidden/>}
          {name.endsWith('/')? <FolderTree size={19}/>:<FileCode2 size={19}/>}
          <code>{name}</code><small className="pl-pop" style={delay(i)} key={route}>{i===1?'声明':active[i]?'经过':'跳过'}</small>
        </button>
      })}
    </div>
  </Experiment>
}

export function Kconfig() {
  const [provider,setProvider]=useState(1),[requested,setRequested]=useState(2)
  const value=configValue(provider,requested)
  return <Experiment tip="点格子组合两项三态配置。总线只编为模块时，传感器驱动最高能选到哪一档？"
    tools={<div className="pl-row"><Badge color="plain">n 关闭</Badge><Badge color="violet">m 模块</Badge><Badge color="green">y 内建</Badge></div>}
    color={requested===value?'green':'amber'}
    answer={<><strong>驱动有效值 {tristates[value]}，{tristateNames[value]}。</strong> {requested===value?'请求在依赖允许的范围内。':'上限被总线依赖压低。'} 假定允许模块，无其他依赖。格中按请求与提供方的较低值显示可选结果。</>}>
    <div className="pl-matrix">
      <span>总线 ↓<br/>请求 →</span>{tristates.map(v=><b key={v}>{v}</b>)}
      {tristates.map((bus,i)=><div className="pl-matrix-line" key={bus}><b>{bus}</b>
        {tristates.map((want,j)=><button type="button" key={want}
          className="pl-slot" data-tone={i<j?'amber':i===provider&&j===requested?'blue':'green'}
          aria-label={'总线 '+bus+'，请求 '+want+'，可选 '+tristates[configValue(i,j)]}
          aria-pressed={i===provider&&j===requested} onClick={()=>{setProvider(i);setRequested(j)}}>
          {tristates[configValue(i,j)]}{i<j&&<small>受限</small>}
        </button>)}</div>)}
    </div>
    <div className="pl-row pl-pop pl-rule" key={provider+'-'+requested}><code>BUS={tristates[provider]}</code>
      <Arrow/><code>SENSOR={tristates[value]}</code></div>
  </Experiment>
}

export function Kbuild() {
  const [mode,setMode]=useState(1),[edit,setEdit]=useState(0)
  const r=objectPlan(mode,edit)
  return <Experiment tip="改一份源文件，再改它们共同包含的头文件。对照需要重编与可复用的对象。"
    tools={<><Options label="配置" value={mode} items={['关闭 n','模块 m','内建 y']} onChange={setMode}/>
      <Choice label="与上次同配置构建相比" value={String(edit)} onChange={v=>setEdit(+v)}
        options={[['0','修改 core.c'],['1','修改 bus.c'],['2','修改公共头文件'],['3','没有改动']]}/></>}
    answer={<><strong>{mode===0?'目标不参与构建。':r.link?'重编 '+r.objects.filter(o=>o.compile).length+' 个对象，再合并。':'全部复用上次构建结果。'}</strong> {r.module?'两个组成对象共同生成一个模块。':mode?'内建组成对象可直接归档，无需先链接 demo.o。':'换成 m 或 y 再试。'} 假定依赖记录完整，其他输入与编译命令相同。</>}>
    <div className="pl-rail pl-narrow">
      <Label aside={'CONFIG_DEMO='+tristates[mode]}>复合目标 demo.o</Label>
      <div className="pl-build-branches">{r.objects.map(({name,enabled,compile},i)=>
        <div className="pl-rail" key={name}>
          <Token color={enabled&&(edit===i||edit===2)?'amber':'plain'}>{name.replace('.o','.c')}</Token>
          <Arrow down key={String(compile)+edit} color={compile?'blue':'plain'}/>
          <Token key={String(compile)+name+mode} color={compile?'blue':enabled?'green':'plain'} caption={!enabled?'跳过':compile?'重编译':'复用'}>{name}</Token>
        </div>)}</div>
      <svg aria-hidden viewBox="0 0 240 30" className="pl-merge" preserveAspectRatio="none">
        {[0,1].map(i=><path key={i+'-'+mode+'-'+edit} d={'M'+(i?181:59)+' 0 V6 Q'+(i?181:59)+' 16 '+(i?171:69)+' 16 H120 V30'} fill="none"
          pathLength="1" className="pl-trace" stroke={r.objects[i].compile?'var(--blue)':'var(--outline)'} strokeWidth="2.5" vectorEffect="non-scaling-stroke"/>)}
      </svg>
      <div className="pl-row pl-links" key={mode+'-'+edit}><Token color={r.link?'blue':'plain'}>{r.module?'demo.o':mode?'直接归档':'跳过'}</Token><Arrow color={r.link?'blue':'plain'}/>
        <Token color={mode?'green':'plain'} lag={3}>{r.target}</Token></div>
    </div>
  </Experiment>
}

export function Changes() {
  const [index,setIndex]=useState(4),[last,setLast]=useState(0)
  const s=changeTest(4,index,!!last)
  return <Experiment tip="挑一个下标比较改动前后，再改变上界定义。只删掉等号，在什么情况下会删错？"
    tools={<><Options label="n 的定义" items={['n 是数量','n 是末下标']} value={last} onChange={setLast}/>
      <Scale label="下标 i" min={0} max={5} value={index} onChange={setIndex}/></>}
    color={s.updated===s.expected?'green':'amber'}
    answer={<><strong>{s.different?last?'新判断误拒绝了最后一项。':'新判断挡住首个非法下标。':'该输入看不出两个版本的差别。'}</strong> n = 4 当前表示{last?'末下标，合法范围 0…4。':'数量，合法范围 0…3。'} 比较语义时必须核实上界的来源。</>}>
    <div className="pl-diff">
      <Label aside="n = 4">同一差异块</Label>
      {([['−','i <= n',s.old],['+','i < n',s.updated]] as const).map(([mark,condition,taken],i)=>
        <div key={mark} data-tone={i?'green':'red'}>
          <code>{mark} if ({condition})</code><span className="pl-pop" key={index+'-'+last}>{taken?'放行':'拒绝'} {taken===s.expected?<Check size={18}/>:<X size={18}/>}</span>
        </div>)}
    </div>
    <Label aside={'输入 '+index+' 应'+(s.expected?'放行':'拒绝')}>按字段定义判断</Label>
    <Strip>{range(6).map(i=><button type="button" key={i} onClick={()=>setIndex(i)}
      className="pl-slot" data-tone={changeTest(4,i,!!last).expected?'green':'amber'} aria-label={'下标 '+i} aria-pressed={i===index}>{i}</button>)}</Strip>
    <small className="pl-note">✓ 符合预期　× 与字段约定不一致</small>
  </Experiment>
}

export function Symbols() {
  const [build,setBuild]=useState(1),[offset,setOffset]=useState(6)
  const r=locate(0x2400,offset*4,build===0)
  return <Experiment tip="根据日志里的构建标识挑选映像，再移动函数内偏移。错误映像的行号能用吗？"
    tools={<><Options label="调试用 vmlinux" items={['构建 A','构建 B']} value={build} onChange={setBuild}/>
      <Scale label="函数内偏移" min={0} max={7} value={offset} format={n=>'+'+hex(4*n,2)} onChange={setOffset}/></>}
    color={r.usable?'green':'amber'}
    answer={<><strong>{r.usable?'对应构建 A 的 '+hex(r.sample)+'。':'构建标识不一致，不能据此确认源代码行。'}</strong> 假定指令等长且已换算成映像坐标。实际还要处理重定位、模块基址与内联信息。</>}>
    <Label aside="记录来自构建 A"><code>sample_work + {hex(offset*4,2)}</code></Label>
    {[0,1].map(i=><div className="pl-rail" key={i}>
      <Label aside={build===i?'正在使用':'备选映像'}>构建 {i?'B':'A'} · 起点 {hex(0x2400+i*256)}</Label>
      <div className="pl-sym">
        <Strip compact>{range(8).map(j=><Token key={j} color={j===offset&&build===i?i?'amber':'green':'plain'}>{hex(j*4,2).slice(2)}</Token>)}</Strip>
        {build===i&&<i className="pl-sym-pointer" data-tone={i?'amber':'green'} style={{left:percent((offset+.5)/8)}}/>}
      </div>
    </div>)}
    <div className="pl-row pl-pop" key={offset+'-'+build}><Badge color={r.usable?'green':'amber'}>{r.usable?'映像位置 '+hex(r.sample):'候选 '+hex(r.sample+0x100)+' · 不可采信'}</Badge></div>
  </Experiment>
}

const cases=['链表摘接断言','x86 早期启动','指定网卡的 DMA'] as const
const machines=['UML','x86 模拟机','目标硬件'] as const
export function UserKernel() {
  const [where,setWhere]=useState(0),[item,setItem]=useState(0)
  const fits=validateLab(where,item)
  return <Experiment tip="选择测试目标和试验环境。找一找哪条路径只有碰到实际设备才有证据。"
    tools={<><Choice label="需要验证的对象" options={cases.map((s,i)=>[String(i),s])} value={String(item)} onChange={v=>setItem(+v)}/>
      <Options label="运行环境" value={where} items={[...machines]} onChange={setWhere}/></>}
    color={fits?'green':'amber'}
    answer={<><strong>{fits?'当前环境可以覆盖这项检查。':'当前环境缺少目标路径。'}</strong> {item===0?'链表测试只依赖通用内核逻辑，可在 UML 中运行。':item===1?'UML 有自己的架构入口，x86 启动路径要用相应目标。':'模拟设备能帮助测上层逻辑，指定网卡的真实 DMA 与中断时序仍需实机。'} 假定配置齐备，模拟机无硬件直通。</>}>
    <div className="pl-host pl-narrow">
      <span><Monitor size={19}/>{where===2?'目标 x86 机器':'Linux 宿主'}</span>
      <div className="pl-guest" key={where}>
        <Label aside={machines[where]}>{['宿主用户进程','虚拟硬件','本机内核'][where]}</Label>
        <div className="pl-row pl-pop"><Badge>测试内核</Badge><Arrow/><Badge color={fits?'green':'amber'}>{cases[item]}</Badge></div>
      </div>
      <span>{where===2?<Route size={19}/>:<Unplug size={19}/>}{where===2?'接入指定网卡':'未接入指定网卡'}</span>
    </div>
  </Experiment>
}

export function Compiler() {
  const [literal,setLiteral]=useState(1),[inline,setInline]=useState(1),[n,setN]=useState(3)
  const r=specialize(!!literal,!!inline,n)
  return <Experiment tip="把常量改成运行时输入，再比较模型允许和禁止内联时，哪些计算能提前完成。"
    tools={<><Options label="输入时机" value={literal} onChange={setLiteral} items={['运行时','编译时']}/>
      <Options label="是否内联" value={inline} onChange={setInline} items={['保留调用','展开函数']}/>
      <Scale label="输入 n" value={n} min={0} max={12} onChange={setN}/></>}
    answer={<><strong>返回 {r.output}。{r.folded?'本例编译时就能得出结果。':r.call?'本例保留一次函数调用。':'调用已消失，乘加仍要等运行时输入。'}</strong> 为分清两种优化，只演示内联后的局部常量折叠。真实编译器还可能跨函数优化。</>}>
    <div className="pl-expr pl-narrow">
      <div className="pl-row"><FileCode2 size={20}/><code>slots({literal?n:'n'})</code></div>
      <div className="pl-syntax">
        <Token color="violet">× 4</Token><Token color="blue">+ 1</Token>
        <svg viewBox="0 0 160 24" preserveAspectRatio="none" aria-hidden>
          <path key={r.expr} className="pl-trace" pathLength="1" d="M40 0 V6 L80 21 L120 6 V0" fill="none" stroke="var(--outline)" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/>
        </svg>
      </div>
      <Token key={r.expr} color={r.folded?'green':'blue'} caption="编译后的等价表达式">{r.expr}</Token>
      <div className="pl-row"><Arrow down/><Badge color="plain">{r.call?'调用函数':r.folded?'直接交还常量':'输入 '+n+' 后计算'}</Badge></div>
      <Token shape="round" key={'result-'+r.output} color="green">return {r.output}</Token>
    </div>
  </Experiment>
}

export function References() {
  const [state,setState]=useState(queued)
  const refs=jobRefs(state)
  return <Experiment tip="先让线程取得引用，再把 J 从队列摘掉。也可以一开始就摘链，比较两条路径。"
    tools={<Actions>
      <button type="button" className="mdl-tonal" disabled={!state.queue||state.worker} onClick={()=>setState(moveJob(state,'get'))}>线程取得引用</button>
      <button type="button" className="mdl-action" disabled={!state.queue} onClick={()=>setState(moveJob(state,'drop'))}>队列摘链并归还</button>
      <button type="button" className="mdl-tonal" disabled={!state.worker} onClick={()=>setState(moveJob(state,'finish'))}>线程归还</button>
    </Actions>}
    answer={<><strong>{!refs?'最后一份引用归还，运行释放回调。':state.queue?'队列仍能找到 J。':'J 已摘链，工作线程仍可使用。'}</strong> 此例只有这两位持有者，取得引用时受队列锁保护。{!refs?' 重置后可比较另一种顺序。':' 持有引用不代表可以任意修改共享字段。'}</>}>
    <Label aside={'J 的引用数 '+refs}>持有关系</Label>
    <div className="pl-ref">
      <Token color="blue" caption={state.queue?'已链接':'空表'}>队列头</Token>
      <div className="pl-ref-edge" data-tone={state.queue?'blue':'plain'}>{state.queue?<><Arrow/><span style={{rotate:'180deg'}}><Arrow/></span></>:<GitMerge size={20}/>}</div>
      <Token key={refs} color={refs?'green':'plain'} shape="round" caption={refs?'存活':'已释放'}>J</Token>
      <div className="pl-ref-edge" data-tone={state.worker?'violet':'plain'}>{state.worker?<span style={{rotate:'180deg'}}><Arrow color="violet"/></span>:'·'}</div>
      <Token color={state.worker?'violet':'plain'} caption={state.worker?'持有':'无引用'}>线程</Token>
    </div>
    <div className="pl-row pl-rule"><Badge color={state.queue?'blue':'plain'}>队列 {Number(state.queue)}</Badge><span>+</span><Badge color={state.worker?'violet':'plain'}>线程 {Number(state.worker)}</Badge><span>= {refs}</span></div>
  </Experiment>
}
