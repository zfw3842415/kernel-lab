import {checkMusic,musicFiles} from './music.mjs'
import {readFileSync,readdirSync,statSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {gzipSync} from 'node:zlib'

const audioBytes=checkMusic()
const root=fileURLToPath(new URL('../',import.meta.url))
const checks=[
  /\bgithub_pat_[A-Za-z0-9_]{20,}/,
  /\bgh[porsu]_[A-Za-z0-9]{32,}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /https:\/\/[^\/\s:@]+:[^\/\s@]+@github\.com/i,
  /[a-z]:[\\/]+Users[\\/]+[^\\/]+[\\/]+(?:Downloads|Desktop|Documents)/i,
  /(?:z-library\.sk|z-lib\.sk|1lib\.sk)/i,
  /\bJVBERi0[A-Za-z0-9+/=]{20}/,
  /<script\s+id="local-book"[^>]*>[\w+/=]{100,}/i
]
function audit(name,buffer){
  if(buffer.subarray(0,5).toString()==='%PDF-'||checks.some(pattern=>pattern.test(buffer.toString('utf8'))))throw Error('Unexpected private content in '+name)
}
const index=execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean)
if(!index.includes('src/App.tsx')||!index.includes('src/course.ts'))throw Error('Stage the project files in the source repository before checking.')
for(const file of ['README.md','SOURCES.md','COURSE.md','examples/trace-lab/cold.csv','examples/trace-lab/read_time.c','scripts/verify-visuals.tsx']){
  if(!index.includes(file))throw Error('Missing source file '+file)
}
for(const file of index){
  if(/^(?:tmp|\.cache|\.openai|\.sites-runtime|node_modules|dist|\.env)(?:\/|\.|$)/.test(file)||/\.(?:pdf|pem|zip|log|key|bak|tmp|local)$/i.test(file))throw Error('Unexpected source file '+file)
  const data=readFileSync(resolve(root,file))
  const item=execFileSync('git',['show',':'+file],{cwd:root,maxBuffer:4_000_000})
  if(!data.equals(item))throw Error('Staged copy differs from checked file '+file)
  if(data.length>2000000)throw Error('Unexpected large source file '+file)
  audit(file,data)
}
const dist=resolve(root,'dist')
const output=readdirSync(dist,{recursive:true}).map(String).map(f=>f.replaceAll('\\','/')).filter(f=>statSync(resolve(dist,f)).isFile())
const required=[...musicFiles,'.nojekyll','index.html','offline.html','kernel-examples.zip','THIRD_PARTY_NOTICES.txt']
for(const file of required)if(!output.includes(file))throw Error('Missing '+file)
for(const file of output){
  if(!required.includes(file)&&!/^assets\/[\w.-]+\.(js|css|woff2)$/.test(file))throw Error('Unexpected Pages asset '+file)
  const data=readFileSync(resolve(dist,file))
  if(data.length>(file==="offline.html"?9500000+audioBytes:5500000))throw Error('Check size of '+file)
  audit(file,data)
}
for(const file of ['index.html','offline.html']){
  const body=readFileSync(resolve(dist,file),'utf8')
  for(const marker of ['https://github.com/zfw3842415/kernel-lab','id="kl-heading"','class="machine-view"','data-initial-page="home"','id="root"']){
    if(!body.includes(marker))throw Error('Missing '+marker+' in '+file)
  }
  if(body.includes('id="local-book"'))throw Error('Unexpected personal edition')
  if(file==='offline.html'){
    for(const marker of ['data:application/wasm;base64,AGFzbQE','data:application/zip;base64,UEs','id="third-party-notices"','name="course-edition" content="offline"']){
      if(!body.includes(marker))throw Error('Missing embedded asset '+marker)
    }
    const releases=readFileSync(resolve(root,'src/site.ts'),'utf8')
    for(const [,version] of releases.matchAll(/version:'([0-9.]+)'/g)){
      if(!body.includes(version))throw Error('Missing release '+version)
    }
    if(/<script type="module"[^>]*\bsrc=/.test(body)||body.includes('<link rel="stylesheet"'))throw Error('Offline HTML still refers to external assets')
  }else{
    const refs=Array.from(body.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g),m=>m[1])
    if(refs.length<2)throw Error('Expected relative CSS and JS URLs')
    for(const asset of refs)if(!output.includes(asset))throw Error('Missing asset '+asset)
    const hints=body.match(/const files=(\[[^\]]+\]),pages=(\{[^}]+\}),seen=new Set\(\)/)
    if(!hints||!body.includes('id="kernel-start-late"'))throw Error('The direct link bootstrap is missing')
    const files=JSON.parse(hints[1]),pages=JSON.parse(hints[2])
    for(const name of ['book','lesson','course','review','practice','lab','me','versions','source']){
      if(!pages[name]?.length)throw Error('Missing initial chunk for '+name)
      for(const n of pages[name]){
        if(!output.includes(files[n]))throw Error('Missing preload for '+name)
        if(/^assets\/(decoder|pdf|motion)-/.test(files[n]))throw Error('Decoder or animation on the critical path')
      }
    }
    const zipped=asset=>gzipSync(readFileSync(resolve(dist,asset))).length
    const extra=name=>pages[name].reduce((n,i)=>n+zipped(files[i]),0)
    const startup=refs.reduce((n,file)=>n+zipped(file),zipped('index.html'))
    console.log('Gzipped HTML, JS and CSS: '+startup+' B, additional modules for the catalog: '+extra('course')+' B and reader UI: '+extra('book')+' B.')
    if(startup>305000||extra('course')>45000||extra('book')>45000)throw Error('Check the initial module graph, defer full lessons and PDF decoding')
    if(output.filter(asset=>asset.endsWith('.woff2')).reduce((n,file)=>n+statSync(resolve(dist,file)).size,0)>95000)throw Error('Unexpected font weight or width tables')
  }
}
console.log('Checked '+index.length+' source files and '+output.length+' static release files.')
console.log(output.sort().join('\n'))
