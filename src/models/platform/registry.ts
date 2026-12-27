import type {ComponentType} from 'react'
import {Reuse,Counters,Devices,Readers,Writeback,Reclaim,TokenPriority,Ahead,Watermarks,Slab} from './MemoryLab'
import {Architecture,Width,Alignment,Pages,Abi,StringCopy,Context,Bits,PageWalk,Checksum} from './ArchLab'
import {Directories,Kconfig,Kbuild,Changes,Symbols,UserKernel,Compiler,References} from './Sources'
import {Decompress,Init,Segment,Relocation} from './Boot'
import {Report,Trees,Review,Research} from './Process'

export const experiments:Readonly<Record<string,ComponentType>>={
  '18.1':Reuse,'18.2':Counters,'18.3':Devices,'18.4':Readers,'18.5':Writeback,
  '18.6':Reclaim,'18.7':TokenPriority,'18.8':Ahead,'18.9':Watermarks,'18.10':Slab,
  'A.1':Architecture,'A.2':Width,'A.3':Alignment,'A.4':Pages,'A.5':Abi,
  'A.6':StringCopy,'A.7':Context,'A.8':Bits,'A.9':PageWalk,'A.10':Checksum,
  'B.1':Directories,'B.2':Kconfig,'B.3':Kbuild,'B.4':Changes,'B.5':Symbols,'B.6':UserKernel,
  'C.1':Compiler,'C.2':References,
  'D.1':Decompress,'D.2':Init,
  'E.1':Segment,'E.2':Relocation,
  'F.1':Report,'F.2':Trees,'F.3':Review,'F.4':Research
}
