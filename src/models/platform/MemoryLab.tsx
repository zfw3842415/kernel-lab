import {useState} from 'react'
import {ArrowRight,Check,CornerDownRight,HardDrive,LockKeyhole,RefreshCw,Unplug} from 'lucide-react'
import {Actions,Arrow,Badge,Experiment,Label,Options,Scale,Strip,Tiles,Token,percent,range,type Color} from './ui'
import {candidates,initialWater,levels,prefetch,recent,recovery,scanBatch,slabCounts,swapAreas,swapReaders,adjustReserve,zswapPlan} from './memory'

export function Reuse() {
  const [pattern,setPattern]=useState(1),[capacity,setCapacity]=useState(3),[cursor,setCursor]=useState(3)
  const tape=recent(pattern?'ABCDABCDA':'ABCABCABC',capacity)
  const state=tape[cursor]
  const history=cursor?tape[cursor-1].stack:[]
  return <Experiment tip="点选一次访问，看看最久未用的页怎么离开。再加一个页框试试。"
    tools={<><Options label="循环引用串" value={pattern} items={['循环 ABC','循环 ABCD']} onChange={setPattern}/>
      <Scale label="页框数" min={2} max={4} value={capacity} onChange={setCapacity}/></>}
    color={state.hit?'green':'amber'}
    answer={<><strong>{state.hit?'命中 '+state.page:state.victim?'缺页，挤出 '+state.victim:'缺页，填入空位'}。</strong> 精确 LRU 下，前 {cursor+1} 次访问共缺页 {state.faults} 次，跑完九次会缺页 {tape.at(-1)!.faults} 次。命中时也会更新顺序。</>}>
    <Label aside={'第 '+(cursor+1)+' 次访问'}>引用串 · 选中任一字母</Label>
    <Strip compact>{tape.map((s,i)=><button type="button" key={i} className="pl-slot" data-tone={cursor===i?'blue':i>cursor?'plain':s.hit?'green':'amber'}
      aria-label={'访问 '+(i+1)+'，'+s.page} aria-pressed={cursor===i} onClick={()=>setCursor(i)}>{s.page}</button>)}</Strip>
    <div className="pl-rail pl-narrow">
      <Label aside="最近使用">最久未用</Label>
      <Strip>{range(capacity).map(i=><Token key={i} color={history[i]===state.victim?'red':'plain'}>{history[i]??'·'}</Token>)}</Strip>
      <div className="pl-row" key={cursor+'-'+capacity+'-'+pattern}><Arrow down/><Badge color={state.hit?'green':'amber'}>{state.hit?'移到右端':state.victim?'移走 '+state.victim+'，装入 '+state.page:'装入 '+state.page}</Badge><Arrow down/></div>
      <Strip>{range(capacity).map(i=><Token lag={i} key={i+(state.stack[i]??'')} color={state.stack[i]===state.page?'blue':state.stack[i]?'violet':'plain'}>{state.stack[i]??'·'}</Token>)}</Strip>
    </div>
    <Actions><button type="button" className="mdl-tonal" disabled={cursor===0} onClick={()=>setCursor(cursor-1)}>上一次</button>
      <button type="button" className="mdl-action" onClick={()=>setCursor((cursor+1)%tape.length)}>{cursor===8?'从头访问':'下一次访问'}<ArrowRight size={18}/></button></Actions>
  </Experiment>
}

function Wheel({total,used}:{total:number;used:number}) {
  const pct=total?used/total:0
  return <div className="pl-wheel">
    <svg aria-hidden viewBox="0 0 124 124"><g fill="none" strokeWidth="12">
      <circle r="52" cx="62" cy="62" stroke="var(--high)"/>
      <circle r="52" cx="62" cy="62" pathLength="1" stroke="var(--green)" strokeDasharray="1" strokeDashoffset={1-pct} transform="rotate(-90 62 62)" style={{transition:'stroke-dashoffset .48s var(--ease)'}}/>
      {range(20).map(i=><path key={i} d="M62 3v14" stroke="var(--surface)" strokeWidth="1.8" transform={'rotate('+i*18+' 62 62)'}/>)}
    </g></svg>
    <div><b>{total?Math.round(pct*100)+'%':'—'}</b><small>本批回收比例</small></div>
  </div>
}

export function Counters() {
  const [scans,setScans]=useState(800),[ratio,setRatio]=useState(20),[out,setOut]=useState(0)
  const total=scans*ratio/100
  const result=recovery(scans,total,out)
  return <Experiment tip="调整同一批扫描的结果，再单独改变换出计数。观察两种统计会不会一起变。"
    tools={<><Scale label="扫描" value={scans} min={0} max={1200} step={100} unit=" 页" onChange={setScans}/>
      <Scale label="释放比例" value={ratio} min={0} max={100} step={5} unit="%" onChange={setRatio}/>
      <Scale label="同期换出" value={out} min={0} max={300} step={20} unit=" 页" onChange={setOut}/></>}
    answer={<><strong>{result.yieldPercent===null?'扫描为零，比例没有定义。':'该批回收 '+total+' 页，另有 '+result.left+' 页没能回收。'}</strong>{out?' 换出增加不等于这一批就释放了相同页数。':' 同期没有新增换出，干净文件页等仍可能被回收。'}</>}>
    <div className="pl-split"><Wheel total={scans} used={total}/>
      <div className="pl-rail">
        <Label aside="计数增量">/proc/vmstat</Label>
        {([['pgscan_kswapd',scans,'blue'],['pgsteal_kswapd',total,'green'],['pswpout',out,'violet']] as const).map(([s,v,c])=>
          <div className="pl-counter" key={s}><code>{s}</code><Badge color={c}><span key={v} className="pl-pop">+{v}</span></Badge></div>)}
        <small className="pl-note">前两行限定后台扫描，末行统计全局。</small>
      </div>
    </div>
  </Experiment>
}

export function Devices() {
  const [count,setCount]=useState(5),[mode,setMode]=useState(0)
  const {pages,free,unserved}=swapAreas(count,mode===0?'a':mode===1?'b':'only')
  return <Experiment tip="分配连续到来的请求，调换两个交换区的优先级，或让乙区保持停用。"
    tools={<><Scale label="请求槽位" min={1} max={11} value={count} onChange={setCount}/>
      <Options label="交换区策略" items={['甲优先','乙优先','停用乙']} value={mode} onChange={setMode}/></>}
    color={unserved?'amber':'green'}
    answer={<><strong>{unserved?'还有 '+unserved+' 页没有槽位。':'所有请求都已分配。'}</strong> 甲取 {pages[0].length} 页，乙取 {pages[1].length} 页。格中数字是请求次序，位置是区内偏移的示意，省略簇预留和并发。</>}>
    {[3,6].map((n,d)=>{
      const off=mode===2&&d===1
      const Device=off?Unplug:HardDrive
      return <div className="pl-disk" key={d}>
        <span><Device size={24} aria-hidden/><b>{d?'乙':'甲'}</b><small>{off?'未激活':'优先级 '+((mode===1?1:0)===d?100:20)}</small></span>
        <Strip columns={6}>{range(n).map(i=><Token key={i+'-'+pages[d][i]} lag={pages[d][i]??0} color={pages[d][i]?(d?'violet':'blue'):'plain'}>{off?'×':pages[d][i]??'·'}</Token>)}</Strip>
        <small>{off?'不分配':'余 '+free[d]+' 槽'}</small>
      </div>
    })}
    <div className="pl-row">{unserved?<Badge color="amber">等待槽位 {unserved}</Badge>:<Badge color="green"><Check size={16}/>已分配 {count} / {count}</Badge>}</div>
  </Experiment>
}

function SpanBar({start,end,color,label}:{start:number;end:number;color:Color;label:string}) {
  return <div className="pl-timebar" data-tone={color} style={{left:percent(start/10),width:percent((end-start)/10)}}>
    <span>{label}</span>
  </div>
}

export function Readers() {
  const [kind,setKind]=useState(0),[t,setT]=useState(1)
  const same=kind===0
  const r=swapReaders(same,t)
  return <Experiment tip="移动 Q 的到达时刻，比较复用在途读取与命中已完成副本的区别。"
    tools={<><Options label="交换项" items={['同一槽位','不同交换区']} value={kind} onChange={setKind}/>
      <Scale label="Q 到达时刻" value={t} min={1} max={6} onChange={setT} unit=" 拍"/></>}
    color={same?'green':'violet'}
    answer={<><strong>{r.reads} 次读取，Q {r.wait?'等待 '+r.wait+' 拍':'立即取得数据'}。</strong> {same?(r.wait?'Q 查到同一份在途数据，等它就绪后复核自己的页表。':'原副本仍在缓存中，可以直接复用。'):'区号不同，即便偏移相同，也需要各自的内容。'} 假定读取各用四拍，可以并行，缓存没有被驱逐。</>}>
    <div className="pl-timekey"><span>拍</span><div>{[0,2,4,6,8,10].map(n=><small key={n}>{n}</small>)}</div></div>
    <div className="pl-timeline"><span>P <small>(1,42)</small></span><div><SpanBar start={0} end={r.firstDone} color="blue" label="读 F"/></div></div>
    <div className="pl-timeline"><span>Q <small>({same?1:2},42)</small></span><div>
      {r.wait>0&&<SpanBar start={t} end={r.secondDone} color={same?'amber':'violet'} label={same?(r.wait<2?'等':'等待'):'读 G'}/>}
      <i style={{left:percent(t/10)}} aria-hidden/>
      <b style={{left:percent(r.secondDone/10)}} aria-hidden/>
    </div></div>
    <div className="pl-row" key={kind+'-'+t}>
      <Badge color="plain">竖线 · Q 到达</Badge><Badge color="green">圆点 · Q 就绪</Badge>
    </div>
    <div className="pl-row pl-links pl-rule"><Token color="blue">P</Token><Arrow/>
      <Token color="green" shape="round" key={kind}>{same?'共用 F':'F 与 G'}</Token>
      <span style={{transform:'rotate(180deg)',display:'inline-flex'}}><Arrow color={same?'blue':'violet'}/></span><Token color={same?'blue':'violet'}>Q</Token></div>
  </Experiment>
}

export function Writeback() {
  const [count,setCount]=useState(3),[size,setSize]=useState(1)
  const plan=zswapPlan(count,size)
  return <Experiment tip="调节压缩池能接纳的页数和每份数据的压缩大小，比较内存收益与设备写入量。"
    tools={<><Scale label="池接纳" value={count} min={0} max={4} unit=" 页" onChange={setCount}/>
      <Scale label="压缩后每页" value={size} min={1} max={3} unit=" KiB" onChange={setSize}/></>}
    answer={<><strong>原页最终都释放后，净腾出 {plan.saved} KiB。</strong> 16 KiB 原页减去压缩池里的 {plan.pool} KiB。设备收到的 {plan.io} KiB 只有在写完且引用允许后才计入回收。忽略元数据和分配粒度。</>}>
    <div className="pl-rail pl-narrow">
      <Label aside="每个小格 1 KiB">四个原始页</Label>
      {range(4).map(i=>{
        const pool=i<count
        return <div className="pl-zip" key={i}>
          <span>{String.fromCharCode(65+i)}</span>
          <div>{range(4).map(j=><i key={j}/>)}</div>
          <Arrow key={pool+'-'+size} lag={i} color={pool?'green':'violet'}/>
          <div data-tone={pool?'green':'violet'}>{range(4).map(j=><i key={j} className={pool&&j>=size?'pl-void':''}/>)}</div>
          <span>{pool?'池内':'设备'} {pool?size:4}</span>
        </div>
      })}
    </div>
    <Tiles items={[[ '池内保留',plan.pool+' KiB','green'],['设备写入',plan.io+' KiB','violet'],['净回收',plan.saved+' KiB']]}/>
  </Experiment>
}

export function Reclaim() {
  const [done,setDone]=useState(false),[unlocked,setUnlocked]=useState(false)
  const batch=scanBatch(done,unlocked)
  return <Experiment tip="先等写回完成，再释放锁。哪些候选还会因为访问痕迹而被放回？"
    tools={<Actions>
      <button type="button" className={done?'mdl-action':'mdl-tonal'} aria-pressed={done} onClick={()=>setDone(!done)}>
        {done?<Check size={18}/>:<RefreshCw size={18}/>}写回完成</button>
      <button type="button" className={unlocked?'mdl-action':'mdl-tonal'} aria-pressed={unlocked} onClick={()=>setUnlocked(!unlocked)}>
        {unlocked?<Check size={18}/>:<LockKeyhole size={18}/>}锁已释放</button>
    </Actions>}
    answer={<><strong>本轮回收 {batch.freed} / 8 页，比例 {batch.freed*12.5}%。</strong> A、B、C 有近期访问证据，继续保护。这里各页只设一个阻碍，其他回收条件都已满足。</>}>
    <Label aside="一列代表一页">隔离候选 → 条件检查 → 本轮结果</Label>
    <div className="pl-candidates">{candidates.map((reason,i)=>{
      const s=batch.outcome[i]
      return <div key={i} className="pl-rail">
        <Token color="plain" caption={reason==='recent'?'再访':reason==='busy'?'持锁':reason==='writing'?'写回':'干净'}>{String.fromCharCode(65+i)}</Token>
        <Arrow down key={s} color={s==='释放'?'green':'plain'}/>
        <Token key={'status'+s} lag={i/2} color={s==='释放'?'green':s==='保护'?'blue':'amber'}>{s}</Token>
      </div>
    })}</div>
    <div className="pl-row"><Badge>保护 3</Badge><Badge color="amber">暂缓 {5-batch.freed}</Badge><Badge color="green">释放 {batch.freed}</Badge></div>
  </Experiment>
}

export function TokenPriority() {
  const [total,setTotal]=useState(4),[a,setA]=useState(2)
  const b=total-a
  const tracks=[recent('ABCABC',a),recent('XYZXYZ',b)]
  const faults=tracks.map(t=>t.at(-1)!.faults)
  return <Experiment tip="把一个页框从乙拨给甲。谁的第二轮可以全部命中？再比较六个页框的情形。"
    tools={<><Scale label="可用页框" value={total} min={4} max={6} onChange={n=>{setTotal(n);setA(Math.min(n-1,a))}}/>
      <Scale label="甲的固定配额" min={1} max={total-1} value={a} onChange={setA} unit=" 页"/></>}
    answer={<><strong>共缺页 {faults[0]+faults[1]} 次。</strong> {Math.min(a,b)>=3?'两边都能保住工作集。':Math.max(a,b)>=3?(a>=3?'甲':'乙')+'能保住自己的三页，另一方仍会颠簸。':'双方都装不下三页的工作集。'} 固定配额只演示暂时保护一方的动机，旧交换令牌并不直接划分物理页框。</>}>
    <Label aside={'甲 '+a+' 页，乙 '+b+' 页'}>固定容量 · 每方独立运行精确 LRU</Label>
    <Strip>{range(total).map(i=><Token key={i+(i<a?'A':'B')} color={i<a?'blue':'violet'} shape="diamond">{i<a?'甲':'乙'}</Token>)}</Strip>
    {tracks.map((trace,k)=><div className="pl-rail" key={k}>
      <Label aside={'缺页 '+faults[k]+' 次'}>{k?'乙 · XYZ':'甲 · ABC'}</Label>
      <Strip>{trace.map(({hit,page},j)=><Token key={page+j+String(hit)} lag={j} color={hit?'green':'amber'} caption={hit?'命中':'缺页'}>{page}</Token>)}</Strip>
    </div>)}
  </Experiment>
}

export function Ahead() {
  const [size,setSize]=useState(2),[kind,setKind]=useState(0)
  const {batch,next,hits,extra}=prefetch(2**size,kind===0)
  return <Experiment tip="让第 40 槽触发一次换入。改变窗口，再换成跳跃访问，检查预取的页到底用了几个。"
    tools={<><Options label="首个窗口页数" items={['1 页','2 页','4 页','8 页']} value={size} onChange={setSize}/>
      <Options label="访问顺序" items={['邻近访问','跳跃访问']} value={kind} onChange={setKind}/></>}
    color={extra?'amber':'green'}
    answer={<><strong>预取 {batch.length-1} 页，命中 {hits.length} 页，多读 {extra} 页。</strong> 只追踪这一个连续交换窗口，假定及时完成且没有驱逐。预读命中仍可能要走缺页处理来建立映射。</>}>
    <Label aside={'窗口 40–'+batch.at(-1)}>交换空间</Label>
    <div className="pl-window">
      <div style={{width:percent(batch.length/8)}}/>
      <Strip compact>{range(8).map(i=><Token key={i+'-'+kind+'-'+(batch.length>i)} lag={i} color={i===0?'blue':i>=batch.length?'plain':hits.includes(40+i)?'green':'amber'}>{40+i}</Token>)}</Strip>
    </div>
    <div className="pl-row"><Badge>请求页</Badge><Badge color="green">预取命中</Badge><Badge color="amber">未用到</Badge></div>
    <Label>之后四次访问</Label>
    <Strip>{next.map((n,i)=><Token key={n+'-'+size} lag={i} color={hits.includes(n)?'green':'plain'} caption={hits.includes(n)?'命中':'窗口外'}>{n}</Token>)}</Strip>
  </Experiment>
}

export function Watermarks() {
  const [history,setHistory]=useState([initialWater])
  const current=history.at(-1)!
  const apply=(delta:number)=>setHistory(items=>[...items.slice(-9),adjustReserve(items.at(-1)!,delta)])
  const coords=history.map(({level},i)=>[4+i*92/9,96-level*92/levels.top])
  const path=coords.map(([x,y],i)=>i?'H'+x+' V'+y:'M'+x+' '+y).join(' ')
  return <Experiment tip="先消耗 22 页，再回收 6 页。越过低水位后，后台线程会马上停下吗？"
    tools={<Actions>
      <button type="button" className="mdl-action" disabled={current.level<22} onClick={()=>apply(-22)}>消耗 22 页</button>
      <button type="button" className="mdl-tonal" disabled={current.level<6} onClick={()=>apply(-6)}>消耗 6 页</button>
      <button type="button" className="mdl-tonal" disabled={current.level===levels.top} onClick={()=>apply(6)}>回收至多 6 页</button>
    </Actions>}
    color={current.front?'amber':'blue'}
    answer={<><strong>{current.front?'普通申请者也可能直接回收。':current.awake?'后台线程仍处于唤醒状态。':'后台线程可以等待。'}</strong> 单域模型低于 24 唤醒，达到 36 再停。这里手动模拟净变化，未计入保留量、高阶分配和并发。</>}>
    <Label aside={'余 '+current.level+' / 48 页'}>空闲页变化 · 最近十个状态</Label>
    <div className="pl-water">
      {([['高',36,'green'],['低',24,'blue'],['最小',12,'amber']] as const).map(([name,n,c])=><div key={n} style={{top:percent((96-n*92/levels.top)/100)}} data-tone={c}><small>{name} {n}</small></div>)}
      <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d={path+' V100 H4 Z'} fill="var(--blue)" fillOpacity=".1"/>
        <path className="pl-trace" key={path} d={path} pathLength="1" fill="none" strokeWidth="3" vectorEffect="non-scaling-stroke" stroke="var(--blue)" strokeLinejoin="round"/>
      </svg>
      {coords.map(([x,y],i)=><i key={i} data-tone={history[i].front?'amber':'blue'} style={{left:x+'%',top:y+'%'}}/>)}
    </div>
    <div className="pl-row"><Badge color={current.awake?'blue':'plain'}>kswapd · {current.awake?'唤醒':'等待'}</Badge><Badge color={current.front?'amber':'plain'}>直接回收 · {current.front?'可能触发':'未提示'}</Badge></div>
  </Experiment>
}

export function Slab() {
  const [held,setHeld]=useState([true,true,false,false,false,false,false,false])
  const result=slabCounts(held)
  return <Experiment tip="点选对象切换保留状态。让两个活对象分居两页，再让它们挤到一起。"
    tools={<Actions>
      <button type="button" className="mdl-tonal" onClick={()=>setHeld([true,true,false,false,false,false,false,false])}>集中保留</button>
      <button type="button" className="mdl-tonal" onClick={()=>setHeld([true,false,false,false,true,false,false,false])}>分散保留</button>
    </Actions>}
    color={result.eligible?'green':'amber'}
    answer={<><strong>释放 {result.freed} 个对象，最多交出 {result.eligible} 页。</strong> 每张 slab 页容纳四项，有一项被保留就不能整体交还。实际分配器还可能暂存已经腾空的页。</>}>
    <div className="pl-split">{result.empty.map((empty,k)=>
      <div className="pl-slab" key={k} data-tone={empty?'green':'violet'}>
        <Label aside={empty?'整页空闲':'仍有活项'}>slab {k+1}</Label>
        <Strip>{range(4).map(j=>{
          const index=k*4+j
          return <button type="button" key={j} aria-pressed={held[index]} aria-label={'保留对象 '+(index+1)} className="pl-slot" data-tone={held[index]?'violet':'plain'}
            onClick={()=>setHeld(held.map((v,i)=>index===i?!v:v))}><b>{index+1}</b><small>{held[index]?'保留':'空闲'}</small></button>
        })}</Strip>
        <div className="pl-row" key={String(empty)}><CornerDownRight size={18}/><Badge color={empty?'green':'plain'}>{empty?'可整体交还':'留下这一页'}</Badge></div>
      </div>)}</div>
  </Experiment>
}
