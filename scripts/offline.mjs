import {embedMusic} from './music.mjs'
import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises'
import {resolve,dirname,relative,isAbsolute,extname,sep} from 'node:path'
import {parseArgs} from 'node:util'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('../',import.meta.url))
const {values:{out,book:input}}=parseArgs({options:{out:{type:'string'},book:{type:'string'}}})
const personal=Boolean(input)
const base=resolve(root,'tmp/standalone')
const online=resolve(root,'dist')
const path=resolve(out||resolve(online,'offline.html'))
function within(parent,file){
  const link=relative(parent,file)
  return !isAbsolute(link)&&link!=='..'&&!link.startsWith('..'+sep)
}
if(personal&&(!out||within(root,path)&&!within(resolve(root,'tmp/offline'),path))){
  throw Error('请把带书的个人版输出到项目目录以外，或使用 tmp/offline 文件夹。')
}
if(!/\.html?$/i.test(extname(path)))throw Error('输出文件必须是 HTML。')
let html=await readFile(resolve(base,'index.html'),'utf8')
const script=/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/i
const style=/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"[^>]*>/i
async function asset(pattern){
  const key=html.match(pattern)?.[1]
  if(!key||!within(base,resolve(base,key)))throw Error('无法匹配构建资源')
  return readFile(resolve(base,key),'utf8')
}
const js=await asset(script),css=await asset(style)
if(/url\((?!"?data:|'?data:|#)/.test(css))throw Error('样式包含外部资源，离线包不完整。')
if(/<\/style\b/i.test(css)||/<!--[\s\S]*<script/i.test(js))throw Error('内联资源含有不安全的 HTML 标记。')
const samples=await readFile(resolve(online,'kernel-examples.zip'))
html=html.replace('</body>',()=>'<script id="sample-archive" type="application/octet-stream">'+samples.toString('base64')+'</script>\n  </body>')
const notice=await readFile(resolve(root,'THIRD_PARTY_NOTICES.txt'),'utf8')
html=html.replace(style,()=>'<style>'+css+'</style>')
  .replace(script,()=>'<meta name="course-edition" content="offline" />\n    <script type="module">'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
  .replace('</body>',()=>'<script type="text/plain" id="third-party-notices">'+notice.replace(/<\/script/gi,'<\\/script')+'</script>\n  </body>')
if(script.test(html.slice(0,html.indexOf('<script type="module">')))||/<link [^>]*\brel="modulepreload"/.test(html))throw Error('存在未嵌入的外部脚本。')
if(personal){
  const bytes=await readFile(resolve(input))
  if(!bytes.subarray(0,1024).includes('%PDF-')||bytes.length>120000000)throw Error('Please supply a PDF file up to 120 MB.')
  html=html.replace('</body>',()=>'<script id="local-book" type="application/octet-stream">'+bytes.toString('base64')+'</script>\n  </body>')
}
if(!personal&&html.includes('id="local-book"'))throw Error('Public download must not contain a PDF.')
await mkdir(dirname(path),{recursive:true})
html=embedMusic(html)
await writeFile(path,html,'utf8')
if(!personal&&!out){
  await copyFile(resolve(root,'THIRD_PARTY_NOTICES.txt'),resolve(online,'THIRD_PARTY_NOTICES.txt'))
  await writeFile(resolve(online,'.nojekyll'),'')
}
console.log((personal?'仅本机个人版':'课程离线版')+' · '+(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB · '+path)
