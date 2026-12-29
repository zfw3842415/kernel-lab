type Clock=EventTarget&{
  performance:Pick<Performance,'now'>
  setTimeout(fn:()=>void,ms:number):number
  clearTimeout(id:number):void
}

// Only time spent looking at a split or merge counts towards the next step.
export function buddyStep(delay:number,advance:()=>void,finish:()=>void,
  page:EventTarget&{hidden:boolean}=document,clock:Clock=window){
  let timer:number|undefined,began=0,left=delay
  function pause(){
    if(timer===undefined)return
    clock.clearTimeout(timer)
    timer=undefined
    left=Math.max(0,left-(clock.performance.now()-began))
  }
  function visibility(){
    if(page.hidden){pause();return}
    if(timer!==undefined)return
    began=clock.performance.now()
    timer=clock.setTimeout(()=>{
      if(page.hidden){pause();return}
      dispose()
      advance()
    },left)
  }
  function changeTask(){dispose();finish()}
  function dispose(){
    pause()
    page.removeEventListener('visibilitychange',visibility)
    clock.removeEventListener('hashchange',changeTask)
  }
  page.addEventListener('visibilitychange',visibility)
  clock.addEventListener('hashchange',changeTask)
  visibility()
  return dispose
}
