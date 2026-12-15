import React from 'react'
import * as T from '@radix-ui/react-tabs'
import { cn } from '../../lib/utils'

/** Compound tabs: <Tabs defaultValue><Tabs.List><Tabs.Trigger/></Tabs.List><Tabs.Panel/></Tabs> */
const Tabs = T.Root
const List = ({ className, ...p }) => (
  <T.List className={cn('inline-flex max-w-full flex-wrap gap-1 p-1 rounded-3xl bg-paper-dark/80 ring-1 ring-saffron/10', className)} {...p} />
)
const Trigger = ({ className, ...p }) => (
  <T.Trigger
    className={cn('min-h-[44px] px-3.5 sm:px-4 rounded-full text-[14px] font-semibold text-ink-muted whitespace-nowrap transition-all data-[state=active]:bg-white data-[state=active]:text-navy data-[state=active]:shadow-soft data-[state=active]:ring-1 data-[state=active]:ring-saffron/20 hover:text-ink', className)}
    {...p}
  />
)
const Panel = ({ className, ...p }) => <T.Content className={cn('mt-5 outline-none', className)} {...p} />

Tabs.List = List
Tabs.Trigger = Trigger
Tabs.Panel = Panel

export default Tabs
