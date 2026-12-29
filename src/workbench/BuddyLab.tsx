import {useEffect,useState} from 'react'
import {ArrowDown,ArrowUp,Check,FastForward,Grid2X2} from 'lucide-react'
import {allocate,available,biggest,buddyOf,buddyWins,pages,pool,release,scatter,span,type Event} from './buddy'
import {buddyStep} from './buddyClock'
import {Caption,Limits,Metrics,Stage,useQuiet,win} from './shared'
import {Choice} from '../components/Inputs'
import './buddy.css'

const orders=[0,1,2,3,4,5]
const labels={alloc:'分配',split:'拆分',free:'释放',merge:'合并',fail:'失败'}
const range=Array.from({length:pages},(_,i)=>i)
const options=orders.map(n=>[String(n),'order '+n+' · '+2**n+' 页'] as const)
const endpoint=(base:number,size:number)=>size===1?base:base+' – '+(base+size-1)
type Action={log:Event[];i:number}
export default function Buddy(){
  const [initial,put]=useState(pool)
  const [{log,i},set]=useState<Action>({log:[],i:0})
  const [order,change]=useState(1)
  const [selected,select]=useState(-1)
  const event=log[i]
  const blocks=event?.blocks??initial
  const active=blocks.find(b=>b.base===selected&&b.used)
  const free=available(blocks)
  const max=biggest(blocks)
  const quiet=useQuiet()
  const playing=i+1<log.length
  useEffect(()=>{
    if(!playing)return
    // Task links keep the allocator mounted. Finish the pending operation
    // without replaying its remaining splits or merges in the new task.
    const finish=()=>set(s=>s.log===log?{log,i:log.length-1}:s)
    if(quiet){finish();return}
    return buddyStep(log.length>9?90:440,()=>{
      set(s=>s.log===log&&s.i===i?{log,i:i+1}:s)
    },finish)
  },[i,log,playing,quiet])
  function present(steps:Event[]){
    if(!steps.length)return
    const last=steps.at(-1)!
    select(last.kind==='alloc'?last.base:-1)
    set({log:steps,i:quiet?steps.length-1:0})
    win('buddy',buddyWins(steps))
  }
  function releaseAll(){
    let parts=blocks
    const steps:Event[]=[]
    for(const b of blocks.filter(v=>v.used)){
      const events=release(parts,b.base)
      parts=events.at(-1)!.blocks;steps.push(...events)
    }
    present(steps)
  }
  function fresh(fragmented=false){
    put(fragmented?scatter():pool());set({log:[],i:0});select(-1);change(fragmented?3:1)
  }
  const selectedBuddy=active&&active.order<5?buddyOf(active):null
  const status=event?event.kind==='fail'?
    free>=2**event.order?'空闲总数足够，最大连续空闲块却只有 '+max+' 页。先释放占用块，让同阶的空闲伙伴合并。':'空闲总数不够。请先释放部分占用块。':
    event.kind==='split'?'将 order '+(event.order+1)+' 拆成两个 order '+event.order+'，起点分别为 '+event.base+' 和 '+(event.base+2**event.order)+'。':
    event.kind==='merge'?'合并得到 order '+event.order+' 空闲块，覆盖页框 '+endpoint(event.base,2**event.order)+'。':
    event.kind==='free'?'释放了页框 '+endpoint(event.base,2**event.order)+'，接下来检查对齐的同阶伙伴。':
    '已分配 '+2**event.order+' 页，起点为 '+event.base+'。'+(event.order<5?'对应伙伴区间从 '+(event.base^2**event.order)+' 开始。':'它占用整个池。'):
    blocks.length===1?'起始只有一个 order 5 空闲块。申请小块时，观察分配器怎样从左往右逐阶拆开。':'偶数页已被占用。空闲页和占用页交错，没有可合并的同阶空闲伙伴。'
  return <>
    <Stage name="32 个连续页框" reset={()=>fresh()}>
      <Metrics items={[[ '空闲页',free+' / 32','green'],['最大空闲块',max+' 页','blue'],['占用块',blocks.filter(b=>b.used).length,'violet']]}/>
      <div className="wb-panel">
        <div className="wb-set"><h3>物理页框号</h3><small>每页 4 KiB · 选中已分配块可释放</small></div>
        <div className="buddy-grid">
          {range.map(n=>{
            const block=blocks.find(b=>b.base<=n&&n<b.base+span(b))!
            const start=block.base,end=start+span(block)
            const buddy=active&&selectedBuddy!==null&&n>=selectedBuddy&&n<selectedBuddy+span(active)
            const state=active===block?'selected':block.used?'busy':buddy?'buddy':'free'
            return <button key={n} disabled={!block.used||playing} aria-label={'页框 '+n+'，'+(block.used?'占用':'空闲')+'，块起点 '+start+'，阶数 '+block.order} aria-pressed={state==='selected'}
              data-left={start===n||n%8===0} data-right={end===n+1||n%8===7} data-buddy={buddy||undefined} data-cell={state}
              onClick={()=>select(active===block?-1:block.base)}><span key={start+'-'+end+'-'+state}>{n}</span></button>
          })}
        </div>
        <div className="buddy-key"><span>空闲</span><span>占用</span><span>选中</span><span>伙伴区间</span></div>
        <Caption key={i+status} tone={event?.kind==='fail'?'red':'green'}>{event&&<b>{labels[event.kind]}　</b>}{status}</Caption>
        {active&&<p className="buddy-picked">选中 {endpoint(active.base,span(active))}，order {active.order}。{selectedBuddy===null?'池内没有更大的父块。':'伙伴起点 = '+active.base+' XOR '+span(active)+' = '+selectedBuddy+'。'}</p>}
      </div>
      <div className="buddy-tools">
        <div className="buddy-operate">
          <Choice label="申请大小" value={order+''} options={options} onChange={v=>change(+v)} disabled={playing}/>
          <div className="kl-actions">
            <button className="kl-btn" onClick={()=>present(allocate(blocks,order))} disabled={playing}><ArrowDown size={17}/>申请 {2**order} 页</button>
            <button className="kl-btn secondary" onClick={()=>active&&present(release(blocks,active.base))} disabled={!active||playing}><ArrowUp size={17}/>释放选中块</button>
          </div>
        </div>
        <div className="wb-actions">
          <button className="kl-btn outline small" onClick={()=>fresh(true)}><Grid2X2 size={16}/>交错占用</button>
          <button className="kl-link" disabled={free===pages||playing} onClick={releaseAll}>逐块释放全部</button>
        </div>
      </div>
      {log.length>1&&<div className="buddy-steps"><span>{i+1} / {log.length}　{labels[event.kind]}</span>
        {playing?<button className="kl-link" onClick={()=>set({log,i:log.length-1})}>跳到结果<FastForward size={16}/></button>:
          <span><Check size={17}/> 操作完成</span>}
      </div>}
      <div className="buddy-lists"><h3>各阶空闲链表</h3>
        {orders.slice().reverse().map(d=>{
          const slots=blocks.filter(v=>v.order===d&&!v.used)
          const seen=event?.order===d
          return <div key={d} data-current={seen}><b>order {d}</b><small>{2**d} 页</small>
            <div>{slots.length?slots.map(b=><span key={b.base}>{b.base}</span>):<i>—</i>}</div></div>
        })}
      </div>
    </Stage>
    <Limits>这里只建模一个连续区域，链表内标出块起点。空闲伙伴的阶数、对齐和父区间需要同时匹配。真实分配还受每 CPU 页缓存、迁移类型、水位、回收和内存规整等因素影响。</Limits>
  </>
}
