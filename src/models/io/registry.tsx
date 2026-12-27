import type { ComponentType } from 'react'
import { Samples, DeviceTable, OpenOps, CharQueue, Bio, Resources, Usb } from './devices'
import { Boot, ModuleRefs, Relocate, Hotplug, VersionCheck } from './modules'
import { Mounts, Names, Offsets, PathWalk, PageCache } from './files'
import { Extents, Indirect, Journal } from './disk'
import { Who, Sequence, AttrView, Labels, Acl } from './virtual'
import { NextHop, Encap, Accept, Dispatch, Loopback } from './network'
import { Skb, Poll, Hooks } from './packets'
import { Window, Receive, Netlink } from './protocols'

export const ioScenes:Readonly<Record<string,ComponentType>>={
  '6.1':Samples, '6.2':DeviceTable, '6.3':OpenOps, '6.4':CharQueue,
  '6.5':Bio, '6.6':Resources, '6.7':Usb,
  '7.1':Boot, '7.2':ModuleRefs, '7.3':Relocate, '7.4':Hotplug, '7.5':VersionCheck,
  '8.1':Mounts, '8.2':Names, '8.3':Offsets, '8.4':PathWalk, '8.5':PageCache,
  '9.1':Extents, '9.2':Indirect, '9.3':Journal,
  '10.1':Who, '10.2':Sequence, '10.3':AttrView,
  '11.1':Labels, '11.2':Acl,
  '12.1':NextHop, '12.2':Encap, '12.3':Accept, '12.4':Dispatch, '12.5':Loopback,
  '12.6':Skb, '12.7':Poll, '12.8':Hooks, '12.9':Window, '12.10':Receive, '12.11':Netlink,
}
