import type {ComponentType} from 'react'
import {Handoff, ModuleBuild, ReadTail, Record as RecordBytes, Service} from './principles'
import {Budget, Fair, ForkFiles, Nice, Pids, RealTime, State, Wakeup} from './scheduling'
import {Boot, BuddyPairs, Pages, Placement, Slabs, Tlb, Translation} from './physical'
import {FileOffset, Indexes, Maps, Permissions, Reverse, Shared, Sparse, Unmap} from './areas'
import {BreakPoint, Cow, Fault, KernelFault, Transfer} from './faults'
import {Pipe, Rcu, Semaphore, Tickets} from './ipc'

export const coreModels:Record<string,ComponentType> = {
  '1.1':ReadTail, '1.2':Service, '1.3':Handoff, '1.4':RecordBytes, '1.5':ModuleBuild,
  '2.1':Nice, '2.2':State, '2.3':Pids, '2.4':ForkFiles,
  '2.5':Wakeup, '2.6':Fair, '2.7':RealTime, '2.8':Budget,
  '3.1':Pages, '3.2':Placement, '3.3':Translation, '3.4':Boot, '3.5':BuddyPairs,
  '3.6':Slabs, '3.7':Tlb,
  '4.1':Sparse, '4.2':Maps, '4.3':Shared, '4.4':Indexes,
  '4.5':Permissions, '4.6':FileOffset, '4.7':Unmap, '4.8':Reverse, '4.9':BreakPoint,
  '4.10':Fault, '4.11':Cow, '4.12':KernelFault, '4.13':Transfer,
  '5.1':Tickets, '5.2':Rcu, '5.3':Semaphore, '5.4':Pipe,
}

export function CoreCase({id}:{id:string}) {
  const Model=coreModels[id]
  return Model?<div key={id} className="kc-model" data-core={id}><Model/></div>:null
}
