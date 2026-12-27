import {useEffect,useRef,useState} from 'react'
import type {SceneProps} from '../../model'
import {experiments} from './registry'
import {Reset} from './ui'
import './style.css'
import './memory.css'
import './arch.css'
import './sources.css'
import './boot.css'

export function PlatformScene({id}:SceneProps) {
  const Scene=experiments[id]
  const [round,setRound]=useState(0)
  const host=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    if(round)host.current?.querySelector<HTMLButtonElement>('.pl-reset')?.focus({preventScroll:true})
  },[round])
  if(!Scene)return null
  return <div className="pl-scene" ref={host}>
    <Reset.Provider value={()=>setRound(v=>v+1)}>
      <Scene key={id+'-'+round}/>
    </Reset.Provider>
  </div>
}
