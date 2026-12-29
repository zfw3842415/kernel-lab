import { useEffect, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { LoaderCircle, Music2, Pause, Play, Repeat1, Timer, Volume1, Volume2, VolumeX, X } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'
import { readingPlayer as player, tracks } from './reading-audio'

// Three miniature record sleeves drawn at their native aspect ratio.
function Sleeve({id}: {id: string}) {
  return <svg aria-hidden="true" className="rm-sleeve" viewBox="0 0 48 48" width="48" height="48">
    {id==='paper-light' ? <>
      <path fill="#f6d5a4" d="M0 0h48v48H0z"/>
      <circle fill="#fff1c9" cx="30" cy="16" r="10"/>
      <path fill="#bd5533" d="M0 10 27 29 48 18V48H0z"/>
      <path fill="#833c30" d="m27 29 21-11v30H27z"/>
      <path fill="#e6864e" d="M0 26q15-4 27 5v17H0z"/>
      <path fill="none" stroke="#ffdfa6" strokeWidth="1" d="M0 28q14-4 27 5l21-11M0 32q14-4 27 5l21-11M0 36q14-4 27 5l21-11M0 40q14-4 27 5l21-11"/>
    </> : id==='by-the-window' ? <>
      <path fill="#b5d5be" d="M0 0h48v48H0z"/>
      <path fill="#528579" d="M0 28 13 14l13 11 14-15 8 9v29H0z"/>
      <path fill="#235b53" d="m0 18 30 14 18-8v24H0z"/>
      <path fill="#f9e7b0" d="M0 0h48v48H0zM9 43h30V21a15 15 0 0 0-30 0Z" fillRule="evenodd"/>
      <path stroke="#f9e7b0" strokeWidth="2" d="M24 5v40M8 24h32"/>
      <circle cx="17" cy="14" r="3" fill="#fff2c9"/>
    </> : <>
      <path fill="#182947" d="M0 0h48v48H0z"/>
      <circle fill="#f4e9b2" cx="31" cy="14" r="7"/>
      <circle fill="#182947" cx="34.5" cy="11" r="6.5"/>
      <path fill="none" stroke="#83b7d6" strokeWidth="1.2" d="M0 23C18 16 23 40 48 21M0 27C18 20 23 44 48 25M0 31C18 24 23 48 48 29M0 35C18 28 23 52 48 33M0 39C18 32 23 56 48 37"/>
      <path stroke="#ebf5ff" d="M11 7v6m-3-3h6m3 6h2m22 1h2"/>
    </>}
  </svg>
}

function Levels() {
  return <span className="rm-levels" aria-hidden="true"><i/><i/><i/><i/></span>
}

function Countdown({end}: {end: number}) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const id = window.setInterval(()=>setNow(Date.now()),1000)
    return () => window.clearInterval(id)
  },[])
  const sec = Math.max(0,Math.ceil((end-now)/1000))
  return <span aria-label="距离自动暂停的时间">{Math.floor(sec/60)}:{String(sec%60).padStart(2,'0')}</span>
}

export function ReadingMusic() {
  const state = useSyncExternalStore(player.subscribe,player.snapshot,player.serverSnapshot)
  const [open,setOpen] = useState(false)
  const playing = state.status==='playing'
  const quiet = state.muted || !state.volume
  const volume = quiet ? 0 : state.volume
  const Volume = quiet ? VolumeX : volume>50 ? Volume2 : Volume1
  const current = tracks.find(item=>item.id===state.track)!
  const description = playing ? (quiet ? '已静音' : '正在播放')+current.title :
    state.status==='loading' ? '正在载入'+current.title : state.status==='error' ? '载入失败' : ''
  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    window.addEventListener('hashchange',close)
    return () => window.removeEventListener('hashchange',close)
  },[open])
  return <Popover open={open} onOpenChange={setOpen}>
    <PopoverTrigger
      type="button" className="rm-trigger" data-playing={playing}
      title={'阅读配乐'+(description ? ' · '+description : '')}
      aria-label={'阅读配乐'+(description ? '，'+description : '')}>
      {playing ? quiet ? <VolumeX size={20}/> : <Levels/> :
       state.status==='loading' ? <LoaderCircle size={20} className="rm-loading"/> : <Music2 size={20}/>}
    </PopoverTrigger>
    <PopoverContent align="end" sideOffset={8} collisionPadding={12} className="rm-panel" aria-label="阅读配乐"
      onOpenAutoFocus={event=>{
        const panel = event.currentTarget as HTMLElement
        const target = panel.querySelector<HTMLButtonElement>('[data-current=true]')
        if (target) { event.preventDefault(); target.focus({preventScroll:true}) }
      }}>
      <div className="rm-heading">
        <strong>阅读配乐</strong>
        <span><Repeat1 size={15}/>单曲循环</span>
        <button type="button" className="rm-icon" aria-label="收起配乐面板" onClick={()=>setOpen(false)}><X size={19}/></button>
      </div>
      <div className="rm-tracks" role="group" aria-label="选择配乐">
        {tracks.map(track=>{
          const here = track.id===state.track
          const active = playing && here
          const loading = here && state.status==='loading'
          const paused = here && state.status==='paused'
          const hint = loading ? '取消载入' : active ? '暂停' : paused ? '继续播放' : '播放'
          return <button type="button" className="rm-track" key={track.id} data-current={here}
            data-active={active || loading} aria-label={hint+track.title+'，'+track.detail}
            onClick={()=>player.toggle(track.id)}>
            <Sleeve id={track.id}/>
            <span className="rm-info">
              <span>{track.title}{active && !quiet && <Levels/>}</span>
              <small>{loading ? '正在载入…' : paused ? '已暂停' : active && quiet ? '已静音' : track.detail}</small>
            </span>
            <span className="rm-action">
              {loading ? <LoaderCircle size={18} className="rm-loading"/> :
                active ? <Pause size={16} fill="currentColor"/> : <Play size={16} fill="currentColor"/>}
            </span>
          </button>
        })}
      </div>
      <div className="rm-message" role="status">{state.message}</div>
      <div className="rm-volume">
        <button type="button" className="rm-icon" aria-label={quiet ? '取消静音' : '静音'} title={quiet ? '取消静音' : '静音'}
          onClick={()=>player.toggleMute()}><Volume size={20}/></button>
        <input type="range" min={0} max={100} step={1} value={volume} aria-label="配乐音量" aria-valuetext={volume+'%'}
          style={{'--rm-volume':volume+'%'} as CSSProperties} onChange={e=>player.setVolume(e.currentTarget.valueAsNumber)}/>
        <span aria-hidden="true">{volume}%</span>
      </div>
      <div className="rm-timer" role="group" aria-label="定时暂停">
        <span><Timer size={17}/>{state.deadline ? <Countdown key={state.deadline} end={state.deadline}/> : '定时'}</span>
        {([0,15,30,60] as const).map(n=><button key={n} type="button" aria-pressed={state.minutes===n}
          aria-label={n ? n+' 分钟后暂停' : '关闭定时'} onClick={()=>player.setTimer(n)}>
          {n ? n+' 分' : '关'}
        </button>)}
      </div>
    </PopoverContent>
  </Popover>
}
