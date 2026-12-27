import {useDeferredValue,useMemo,useState} from 'react'
import {Archive,ArrowRight,ArrowUpRight,Check,ChevronDown,Code2,GitBranch,GitCompareArrows,Search,X} from 'lucide-react'
import {all,chapterId,groups,group,lessonLink,labLink} from '../course'
import {byId} from '../content'
import {readings,hrefFor} from '../reading'
import {lines} from '../locations'
import {kernel} from '../site'
import {labs} from '../labs'
import {packHref} from '../samples'
import {comparisons} from '../versionMap'
import {Choice} from './Inputs'
import {Heading,Prose} from './Shared'
import {chapterOptions} from './Courses'
import '../styles/reference.css'

export function Versions(){
  const [filter,set]=useState('all')
  const list=comparisons.filter(([id])=>filter==='all'||group(id).id===filter)
  return <main className="narrow padded">
    <Heading title={'从 '+kernel.original+' 到 Linux '+kernel.version} over={<><GitCompareArrows size={20}/>版本对照</>}>
      原书以 2.6.24 为主要基线。课程保留旧设计的来龙去脉，并把每节的实现入口定位到 Linux {kernel.tag}。
    </Heading>
    <div className="version-snapshot">
      <div><b><Check size={18}/>核对日期　{kernel.checked}</b><p>Linux {kernel.version} 于 {kernel.released} 正式发布。核对时，kernel.org 将它列为最新正式发行版。发行版内核可能另有补丁和配置。</p>
        <div className="kl-actions"><a className="kl-textlink" href={kernel.url} target="_blank" rel="noreferrer">kernel.org 发布记录 <ArrowUpRight size={16}/></a>
          <a className="kl-textlink" href={kernel.source} target="_blank" rel="noreferrer">{kernel.tag} 源码树 <ArrowUpRight size={16}/></a></div></div>
      <div><span>原书</span><b>{kernel.original}</b><span>本课程</span><b>{kernel.version}</b></div>
    </div>
    <div className="version-labs">
      <h2>原书之后的三个实验</h2>
      <p>这些机制在原书出版后才出现。可以从熟悉的读调用出发，选择一个问题动手试。</p>
      <div>{labs.filter(l=>l.modern).map(l=><a key={l.id} href={labLink(l.id)} data-tone={l.tone}>
        <b>{l.label}<ArrowRight size={17}/></b><span>{l.headline}</span>
      </a>)}</div>
    </div>
    <div className="kl-section-head reference-title"><h2>关键变化 <small>· {list.length}</small></h2>
      <Choice label="筛选对照主题" className="kl-hide-label" value={filter} options={[[ 'all','全部主题'],...groups.map(g=>[g.id,g.name] as const)]} onChange={set}/>
    </div>
    <div className="versions-list">{list.map(([id,name,before,after,text])=>{
      const {source:[path,symbol]}=byId.get(id)!
      return <article key={id} data-tone={group(id).tone}>
        <div className="versions-row"><a href={lessonLink(id,'source')}><small>{id}</small>{name}</a><span>{before}</span><ArrowRight size={17}/><b>{after}</b></div>
        <div><p>{text}</p><a className="kl-textlink" href={hrefFor(path,lines[id])} target="_blank" rel="noreferrer"><code>{symbol}</code><ArrowUpRight size={16}/></a></div>
      </article>
    })}</div>
    <div className="reference-end"><p>每节课的「版本与源码」都注明相应的历史与当前实现。演示对时序、硬件和并发条件做了简化。</p><a className="kl-btn" href="#/source">全部源码入口<ArrowRight size={18}/></a></div>
  </main>
}

const srcIndex=all.map(u=>{
  const l=byId.get(u.id)!,r=readings[u.id]
  const [file,symbol]=l.source
  const stops=r.stops.map(t=>({t,tag:t.slice(0,3).join(' ').toLowerCase()}))
  return {u,l,r,stops,file,symbol,match:[u.id,u.name,l.title,file,symbol,lines[u.id]].join(' ').toLowerCase()}
})
const locations=srcIndex.flatMap(it=>it.r.stops)
export function Source(){
  const [search,query]=useState(''),[c,change]=useState('all')
  const [more,expand]=useState<string[]>([])
  const s=useDeferredValue(search)
  const shown=useMemo(()=>{
    const terms=s.normalize('NFKC').trim().toLowerCase().replace(/#l(\d+)/g,' $1').replaceAll('()','').split(/\s+/)
    return srcIndex.filter(({u})=>c==='all'||chapterId(u.id)===c).flatMap(rec=>{
      const stop=rec.stops.find(({tag})=>terms.every(w=>tag.includes(w)||rec.match.includes(w)))
      const base=terms.every(w=>rec.match.includes(w))
      return stop||base?[{...rec,other:base?null:stop?.t}]:[]
    })
  },[s,c])
  return <main className="narrow padded">
    <Heading title="源码索引" over={<><GitBranch size={18}/>Linux {kernel.tag}</>} action={<div className="kl-actions"><a href={packHref()} download="kernel-examples.zip" className="kl-btn"><Archive size={18}/>下载示例</a><a href="#/versions" className="kl-btn secondary">版本对照<ArrowRight size={17}/></a></div>}>
      {srcIndex.length} 节课，{locations.length} 处精读。按符号或路径检索，展开查看每一处的作用。源码链接指向固定发布标签。
    </Heading>
    <div className="source-filter">
      <div className="reference-field"><Search size={21}/><input aria-label="搜索源码" placeholder="如 pick_eevdf、mm/ 或 2.6" maxLength={160} value={search} onChange={e=>query(e.target.value)}/>
        {search&&<button className="kl-icon" onClick={()=>query('')} aria-label="清空检索"><X size={17}/></button>}</div>
      <Choice label="筛选章节" className="kl-hide-label" value={c} onChange={change} options={[[ 'all','全部章节'],...chapterOptions]}/>
    </div>
    <div className="source-count"><span role="status">找到 {shown.length} 节</span>
      {Boolean(search||c!=='all')?<button className="kl-textlink" onClick={()=>{query('');change('all')}}>清除筛选</button>:
        <a className="kl-textlink" href={kernel.source} target="_blank" rel="noreferrer">内核源码树 <ArrowUpRight size={16}/></a>}</div>
    {!shown.length&&<div className="kl-blank"><Code2 size={34}/><h2>没有这个入口</h2><p>试试缩短路径或只搜索函数名，也可以从课程搜索里找相关概念。</p></div>}
    <div className="source-list">{shown.map(({u,l,r,file,symbol,other})=>{
      const id=u.id,open=more.includes(id)
      const [p,n,token]=other??[file,lines[id],symbol]
      return <article key={id} data-tone={group(id).tone}>
        <div className="source-record">
          <a href={lessonLink(id,'source')}><span>{id}</span>{u.name}</a>
          <a href={hrefFor(p,n)} target="_blank" rel="noreferrer"><div><b>{token}</b><small>{p}#L{n}</small></div><ArrowUpRight size={18}/></a>
          <button className="kl-link" aria-expanded={open} aria-label={id+(open?' 收起精读':' 展开精读')} onClick={()=>expand(open?more.filter(x=>x!==id):more.concat(id))}>精读 {r.stops.length} 处<ChevronDown size={18}/></button>
        </div>
        {open&&<div className="source-expanded"><h2>{r.question}</h2>
          {r.stops.map(([path,line,k,why],i)=><section key={i}>
            <a className="kl-textlink" href={hrefFor(path,line)} target="_blank" rel="noreferrer"><span>{i+1}　{k} · {path}#L{line}</span> <ArrowUpRight size={16}/></a>
            <Prose text={why}/>
          </section>)}
          <a className="kl-textlink" href={lessonLink(id,'source')}>回到「{l.title}」看推理结果<ArrowRight size={17}/></a>
        </div>}
      </article>
    })}</div>
  </main>
}
