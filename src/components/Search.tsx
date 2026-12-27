import {useDeferredValue,useEffect,useMemo,useRef,useState} from 'react'
import {BookOpenText,Search as Icon,X} from 'lucide-react'
import {byId,search} from '../content'
import {bookLink,chapter,chapterLabel,chapters,lessonLink} from '../course'
import {useStudy} from '../store'
import {Choice} from './Inputs'
import {Row} from './Shared'
const examples=['EEVDF','写时复制','NAPI','read','2.6','PDF 153']
export default function Search({close}:{close:()=>void}){
  const [text,edit]=useState(''),[filter,set]=useState('all')
  const query=useDeferredValue(text)
  const matches=useMemo(()=>search(query,filter),[query,filter])
  const ref=useRef<HTMLInputElement>(null),list=useRef<HTMLDivElement>(null)
  const {done}=useStudy()
  const page=Number(query.normalize('NFKC').trim().match(/^(?:(?:pdf|p)\.?\s*|第\s*)(\d+)\s*页?$/i)?.[1]??0)
  useEffect(()=>{ref.current?.focus()},[])
  useEffect(()=>{list.current?.scrollTo(0,0)},[query,filter])
  return <>
    <div className="find-line">
      <div className="find-input">
        <Icon size={21}/><input ref={ref} aria-label="查找内核知识" placeholder="输入关键词、2.6 或 PDF 153" type="search" value={text} maxLength={128} onChange={e=>edit(e.target.value)}
          onKeyDown={e=>{
            if(e.nativeEvent.isComposing||query!==text)return
            const first=list.current?.querySelector<HTMLAnchorElement>('.kl-row, .page-find')
            if(e.key==='Enter'&&text.trim())first?.click()
            if(e.key==='ArrowDown'){e.preventDefault();first?.focus()}
          }}/>
        {text&&<button className="kl-icon" aria-label="清空搜索" onClick={()=>{edit('');ref.current?.focus()}}><X size={18}/></button>}
      </div>
      <Choice label="限定章节" value={filter} onChange={set} options={[['all','全部章节'],...chapters.map(c=>[c.id,chapterLabel(c.id)+' · '+c.name] as [string,string])]}/>
    </div>
    {!text&&<div className="find-suggest">{examples.map(s=><button key={s} onClick={()=>{edit(s);ref.current?.focus()}}>{s}</button>)}</div>}
    <div className="find-count" aria-live="polite">{matches.length?'共 '+matches.length+' 节课':'没有匹配的小节'}</div>
    <div className="find-list" ref={list} onClick={e=>{if((e.target as HTMLElement).closest('a'))close()}} onKeyDown={e=>{
      if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return
      const links=Array.from(list.current?.querySelectorAll<HTMLAnchorElement>('a')??[])
      const i=links.indexOf(e.target as HTMLAnchorElement)
      if(i===-1)return
      e.preventDefault()
      if(e.key==='ArrowUp'&&!i)ref.current?.focus()
      else links[i+(e.key==='ArrowDown'?1:-1)]?.focus()
    }}>
      {page>=1&&page<=1700&&<a className="page-find kl-textlink" href={bookLink(page)}><BookOpenText size={18}/>打开原书第 {page} 页</a>}
      {matches.map(({u,topic})=>{
        const d=u.topics.find(t=>t[0]===topic)
        return <Row key={u.id} u={u} done={done.includes(u.id)} heading={byId.get(u.id)?.title} label={d?d[0]+'　'+d[1]+' · 第 '+d[2]+' 页':chapter(u.id).name+'　·　'+u.name} href={lessonLink(u.id,d?d[0]:undefined)}/>
      })}
      {!matches.length&&<div className="find-none">可以试试更短的关键词，或将章节范围改为“全部章节”。</div>}
    </div>
  </>
}
