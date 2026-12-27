import {book} from '../site'
import {chapterLabel,chapters,chapterLink,lessonLink,unitForPage} from '../course'

export type Place={title:string;page:number;depth:number;chapter:string;id:string;link:string}
const front=(page:number,title:string):Place=>({title,page,depth:0,chapter:'start',id:'front-'+page,link:'#/course'})
export const contents:Place[]=[
  front(1,'封面'),front(2,'版权信息'),front(3,'目录'),front(9,'版权声明'),front(10,'致谢'),front(12,'引言'),front(16,'空白页'),
  ...chapters.flatMap(c=>[
    {title:chapterLabel(c.id)+'　'+c.name,page:c.page,depth:0,id:c.id,chapter:c.id,link:chapterLink(c.id)},
    ...c.units.flatMap(u=>[
      {title:u.id+'　'+u.name,page:u.page,depth:1,id:u.id,chapter:c.id,link:lessonLink(u.id)},
      ...u.topics.map(([id,title,page])=>({id,page,title:id+'　'+title,depth:2,chapter:c.id,link:lessonLink(u.id,id)})),
    ]),
    {title:c.id+'.'+(c.units.length+1)+'　小结',page:c.end,depth:1,chapter:c.id,id:c.id+'-end',link:'#/review/'+c.id},
  ]),
  {...front(1700,'参考文献'),chapter:'end'},
]
export const pageAt=(n:number)=>Number.isInteger(n)?Math.max(1,Math.min(n,book.count)):book.first
export const placeAt=(page:number)=>contents.slice().reverse().find(t=>t.page<=page)??contents[0]
export function toCourse(page:number){
  const place=placeAt(page),u=unitForPage(page)
  if(place.depth===2)return place.link
  if(place.id.endsWith('-end'))return place.link
  return u?lessonLink(u.id):place.link
}
export const modes=[['width','适合宽度'],['page','整页'],['75','75%'],['100','100%'],['125','125%'],['150','150%'],['175','175%'],['200','200%'],['250','250%'],['300','300%']] as const
export function pageWidth(w:number,h:number,ratio:number,mode:string){
  const space=Math.max(w-32,120)
  if(mode==='page')return Math.max(100,Math.round(Math.min(space,(h-26)*ratio)))
  if(mode==='width')return Math.round(space)
  return Math.round(816*Number(mode)/100)
}
export function adjustZoom(width:number,dir:1|-1){
  const old=width/8.16
  const steps=[25,33,50,66,75,90,100,110,125,150,175,200,250,300,350,400]
  return String(dir===1?(steps.find(n=>n>old+.45)??400):(steps.reverse().find(n=>n<old-.45)??25))
}
export function keyPage(key:string,p:number,wide:boolean){
  if(key==='Home')return 1
  if(key==='End')return book.count
  if(key==='PageDown'||key==='ArrowRight'&&!wide)return pageAt(p+1)
  if(key==='PageUp'||key==='ArrowLeft'&&!wide)return pageAt(p-1)
  return null
}
export function norm(raw:string){return raw.normalize('NFKC').toLowerCase().replace(/\s+/g,'')}
