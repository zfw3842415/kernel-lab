import type {ComponentType} from 'react'
import {Buffered,CopyPath,Cursor,Polling,SharedIRQ,Tasklet,Waiters} from './calls'
import {Accounting,ClockSource,Itimers,NoHz,Periodic,Resolution,TickBroadcast,TimerWheel} from './timers'
import {BlockWrite,ByteSpan,Mapping,PartialBlocks,Readahead,Reclaim} from './cache'
import {AgeScan,DirtyStats,HeadOfLine,PoolSize,Wakeup,Workers} from './workers'
import {Budget,DiskSleep,Filesystem,Hysteresis,InodeList,SyncScope,SyncWait,Throttle} from './writeback'
import {AuditQueue,Conditions,Groups} from './audit'

export const scenes:Record<string,ComponentType>={
  '13.1':Buffered,'13.2':Cursor,'13.3':CopyPath,
  '14.1':SharedIRQ,'14.2':Polling,'14.3':Tasklet,'14.4':Waiters,
  '15.1':Resolution,'15.2':TimerWheel,'15.3':ClockSource,'15.4':Periodic,
  '15.5':NoHz,'15.6':TickBroadcast,'15.7':Itimers,'15.8':Accounting,
  '16.1':ByteSpan,'16.2':PartialBlocks,'16.3':Mapping,'16.4':Readahead,'16.5':BlockWrite,
  '17.1':Reclaim,'17.2':HeadOfLine,'17.3':PoolSize,'17.4':Wakeup,'17.5':Workers,
  '17.6':AgeScan,'17.7':DirtyStats,'17.8':Budget,'17.9':Filesystem,'17.10':InodeList,
  '17.11':Hysteresis,'17.12':Throttle,'17.13':DiskSleep,'17.14':SyncScope,'17.15':SyncWait,
  '19.1':Groups,'19.2':Conditions,'19.3':AuditQueue
}
