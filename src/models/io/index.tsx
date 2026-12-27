import { ioScenes } from './registry'
import './style.css'

export function IOScene({id}:{id:string}){
  const Scene=Object.hasOwn(ioScenes,id)?ioScenes[id]:null
  return Scene?<Scene key={id}/>:null
}
