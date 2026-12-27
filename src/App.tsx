import {lazy,Component,Suspense,useEffect,useLayoutEffect,useState,type ReactNode} from 'react'
import {Toaster} from 'sonner'
import {MotionConfig} from 'motion/react'
import {TooltipProvider} from './components/ui/tooltip'
import {Header} from './components/Header'
import {Footer,Wait} from './components/Shared'
import {Home,Labs} from './components/Home'
import {units,byChapter,groups} from './course'
import {labMap} from './labs'
import {book,title} from './site'

const Bench=lazy(()=>import('./workbench/Bench'))
const Reader=lazy(()=>import('./reader/Reader'))
const Lesson=lazy(()=>import('./components/Lesson'))
const Practice=lazy(()=>import('./components/Practice'))
const MyStudy=lazy(()=>import('./components/MyStudy'))
const Versions=lazy(()=>import('./components/Reference').then(m=>({default:m.Versions})))
const Source=lazy(()=>import('./components/Reference').then(m=>({default:m.Source})))
const Course=lazy(()=>import('./components/Courses').then(m=>({default:m.Course})))
const ChapterPage=lazy(()=>import('./components/Courses').then(m=>({default:m.ChapterPage})))
const headings:Record<string,string>={course:'课程目录',review:'章节回顾',versions:'版本对照',source:'源码索引',me:'我的学习',practice:'练习',labs:'内核实验室',book:'原书阅读'}
function NotFound(){
  return <main className="wrap padded"><div className="kl-blank"><h1>找不到这个页面</h1><p>可从课程目录按章节继续学习。</p><a className="kl-btn" href="#/course">打开课程目录</a></div></main>
}
function Page({parts:[route='',id='',sub='']}:{parts:string[]}){
  switch(route){
    case '':case 'home':return <Home/>
    case 'lesson':return units.has(id)?<Lesson u={units.get(id)!} sub={sub}/>:<NotFound/>
    case 'practice':return <Practice scope={id}/>
    case 'me':return <MyStudy/>
    case 'versions':return <Versions/>
    case 'source':return <Source/>
    case 'course':
      if(!id||id==='group'&&groups.some(g=>g.id===sub))return <Course g={sub}/>
      return byChapter.has(id)?<ChapterPage c={byChapter.get(id)!}/>:<NotFound/>
    case 'review':return byChapter.has(id)?<ChapterPage c={byChapter.get(id)!} review/>:<NotFound/>
    case 'book':return <Reader n={Number(id)} from={sub}/>
    case 'lab':return labMap.has(id)?<Bench lab={labMap.get(id)!} task={sub}/>:<NotFound/>
    case 'labs':return <Labs/>
    default:return <NotFound/>
  }
}
function parse(){return location.hash.replace(/^#\/?/,'').split('/').map(s=>{try{return decodeURIComponent(s)}catch{return ''}})}
class Boundary extends Component<{children:ReactNode},{failed:boolean}>{
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){
    return this.state.failed?<div className="wrap padded"><div className="kl-blank"><h2>页面暂时没有加载完成</h2><p>可以检查网络后再试，已保存在浏览器的学习记录会保留。</p>
      <div className="kl-actions"><button className="kl-btn" onClick={()=>location.reload()}>重新打开</button><a href="#/" className="kl-link">返回首页</a></div></div></div>:this.props.children
  }
}
function Loading(){
  const [long,show]=useState(false)
  useEffect(()=>{const t=setTimeout(()=>show(true),10000);return()=>clearTimeout(t)},[])
  return <>{long?<div className="kl-wait">网络加载较慢…<button className="kl-link" onClick={()=>location.reload()}>重新载入</button></div>:<Wait/>}</>
}
export function App(){
  const [parts,set]=useState(parse)
  const [route='',id='',sub='']=parts
  const pageKey=route==='book'?'book':route+'/'+id+(route==='course'?'/'+sub:'')
  useLayoutEffect(()=>{
    const hash=()=>set(parse())
    addEventListener('hashchange',hash)
    return()=>removeEventListener('hashchange',hash)
  },[])
  useLayoutEffect(()=>{
    const name=route==='lesson'?units.get(id)?.name:route==='lab'?labMap.get(id)?.name:headings[route]
    document.title=name?name+' · '+title:title+' · '+book.title
    document.documentElement.classList.toggle('inner-route',!!route&&route!=='home')
    window.scrollTo({top:0,behavior:'instant'})
  },[pageKey,route,id])
  return <TooltipProvider delayDuration={420}>
    <MotionConfig reducedMotion="user">
      <Header route={route}/>
      <div className="kl-page">
        <div className="kl-route" id="main-content" tabIndex={-1} key={pageKey}>
          <Boundary><Suspense fallback={<Loading/>}><Page parts={parts}/></Suspense></Boundary>
        </div>
        {route!=='book'&&<Footer/>}
      </div>
      <Toaster position="bottom-center" offset={24} mobileOffset={{bottom:88}} duration={2600} closeButton toastOptions={{style:{background:'var(--ink)',color:'var(--paper)',border:0,fontFamily:'var(--ui)',fontSize:'14px',borderRadius:14}}}/>
    </MotionConfig>
  </TooltipProvider>
}
