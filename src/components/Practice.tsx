import {useEffect,useState} from 'react'
import {ArrowLeft,ArrowRight,CheckCircle2,ChevronRight,GraduationCap,ListChecks,RotateCcw,Shuffle,Target} from 'lucide-react'
import {bank,filters,newRound,report,resumeRound,shuffle,type TestRun} from '../practice'
import {byQuestion,questions,type Item} from '../content'
import {chapterLabel,byChapter,chapters,lessonLink} from '../course'
import {useStudy} from '../store'
import {Quiz} from './Questions'
import {Choice,Segments} from './Inputs'
import {Heading,Rich} from './Shared'
import {chapterOptions} from './Courses'
import '../styles/study.css'

function roundKey(where:string){return 'kernel-lab.round.1.'+where}
function resume(where:string){
  try{return resumeRound(sessionStorage.getItem(roundKey(where))??'')}catch{return null}
}
function Session({run,set,finish}:{run:TestRun;set:(t:TestRun)=>void;finish:()=>void}){
  const {position:i,ids,values}=run
  const {attempted,missed,right}=report(run)
  const item=byQuestion.get(ids[i])
  const more=ids.length-i-1
  useEffect(()=>{window.scrollTo({top:0,behavior:'instant'})},[i,ids])
  if(!item)return <main className="narrow padded kl-exam">
    <Heading over={<><CheckCircle2 size={19}/>本轮完成</>} title={'答对 '+right+' / '+ids.length+' 题'}>{missed.length?'可先看错题解析，也可以直接重练这几道题。':'本轮全部答对，答题记录已更新。'}</Heading>
    <div className="kl-actions exam-actions">
      {missed.length>0&&<button className="kl-btn" onClick={()=>set(newRound(missed))}><RotateCcw size={17}/>重练 {missed.length} 道错题</button>}
      <button className={'kl-btn '+(missed.length?'secondary':'')} onClick={finish}>再选一组</button>
      <a className="kl-link" href="#/me">我的学习<ChevronRight size={17}/></a>
    </div>
    <div className="exam-summary">
      {attempted.map((it,j)=><details key={it.id} data-good={values[j]===it.q[2]}>
        <summary><b>{j+1}</b><span className="kl-rich"><Rich text={it.q[0]}/></span><ChevronRight size={18}/></summary>
        <div><p>你选了 {'ABC'[values[j]]}，正确答案为 {'ABC'[it.q[2]]}。</p>
          <p className="kl-rich"><Rich text={it.q[1][it.q[2]]}/></p><p className="kl-rich"><Rich text={it.q[3]}/></p>
          <a className="kl-textlink" href={lessonLink(it.unit)}>{it.unit}　{it.title}<ArrowRight size={16}/></a>
        </div>
      </details>)}
    </div>
  </main>
  return <main className="narrow padded kl-exam">
    <div className="exam-header">
      <button className="kl-link" onClick={finish}><ArrowLeft size={17}/>结束本轮</button><span>已答对 {right} / {values.length}</span>
    </div>
    <div className="exam-position"><span>第 {i+1} 题，共 {ids.length} 题</span><progress value={values.length} max={ids.length} aria-label="本轮进度"/></div>
    <h1>{chapterLabel(item.unit)} · {item.unit}</h1>
    <div className="exam-item" key={item.id}>
      <Quiz item={item} practice prior={values[i]} onAnswer={choice=>set({...run,values:[...values,choice]})}/>
    </div>
    <div className="exam-move">
      <button className="kl-link" disabled={!i} onClick={()=>set({...run,position:i-1})}><ArrowLeft size={18}/>上一题</button>
      <button className="kl-btn" disabled={values[i]===undefined} onClick={()=>set({...run,position:i+1})}>{more?'下一题':'查看结果'} <ArrowRight size={18}/></button>
    </div>
    <small>每题即时保存。结束本轮会返回选题页。</small>
  </main>
}

export default function Practice({scope}:{scope:string}){
  const stats=useStudy()
  const [section,change]=useState(byChapter.has(scope)?scope:'all')
  const [filter,choose]=useState(scope==='wrong'?'wrong':'all')
  const [order,sort]=useState(scope&&scope!=='wrong'?'seq':'random')
  const [length,count]=useState(scope?'all':'10')
  const [run,set]=useState<TestRun|null>(()=>resume(scope))
  const setRun=(r:TestRun|null)=>{
    set(r)
    try{
      if(r&&r.position<r.ids.length)sessionStorage.setItem(roundKey(scope),JSON.stringify(r))
      else sessionStorage.removeItem(roundKey(scope))
    }catch{}
  }
  const selected=bank(stats,section,filter)
  const take=length==='all'?selected.length:Math.min(Number(length),selected.length)
  const start=(setOfQuestions:Item[])=>{if(setOfQuestions.length)setRun(newRound(setOfQuestions))}
  const wrong=bank(stats,'all','wrong').length
  const fresh=bank(stats,'all','new').length
  const right=questions.length-fresh-wrong
  if(run)return <Session run={run} set={setRun} finish={()=>{setRun(null);window.scrollTo({top:0})}}/>
  return <main className="narrow padded kl-practice">
    <Heading title="练习" over={<><GraduationCap size={20}/>{questions.length} 道题</>}>先预测结果，提交后查看推理。这里和课内练习共用答题记录。</Heading>
    <div className="practice-layout">
      <section className="practice-build">
        <h2>自选练习</h2>
        <Choice label="选择章节" value={section} options={[[ 'all','全部章节'],...chapterOptions]} onChange={change}/>
        <Choice label="题目范围" value={filter} options={filters.map(([key,label])=>[key,label+'　'+bank(stats,section,key).length+' 题'])} onChange={choose}/>
        <div className="practice-setting"><span>每轮题量</span><Segments label="每轮题量" value={length} onChange={count} options={[[ '5','5 题'],['10','10 题'],['20','20 题'],['all','全部']]}/></div>
        <div className="practice-setting"><span>出题顺序</span><Segments value={order} label="出题顺序" options={[[ 'seq','按目录'],['random','随机']]} onChange={sort}/></div>
        {take?<button className="kl-btn large" onClick={()=>start((order==='seq'?selected:shuffle(selected)).slice(0,take))}>开始练习 · {take} 题 <ArrowRight size={19}/></button>:
          <div className="exam-no"><p>{filter==='wrong'?'这个范围内没有待订正的错题。':filter==='stars'?'在课程页点击星标，就能在这里集中复习。':'当前范围里还没有符合条件的题目。'}</p><button className="kl-textlink" onClick={()=>choose('all')}>查看全部题目</button></div>}
      </section>
      <div className="practice-snapshot">
        <section><h2>答题进度</h2>
          <div className="score-summary">
            <span>{questions.length-fresh} <small>/ {questions.length} 题已作答</small></span>
            <div><i style={{width:100*right/questions.length+'%'}}/><i style={{width:100*wrong/questions.length+'%'}}/></div>
            <p><i/>已答对 {right}　<i/>待订正 {wrong}　<i/>未答 {fresh}</p>
          </div>
        </section>
        <section><h2>快速开始</h2>
          <button disabled={!wrong} onClick={()=>start(bank(stats,'all','wrong'))}><Target/>错题重练<span>{wrong} 题</span><ChevronRight/></button>
          <button disabled={!fresh} onClick={()=>start(shuffle(bank(stats,'all','new')).slice(0,5))}><ListChecks/>只做新题<span>{Math.min(fresh,5)} 题</span><ChevronRight/></button>
          <button onClick={()=>start(shuffle(chapters.map(c=>shuffle(bank(stats,c.id,'all'))[0])))}><Shuffle/>每章一题<span>{chapters.length} 题</span><ChevronRight/></button>
        </section>
        <small>答题进度以最后一次的结果为准。需要回看已订正的题目时，可以选择「曾经答错」。</small>
      </div>
    </div>
  </main>
}
