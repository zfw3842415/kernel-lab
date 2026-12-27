/** Compare every public source anchor with an unpacked, unmodified kernel source tree. */
import {readFileSync,statSync} from 'node:fs'
import {resolve} from 'node:path'
import {lessons} from '../src/content/data'
import {readings} from '../src/reading'
import {lines} from '../src/locations'
import {kernel} from '../src/site'
import {labs} from '../src/labs'

const base=process.argv[2]
if(!base)throw Error('Usage: npm run check:tree -- /path/to/linux-'+kernel.version)
const files=new Map<string,string[]>()
const errors:string[]=[]
const referenced=new Set<string>()
function read(p:string){
  if(!p||p.includes('..')||p.startsWith('/')||p.includes('\\')||p.includes(':'))throw Error('Invalid source path '+p)
  if(!files.has(p))files.set(p,readFileSync(resolve(base,p),'utf8').split(/\r?\n/))
  return files.get(p)!
}
const meta=(key:string)=>read('Makefile').find(l=>l.startsWith(key+' ='))?.split('=')[1].trim()
const tag='v'+[meta('VERSION'),meta('PATCHLEVEL'),...(meta('SUBLEVEL')==='0'?[]:[meta('SUBLEVEL')])].join('.')+meta('EXTRAVERSION')
if(tag!==kernel.tag)throw Error('Expected '+kernel.tag+' but the Makefile identifies '+tag)
function line(id:string,path:string,n:number,token:string){
  try{
    const actual=read(path)[n-1]
    if(!token.trim()||!actual?.includes(token))errors.push(`${id} ${path}:${n} expected “${token}”, found “${actual?.trim()}”`)
  }catch(e){errors.push(id+' '+String(e))}
}
const history=new Set<string>()
function checkUrl(url:string,label:string){
  const u=new URL(url)
  if(u.protocol!=='https:')errors.push('Expected https '+url)
  if(u.hostname!=='github.com'||!u.pathname.startsWith('/torvalds/linux/'))return
  const [, , ,section,t,...rest]=u.pathname.split('/')
  // Historical references must be explicitly identified as such in the UI.
  if((section==='blob'&&t==='v'+kernel.original&&label.includes('历史'))||
    (section==='commit'&&/^[a-f0-9]{40}$/.test(t)&&label.includes('提交'))){
    history.add(url)
    return
  }
  const p=decodeURIComponent(rest.join('/'))
  if(!['tree','blob'].includes(section)||t!==tag||p.includes('..')||p.startsWith('/')){
    errors.push('Expected a Linux '+tag+' path: '+url)
    return
  }
  try{
    if(section==='blob'&&!statSync(resolve(base,p)).isFile())throw Error('Expected file')
    if(section==='tree'&&!statSync(resolve(base,p)).isDirectory())throw Error('Expected directory')
    const n=Number(u.hash.match(/^#L(\d+)/)?.[1]||0)
    if(n&&read(p).length<n)throw Error('Line outside source file')
    referenced.add(p)
  }catch(e){errors.push(String(e)+' '+url)}
}
let count=0
for(const lesson of lessons){
  const {id,source:[path,symbol]}=lesson
  line(id,path,lines[id],symbol)
  for(const [file,n,token] of readings[id].stops){
    line(id,file,n,token)
    count++
  }
  for(const [label,url] of lesson.refs)checkUrl(url,label)
}
for(const lab of labs)for(const [label,url] of lab.links)checkUrl(url,label)
if(errors.length)throw Error(errors.length+' invalid references\n'+errors.join('\n'))
console.log(`Linux ${tag} • ${lessons.length} entry points and ${count} reading stops checked. ${referenced.size} distinct kernel paths in external references. Unverified against this tree: ${history.size} historical URLs.`)
