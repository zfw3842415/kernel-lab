import {useId,useState} from 'react'
import {ArrowRight,Check,CheckCircle2,RotateCcw,X,XCircle} from 'lucide-react'
import {lessonLink} from '../course'
import type {Item} from '../content'
import {answer,useStudy} from '../store'
import {Prose,Rich} from './Shared'
import '../styles/questions.css'

export function Quiz({item,number,onAnswer,prior,practice=false}:{item:Item;number?:string;onAnswer?:(choice:number)=>void;prior?:number;practice?:boolean}){
  const id=useId(),[prompt,options,correct,why]=item.q
  const [choice,set]=useState(prior)
  const reveal=choice!==undefined
  function respond(idx:number){
    if(reveal)return
    answer(item.id,idx,correct)
    set(idx);onAnswer?.(idx)
  }
  return <section className="kl-quiz" aria-labelledby={id}>
    <h3 id={id}>{number&&<span>{number}</span>}<span className="kl-rich"><Rich text={prompt}/></span></h3>
    <div className="quiz-buttons">
      {options.map((label,i)=><button className="kl-rich" key={i} aria-disabled={reveal} data-status={reveal?(i===correct?'good':choice===i?'wrong':'dim'):'idle'} onClick={()=>respond(i)}>
        <b>{'ABC'[i]}</b><span><Rich text={label}/></span>{reveal&&(correct===i?<Check size={21} aria-label="正确选项"/>:choice===i&&<X size={21} aria-label="你的选择"/>)}
      </button>)}
    </div>
    {reveal&&<div role="status" className="quiz-feedback" data-ok={choice===correct}>
      <div>{choice===correct?<CheckCircle2 size={20}/>:<XCircle size={20}/>}{choice===correct?'答对了':'正确答案是 '+ 'ABC'[correct]}</div>
      <Prose text={why}/>
      {practice?<a className="kl-textlink" href={lessonLink(item.unit)} target="_blank" rel="noreferrer">复习 {item.unit} <ArrowRight size={16}/></a>:
        <button className="kl-textlink" onClick={()=>set(undefined)}><RotateCcw size={16}/>再答一次</button>}
    </div>}
  </section>
}
export function InLesson({items}:{items:Item[]}){
  const {answers}=useStudy()
  return <div className="lesson-questions">{items.map(item=><Quiz item={item} key={item.id} number={String(item.i+1)} prior={answers[item.id]?.choice}/>)}</div>
}
