import {scenes} from './scenes'
import './style.css'

export function ActivityScene({id}:{id:string}){
  const Scene=scenes[id]
  return Scene?<Scene key={id}/>:null
}
