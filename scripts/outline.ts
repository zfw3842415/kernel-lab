import {readFileSync,writeFileSync} from 'node:fs'
import {all,chapters,chapterLabel,chapterLink,lessonLink,labLink,topicCount} from '../src/course'
import {byId,questions} from '../src/content'
import {readings,fileUrl} from '../src/reading'
import {labs,goals} from '../src/labs'
import {origin,kernel} from '../src/site'
const output=[
  '# 深入 Linux 内核架构 · 课程导航','',
  '[课程首页]('+origin+') · [版本对照]('+origin+'#/versions) · [源码索引]('+origin+'#/source) · [练习]('+origin+'#/practice)','',
  '19 章和 6 个附录共有 '+all.length+' 节课、'+topicCount+' 项细分主题和 '+questions.length+' 道练习。页码按 1,700 页 PDF 的文件顺序标注。原书不随仓库发布。','',
  '## 综合实验','',
  ...labs.map(l=>'- ['+l.name+']('+origin+labLink(l.id)+')　'+l.goals.map(g=>'['+g.name+']('+origin+labLink(l.id,g.id)+')').join(' · ')),
  '','共 '+goals.length+' 项任务。以下源码链接对应 Linux '+kernel.tag+'，每节还带有独立的源码精读。','',
]
function escape(s:string){return s.replaceAll('[','\\[').replaceAll(']','\\]').replaceAll('|','\\|')}
for(const c of chapters){
  output.push('## ['+chapterLabel(c.id)+'　'+c.name+']('+origin+chapterLink(c.id)+')','',
    '第 '+c.page+'–'+c.end+' 页 · [章节回顾]('+origin+'#/review/'+c.id+') · [本章练习]('+origin+'#/practice/'+c.id+')','')
  for(const u of c.units){
    const l=byId.get(u.id)!
    const [p,s]=l.source
    output.push('### ['+u.id+'　'+escape(u.name)+']('+origin+lessonLink(u.id)+')','',
      escape(l.title)+'　·　第 '+u.page+(u.last===u.page?'':'–'+u.last)+' 页','',
      '['+'`'+s+'`'+']('+fileUrl(l.id,p)+') · ['+readings[u.id].stops.length+' 处精读]('+origin+lessonLink(u.id,'source')+') · [原书定位]('+origin+'#/book/'+u.page+'/'+l.id+')','')
    if(u.topics.length)output.push(...u.topics.map(([id,name,n])=>'- ['+id+'　'+escape(name)+']('+origin+lessonLink(u.id,id)+')　第 '+n+' 页'),'')
  }
}
const md=output.join('\n').trimEnd()+'\n'
if(process.argv.includes('--check')){
  if(readFileSync('COURSE.md','utf8').replaceAll('\r\n','\n')!==md)throw Error('Run npm run outline to update COURSE.md')
}else writeFileSync('COURSE.md',md)
console.log('Course map verified · '+all.length+' lessons / '+topicCount+' topics.')
