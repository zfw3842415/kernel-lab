import tracks from '../reading-tracks.json'

export { tracks }
type Track = (typeof tracks)[number]
export type Minutes = 0 | 15 | 30 | 60
type PlayerState = {
  track: string
  status: 'idle' | 'loading' | 'playing' | 'paused' | 'error'
  volume: number
  muted: boolean
  minutes: Minutes
  deadline: number
  message: string
}

const defaults: PlayerState = {
  track: tracks[0].id, status: 'idle', volume: 28, muted: false,
  minutes: 0, deadline: 0, message: '',
}
const prefsKey = 'cs-labs.reading-music.v1'
const ownerKey = prefsKey+'.active'
const positionKey = prefsKey+'.position'
const needsTap = '浏览器已暂停音频，请点曲名继续'
const clamp = (v: number) => Math.min(100,Math.max(0,Math.round(v)))

async function loadTrack(track: Track, signal: AbortSignal) {
  const embedded = document.getElementById('music-'+track.id)
  if (embedded) {
    const binary = atob(embedded.textContent || '')
    const bytes = new Uint8Array(binary.length)
    for (let i=0; i<binary.length; i++) bytes[i] = binary.charCodeAt(i)
    return bytes.buffer
  }
  const file = track.id+'-'+track.sha256.slice(0,8)+'.mp3'
  const response = await fetch(new URL('./assets/'+file,document.baseURI), {signal})
  if (!response.ok) throw new Error('Unavailable soundtrack')
  return response.arrayBuffer()
}

// One instance per document, including pages with separate cover and lesson roots.
export class ReadingPlayer {
  private state = defaults
  private listeners = new Set<() => void>()
  private context?: AudioContext
  private buffered?: { id: string, audio: AudioBuffer }
  private channel?: { source: AudioBufferSourceNode, gain: GainNode, started: number }
  private offset = 0
  private pending?: AbortController
  private alarm?: number
  private rest?: number
  private mounted = false
  private broadcast?: BroadcastChannel

  snapshot = () => this.state
  serverSnapshot = () => defaults
  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    if (!this.mounted && typeof window !== 'undefined') this.mount()
    return () => { this.listeners.delete(listener) }
  }
  private change(patch: Partial<PlayerState>) {
    this.state = {...this.state,...patch}
    this.listeners.forEach(notify => notify())
  }
  private mount() {
    this.mounted = true
    try {
      const p = JSON.parse(localStorage.getItem(prefsKey) || '{}')
      const selected = tracks.find(t=>t.id===p.track)
      const volume = Number.isFinite(p.volume) ? clamp(p.volume) : defaults.volume
      this.change({track: selected?.id || defaults.track, volume, muted: p.muted===true})
    } catch { /* The player is usable with storage disabled. */ }
    try {
      const data = JSON.parse(sessionStorage.getItem(positionKey) || '{}')
      if (data.track===this.state.track && Number.isFinite(data.offset) && data.offset>0) {
        this.offset = data.offset
        this.change({status:'paused'})
      }
    } catch { /* A fresh tab starts silently. */ }
    // A different tab only takes over after the listener actually starts a track.
    const yieldPlayback = () => {
      if (this.channel || this.pending) this.pause('已在另一个标签页播放')
    }
    try {
      this.broadcast = new BroadcastChannel(ownerKey)
      this.broadcast.onmessage = yieldPlayback
    } catch {
      window.addEventListener('storage', event => {
        if (event.key===ownerKey && event.newValue) yieldPlayback()
      })
    }
    window.addEventListener('storage', event => {
      if (event.key!==prefsKey || !event.newValue || this.channel || this.pending) return
      try {
        const p = JSON.parse(event.newValue)
        if (Number.isFinite(p.volume)) this.change({volume:clamp(p.volume),muted:p.muted===true})
      } catch { /* Ignore an incomplete update. */ }
    })
    window.addEventListener('pagehide', () => {
      if (this.channel || this.pending) this.pause('',true)
      this.setTimer(0)
      this.buffered = undefined
      const ctx = this.context
      this.context = undefined
      if (ctx) void ctx.close().catch(()=>{})
    })
    document.addEventListener('visibilitychange', () => {
      if (this.state.deadline && Date.now()>=this.state.deadline) this.expire()
    })
  }
  private save() {
    const {track,volume,muted} = this.state
    try { localStorage.setItem(prefsKey,JSON.stringify({track,volume,muted})) } catch { /* private mode */ }
  }
  private savePosition() {
    try {
      sessionStorage.setItem(positionKey,JSON.stringify({track:this.state.track,offset:this.offset}))
    } catch { /* private mode */ }
  }
  get position() {
    const ch = this.channel
    if (!ch || !this.context || !ch.source.buffer) return this.offset
    return (this.context.currentTime - ch.started) % ch.source.buffer.duration
  }
  private stop(now = false) {
    this.pending?.abort()
    this.pending = undefined
    const ch = this.channel
    if (ch && this.context) {
      this.offset = this.position
      const t = this.context.currentTime
      const value = ch.gain.gain
      const level = value.value
      value.cancelScheduledValues(t)
      value.setValueAtTime(level,t)
      value.linearRampToValueAtTime(0,t+(now ? 0 : .18))
      ch.source.stop(t+(now ? 0 : .19))
      this.channel = undefined
    }
  }
  private idle() {
    window.clearTimeout(this.rest)
    this.rest = window.setTimeout(() => {
      if (!this.channel && !this.pending) void this.context?.suspend().catch(()=>{})
    },300)
  }
  pause(message='',now=false) {
    this.stop(now)
    this.idle()
    this.change({status:'paused',message})
    this.savePosition()
  }
  toggle(id: string) {
    if (id===this.state.track && (this.channel || this.pending)) {
      this.pause()
      return
    }
    const track = tracks.find(t=>t.id===id)
    if (track) void this.start(track)
  }
  private async start(track: Track) {
    window.clearTimeout(this.rest)
    this.stop()
    if (track.id !== this.state.track) this.offset = 0
    const job = new AbortController()
    this.pending = job
    this.change({track:track.id,status:'loading',message:''})
    const timeout = window.setTimeout(() => {
      if (job !== this.pending) return
      this.pause()
      this.change({status:'error',message:'载入超时，点曲名重试'})
    },20000)
    let permission: number | undefined
    try {
      // resume() must start synchronously in the user's click on mobile Safari.
      const ctx = this.context ??= new AudioContext()
      ctx.onstatechange = () => {
        if (this.context===ctx && this.channel && ctx.state!=='running')
          this.pause('播放已中断，点曲名继续',true)
      }
      const ready = ctx.resume()
      permission = window.setTimeout(() => {
        if (job !== this.pending || ctx.state==='running') return
        this.pause(needsTap)
      },1800)
      const clip = this.buffered?.id===track.id ? this.buffered.audio :
        loadTrack(track,job.signal).then(bytes => {
          if (job.signal.aborted) throw new Error('Cancelled')
          return ctx.decodeAudioData(bytes)
        })
      const [,audio] = await Promise.all([ready,clip])
      if (job !== this.pending) return
      if (this.state.deadline && Date.now()>=this.state.deadline) { this.expire(); return }
      if (ctx.state!=='running') throw new Error('Suspended playback')
      this.buffered = {id:track.id,audio}
      const source = ctx.createBufferSource()
      const gain = ctx.createGain()
      gain.gain.value = 0
      source.buffer = audio
      source.loop = true
      source.connect(gain).connect(ctx.destination)
      source.onended = () => { source.disconnect(); gain.disconnect() }
      this.offset %= audio.duration
      source.start(0,this.offset)
      this.channel = {source,gain,started:ctx.currentTime-this.offset}
      this.pending = undefined
      this.change({status:'playing'})
      if (this.state.minutes && !this.state.deadline) this.setTimer(this.state.minutes)
      this.envelope(.75)
      this.save()
      this.savePosition()
      try { this.broadcast?.postMessage('playing') } catch { /* closing */ }
      try { localStorage.setItem(ownerKey,Math.random().toString(36)) } catch { /* private mode */ }
    } catch {
      if (job!==this.pending) return
      this.stop()
      this.idle()
      this.change({status:'error',message:'未能播放，点曲名重试'})
    } finally {
      window.clearTimeout(timeout)
      window.clearTimeout(permission)
    }
  }
  // Schedule the fade on the audio clock so throttled background tabs still fall silent.
  private envelope(seconds: number) {
    if (!this.context || !this.channel) return
    const value = this.channel.gain.gain
    const now = this.context.currentTime
    const remaining = this.state.deadline ? Math.max(0,(this.state.deadline-Date.now())/1000) : Infinity
    const level = this.state.muted ? 0 : this.state.volume/100
    const target = level * Math.min(1,remaining/3)
    const current = value.value
    value.cancelScheduledValues(now)
    value.setValueAtTime(current,now)
    value.linearRampToValueAtTime(target,now+Math.min(seconds,remaining*.5))
    if (Number.isFinite(remaining)) {
      if (remaining>3+seconds) value.setValueAtTime(level,now+remaining-3)
      value.linearRampToValueAtTime(0,now+remaining)
    }
  }
  setVolume(volume: number) {
    if (!Number.isFinite(volume)) return
    this.change({volume:clamp(volume),muted:false})
    this.envelope(.05)
    this.save()
  }
  toggleMute() {
    if (this.state.volume===0) this.setVolume(defaults.volume)
    else {
      this.change({muted:!this.state.muted})
      this.envelope(.1)
      this.save()
    }
  }
  setTimer(minutes: Minutes) {
    window.clearTimeout(this.alarm)
    const deadline = minutes && this.channel ? Date.now()+minutes*60000 : 0
    this.change({minutes,deadline})
    if (deadline) this.alarm = window.setTimeout(this.expire,minutes*60000)
    this.envelope(.12)
  }
  private expire = () => {
    if (!this.state.deadline) return
    this.pause('定时结束，配乐已暂停')
    this.setTimer(0)
  }
}
export const readingPlayer = new ReadingPlayer()
