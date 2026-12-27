import type {PDFDocumentProxy} from 'pdfjs-dist/legacy/build/pdf.mjs'
import {deferOpen, Volume} from './volume'

// Opening the chapter list must not download a PDF runtime or character maps.
// Both the upload and the embedded edition go through the same deferred job.
export function embeddedBook(){
  return document.getElementById('local-book')
}

export const volume=new Volume<PDFDocumentProxy>(
  (bytes,crash)=>deferOpen(async()=> (await import('./decoder')).open,bytes,crash),
  ()=>embeddedBook()?.textContent??null
)
