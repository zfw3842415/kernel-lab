import {useEffect, useState} from 'react'
import {ArrowUpRight, Binary, Boxes, Check, CodeXml, Cpu, Terminal} from 'lucide-react'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from './ui/dropdown-menu'

const courses = [
  ['dragon-book-lab', '编译原理', CodeXml],
  ['csapp-lab', '计算机系统', Cpu],
  ['kernel-lab', 'Linux 内核', Terminal],
  ['container-lab', 'Docker 与 Kubernetes', Boxes],
  ['code-lab', '编码', Binary],
] as const

type Course = typeof courses[number][0]

// The published projects share one Pages origin. Standalone files link back to Pages.
function destination(slug: string) {
  const origin = typeof location !== 'undefined' && ['127.0.0.1', 'localhost'].includes(location.hostname)
    && courses.some(([id]) => location.pathname.startsWith('/' + id + '/'))
    ? location.origin : 'https://zfw3842415.github.io'
  return origin + '/' + slug + '/'
}

export function CourseSwitcher({current}: {current: Course}) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    window.addEventListener('hashchange', close)
    window.addEventListener('pagehide', close)
    return () => {
      window.removeEventListener('hashchange', close)
      window.removeEventListener('pagehide', close)
    }
  }, [open])

  if (typeof window==='undefined') return <a className="cs-switch" aria-label="CS Labs 导航首页" href="https://zfw3842415.github.io/cs-labs/"><svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="5" r="1.95"/><circle cx="5" cy="12" r="1.95"/><circle cx="5" cy="19" r="1.95"/><circle cx="12" cy="5" r="1.95"/><circle cx="12" cy="12" r="1.95"/><circle cx="12" cy="19" r="1.95"/><circle cx="19" cy="5" r="1.95"/><circle cx="19" cy="12" r="1.95"/><circle cx="19" cy="19" r="1.95"/></svg></a>
  return <DropdownMenu modal={false} open={open} onOpenChange={setOpen}>
    <DropdownMenuTrigger className="cs-switch" aria-label="切换课程" title="切换课程">
      <svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor" aria-hidden="true">
        {[5,12,19].map(y => [5,12,19].map(x => <circle key={x+'-'+y} cx={x} cy={y} r="1.95"/>))}
      </svg>
    </DropdownMenuTrigger>
    <DropdownMenuContent className="cs-menu" align="end" sideOffset={9} collisionPadding={10}
      aria-labelledby={undefined} aria-label="课程导航">
      <DropdownMenuItem asChild>
        <a className="cs-dest cs-portal" href={destination('cs-labs')}>
          <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
            <rect x="2" y="6" width="6" height="24" rx="2" fill="#4285f4"/>
            <rect x="10" y="2" width="6" height="28" rx="2" fill="#ea4335"/>
            <rect x="18" y="9" width="5" height="21" rx="2" fill="#fbbc04"/>
            <rect x="23" y="5" width="6" height="25" rx="2" transform="rotate(-12 26 18)" fill="#18a05e"/>
          </svg>
          <strong>CS Labs</strong><span>导航首页</span><ArrowUpRight aria-hidden="true"/>
        </a>
      </DropdownMenuItem>
      {courses.map(([slug, name, Icon]) => <DropdownMenuItem asChild key={slug} textValue={name}>
        <a className="cs-dest" href={current === slug ? '#/home' : destination(slug)}
          aria-current={current === slug ? 'true' : undefined}>
          <span className="cs-glyph"><Icon aria-hidden="true"/></span>
          <span>{name}</span>
          {current === slug && <Check aria-hidden="true"/>}
        </a>
      </DropdownMenuItem>)}
    </DropdownMenuContent>
  </DropdownMenu>
}
