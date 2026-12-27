import {readFileSync,readdirSync,writeFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('../',import.meta.url))
const load=file=>readFileSync(resolve(root,file),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').replace(/[ \t]+$/gm,'').trim()
const packages=JSON.parse(load('package-lock.json')).packages
const groups=new Map()
function record(name,body){
  if(!body)throw Error('No notice for '+name)
  if(!groups.has(body))groups.set(body,new Set())
  groups.get(body).add(name)
}
record('shadcn/ui',load('scripts/licenses/shadcn.txt'))
for(const [path,pkg] of Object.entries(packages)){
  if(!path||pkg.dev||!existsSync(resolve(root,path))||path.includes('@napi-rs/canvas'))continue
  const name=path.split('node_modules/').at(-1)
  const files=readdirSync(resolve(root,path)).filter(f=>/^(license|licence|notice)(\.md|\.txt)?$/i.test(f))
  const license=name.startsWith('embla-carousel')?load('scripts/licenses/embla.txt'):files.map(f=>load(path+'/'+f)).join('\n\n')
  record(name+' '+pkg.version,license)
}
record('PDF.js OPENJPEG module',load('node_modules/pdfjs-dist/wasm/LICENSE_PDFJS_OPENJPEG'))
record('OpenJPEG decoder',load('node_modules/pdfjs-dist/wasm/LICENSE_OPENJPEG'))
record('Adobe CMaps (PDF.js)',load('node_modules/pdfjs-dist/cmaps/LICENSE'))
const intro=[
  'Third-party notices for Kernel Lab · Linux 7.4',
  'https://github.com/zfw3842415/kernel-lab',
  '',
  'The following licenses cover included components and their runtime dependencies.'
].join('\n')
const sections=[...groups].map(([text,list])=>[...list].sort().join('\n')+'\n\n'+text)
writeFileSync(resolve(root,'THIRD_PARTY_NOTICES.txt'),[intro,...sections].join('\n\n'+'='.repeat(75)+'\n\n')+'\n')
