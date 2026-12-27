import {byQuestion,questions,type Item} from './content'
import {chapterId} from './course'
import type {RecordBook} from './store'

export const filters=[['all','全部题目'],['new','未答过的题'],['wrong','错题重练'],['stars','收藏课程'],['past','曾经答错']] as const
export function bank(s:RecordBook,section:string,filter:string){
  return questions.filter(it=>{
    if(section!=='all'&&chapterId(it.unit)!==section)return false
    const score=s.answers[it.id]
    return filter==='new'?!score:filter==='wrong'?score?.correct===false:filter==='stars'?s.stars.includes(it.unit):filter==='past'?(score?.errors??0)>0:true
  })
}
export function shuffle(list:Item[],random:()=>number=Math.random){
  const result=list.slice()
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    ;[result[j],result[i]]=[result[i],result[j]]
  }
  return result
}
export type TestRun={ids:string[];values:number[];position:number}
export function newRound(items:Item[]):TestRun{return {ids:items.map(i=>i.id),values:[],position:0}}
export function resumeRound(s:string):TestRun|null{
  try{
    const {ids,values,position}=JSON.parse(s) as TestRun
    return Array.isArray(ids)&&ids.length>0&&ids.length<=questions.length&&new Set(ids).size===ids.length&&ids.every(i=>byQuestion.has(i))
      &&Array.isArray(values)&&values.length<=ids.length&&values.every(n=>[0,1,2].includes(n))&&Number.isInteger(position)&&position>=0&&position<=values.length&&position<ids.length
      ?{ids,values,position}:null
  }catch{return null}
}
export function report(run:TestRun){
  const attempted=run.ids.slice(0,run.values.length).map(k=>byQuestion.get(k)!)
  const missed=attempted.filter((item,i)=>item.q[2]!==run.values[i])
  return {attempted,missed,right:attempted.length-missed.length}
}
