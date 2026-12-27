import {readFileSync,writeFileSync} from 'node:fs'
import {lessons} from '../src/content/data'
import {explanation,sampleName,sourceType,pythonSource} from '../src/samples'
import {kernel,origin} from '../src/site'
import {archive} from './trace'

const py=lessons.filter(l=>sourceType(l.example.lang)==='python')
const files:Record<string,string>={}
const index=['# Kernel Lab · 课程示例','',
  '[课程首页]('+origin+') · [项目与参考资料](https://github.com/zfw3842415/kernel-lab)','',
  '本包有 '+lessons.length+' 份示例解读和 '+py.length+' 个 Python 文件，对照 Linux '+kernel.tag+'。','',
  '每份 Markdown 都附上示例、预期结果、版本差异和对应课程链接。Shell 命令、内核片段和推演材料请结合文中的条件阅读。','',
  'Python 示例面向 Linux 和 Python 3.10 或更新版本，只使用标准库。建议先看对应解读，再以普通用户身份单独运行，例如 `python3 python/kernel-2-6.py`。部分示例使用 Linux 专有接口、本机 /proc 或 /dev、临时文件、扩展属性、管道、派生进程或本地套接字，结果与系统、文件系统及配置有关。','',
  '本包不安装工具，不会自动运行示例。','',
  '项目作者 George · @zfw3842415','',
]
for(const l of lessons){
  const name=sampleName(l.id)
  const md='guide/'+name+'.md',script='python/'+name+'.py'
  files[md]=explanation(l)
  if(py.includes(l))files[script]=pythonSource(l)
  index.push('- ['+l.id+' '+l.example.label+']('+md+')'+(files[script]?' · [Python]('+script+')':''))
}
files['README.md']=index.join('\n')+'\n'
const zip=archive('kernel-examples',files)
const path='dist/kernel-examples.zip'
if(process.argv.includes('--check')){
  if(!readFileSync(path).equals(zip))throw Error('Rebuild the course examples before releasing.')
  const html=readFileSync('dist/offline.html','utf8')
  const payload=html.match(/<script id="sample-archive"[^>]*>([A-Za-z0-9+/=]+)<\/script>/)?.[1]
  if(!payload||!Buffer.from(payload,'base64').equals(zip))throw Error('Offline edition is missing the full set of examples.')
}else writeFileSync(path,zip)
console.log(lessons.length+' example guides and '+py.length+' Python files · '+zip.length+' bytes')
