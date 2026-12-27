import {useRef,useState} from 'react'
import {ArrowRight,BookMarked,BookOpen,BookmarkCheck,Check,ChevronRight,Download,FileJson,FlaskConical,History,NotebookPen,Star,Upload} from 'lucide-react'
import {toast} from 'sonner'
import {Tabs,TabsContent,TabsList,TabsTrigger} from './ui/tabs'
import {all,bookLink,chapter,chapterLabel,chapterLink,labLink,lessonLink,units,unitForPage} from '../course'
import {goals,labs} from '../labs'
import {questions} from '../content'
import {bank} from '../practice'
import {bookmark,restore,saveStudy,useStudy} from '../store'
import {Heading,Modal,Row} from './Shared'
import {ContinueCourse} from './Courses'
import '../styles/study.css'

function Backup({close}:{close:()=>void}){
  const ref=useRef<HTMLInputElement>(null)
  const [err,error]=useState('')
  return <Modal title="备份与迁移" description="进度保存在这个浏览器中。切换设备或清理浏览数据前，可以先导出记录。" close={close}>
    <div className="study-details">
      <FileJson size={33}/>
      <p>备份包含课程进度、练习记录、实验任务、笔记、收藏和原书页码。PDF 和实验导入文件不会写入备份。</p>
      <p>导入时会合并进度，答题记录按较新时间保留，同一节课的笔记优先保留本机内容。</p>
    </div>
    <input ref={ref} hidden type="file" accept=".json,application/json" onChange={async e=>{
      const file=e.target.files?.[0]
      e.target.value=''
      if(!file)return
      try{await restore(file);close()}catch{error('无法读取该备份。请使用从 Kernel Lab 导出的 JSON 文件，大小不超过 4 MB。')}
    }}/>
    {err&&<p role="alert" className="study-error">{err}</p>}
    <div className="kl-actions"><button className="kl-btn" onClick={()=>{saveStudy();toast.success('正在导出学习记录')}}><Download size={18}/>导出记录</button>
      <button className="kl-btn secondary" onClick={()=>ref.current?.click()}><Upload size={18}/>导入记录</button></div>
  </Modal>
}
const categories=[
  ['recent','最近学习',History],['stars','收藏',Star],['notes','笔记',NotebookPen],['goals','实验任务',FlaskConical],['marks','原书书签',BookMarked],['done','已学完',Check],
] as const
const empty:Record<string,string>={
  recent:'打开任意一节课后，就能在这里继续。',stars:'点击课程标题旁的星标，方便之后查找。',done:'读完一节课后，记得点一下底部的「标记学完」。',notes:'在课内写下的笔记会按章节汇集到这里。',marks:'打开本机原书后，可以把想再看的页面加到书签里。',
}
export default function MyStudy(){
  const s=useStudy()
  const [backup,show]=useState(false)
  const [tab,select]=useState('recent')
  const nWrong=bank(s,'all','wrong').length
  const nRight=questions.length-bank(s,'all','new').length-nWrong
  const records={...s,notes:all.map(u=>u.id).filter(k=>s.notes[k])}
  const total=all.length
  return <main className="narrow padded">
    <Heading title="我的学习" over={<><BookOpen size={19}/>本机学习记录</>} action={<button className="kl-btn outline" onClick={()=>show(true)}><Download size={19}/>备份与迁移</button>}/>
    <section className="study-progress">
      <div className="study-ring">
        <svg width={135} height={135} viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43" fill="none" stroke="var(--blue-soft)" strokeWidth="9"/><circle cx="50" cy="50" r="43" fill="none" stroke="var(--blue)" strokeWidth="9" strokeLinecap="round" pathLength="100" strokeDasharray={s.done.length?100*s.done.length/total+' 100':'0 100'} transform="rotate(-90 50 50)" opacity={s.done.length?1:0}/></svg>
        <strong>{Math.floor(100*s.done.length/total)}<span>%</span></strong>
      </div>
      <div><h2>已学完 {s.done.length} / {total} 节</h2>
        <p>{s.recent.length?'上次学到 '+s.recent[0]+'　'+units.get(s.recent[0])!.name:'从第一节开始，逐步建立自己的内核知识体系。'}</p>
        <ContinueCourse/></div>
      <div className="study-quick">
        <a href="#/practice">已答对 <b>{nRight} / {questions.length} 题</b><ChevronRight size={18}/></a>
        <a href={nWrong?'#/practice/wrong':'#/practice'}>待订正 <b>{nWrong} 题</b><ChevronRight size={18}/></a>
        <a href="#/labs">实验完成 <b>{s.goals.length} / {goals.length} 项</b><ChevronRight size={18}/></a>
      </div>
    </section>
    <Tabs value={tab} onValueChange={select} className="study-tabs">
      <TabsList aria-label="学习记录" variant="line">
        {categories.map(([id,name,Icon])=><TabsTrigger value={id} key={id}><Icon/>{name}<span>{records[id].length}</span></TabsTrigger>)}
      </TabsList>
      {categories.map(([name,label])=>{
        const rows=records[name]
        return <TabsContent value={name} key={name} aria-label={label}>
          {name==='goals'?labs.map(l=>
            <section className="study-mission" key={l.id}>
              <h2>{l.name}</h2>
              {l.goals.map(g=>{
                const done=s.goals.includes(l.id+'/'+g.id)
                return <a key={g.id} href={labLink(l.id,g.id)}><span data-done={done}>{done?<Check size={16}/>:null}</span>{g.name}<small>{done?'已完成':'开始实验'}</small><ChevronRight size={18}/></a>
              })}
            </section>
          ):name==='marks'?<>
            <div className="study-page"><a className="kl-textlink" href={bookLink(s.page)}><BookOpen size={18}/>继续阅读原书第 {s.page} 页 <ArrowRight size={16}/></a></div>
            {s.marks.map(p=><div key={p} className="study-mark"><a href={bookLink(p)}><b>第 {p} 页</b><span>{unitForPage(p)?.name??'原书'}</span></a>
              <button className="kl-icon" title="移除书签" aria-label={'移除第 '+p+' 页书签'} onClick={()=>bookmark(p)}><BookmarkCheck size={19}/></button></div>)}
          </>:records[name].map(k=>{
            const u=units.get(k)!
            return name==='notes'?<article key={k} className="study-note">
              <a className="kl-textlink" href={lessonLink(k,'note')}>{k}　{u.name}<NotebookPen size={17}/></a>
              <p>{s.notes[k]}</p><a className="kl-textlink" href={chapterLink(k)}>{chapterLabel(k)} · {chapter(k).name}<ChevronRight size={16}/></a>
            </article>:<Row u={u} key={k} label={chapterLabel(k)+' · '+chapter(k).name} done={s.done.includes(k)}/>
          })}
          {name!=='goals'&&!rows.length&&<div className="kl-blank"><p>{empty[name]}</p><a className="kl-btn secondary" href={name==='marks'?bookLink(s.page):'#/course'}>{name==='marks'?'打开阅读器':'浏览课程'}<ArrowRight size={17}/></a></div>}
        </TabsContent>
      })}
    </Tabs>
    {backup&&<Backup close={()=>show(false)}/>}
  </main>
}
