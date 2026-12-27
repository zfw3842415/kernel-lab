import {useSyncExternalStore} from 'react'
import {toast} from 'sonner'
import {isUnit,units} from './course'
import {byGoal} from './labs'

export type Score={choice:number;attempts:number;errors:number;correct:boolean;at:number}
export type RecordBook={
  app:'kernel-lab';schema:1;recent:string[];done:string[];stars:string[];goals:string[];
  notes:Record<string,string>;answers:Record<string,Score>;page:number;marks:number[]
}
const storageKey='kernel-lab.study.1'
export function blank():RecordBook{
  return {app:'kernel-lab',schema:1,recent:[],done:[],stars:[],goals:[],notes:{},answers:{},page:17,marks:[]}
}
function obj(x:unknown):x is Record<string,unknown>{return typeof x==='object'&&x!==null&&!Array.isArray(x)}
const unique=<T,>(input:T[])=>[...new Set(input)]
const inRange=(x:unknown,min:number,max:number):x is number=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=min&&x<=max
const isPage=(x:unknown):x is number=>inRange(x,1,1700)
const isAnswer=(key:string)=>isUnit(key.split('-')[0])&&/^[0-9A-F]+\.\d+-[01]$/.test(key)
export function parseStudy(input:string){
  if(input.length>3_500_000)throw Error('备份超过 3.5 MB，请检查所选文件。')
  const s:unknown=JSON.parse(input)
  if(!obj(s)||s.app!=='kernel-lab'||s.schema!==1||!obj(s.answers)||!obj(s.notes))throw Error('请选择从 Kernel Lab 导出的学习记录。')
  const b=blank()
  for(const k of ['done','stars','recent','goals'] as const){
    const v=s[k]
    if(!Array.isArray(v))throw Error('备份中的进度格式不正确。')
    b[k]=unique(v.filter(id=>typeof id==='string'&&(k==='goals'?byGoal.has(id):isUnit(id)))).slice(0,k==='goals'?byGoal.size:units.size)
  }
  if(isPage(s.page))b.page=s.page
  if(Array.isArray(s.marks))b.marks=unique(s.marks.filter(isPage)).sort((a,b)=>a-b)
  for(const [k,v] of Object.entries(s.notes))if(isUnit(k)&&typeof v==='string'&&v.trim())b.notes[k]=v.slice(0,4000)
  for(const [k,v] of Object.entries(s.answers)){
    if(!isAnswer(k)||!obj(v))continue
    const {choice,attempts,errors,correct,at}=v
    if(inRange(choice,0,2)&&inRange(attempts,1,1e9)&&inRange(errors,0,attempts)&&typeof correct==='boolean'&&inRange(at,0,Number.MAX_SAFE_INTEGER)){
      b.answers[k]={choice,attempts,errors,correct,at}
    }
  }
  return b
}
export function mergeStudy(old:RecordBook,added:RecordBook){
  const b:RecordBook={...old,answers:{...old.answers},notes:{...added.notes,...old.notes}}
  for(const k of ['done','stars','recent','goals'] as const)b[k]=unique(old[k].concat(added[k]))
  b.marks=unique(old.marks.concat(added.marks)).sort((a,b)=>a-b)
  if(!old.marks.length&&old.page===17)b.page=added.page
  for(const [k,v] of Object.entries(added.answers))if(!b.answers[k]||b.answers[k].at<v.at)b.answers[k]=v
  return b
}
export function getSetting(key:string,fallback:string){
  try{return localStorage.getItem('kernel-lab.'+key)??fallback}catch{return fallback}
}
export function setSetting(key:string,value:string){
  try{localStorage.setItem('kernel-lab.'+key,value)}catch{}
}
function read(){
  try{const v=localStorage.getItem(storageKey);if(v)return parseStudy(v)}catch{}
  return blank()
}
let current=read(),failed=false
const subscribers=new Set<()=>void>()
const notify=()=>subscribers.forEach(fn=>fn())
function commit(change:(r:RecordBook)=>RecordBook){
  current=change(failed?current:read())
  try{localStorage.setItem(storageKey,JSON.stringify(current));failed=false}catch{
    if(!failed)toast.warning('浏览器无法保存进度。请在关闭前导出学习记录。')
    failed=true
  }
  notify()
}
if(typeof window!=='undefined')window.addEventListener('storage',e=>{
  if((!e.key||e.key===storageKey)&&!failed){current=read();notify()}
})
function subscribe(fn:()=>void){subscribers.add(fn);return ()=>{subscribers.delete(fn)}}
export const useStudy=()=>useSyncExternalStore(subscribe,()=>current,()=>current)
export function visit(id:string){
  if(isUnit(id)&&current.recent[0]!==id)commit(s=>({...s,recent:unique([id,...s.recent])}))
}
export function toggle(field:'stars'|'done',id:string){
  if(!isUnit(id))return
  commit(s=>({...s,[field]:s[field].includes(id)?s[field].filter(i=>i!==id):[...s[field],id]}))
  const on=current[field].includes(id)
  toast.success(field==='stars'?(on?'已加入收藏':'已取消收藏'):(on?'已标记学完':'已移回学习中'),{id:'toggle-'+field})
}
export function credit(id:string){
  if(!byGoal.has(id)||current.goals.includes(id))return
  commit(s=>({...s,goals:unique(s.goals.concat(id))}))
  toast.success('实验完成 · '+byGoal.get(id)?.name)
}
export function note(id:string,value:string){
  if(!isUnit(id))return
  commit(s=>{
    const notes={...s.notes}
    if(value.trim())notes[id]=value.slice(0,4000)
    else delete notes[id]
    return {...s,notes}
  })
}
export function answer(id:string,choice:number,correct:number){
  if(!isAnswer(id)||!inRange(choice,0,2))return
  commit(s=>{
    const prev=s.answers[id]
    const result={choice,attempts:(prev?.attempts??0)+1,errors:(prev?.errors??0)+(choice===correct?0:1),correct:choice===correct,at:Date.now()}
    return {...s,answers:{...s.answers,[id]:result}}
  })
}
export function rememberPage(page:number){if(isPage(page)&&current.page!==page)commit(s=>({...s,page}))}
export function bookmark(page:number){
  if(!isPage(page))return
  commit(s=>({...s,marks:s.marks.includes(page)?s.marks.filter(n=>n!==page):s.marks.concat(page).sort((a,b)=>a-b)}))
  toast.success(current.marks.includes(page)?'已添加第 '+page+' 页书签':'已移除第 '+page+' 页书签',{id:'bookmarks'})
}
export function download(name:string,value:string,type='text/plain'){
  const a=document.createElement('a')
  const url=URL.createObjectURL(new Blob([value],{type:type+';charset=utf-8'}))
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),6000)
}
export function saveStudy(){download('KernelLab-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(current,null,2),'application/json')}
export async function restore(file:File){
  if(file.size>4_000_000)throw Error('文件过大，请选择本站导出的 JSON 记录。')
  const added=parseStudy(await file.text())
  commit(s=>mergeStudy(s,added))
  toast.success('已合并进度。同一节课的笔记保留本机内容。')
}
export async function copy(value:string,success='已复制'){
  try{await navigator.clipboard.writeText(value);toast.success(success,{id:'clipboard'});return true}
  catch{
    const el=document.createElement('textarea')
    el.style.cssText='position:fixed;opacity:0;top:0;left:0'
    el.value=value
    document.body.appendChild(el);el.select()
    let ok=false
    try{ok=document.execCommand('copy')}catch{}finally{el.remove()}
    if(ok)toast.success(success,{id:'clipboard'})
    else toast.info('未能访问剪贴板，请手动选择复制。')
    return ok
  }
}
