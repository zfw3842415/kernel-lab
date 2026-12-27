import {lazy,Suspense} from 'react'
import {chapterId} from '../course'
import {Wait} from '../components/Shared'
const Core=lazy(()=>import('./core').then(m=>({default:m.CoreScene})))
const IO=lazy(()=>import('./io').then(m=>({default:m.IOScene})))
const Activity=lazy(()=>import('./activity').then(m=>({default:m.ActivityScene})))
const Platform=lazy(()=>import('./platform').then(m=>({default:m.PlatformScene})))
export function Scene({id}:{id:string}){
  const n=Number(chapterId(id))
  const Model=n<=5?Core:n<=12?IO:n<=17||n===19?Activity:Platform
  return <Suspense fallback={<Wait label="正在载入演示…"/>}><Model id={id} key={id}/></Suspense>
}
