export const title='Kernel Lab'
export const repository='https://github.com/zfw3842415/kernel-lab'
export const author='https://github.com/zfw3842415'
export const origin='https://zfw3842415.github.io/kernel-lab/'
export const kernel={
  version:'7.4',tag:'v7.4',released:'2026-12-20',checked:'2026-12-27',
  original:'2.6.24',url:'https://www.kernel.org/',
  source:'https://github.com/torvalds/linux/tree/v7.4',
  blobs:'https://github.com/torvalds/linux/blob/v7.4/',
  upstream:'https://git.kernel.org/torvalds/h/v7.4',
} as const
export const book={title:'深入 Linux 内核架构',author:'Wolfgang Mauerer',translator:'郭旭',count:1700,first:17,last:1699}
export type Tone='blue'|'green'|'amber'|'red'|'violet'
