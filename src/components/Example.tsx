import {useState} from 'react'
import {Archive,Copy,Download,FileCode2,FileText,WrapText} from 'lucide-react'
import {Prose,Tip} from './Shared'
import {copy,download} from '../store'
import {DropdownMenu,DropdownMenuContent,DropdownMenuItem,DropdownMenuLabel,DropdownMenuSeparator,DropdownMenuTrigger} from './ui/dropdown-menu'
import {explanation,packHref,pythonSource,sampleName,sourceType} from '../samples'
import type {Lesson} from '../model'

const lexer=/(\/\/.*$|#(?!include|define|if|pragma).*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?(?:[UL]*)?)\b|\b(?:for|if|return|do|while|as|break|switch|case|elif|else|in|def|import|from|typedef|struct|const|unsigned|static|long|void|int|char|bool|continue|class|raise|True|False|None|NULL|assert)\b|[a-zA-Z_]\w*(?=\())/g
function Highlight({line}:{line:string}){
  return <>{line.split(lexer).map((part,i)=>{
    if(i%2===0)return part
    const cls=/^(#|\/\/)/.test(part)?'comment':/^['"]/.test(part)?'str':/^[0-9]/.test(part)?'num':'key'
    return <span className={cls} key={i}>{part}</span>
  })}</>
}
export function Example({lesson:l}:{lesson:Lesson}){
  const {example:e}=l
  const filename=sampleName(l.id)
  const py=sourceType(e.lang)==='python'
  const [wrap,set]=useState(true)
  return <div className="lesson-code">
    <div className="snippet">
      <div><FileCode2 size={19}/><strong>{e.lang}</strong>
        <Tip label="自动换行"><button aria-label="自动换行" aria-pressed={wrap} className="kl-icon" onClick={()=>set(!wrap)}><WrapText size={20}/></button></Tip>
        <DropdownMenu>
          <DropdownMenuTrigger className="kl-icon" aria-label="下载示例" title="下载示例"><Download size={18}/></DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={5} collisionPadding={12}>
            <DropdownMenuLabel>第 {l.id} 节</DropdownMenuLabel>
            {py&&<DropdownMenuItem onSelect={()=>download(filename+'.py',pythonSource(l))}><FileCode2/>Python 文件</DropdownMenuItem>}
            <DropdownMenuItem onSelect={()=>download(filename+'.md',explanation(l),'text/markdown')}><FileText/>示例与解读 · Markdown</DropdownMenuItem>
            <DropdownMenuSeparator/>
            <DropdownMenuItem asChild><a href={packHref()} download="kernel-examples.zip"><Archive/>全套示例 · ZIP</a></DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Tip label="复制示例"><button aria-label="复制示例" className="kl-icon" onClick={()=>copy(e.code,'示例已复制')}><Copy size={18}/></button></Tip>
      </div>
      <pre tabIndex={0} data-wrap={wrap}><code>{e.code.split('\n').map((line,i)=><span key={i} className="snippet-line"><Highlight line={line}/>{'\n'}</span>)}</code></pre>
    </div>
    <div><Prose text={e.result}/></div>
  </div>
}
