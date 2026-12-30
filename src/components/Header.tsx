import {ReadingMusic} from './ReadingMusic'
import {CourseSwitcher, ShelfLink} from './CourseSwitcher'
import {lazy,Suspense,useEffect,useRef,useState} from 'react'
import {ArrowUpRight,BookOpen,BookOpenText,BookMarked,Check,ChevronDown,ExternalLink,FileDown,FlaskConical,Github,Glasses,GraduationCap,Home,Menu,Monitor,Moon,Search,Settings2,Sun,TextCursorInput,Waypoints} from 'lucide-react'
import {bookLink} from '../course'
import {kernel,repository} from '../site'
import {getSetting,setSetting,useStudy} from '../store'
import {Brand,Tip,Modal,Wait} from './Shared'
import {DropdownMenu as MenuRoot,DropdownMenuTrigger as Trigger,DropdownMenuContent as MenuContent,DropdownMenuItem as MenuItem,DropdownMenuLabel as Label,DropdownMenuSeparator as Divider} from './ui/dropdown-menu'
import {Switch} from './ui/switch'
import {Scale,Segments} from './Inputs'
const SearchPanel=lazy(()=>import('./Search'))
const nav=[
  {icon:Home,name:'首页',path:'',children:['','home']},
  {icon:BookOpen,name:'课程',path:'course',children:['course','lesson','review','versions']},
  {icon:FlaskConical,name:'实验室',path:'labs',children:['labs','lab']},
  {icon:GraduationCap,name:'练习',path:'practice',children:['practice']},
  {icon:BookMarked,name:'我的学习',path:'me',children:['me']},
]
function usePref(){
  const [theme,setTheme]=useState(getSetting('theme','light'))
  const [reduced,reduce]=useState(getSetting('motion','normal')==='reduced')
  const [size,font]=useState(()=>Math.max(15,Math.min(23,Number(getSetting('type','17'))||17)))
  useEffect(()=>{
    const sys=window.matchMedia('(prefers-color-scheme:dark)')
    const apply=()=>{
      const dark=theme==='dark'||(theme==='auto'&&sys.matches)
      document.documentElement.classList.toggle('dark',dark)
      document.querySelector('meta[name=theme-color]')?.setAttribute('content',dark?'#15181e':'#ffffff')
    }
    apply()
    sys.addEventListener('change',apply)
    return()=>sys.removeEventListener('change',apply)
  },[theme])
  useEffect(()=>{
    document.documentElement.style.setProperty('--read',size+'px')
    document.documentElement.classList.toggle('reduce',reduced)
  },[size,reduced])
  return {theme,reduced,size,appearance:(value:string)=>{setTheme(value);setSetting('theme',value)},
    motion:(value:boolean)=>{reduce(value);setSetting('motion',value?'reduced':'normal')},
    text:(value:number)=>{font(value);setSetting('type',String(value))}}
}
type Appearance=ReturnType<typeof usePref>
function Preferences({close,prefs:p}:{close:()=>void;prefs:Appearance}){
  return <Modal title="阅读设置" description="保存在当前浏览器，适用于所有课程与实验。" close={close} cls="kl-prefs">
    <div>
      <div className="pref-row"><span><Monitor size={20}/>外观</span></div>
      <Segments label="页面外观" value={p.theme} options={[['light','浅色'],['dark','深色'],['auto','跟随系统']]} onChange={p.appearance}/>
    </div>
    <div>
      <Scale label="阅读字号" value={p.size} min={15} max={23} unit=" px" onChange={p.text}/>
      <p className="pref-sample">每次切换任务，内核都要保存当前任务的执行现场。</p>
    </div>
    <div className="pref-row"><label htmlFor="low-motion"><Waypoints size={20}/>减弱动态效果</label>
      <Switch id="low-motion" checked={p.reduced} onCheckedChange={p.motion}/></div>
    <div className="pref-row"><button className="kl-link" onClick={()=>{p.appearance('light');p.motion(false);p.text(17)}}>恢复默认设置</button>
      <button className="kl-btn" onClick={close}><Check size={18}/>完成</button></div>
  </Modal>
}
function VersionOptions(){
  return <MenuRoot>
    <Trigger className="kl-version"><span className="kl-live"/>Linux {kernel.version} <ChevronDown size={17}/></Trigger>
    <MenuContent className="version-menu" align="end" collisionPadding={12} sideOffset={9}>
      <Label>课程版本 · {kernel.checked} 核对</Label>
      <MenuItem asChild><a href="#/versions"><Waypoints/>Linux {kernel.version} 与原书对照</a></MenuItem>
      <MenuItem asChild><a href="#/source"><TextCursorInput/>按章节查源码</a></MenuItem>
      <Divider/>
      <MenuItem asChild><a href={kernel.url} target="_blank" rel="noreferrer">kernel.org 发布记录 <ExternalLink className="kl-menu-right"/></a></MenuItem>
      <MenuItem asChild><a href={kernel.source} target="_blank" rel="noreferrer">Linux {kernel.tag} 源码树 <ExternalLink className="kl-menu-right"/></a></MenuItem>
    </MenuContent>
  </MenuRoot>
}
const needsWorkspace=(route:string)=>route==='lesson'||route==='lab'||route==='review'
function ExtraMenu({settings,page,route}:{settings:()=>void;page:number;route:string}){
  const local=typeof document!=='undefined'&&!!document.querySelector('meta[name=course-edition]')
  const opening=useRef(false)
  return <MenuRoot>
    <Trigger className="kl-icon kl-more" aria-label="更多选项"><Menu size={24}/></Trigger>
    <MenuContent align="end" collisionPadding={10} sideOffset={7} onCloseAutoFocus={e=>{if(opening.current){e.preventDefault();opening.current=false}}}>
      <Label>Kernel Lab</Label>
      {needsWorkspace(route)&&<>
        {nav.map(({name,path,children,icon:Icon})=>
          <MenuItem asChild key={path}><a href={'#/'+path} aria-current={children.includes(route)?'page':undefined}>
            <Icon/>{name}
          </a></MenuItem>
        )}
        <Divider/>
      </>}
      <MenuItem asChild><a href="#/versions"><Waypoints/>Linux {kernel.version} 版本对照</a></MenuItem>
      <MenuItem asChild><a href="#/source"><TextCursorInput/>查阅内核源码</a></MenuItem>
      <MenuItem asChild><a href={bookLink(page)}><BookOpenText/>原书阅读</a></MenuItem>
      <MenuItem onSelect={()=>{opening.current=true;requestAnimationFrame(settings)}}><Settings2/>阅读设置</MenuItem>
      <Divider/>
      {!local&&<MenuItem asChild><a href="./offline.html" download="Kernel-Lab-Linux.html"><FileDown/>下载离线版</a></MenuItem>}
      <MenuItem asChild><a href={repository} target="_blank" rel="noreferrer"><Github/>GitHub 项目 <ArrowUpRight className="kl-menu-right"/></a></MenuItem>
    </MenuContent>
  </MenuRoot>
}
function Nav({route,page}:{route:string;page:number}){
  return <nav aria-label="主导航" className="kl-rail" data-workspace={needsWorkspace(route)}>
    {nav.map(({icon:Icon,name,children,path})=><a key={name} href={'#/'+path} aria-current={children.includes(route)?'page':undefined}>
      <span><Icon size={23} strokeWidth={1.95}/></span>{name}
    </a>)}
    <div className="rail-extra">
      <a href={bookLink(page)} aria-current={route==='book'?'page':undefined}><span><Glasses size={24}/></span>原书</a>
      <a href="#/source" aria-current={route==='source'?'page':undefined}><span><TextCursorInput size={23}/></span>源码</a>
    </div>
  </nav>
}
export function Header({route}:{route:string}){
  const [modal,set]=useState<'search'|'settings'|''>('')
  const prefs=usePref(),{page}=useStudy()
  const find=()=>set('search')
  const settings=()=>set('settings')
  const back=useRef<HTMLElement|null>(null)
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if(document.documentElement.classList.contains('lesson-focused'))return
      const target=e.target as HTMLElement
      const typing=target.closest?.('input, textarea, [contenteditable], [role="combobox"], [role="menu"]')
      if(e.isComposing||document.querySelector('[role="dialog"]'))return
      if(((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')||(e.key==='/'&&!typing)){
        e.preventDefault();find()
      }
    }
    const hide=()=>set('')
    window.addEventListener('keydown',key);window.addEventListener('hashchange',hide)
    return()=>{window.removeEventListener('keydown',key);window.removeEventListener('hashchange',hide)}
  },[])
  useEffect(()=>{
    if(!modal)return
    if(document.activeElement instanceof HTMLElement&&document.activeElement!==document.body)back.current=document.activeElement
    return()=>{if(back.current?.isConnected)back.current.focus({preventScroll:true})}
  },[modal])
  const dark=prefs.theme==='dark'||(prefs.theme==='auto'&&typeof window!=='undefined'&&window.matchMedia('(prefers-color-scheme: dark)').matches)
  return <>
    <a className="kl-skip" href="#main-content" onClick={e=>{e.preventDefault();document.querySelector<HTMLElement>('#main-content')?.focus()}}>跳到正文</a>
    <header className="kl-bar">
      <div className="cs-trail"><ShelfLink/><Brand/></div>
      <button className="kl-search-launch" onClick={find} aria-label="搜索课程"><Search size={22}/><span>搜索课程<span>、内核符号或页码</span></span><kbd>Ctrl K</kbd></button>
      <div className="kl-tools">
        <VersionOptions/><i/>
        <ReadingMusic/>
        <CourseSwitcher current="kernel-lab"/>
        <Tip label={dark?'切换到浅色':'切换到深色'}><button className="kl-icon kl-theme" aria-label={dark?'切换到浅色':'切换到深色'} onClick={()=>prefs.appearance(dark?'light':'dark')}>{dark?<Sun size={22}/>:<Moon size={22}/>}</button></Tip>
        <Tip label="阅读设置"><button className="kl-icon kl-prefs-button" aria-label="阅读设置" onClick={settings}><Settings2 size={23}/></button></Tip>
        <Tip label="在 GitHub 查看项目"><a aria-label="GitHub 项目" className="kl-icon kl-gh" href={repository} target="_blank" rel="noreferrer"><Github size={22}/></a></Tip>
        <ExtraMenu settings={settings} page={page} route={route}/>
      </div>
    </header>
    <Nav route={route} page={page}/>
    {modal==='settings'&&<Preferences prefs={prefs} close={()=>set('')}/>}
    {modal==='search'&&<Modal title="搜索课程" description="可输入术语、源码符号、目录编号或 PDF 页码。" cls="kl-lookup" close={()=>set('')}>
      <Suspense fallback={<Wait label="正在准备课程索引…"/>}><SearchPanel close={()=>set('')}/></Suspense>
    </Modal>}
  </>
}
