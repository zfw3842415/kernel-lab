import type {Lesson} from './model'
import {origin,kernel} from './site'
import {lessonLink} from './course'
import {lines} from './locations'

export function sourceType(lang:string){
  return /^python/i.test(lang)?'python':/^(bash|shell)$/i.test(lang)?'sh':/^C( |$)/.test(lang)?'c':'text'
}
export const sampleName=(id:string)=>'kernel-'+id.replaceAll('.','-')
export const pythonSource=(l:Lesson)=>'# '+l.id+' · '+l.example.label+'\n# '+origin+lessonLink(l.id,'example')+'\n\n'+l.example.code.trimEnd()+'\n'
export function explanation(l:Lesson){
  const e=l.example
  const fence=String.fromCharCode(96).repeat(3)
  return ['# '+l.id+'　'+l.title,'','[打开示例]('+origin+lessonLink(l.id,'example')+') · [Linux '+kernel.tag+' 源码]('+kernel.blobs+l.source[0]+'#L'+lines[l.id]+')','',
    '## '+e.label,'',e.lang,'',fence+sourceType(e.lang),e.code,fence,'','## 如何解读','',e.result,'','## 版本说明','',l.now,''].join('\n')
}
export function packHref(){
  if(typeof document!=='undefined'){
    const data=document.getElementById('sample-archive')?.textContent
    if(data)return 'data:application/zip;base64,'+data
  }
  return import.meta.env?.DEV?origin+'kernel-examples.zip':'./kernel-examples.zip'
}
