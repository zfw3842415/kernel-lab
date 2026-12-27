import {useEffect,useLayoutEffect,useMemo,useRef,useState,useSyncExternalStore} from 'react'
import {ArrowLeft,ArrowRight,BookOpen,Bookmark,Check,ChevronDown,ChevronLeft,ChevronRight,FileText,FolderOpen,List,LoaderCircle,Minus,MoreVertical,Plus,RotateCcw,ScanText,Unplug,X} from 'lucide-react'
import {toast} from 'sonner'
import {bookLink,lessonLink,units} from '../course'
import {book} from '../site'
import {bookmark,rememberPage,useStudy} from '../store'
import {Tip} from '../components/Shared'
import {DropdownMenu,DropdownMenuContent,DropdownMenuTrigger,DropdownMenuItem,DropdownMenuLabel,DropdownMenuSeparator,DropdownMenuRadioGroup,DropdownMenuRadioItem} from '../components/ui/dropdown-menu'
import {Contents} from './Contents'
import {adjustZoom,keyPage,modes,pageAt,pageWidth,placeAt,toCourse} from './navigation'
import {embeddedBook,volume} from './localPdf'
import {highlights,paintPage,type PageBody} from './paint'
import './reader.css'

const small='(max-width: 935px)'
function subscribe(fn:()=>void){
  const m=window.matchMedia(small)
  m.addEventListener('change',fn)
  return ()=>m.removeEventListener('change',fn)
}
function InputPage({page,go}:{page:number;go:(n:number)=>void}){
  const [draft,set]=useState(String(page))
  function submit(){
    const n=Number(draft.trim())
    if(!Number.isInteger(n)||n<1||n>book.count){toast.error('请输入 1 – '+book.count+' 的整数页码');set(String(page));return}
    go(n);set(String(n))
  }
  return <form className="reader-number" onSubmit={e=>{e.preventDefault();submit();e.currentTarget.querySelector('input')?.blur()}}>
    <input aria-label="跳转页码" type="text" inputMode="numeric" autoComplete="off" value={draft} maxLength={4}
      onFocus={e=>e.target.select()} onKeyDown={e=>{if(e.key==='Escape'){set(String(page));e.currentTarget.blur()}}}
      onBlur={()=>set(String(page))} onChange={e=>set(e.target.value.replace(/\D/g,''))}/>
    <span>/ {book.count}</span>
  </form>
}
type Props={n:number;from?:string}
export default function Reader({n,from}:Props){
  const {page:last,marks}=useStudy()
  const page=pageAt(n||last)
  const {checked,pdf,origin,error,opening,progress}=useSyncExternalStore(volume.subscribe,volume.snapshot,volume.snapshot)
  const compact=useSyncExternalStore(subscribe,()=>window.matchMedia(small).matches,()=>false)
  const [side,show]=useState(true),[drawer,panel]=useState(false)
  const shown=compact?drawer:side
  const [zoom,scale]=useState('width')
  const [text,plain]=useState(false)
  const [size,measure]=useState({w:760,h:746})
  const [dragging,drag]=useState(false)
  const [attempt,retry]=useState(0)
  const [needle,mark]=useState('')
  const viewer=useRef<HTMLDivElement>(null)
  const file=useRef<HTMLInputElement>(null)
  const sheet=useRef<HTMLDivElement>(null)
  const canvas=useRef<HTMLCanvasElement>(null)
  const anchor=useRef<{x:number;y:number;atTop:boolean}|null>(null)
  const back=from&&units.has(from)?lessonLink(from):toCourse(page)
  const request=useMemo(()=>({page,pdf,attempt}),[page,pdf,attempt])
  const [paint,state]=useState<{req:typeof request;failed:boolean;ratio:number;body?:PageBody}|null>(null)
  const ready=paint?.req===request&&!paint.failed
  const failed=paint?.req===request&&paint.failed
  const width=pageWidth(size.w,size.h,paint?.ratio??612/792,zoom)
  const rects=useMemo(()=>ready&&needle&&paint?.body?highlights(paint.body,needle):[],[ready,needle,paint])
  const marked=marks.includes(page),hasBook=typeof document!=='undefined'&&!!embeddedBook()
  const name=placeAt(page).title
  const originLabel=origin==='file'?'本机 PDF':origin==='embedded'?'内置原书':'本地阅读'
  const choose=()=>file.current?.click()
  function attach(f:File){panel(false);plain(false);mark('');void volume.attach(f)}
  function go(num:number){
    const v=pageAt(num)
    if(v!==page)location.replace(bookLink(v,from))
    if(failed&&v===page)retry(c=>c+1)
    panel(false)
    viewer.current?.scrollTo({top:0,left:0})
  }
  function resize(next:string){
    if(next===zoom)return
    const v=viewer.current,p=sheet.current
    if(v&&p&&p.clientHeight){
      const outer=v.getBoundingClientRect(),inner=p.getBoundingClientRect()
      anchor.current={x:(outer.x+v.clientWidth*.5-inner.x)/inner.width,y:(outer.y+v.clientHeight*.5-inner.y)/inner.height,atTop:v.scrollTop===0}
    }
    scale(next)
  }
  useEffect(()=>volume.mount(),[])
  useLayoutEffect(()=>{
    const v=viewer.current
    if(!v)return
    const measureSpace=()=>{
      const {clientWidth:w,clientHeight:h}=v
      if(w&&h)measure(last=>last.w===w&&last.h===h?last:{w,h})
    }
    measureSpace()
    const observer=new ResizeObserver(measureSpace)
    observer.observe(v)
    return ()=>observer.disconnect()
  },[])
  useLayoutEffect(()=>{
    const prev=anchor.current
    anchor.current=null
    const v=viewer.current,p=sheet.current
    if(!prev||!p||!v)return
    const outer=v.getBoundingClientRect(),inner=p.getBoundingClientRect()
    v.scrollLeft+=inner.x+inner.width*prev.x-outer.x-v.clientWidth/2
    if(prev.atTop||zoom==='page')v.scrollTop=0
    else v.scrollTop+=inner.y+inner.height*prev.y-outer.y-v.clientHeight/2
  },[zoom])
  useEffect(()=>{
    if(!request.pdf||!canvas.current)return
    let active=true
    const job=paintPage(request.pdf,request.page,canvas.current)
    void job.ready.then(r=>{
      if(!active||!r)return
      state({req:request,failed:false,ratio:r.ratio,body:r.text})
      rememberPage(request.page)
    },()=>{if(active)state({req:request,failed:true,ratio:612/792})})
    return()=>{active=false;job.cancel()}
  },[request])
  useLayoutEffect(()=>{viewer.current?.scrollTo(0,0)},[page,pdf,text])
  useEffect(()=>{
    if(!ready||!needle||!viewer.current||!rects[0]||!sheet.current||text)return
    const v=viewer.current,p=sheet.current
    v.scrollTop=Math.max(0,p.offsetTop+rects[0].y*p.clientHeight-v.clientHeight*.22)
    if(v.scrollWidth>v.clientWidth)v.scrollLeft=Math.max(0,p.offsetLeft+rects[0].x*p.clientWidth-v.clientWidth*.16)
  },[ready,rects,needle,text])
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||e.isComposing)return
      if(e.target instanceof Element&&e.target.closest('input,textarea,[role="menu"],[role="dialog"],[role="listbox"],[role="combobox"],[contenteditable="true"]'))return
      if(compact&&drawer){if(e.key==='Escape')panel(false);return}
      const v=viewer.current
      const result=keyPage(e.key,page,!!v&&v.scrollWidth>v.clientWidth+1)
      if(result!==null){e.preventDefault();go(result)}
      else if(pdf&&!text&&['-','=','+','0'].includes(e.key)){e.preventDefault();resize(e.key==='0'?'width':adjustZoom(width,e.key==='-'?-1:1))}
    }
    window.addEventListener('keydown',key)
    return()=>window.removeEventListener('keydown',key)
  })
  const loading=opening||!checked||!!pdf&&!ready&&!failed
  const hideSidebar=()=>{if(compact)panel(false);else show(false)}
  return <main className="reader" data-compact={compact} data-nav={shown} data-drop={dragging}
    onDragOver={e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();e.dataTransfer.dropEffect='copy';drag(true)}}}
    onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))drag(false)}}
    onDrop={e=>{e.preventDefault();drag(false);const next=e.dataTransfer.files?.[0];if(next)attach(next)}}>
    <input type="file" ref={file} hidden accept="application/pdf,.pdf" onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)attach(f)}}/>
    <header className="reader-top">
      <a className="kl-textlink" href={back}><ArrowLeft size={16}/>{from?'返回 '+from:'回到课程'}</a>
      <h1>{book.title}</h1>
      <span>{originLabel}</span>
      <Tip label="选择本地 PDF"><button className="kl-icon" onClick={choose} aria-label="选择本地 PDF"><FolderOpen size={20}/></button></Tip>
      <DropdownMenu>
        <DropdownMenuTrigger className="kl-icon" aria-label="更多阅读选项"><MoreVertical size={20}/></DropdownMenuTrigger>
        <DropdownMenuContent align="end" collisionPadding={10}>
          <DropdownMenuLabel>原书基于 Linux 2.6.24</DropdownMenuLabel>
          <DropdownMenuItem asChild><a href={toCourse(page)}><ArrowRight/>前往此页对应的课程</a></DropdownMenuItem>
          <DropdownMenuItem disabled={!pdf} onSelect={()=>plain(!text)}>{text?<FileText/>:<ScanText/>}{text?'查看原版页面':'查看本页文字'}</DropdownMenuItem>
          <DropdownMenuSeparator/>
          <DropdownMenuItem onSelect={()=>requestAnimationFrame(choose)}><FolderOpen/>选择本机 PDF</DropdownMenuItem>
          {hasBook&&origin!=='embedded'&&<DropdownMenuItem onSelect={()=>{mark('');plain(false);void volume.attach()}}><RotateCcw/>恢复内置原书</DropdownMenuItem>}
          {pdf&&<DropdownMenuItem onSelect={()=>{volume.detach();mark('');plain(false)}}><Unplug/>关闭本机文档</DropdownMenuItem>}
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
    <div className="reader-main">
      <Contents pdf={pdf} page={page} jump={go} needle={needle} mark={mark} hide={hideSidebar}/>
      <div className="reader-work">
        <div className="reader-tools">
          <button className="kl-icon" aria-label="目录与全文查找" aria-expanded={shown} onClick={()=>compact?panel(!drawer):show(!side)}><List size={21}/></button>
          <div className="reader-pager">
            <button className="kl-icon" disabled={page<=1} aria-label="上一页" onClick={()=>go(page-1)}><ChevronLeft size={20}/></button>
            <InputPage key={page} page={page} go={go}/>
            <button className="kl-icon" disabled={page>=book.count} aria-label="下一页" onClick={()=>go(page+1)}><ChevronRight size={20}/></button>
          </div>
          <div className="reader-zoom">
            <button className="kl-icon" disabled={!pdf||text||zoom==='25'} aria-label="缩小页面" onClick={()=>resize(adjustZoom(width,-1))}><Minus size={18}/></button>
            <DropdownMenu><DropdownMenuTrigger className="reader-size" disabled={!pdf||text} aria-label="选择页面缩放">
              {modes.find(m=>m[0]===zoom)?.[1]??zoom+'%'} <ChevronDown size={15}/>
            </DropdownMenuTrigger>
              <DropdownMenuContent align="end" collisionPadding={9}>
                <DropdownMenuLabel>页面缩放 · {Math.round(width/8.16)}%</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={zoom} onValueChange={resize}>
                  {modes.map(([v,t])=><DropdownMenuRadioItem key={v} value={v}>{t}</DropdownMenuRadioItem>)}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <button className="kl-icon" disabled={!pdf||text||zoom==='400'} aria-label="放大页面" onClick={()=>resize(adjustZoom(width,1))}><Plus size={18}/></button>
          </div>
          <Tip label={marked?'取消本页书签':'添加书签'}><button className="kl-icon" aria-label={marked?'取消本页书签':'添加书签'} aria-pressed={marked} onClick={()=>bookmark(page)}><Bookmark size={19} fill={marked?'currentColor':'none'}/></button></Tip>
        </div>
        {error&&<div className="reader-error" role="alert"><p>{error}</p><button className="kl-icon" aria-label="关闭错误信息" onClick={volume.clearError}><X size={17}/></button></div>}
        <div ref={viewer} className="reader-viewer" tabIndex={0} aria-label={'第 '+page+' 页'} aria-busy={loading}>
          {dragging&&<div className="reader-drop">松开以在本机读取原书</div>}
          {loading&&<div className="reader-blank" role="status"><LoaderCircle className="kl-spin" size={26}/>正在打开第 {page} 页{progress>0&&progress<100?' · '+progress+'%':''}
            {opening&&<button className="kl-link" onClick={volume.cancel}>取消</button>}</div>}
          {!loading&&!pdf&&<div className="reader-blank">
            <div className="reader-cover"><BookOpen size={39} strokeWidth={1.7}/><i/><i/><i/></div>
            <h2>打开《{book.title}》</h2>
            <p>选择或拖入 {book.count} 页的原书 PDF，<br/>定位到第 {page} 页 · {name}。</p>
            <button className="kl-btn" onClick={choose}><FolderOpen size={18}/>选择 PDF 文件</button>
            {hasBook&&<button className="kl-link" onClick={()=>void volume.attach()}><RotateCcw size={16}/>打开内置原书</button>}
            <small>PDF 只在本机处理，不会上传。刷新后需重新选择本地文件。</small>
            <a className="kl-textlink" href={toCourse(page)}>不打开 PDF，继续学习 <ArrowRight size={16}/></a>
          </div>}
          {failed&&!loading&&<div className="reader-blank" role="alert"><h2>第 {page} 页没有绘制成功</h2><button className="kl-btn secondary" onClick={()=>retry(v=>v+1)}>重试</button></div>}
          {pdf&&<div ref={sheet} hidden={!ready||text||opening} className="reader-sheet" style={{width}}>
            <canvas ref={canvas} role="img" aria-label={'原书第 '+page+' 页 · '+name}/>
            {rects.map((r,i)=><i key={i} style={{left:r.x*100+'%',top:r.y*100+'%',width:r.width*100+'%',height:r.height*100+'%'}}/>)}
          </div>}
          {text&&ready&&<div className="reader-text"><small>本地提取的文字可能与原版排版不同</small><p>{paint?.body?.plain||'本页没有可提取的文字。'}</p><button className="kl-btn secondary" onClick={()=>plain(false)}>回到原版页面</button></div>}
        </div>
        <div className="reader-bottom"><a className="kl-textlink" href={toCourse(page)}><span>{name}</span><ArrowRight size={15}/></a>
          {needle?<button className="kl-textlink" onClick={()=>mark('')}><X size={15}/>清除标记</button>:text?<button className="kl-textlink" onClick={()=>plain(false)}><Check size={15}/>返回原版</button>:<small>← → 翻页　± 缩放</small>}
        </div>
      </div>
    </div>
  </main>
}
