import type {PDFDocumentProxy,PDFPageProxy,RenderTask} from 'pdfjs-dist/legacy/build/pdf.mjs'
import {norm} from './navigation'
type TextRun={value:string;x:number;y:number;width:number;height:number}
export type PageBody={chunks:TextRun[];plain:string}
export type Rect={x:number;y:number;width:number;height:number}
const strings=new WeakMap<PDFDocumentProxy,Map<number,string>>()
function cache(pdf:PDFDocumentProxy){
  if(!strings.has(pdf))strings.set(pdf,new Map())
  return strings.get(pdf)!
}

/** Derive a text layer from the locally selected page. Nothing is persisted or sent. */
async function original(page:PDFPageProxy):Promise<PageBody>{
  const content=await page.getTextContent()
  const view=page.getViewport({scale:1})
  const chunks:TextRun[]=[]
  let plain='',last:number|undefined
  for(const t of content.items){
    if(!('str' in t)||!t.str)continue
    const [x,y]=view.convertToViewportPoint(t.transform[4],t.transform[5])
    if(last!==undefined&&Math.abs(last-y)>3.5&&!plain.endsWith('\n'))plain+='\n'
    chunks.push({value:t.str,x:x/view.width,y:(y-t.height*.88)/view.height,width:t.width/view.width,height:t.height*1.17/view.height})
    plain+=t.str+(t.hasEOL?'\n':'')
    last=y
  }
  return {chunks,plain}
}
export function highlights(body:PageBody,term:string){
  const needle=norm(term)
  if(!needle)return []
  const boxes:Rect[]=[]
  const words=body.chunks.map(t=>norm(t.value)),text=words.join('')
  let i=text.indexOf(needle),offset=0
  if(i<0)return []
  for(let j=0;j<body.chunks.length;j++){
    const t=body.chunks[j],size=words[j].length
    if(!size)continue
    // The search index ignores whitespace, but the overlay is proportional to
    // the original PDF text run. Keep spaces when mapping back to coordinates.
    const raw=t.value.normalize('NFKC').toLowerCase()
    const indices:number[]=[]
    for(let k=0;k<raw.length;k++)if(!/\s/.test(raw[k]))indices.push(k)
    const finish=offset+size
    for(;i>=0&&i<finish&&boxes.length<300;){
      const start=Math.max(0,i-offset),end=Math.min(size,i+needle.length-offset)
      if(end>start){
        const left=indices[start],right=indices[end-1]+1
        boxes.push({x:t.x+left*t.width/raw.length,y:t.y,width:t.width*(right-left)/raw.length,height:t.height})
      }
      if(i+needle.length>finish)break
      i=text.indexOf(needle,i+needle.length)
    }
    offset=finish
    if(i<0||boxes.length>=300)break
  }
  return boxes
}
export function paintPage(pdf:PDFDocumentProxy,n:number,canvas:HTMLCanvasElement){
  let cancelled=false
  let task:RenderTask|undefined
  const draw=async()=>{
    const {AnnotationMode}=await import('pdfjs-dist/legacy/build/pdf.mjs')
    if(cancelled)return
    const page=await pdf.getPage(n)
    try{
      if(cancelled)return
      const unscaled=page.getViewport({scale:1})
      const scale=Math.min(2000/unscaled.width,3150/unscaled.height)
      const viewport=page.getViewport({scale})
      canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height)
      task=page.render({canvas,viewport,annotationMode:AnnotationMode.DISABLE})
      await task.promise
      if(cancelled)return
      const text=await original(page).catch(()=>({plain:'',chunks:[]}))
      if(text.plain)cache(pdf).set(n,text.plain)
      return {ratio:viewport.width/viewport.height,text}
    }finally{page.cleanup()}
  }
  return {ready:draw(),cancel:()=>{cancelled=true;task?.cancel()}}
}
export type Hit={page:number;before:string;match:string;after:string}
export function hit(text:string,page:number,word:string):Hit|null{
  const s=text.normalize('NFKC').replace(/\s/g,'')
  const idx=s.toLowerCase().indexOf(word)
  if(idx===-1)return null
  return {page,before:(idx>17?'…':'')+s.slice(Math.max(0,idx-17),idx),match:s.slice(idx,idx+word.length),
    after:s.slice(idx+word.length,idx+word.length+31)+(s.length>idx+word.length+31?'…':'')}
}
export async function scan(pdf:PDFDocumentProxy,query:string,signal:AbortSignal,onUpdate:(pages:number,hits:Hit[],missed:number)=>void){
  const word=norm(query)
  if(!word)return
  const table=cache(pdf)
  const hits:Hit[]=[]
  let missed=0
  for(let page=1;page<=pdf.numPages;page++){
    if(signal.aborted)return
    let text=table.get(page)
    if(text===undefined){
      let sheet:PDFPageProxy|undefined
      try{
        sheet=await pdf.getPage(page)
        if(signal.aborted)return
        const content=await sheet.getTextContent()
        text=content.items.map(t=>'str'in t?t.str:'').join('')
        table.set(page,text)
      }catch{missed++}
      finally{sheet?.cleanup()}
    }
    if(signal.aborted)return
    if(text){const match=hit(text,page,word);if(match)hits.push(match)}
    if(page%25===0||page===pdf.numPages){
      onUpdate(page,[...hits],missed)
      if(page%100===0)await new Promise(resolve=>setTimeout(resolve,0))
    }
  }
}
