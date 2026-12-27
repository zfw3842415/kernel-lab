import type {Reading} from '../model'
import {lines} from '../locations'
import {kernel} from '../site'
import {activity} from './activity'
import {core} from './core'
import {io} from './io'
import {platform} from './platform'
export const readings:Record<string,Reading>={...core,...io,...activity,...platform}
export const hrefFor=(p:string,n:number)=>kernel.blobs+p+'#L'+n
export const fileUrl=(id:string,p:string)=>hrefFor(p,lines[id])
