import {test} from 'node:test'
import assert from 'node:assert/strict'
import {all,chapter,chapters,groups,group,unitForPage,units,topicCount,nextUnit,prevUnit,chapterLink,labLink} from '../src/course'
import {lessons,questions,search,byId,byQuestion} from '../src/content'
import {lines} from '../src/locations'
import {readings,fileUrl,hrefFor} from '../src/reading'
import {goals,labs,byGoal,labMap,relatedLab} from '../src/labs'
import {comparisons} from '../src/versionMap'
import {book,kernel} from '../src/site'
import {bank,shuffle,newRound,report,resumeRound} from '../src/practice'
import {blank,parseStudy,mergeStudy} from '../src/store'

test('every chapter, appendix and page maps continuously to the digital edition',()=>{
  assert.equal(chapters.length,25)
  assert.deepEqual(groups.flatMap(g=>g.ids),chapters.map(c=>c.id))
  assert.equal(chapters[0].page,book.first)
  assert.equal(chapters.at(-1)?.end,book.last)
  assert.equal(book.count,1700)
  assert.equal(units.size,147)
  assert.equal(all.length,units.size)
  assert.equal(topicCount,373)
  const topics=new Set<string>()
  for(const [k,c] of chapters.entries()){
    assert.equal(chapterLink(c.id),'#/course/'+c.id)
    if(k>0)assert.equal(c.page,chapters[k-1].end+1)
    assert.ok(c.units[0].page>=c.page)
    for(const [index,u] of c.units.entries()){
      assert.equal(u.id,c.id+'.'+(index+1))
      assert.equal(chapter(u.id),c)
      assert.ok(group(u.id).ids.includes(c.id))
      assert.equal(u.last+1,c.units[index+1]?.page??c.end,u.id)
      for(let i=u.page;i<=u.last;i++)assert.equal(unitForPage(i),u)
      for(const [id,title,page] of u.topics){
        assert.ok(id.startsWith(u.id+'.')&&title&&page>=u.page&&page<=u.last,id)
        topics.add(id)
      }
    }
  }
  assert.equal(topics.size,topicCount)
  for(const [i,u] of all.entries()){
    assert.equal(prevUnit(u.id),all[i-1])
    assert.equal(nextUnit(u.id),all[i+1])
  }
})

test('every lesson has its own analysis, example, questions and current source trail',()=>{
  assert.deepEqual(lessons.map(l=>l.id),all.map(u=>u.id))
  assert.equal(byId.size,all.length)
  assert.equal(Object.keys(lines).length,all.length)
  assert.equal(Object.keys(readings).length,all.length)
  assert.equal(new Set(lessons.map(l=>l.title)).size,lessons.length)
  let stepCount=0,readingCount=0
  const path=(p:string,n:number)=>{
    assert.ok(p.length>1&&!p.includes('..')&&!p.includes(':')&&!p.startsWith('/'))
    assert.ok(Number.isInteger(n)&&n>=1)
  }
  for(const l of lessons){
    const {id,example:e}=l
    assert.equal(l.details.length,units.get(id)?.topics.length,id)
    assert.ok(l.parts.length>=3&&l.steps.length>=4&&l.refs.length>=2,id)
    assert.equal(l.questions.length,2)
    for(const s of [l.lead,l.now,l.title,...l.details,...l.parts.flat(),...l.steps.flat(),e.code,e.lang,e.result,e.label]){
      assert.ok(s?.trim().length,id)
      assert.doesNotMatch(s,/待补充|TODO|undefinedundefined|lorem ipsum/i)
    }
    stepCount+=l.steps.length
    for(const [label,url] of l.refs){
      assert.ok(label.trim())
      assert.equal(new URL(url).protocol,'https:')
    }
    const [p,token]=l.source
    path(p,lines[id])
    assert.ok(token.trim())
    assert.equal(fileUrl(id,p),kernel.blobs+p+'#L'+lines[id])
    const r=readings[id]
    assert.ok(r.question&&r.answer&&r.stops.length>=3)
    for(const [file,line,symbol,explain] of r.stops){
      path(file,line)
      assert.ok(symbol.trim()&&explain.trim())
      assert.equal(hrefFor(file,line),kernel.blobs+file+'#L'+line)
      readingCount++
    }
    assert.ok(byGoal.has(relatedLab(id).key))
  }
  assert.equal(stepCount,741)
  assert.equal(readingCount,571)
  assert.ok(kernel.blobs.includes('/'+kernel.tag+'/'))
  assert.equal(kernel.tag,'v'+kernel.version)
  assert.deepEqual([...new Set(comparisons.map(row=>chapter(row[0]).id))],chapters.map(c=>c.id))
  for(const [id,subject,old,current,description] of comparisons){
    assert.ok(units.has(id)&&subject&&old&&current&&old!==current&&description)
  }
})

test('laboratory goals reference real lessons and their explicit model boundaries',()=>{
  assert.equal(labs.length,10)
  assert.equal(labMap.size,labs.length)
  assert.equal(byGoal.size,30)
  assert.equal(goals.length,byGoal.size)
  for(const g of goals){
    assert.ok(g.name&&g.hint&&g.prompt)
    assert.ok(units.has(g.lesson))
    assert.equal(labLink(g.lab.id,g.id),'#/lab/'+g.key)
  }
})

test('search resolves book numbers, chapter filters, compound kernel names and short symbols',()=>{
  for(const [query,expected] of [['EEVDF','2.6'],['PDF 153','2.6'],['P. 18','1.1'],['第 153 页','2.6'],['NAPI','12.7'],['第 1.3.12 节','1.3'],['SLUB','3.6'],['pdflush','17.2']]){
    assert.equal(search(query)[0]?.u.id,expected,query)
  }
  assert.equal(search('1.3.12')[0].topic,'1.3.12')
  assert.equal(search('pdf １５３')[0].topic,'2.6.1')
  assert.ok(search('fd').length>0)
  assert.ok(search('copy-on-write').some(x=>x.u.id.startsWith('4.')))
  for(const [id,r] of Object.entries(readings)){
    const token=r.stops[0][2]
    if(token.length>2&&!/\s/.test(token))assert.ok(search(token).some(x=>x.u.id===id),id+' '+token)
  }
  assert.equal(search('zzzz_no_such_kernel_function_xyz').length,0)
  assert.equal(search('PDF 1701').length,0)
  for(const c of chapters){
    assert.equal(search('',c.id).length,c.units.length)
    assert.equal(search(c.id).length,c.units.length)
    for(let p=c.page;p<=c.end;p++)assert.equal(search('PDF '+p).length,1,'page '+p)
  }
})

test('quiz bank, retry filters and score report agree on the latest attempts',()=>{
  assert.equal(questions.length,294)
  assert.equal(byQuestion.size,questions.length)
  for(const {id,q:[prompt,options,i,explain]} of questions){
    assert.ok(prompt&&explain,id)
    assert.equal(new Set(options).size,3)
    assert.ok(options[i]?.trim())
  }
  const record=blank()
  const [a,b,c]=questions
  record.answers[a.id]={choice:a.q[2],correct:true,errors:1,attempts:2,at:2}
  record.answers[b.id]={choice:(b.q[2]+1)%3,correct:false,errors:1,attempts:1,at:1}
  record.stars=[c.unit]
  assert.deepEqual(bank(record,'all','wrong'),[b])
  assert.deepEqual(bank(record,'all','past'),[a,b])
  assert.equal(bank(record,'all','stars').length,2)
  assert.equal(bank(record,'all','new').length,questions.length-2)
  assert.equal(bank(record,'2','all').length,chapters[1].units.length*2)
  const run=newRound([a,b,c])
  run.values=[a.q[2],(b.q[2]+1)%3];run.position=1
  assert.deepEqual(report(run),{attempted:[a,b],missed:[b],right:1})
  assert.deepEqual(resumeRound(JSON.stringify(run)),run)
  for(const v of [null,{}, {...run,ids:[a.id,a.id]}, {...run,position:3}, {...run,values:[-1]}, {...run,ids:['broken']}])
    assert.equal(resumeRound(JSON.stringify(v)),null)
  const list=[a,b,c],shuffled=shuffle(list,()=>0)
  assert.notDeepEqual(shuffled,list)
  assert.deepEqual(list,[a,b,c])
  assert.deepEqual(new Set(shuffled),new Set(list))
})

test('study imports stay within the course, merge safely and do not overwrite local notes',()=>{
  const id=all[0].id,q=questions[0].id,k=goals[0].key
  const old=blank()
  old.notes[id]='本机笔记'
  const score={choice:0,correct:false,errors:1,attempts:1,at:8}
  const from=parseStudy(JSON.stringify({...blank(),done:[id,id,'#'],stars:['bad',id],goals:[null,k,k,'abc'],marks:[1700,153,153,1701,-1],page:153,
    notes:{[id]:'另一份',test:'bad',[all[1].id]:'文'.repeat(4100)},answers:{[q]:score,[id+'-9']:score,[questions[1].id]:{...score,errors:4}}}))
  assert.deepEqual(from.done,[id])
  assert.deepEqual(from.stars,[id])
  assert.deepEqual(from.goals,[k])
  assert.deepEqual(from.marks,[153,1700])
  assert.deepEqual(Object.keys(from.answers),[q])
  assert.equal(from.notes[all[1].id].length,4000)
  old.answers[q]={...score,at:12,correct:true,attempts:2}
  const merged=mergeStudy(old,from)
  assert.equal(merged.notes[id],old.notes[id])
  assert.equal(merged.page,153)
  assert.ok(merged.answers[q].correct)
  assert.deepEqual(old.done,[])
  assert.deepEqual(mergeStudy(merged,from),merged)
  assert.deepEqual(parseStudy(JSON.stringify(merged)),merged)
  for(const bad of [null,{},{...blank(),app:'other'},{...blank(),goals:7}])assert.throws(()=>parseStudy(JSON.stringify(bad)))
})
