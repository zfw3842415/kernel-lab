import assert from 'node:assert/strict'
import {renderToStaticMarkup} from 'react-dom/server'
import type {ReactNode} from 'react'
import {TooltipProvider} from '../src/components/ui/tooltip'
import {lessons,questions} from '../src/content'
import {all,chapterId,chapters,groups,labLink} from '../src/course'
import {labs} from '../src/labs'
import {CoreScene} from '../src/models/core'
import {IOScene} from '../src/models/io'
import {ActivityScene} from '../src/models/activity'
import {PlatformScene} from '../src/models/platform'
import {ChapterPage,Course} from '../src/components/Courses'
import {Versions,Source} from '../src/components/Reference'
import {Home,Labs} from '../src/components/Home'
import {Quiz} from '../src/components/Questions'
import {Steps} from '../src/components/LessonSections'
import Practice from '../src/components/Practice'
import MyStudy from '../src/components/MyStudy'
import Lesson from '../src/components/Lesson'
import AsyncIO from '../src/workbench/AsyncIO'
import PressureLab from '../src/workbench/PressureLab'
import ObserveLab from '../src/workbench/ObserveLab'
import Scheduler from '../src/workbench/SchedulerLab'
import Buddy from '../src/workbench/BuddyLab'
import Address from '../src/workbench/Address'
import Writeback from '../src/workbench/Writeback'
import Stream from '../src/workbench/Stream'
import Receive from '../src/workbench/Receive'
import Timeline from '../src/workbench/Timeline'

let controls=0,steps=0
const warnings:string[]=[],seen=new Set<string>()
const log=console.error
const draw=(fragment:ReactNode)=>{
  const html=renderToStaticMarkup(<TooltipProvider>{fragment}</TooltipProvider>)
  assert.doesNotMatch(html,/NaN(?:px|%|"|<)|Infinitypx|undefinedpx|="undefined"|<select\b(?! aria-hidden="true")|<script/i)
  return html
}
try{
  console.error=(...e:unknown[])=>warnings.push(String(e[0]))
  for(const [i,l] of lessons.entries()){
    const id=l.id,n=Number(chapterId(id))
    const Scene=n<=5?CoreScene:n<=12?IOScene:n<=17||n===19?ActivityScene:PlatformScene
    const view=draw(<Scene id={id}/>)
    assert.ok(view.length>350&&!seen.has(view),'Missing or repeated scene '+id)
    const count=view.match(/<(?:button|input)\b|role="slider"/g)?.length??0
    assert.ok(count>0,id+' no controls')
    controls+=count
    seen.add(view)
    const trace=draw(<Steps steps={l.steps}/>)
    assert.equal((trace.match(/aria-label="第 \d+ 步/g)??[]).length,l.steps.length)
    steps+=l.steps.length
    const page=draw(<Lesson u={all[i]}/>)
    for(const marker of ['model','steps','explain','example','source','quiz','note'])assert.ok(page.includes('id="'+marker+'"'),id+' missing '+marker)
    assert.ok(page.includes('查看推理结果'))
    assert.equal((page.match(/class="kl-quiz"/g)??[]).length,l.questions.length)
  }
  for(const item of questions){
    for(const choice of [undefined,0,1,2]){
      const quiz=draw(<Quiz item={item} prior={choice}/>)
      assert.equal((quiz.match(/data-status=/g)??[]).length,3)
      assert.equal(quiz.includes('data-status="good"'),choice!==undefined)
      assert.equal(quiz.includes('data-status="wrong"'),choice!==undefined&&choice!==item.q[2])
    }
  }
  for(const c of chapters){
    for(const review of [true,false])assert.ok(draw(<ChapterPage c={c} review={review}/>).includes('#/practice/'+c.id))
  }
  for(const g of groups)assert.ok(draw(<Course g={g.id}/>).includes(g.name))
  for(const c of [<Home/>,<Labs/>]){
    const html=draw(c)
    for(const l of labs)assert.ok(html.includes(labLink(l.id)))
  }
  for(const c of [<Versions/>,<Source/>,<Practice scope=""/>,<MyStudy/>])assert.ok(draw(c).length>400)
  for(const Panel of [Scheduler,Buddy,Address,Writeback,Stream,Receive,Timeline,AsyncIO,PressureLab,ObserveLab]){
    const html=draw(<Panel/>)
    for(const marker of ['重置实验','模型边界','wb-stage'])assert.ok(html.includes(marker))
  }
}finally{console.error=log}
assert.deepEqual([...new Set(warnings)],[])
console.log('Verified '+seen.size+' distinct lesson scenes with '+controls+' initial controls, '+steps+' walkthrough steps, '+questions.length*4+' quiz states, all chapter pages and '+labs.length+' workbenches.')
