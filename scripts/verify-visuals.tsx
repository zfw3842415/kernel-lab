import {build} from 'esbuild'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {traceFiles,projectArchive} from './trace'

const out=resolve('tmp/render-course.mjs')
mkdirSync(resolve('tmp'),{recursive:true})
await build({
  entryPoints:['scripts/render-course.tsx'],outfile:out,
  platform:'node',format:'esm',target:'node22',logLevel:'error',
  bundle:true,packages:'external',loader:{'.css':'empty'},
  plugins:[{name:'example-import',setup(api){
    api.onResolve({filter:/^virtual:kernel-trace-example$/},args=>({namespace:'example',path:args.path}))
    api.onLoad({filter:/.*/,namespace:'example'},()=>{
      const files=traceFiles()
      return {contents:'export const files='+JSON.stringify(files)+';export const zip="data:application/zip;base64,'+projectArchive(files).toString('base64')+'"'}
    })
  }}],
})
await import(pathToFileURL(out).href)
