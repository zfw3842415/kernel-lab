// The home illustration and main navigation are visible before React has loaded.
import {renderToStaticMarkup} from 'react-dom/server'
import {readFileSync,writeFileSync} from 'node:fs'
import {TooltipProvider} from '../src/components/ui/tooltip'
import {Header} from '../src/components/Header'
import {Footer,Wait} from '../src/components/Shared'
import {Home} from '../src/components/Home'

const app=renderToStaticMarkup(<div data-initial-page="home">
  <TooltipProvider>
    <Header route=""/>
    <div hidden id="kernel-start-late" role="status">网络较慢，正在加载交互功能<button type="button">重新载入</button></div>
    <div className="kl-launch"><Wait label="正在打开课程…"/></div>
    <div className="kl-page"><div id="main-content"><Home/></div><Footer/></div>
  </TooltipProvider>
</div>)
for(const name of ['dist/index.html','tmp/standalone/index.html']){
  const marker='<!--kernel-home-->'
  const source=readFileSync(name,'utf8')
  if(!source.includes(marker))throw Error('Missing HTML insertion point')
  const shell=name==='dist/index.html'?app:app.replace(/<a [^>]*href="\.\/offline\.html".*?<\/a>/g,'')
  writeFileSync(name,source.replace(marker,()=>shell))
}
