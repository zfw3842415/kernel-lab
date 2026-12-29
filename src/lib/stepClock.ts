/** Account for elapsed model time, even when the wall-clock rate changes. */
export function stepClock(ms:number,spent:number,rate:number){
  const held=Math.min(ms,Math.max(0,spent))
  return {
    offset:1-held/ms,
    remaining:(ms-held)/rate,
    elapsed:(wallMs:number)=>Math.min(ms,held+Math.max(0,wallMs)*rate)
  }
}

type Motion=Pick<Animation,'playState'|'playbackRate'|'play'|'pause'>

/** Only the current packet or event belongs to the step. Never replay a
 *  completed transfer when the learner changes speed during the explanation. */
export function followStep(motions:Motion[],rate:number){
  const live=motions.filter(m=>m.playState==='running'||m.playState==='paused')
  for(const m of live){
    m.playbackRate=rate
    if(m.playState==='paused')m.play()
  }
  return ()=>{
    for(const m of live)if(m.playState==='running')m.pause()
  }
}
