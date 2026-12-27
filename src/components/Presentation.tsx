import {createContext,useContext,useLayoutEffect,useRef,useState} from 'react'
import {Expand,Minimize2} from 'lucide-react'
import {Tip} from './Shared'

/** The same mounted simulation stays alive when the user expands the view. */
export function usePresentation(){
  const [large,expand]=useState(false)
  const ref=useRef<HTMLElement>(null)
  const offset=useRef(0)
  function toggle(){
    if(!large)offset.current=window.scrollY
    expand(v=>!v)
  }
  useLayoutEffect(()=>{
    const el=ref.current
    if(!large||!el)return
    const siblings:HTMLElement[]=[]
    let current:Element|null=el
    while(current&&current!==document.body){
      for(const child of current.parentElement?.children??[]){
        if(child!==current&&child instanceof HTMLElement&&!child.inert&&!['SCRIPT','LINK','STYLE'].includes(child.tagName)&&!child.hasAttribute('data-sonner-toaster')){
          child.inert=true
          siblings.push(child)
        }
      }
      current=current.parentElement
    }
    const esc=(event:KeyboardEvent)=>{
      if(event.key==='Escape'&&!event.defaultPrevented&&!document.querySelector('[role="listbox"],[role="menu"]'))expand(false)
    }
    const hash=()=>expand(false)
    window.addEventListener('keydown',esc)
    window.addEventListener('hashchange',hash)
    document.documentElement.classList.add('lesson-focused')
    const trigger=el.querySelector<HTMLButtonElement>('[data-expand-view]')
    trigger?.focus({preventScroll:true})
    el.scrollTop=0
    const start=location.hash
    return ()=>{
      window.removeEventListener('keydown',esc)
      window.removeEventListener('hashchange',hash)
      document.documentElement.classList.remove('lesson-focused')
      for(const s of siblings)s.inert=false
      if(start===location.hash){
        trigger?.focus({preventScroll:true})
        window.scrollTo({top:offset.current,behavior:'instant'})
      }
    }
  },[large])
  return {ref,large,toggle}
}
type View=Pick<ReturnType<typeof usePresentation>,'toggle'|'large'>
export const PresentationContext=createContext<View|null>(null)
export function ExpandButton({label='专注实验',view}:{label?:string;view?:View}){
  const ctx=useContext(PresentationContext)
  const action=view??ctx
  if(!action)return null
  const title=action.large?'退出专注模式':label
  return <Tip label={title}><button type="button" className="kl-icon" data-expand-view="" aria-label={title}
    aria-pressed={action.large} onClick={action.toggle}>{action.large?<Minimize2 size={20}/>:<Expand size={20}/>}</button></Tip>
}
