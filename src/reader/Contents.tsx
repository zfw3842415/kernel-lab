import {useEffect,useMemo,useRef,useState} from 'react'
import type {PDFDocumentProxy} from 'pdfjs-dist/legacy/build/pdf.mjs'
import {ArrowRight,Bookmark,Check,Search,X} from 'lucide-react'
import {chapters,chapterLabel} from '../course'
import {bookmark,useStudy} from '../store'
import {book} from '../site'
import {Choice,Segments} from '../components/Inputs'
import {contents,placeAt,norm} from './navigation'
import {scan,type Hit} from './paint'

const options=[['all','全书目录'],['start','书前部分'],...chapters.map(c=>[c.id,chapterLabel(c.id)+' · '+c.name] as const),['end','参考文献']] as const
type Props={pdf:PDFDocumentProxy|null;page:number;jump:(page:number)=>void;needle:string;mark:(value:string)=>void;hide:()=>void}
export function Contents({page,pdf,jump,needle,mark,hide}:Props){
  const [tab,open]=useState('outline')
  const [term,search]=useState('')
  const [word,lastQuery]=useState('')
  const [text,input]=useState('')
  const [scope,change]=useState('all')
  const [hits,set]=useState<Hit[]>([])
  const [limit,more]=useState(40)
  const [progress,setProgress]=useState(0)
  const [running,run]=useState(false)
  const [skipped,skip]=useState(0)
  const controller=useRef<AbortController|undefined>(undefined)
  const {marks}=useStudy()
  const active=placeAt(page)
  const box=useRef<HTMLDivElement>(null)
  const entries=useMemo(()=>contents.filter(t=>(scope==='all'||t.chapter===scope)&&(!term||norm(t.title).includes(norm(term)))),[scope,term])
  useEffect(()=>{
    if(tab!=='outline'||term)return
    const list=box.current
    const row=list?.querySelector<HTMLElement>('[aria-current=page]')
    if(list&&row)list.scrollTop=row.getBoundingClientRect().top-list.getBoundingClientRect().top+list.scrollTop-Math.min(76,list.clientHeight*.3)
  },[active,scope,term,tab])
  function cancel(){
    controller.current?.abort()
    run(false)
  }
  useEffect(()=>{
    set([]);setProgress(0);run(false);input('');skip(0)
    return()=>controller.current?.abort()
  },[pdf])
  function start(){
    cancel()
    if(!pdf||!norm(text))return
    const abort=new AbortController()
    controller.current=abort
    run(true);lastQuery(text.trim());mark(text.trim());set([]);setProgress(0);more(40)
    if(box.current)box.current.scrollTop=0
    void scan(pdf,text,abort.signal,(p,matches,errors)=>{
      if(!abort.signal.aborted){setProgress(p);set(matches);skip(errors)}
    }).finally(()=>{if(!abort.signal.aborted)run(false)})
  }
  return <aside className="reader-side" aria-label="原书导航">
    <div className="reader-side-head">
      <Segments label="原书导航" value={tab} onChange={open} options={[[ 'outline','目录'],['find','全文'],['marks','书签']]}/>
      <button className="kl-icon" aria-label="收起阅读导航" onClick={hide}><X size={18}/></button>
    </div>
    {tab==='outline'&&<>
      <Choice className="kl-hide-label" label="目录章节" value={scope} options={options} onChange={v=>{change(v);search('');if(box.current)box.current.scrollTop=0}}/>
      <div className="reader-search"><Search size={18}/><input type="search" aria-label="搜索目录" placeholder="章节编号或名称" maxLength={90} value={term} onChange={e=>{search(e.target.value);if(box.current)box.current.scrollTop=0}}/>
        {term&&<button className="kl-icon" aria-label="清空目录搜索" onClick={()=>search('')}><X size={17}/></button>}
      </div>
    </>}
    {tab==='find'&&pdf&&<>
      <form onSubmit={e=>{e.preventDefault();start()}} className="reader-search">
        <input value={text} type="search" onChange={e=>input(e.target.value)} placeholder="输入原书中的词或函数" maxLength={96} aria-label="搜索原书全文"/>
        <button type="submit" className="kl-icon" aria-label="开始全文查找" disabled={!norm(text)}><Search size={18}/></button>
      </form>
      {progress>0||running?<div className="find-book-stats">
        <div><span aria-live="polite">{hits.length} 页匹配　{progress} / {book.count}</span>
          {running?<button className="kl-textlink" onClick={cancel}>停止查找</button>:<button className="kl-textlink" onClick={()=>{input('');set([]);setProgress(0);mark('')}}>清除结果</button>}</div>
        <progress value={progress} max={book.count} aria-label="全文查找进度"/>
        {skipped>0&&<p>{skipped} 页无法提取文本。</p>}
      </div>:<p className="reader-caption">查找本机 PDF 中可提取的文字，忽略大小写和空格。每个匹配页列出一段预览。</p>}
    </>}
    <div className="reader-scroll" ref={box} key={tab}>
      {tab==='outline'&&(entries.length?entries.map(t=>
        <button key={t.id} data-depth={t.depth} className="reader-row" aria-current={t.id===active.id?'page':undefined} onClick={()=>{mark('');jump(t.page)}}>
          <span>{t.title}</span><small>{t.page}</small>
        </button>
      ):<p className="reader-caption">当前目录中没有匹配项。</p>)}
      {tab==='find'&&(!pdf?<p className="reader-caption">请先打开本地 PDF。查找结果留在本机，关闭阅读器后清除。</p>:
        <>
          {hits.slice(0,limit).map(t=><button key={t.page} className="reader-hit" aria-current={t.page===page?'page':undefined} onClick={()=>{mark(word||needle);jump(t.page)}}>
            <b>第 {t.page} 页<ArrowRight size={15}/></b>
            <span>{t.before}<mark>{t.match}</mark>{t.after}</span>
          </button>)}
          {hits.length>limit&&<button className="kl-link" onClick={()=>more(limit+40)}>显示更多结果</button>}
          {!running&&progress===book.count&&!hits.length&&<p className="reader-caption">没有找到相同文字。试试更短的关键词。</p>}
        </>
      )}
      {tab==='marks'&&<>
        <button className="kl-textlink" onClick={()=>bookmark(page)}>{marks.includes(page)?<Check size={17}/>:<Bookmark size={17}/>}{marks.includes(page)?'移除第 '+page+' 页书签':'为第 '+page+' 页加书签'}</button>
        {marks.length?marks.map(n=><button key={n} className="reader-row" onClick={()=>jump(n)} aria-current={n===page?'page':undefined}><span>{placeAt(n).title}</span><small>{n}</small></button>):<p className="reader-caption">原书书签会出现在这里和「我的学习」中。</p>}
      </>}
    </div>
  </aside>
}
