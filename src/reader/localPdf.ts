import { getDocument, PDFWorker, type PDFDocumentProxy } from 'pdfjs-dist/legacy/build/pdf.mjs'
import workerText from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?raw'
import jpeg from 'pdfjs-dist/wasm/openjpeg.wasm?url&inline'
import gb from 'pdfjs-dist/cmaps/UniGB-UCS2-H.bcmap?url&inline'
import gbk from 'pdfjs-dist/cmaps/GBK-EUC-H.bcmap?url&inline'
import gbUnicode from 'pdfjs-dist/cmaps/Adobe-GB1-UCS2.bcmap?url&inline'
import { decodePayload, Volume, type Job } from './volume'

// Use the same decoder under HTTPS and file://. No document URL, CDN worker,
// external CMaps, scripting layer, or interactive annotations are needed.
const assets = new Map([
  ['wasmUrl/openjpeg.wasm', jpeg],
  ['cMapUrl/UniGB-UCS2-H.bcmap', gb],
  ['cMapUrl/GBK-EUC-H.bcmap', gbk],
  ['cMapUrl/Adobe-GB1-UCS2.bcmap', gbUnicode],
])

class InlineAssets {
  async fetch({ kind, filename }: { kind: string; filename: string }) {
    const url = assets.get(kind + '/' + filename)
    if (!url?.startsWith('data:')) throw new Error('此版本的 PDF 需要额外的解码资源。')
    return decodePayload(url.slice(url.indexOf(',') + 1))
  }
}

function open(bytes: Uint8Array, crash: () => void): Job<PDFDocumentProxy> {
  const url = URL.createObjectURL(new Blob([workerText], { type: 'text/javascript' }))
  const revoke = () => URL.revokeObjectURL(url)
  let port: Worker | undefined
  let worker: PDFWorker | undefined
  let closed = false
  const terminate = () => {
    if (closed) return
    closed = true
    revoke()
    worker?.destroy()
    port?.terminate()
  }
  try {
    port = new Worker(url, { type: 'module' })
    port.addEventListener('message', revoke, { once: true })
    port.addEventListener('error', crash, { once: true })
    worker = PDFWorker.create({ port })
    const task = getDocument({
      data: bytes, worker, useWorkerFetch: false, useWasm: true, BinaryDataFactory: InlineAssets,
      disableFontFace: true, useSystemFonts: true, enableXfa: false, stopAtErrors: true,
      maxImageSize: 40_000_000, isImageDecoderSupported: false,
    })
    // A worker discarded before acknowledging getDocument can leave the
    // loading promise pending. Resolve our own cancellation branch as well.
    let cancel!: () => void
    const cancelled = new Promise<null>(resolve => { cancel = () => resolve(null) })
    return {
      ready: Promise.race([task.promise, cancelled]),
      dispose: () => {
        cancel()
        port?.removeEventListener('error', crash)
        const timeout = window.setTimeout(terminate, 1000)
        void task.destroy().catch(() => {}).finally(() => {
          window.clearTimeout(timeout)
          terminate()
        })
      },
    }
  } catch (error) {
    terminate()
    throw error
  }
}

export function embeddedBook() {
  return document.getElementById('local-book')
}

export const volume = new Volume(open, () => embeddedBook()?.textContent ?? null)
