import {book} from '../site'

const MAX_BYTES = 120_000_000
const BLOCK = 256 * 1024
export class VolumeError extends Error {}

export type FileInput = Pick<File, 'name' | 'size' | 'arrayBuffer'>
export type Job<T> = { ready: Promise<T | null>; dispose: () => void }
type Open<T> = (data:Uint8Array, crash:()=>void) => Job<T>

// A late decoder download must never start a Worker for a deselected document.
// Cancelling also settles Volume.attach immediately, even if the network hangs.
export function deferOpen<T>(load:()=>Promise<Open<T>>,data:Uint8Array,crash:()=>void): Job<T> {
  let active:Job<T> | undefined
  let release!:()=>void
  let bytes:Uint8Array | undefined=data
  const abort=new Promise<null>(done=>{release=()=>done(null)})
  const work=load().then(open=>{
    if(!bytes)return null
    active=open(bytes,crash)
    return active.ready
  },()=>{
    throw new VolumeError('阅读器组件未加载成功。请检查网络，刷新后再选书，或使用课程离线版。')
  })
  return {
    ready:Promise.race([work,abort]),
    dispose(){
      if(!bytes)return
      bytes=undefined
      release()
      active?.dispose()
      active=undefined
    },
  }
}

export type Snapshot<T> = {
  pdf: T | null
  origin: 'file' | 'embedded' | null
  checked: boolean
  opening: boolean
  progress: number
  error: string
}

function blank<T>(): Snapshot<T> {
  return { pdf: null, origin: null, checked: false, opening: false, progress: 0, error: '' }
}

function byteLength(text: string) {
  if (!text.length || text.length % 4) throw new VolumeError('内置 PDF 数据不完整，请重新选择本机文件。')
  const length = text.length / 4 * 3 - (text.endsWith('==') ? 2 : text.endsWith('=') ? 1 : 0)
  if (length > MAX_BYTES) throw new VolumeError('PDF 不能超过 120 MB。')
  return length
}

function decodeBlock(text: string, out: Uint8Array, start: number) {
  const chunk = text.slice(start, start + BLOCK)
  const offset = start / 4 * 3
  const view = out.subarray(offset) as Uint8Array & { setFromBase64?: (s: string) => unknown }
  if (typeof view.setFromBase64 === 'function') view.setFromBase64(chunk)
  else {
    const binary = atob(chunk)
    for (let i = 0; i < binary.length; i++) view[i] = binary.charCodeAt(i)
  }
}

// Keep block boundaries aligned to base64 quartets and never allocate a
// binary string the size of the book. Yield often enough to allow switching.
export async function decodePayload(
  encoded: string,
  cancelled = () => false,
  update: (fraction: number) => void = () => {},
) {
  const text = encoded.trim()
  const bytes = new Uint8Array(byteLength(text))
  for (let start = 0; start < text.length; start += BLOCK) {
    if (cancelled()) return null
    decodeBlock(text, bytes, start)
    if ((start + BLOCK) % (24 * BLOCK) === 0) {
      update((start + BLOCK) / text.length)
      await new Promise<void>(resolve => setTimeout(resolve, 0))
    }
  }
  return cancelled() ? null : bytes
}

function checkHeader(bytes: Uint8Array) {
  if (bytes.length > MAX_BYTES) throw new VolumeError('PDF 不能超过 120 MB。')
  if (!new TextDecoder().decode(bytes.subarray(0, 1024)).includes('%PDF-')) {
    throw new VolumeError('没有找到 PDF 文件头，请选择完整的原书 PDF。')
  }
}

function checkLength(count:number) {
  if (count !== book.count) throw new VolumeError('当前文件有 ' + count + ' 页。本课程的目录按《' + book.title + '》的 ' + book.count + ' 页版本编排，请重新选择。')
}

// Keep only the selected File handle across route changes. The decoded book,
// its page cache and its Worker are released when the last reader leaves.
export class Volume<T extends { numPages: number }> {
  private state = blank<T>()
  private generation = 0
  private readers = 0
  private source?: FileInput
  private current?: Job<T>
  private pending?: Job<T>
  private listeners = new Set<() => void>()

  constructor(
    private open: Open<T>,
    private embedded: () => string | null,
  ) {}

  snapshot = () => this.state

  subscribe = (notify: () => void) => {
    this.listeners.add(notify)
    return () => { this.listeners.delete(notify) }
  }

  private publish(change: Partial<Snapshot<T>>) {
    this.state = { ...this.state, ...change }
    this.listeners.forEach(fn => fn())
  }

  mount = () => {
    this.readers++
    if (!this.state.checked && !this.state.opening) void this.attach(this.source)
    return () => {
      this.readers--
      // A StrictMode remount or a same-book deep link can reuse the same job.
      queueMicrotask(() => {
        if (this.readers) return
        this.generation++
        this.pending?.dispose()
        this.current?.dispose()
        this.pending = this.current = undefined
        this.state = blank<T>()
      })
    }
  }

  detach = () => {
    this.generation++
    this.source = undefined
    this.pending?.dispose()
    this.current?.dispose()
    this.pending = this.current = undefined
    this.publish({...blank<T>(),checked:true})
  }

  clearError = () => { if (this.state.error) this.publish({ error: '' }) }

  cancel = () => {
    if (!this.state.opening) return
    this.generation++
    this.pending?.dispose()
    this.pending = undefined
    this.publish({ opening: false, progress: 0, checked: true })
  }

  private crash(job: Job<T>) {
    const error = '阅读器进程意外停止，请重新选择原书。'
    if (job === this.pending) {
      this.cancel()
      this.publish({ error })
    } else if (job === this.current) {
      this.current = undefined
      job.dispose()
      this.publish({ pdf: null, origin: null, error })
    }
  }

  async attach(file?: FileInput) {
    const id = ++this.generation
    const stale = () => id !== this.generation
    this.pending?.dispose()
    this.pending = undefined
    this.publish({ opening: true, error: '', progress: 0 })
    try {
      let bytes: Uint8Array | null
      if (file) {
        if (!/\.pdf$/i.test(file.name)) throw new VolumeError('请选择扩展名为 .pdf 的文件。')
        if (file.size > MAX_BYTES) throw new VolumeError('PDF 不能超过 120 MB。')
        bytes = new Uint8Array(await file.arrayBuffer())
      } else {
        const payload = this.embedded()
        if (!payload) {
          this.publish({ opening: false, checked: true })
          return
        }
        bytes = await decodePayload(payload, stale, fraction => this.publish({ progress: Math.floor(fraction * 100) }))
      }
      if (stale() || !bytes) return
      checkHeader(bytes)
      const job = this.open(bytes, () => this.crash(job))
      this.pending = job
      const pdf = await job.ready
      if (stale()) return
      if (!pdf) throw new VolumeError('未能打开该文件，请重新选择 PDF。')
      checkLength(pdf.numPages)
      const previous = this.current
      this.current = job
      this.pending = undefined
      this.source = file
      this.publish({ pdf, origin: file ? 'file' : 'embedded', opening: false, checked: true, error: '', progress: 100 })
      previous?.dispose()
    } catch (error) {
      if (stale()) return
      this.pending?.dispose()
      this.pending = undefined
      this.publish({
        opening: false, checked: true,
        error: error instanceof VolumeError ? error.message : '无法打开这份 PDF。请确认文件完整、未加密，并允许浏览器运行本地阅读器。',
      })
    }
  }
}
