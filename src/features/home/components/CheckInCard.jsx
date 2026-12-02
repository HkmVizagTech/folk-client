import React from 'react'
import { QrCode } from 'lucide-react'
import Panel from './Panel'

const CheckInCard = ({ onOpen }) => (
  <Panel title="Check-in">
    <button type="button" onClick={onOpen} className="flex flex-1 items-center gap-3 rounded-xl border border-saffron/20 bg-saffron-50 p-4 text-left sm:gap-4 sm:p-5 text-ink transition-colors hover:bg-saffron-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron">
      <QrCode className="h-8 w-8 shrink-0 text-saffron-dark sm:h-10 sm:w-10" aria-hidden="true" />
      <span className="min-w-0">
        <span className="block font-display text-[16px] sm:text-[17px] font-semibold">Show my QR</span>
        <span className="block text-[13px] leading-snug text-ink-muted sm:text-[14px]">Staff scan it at programs for <span className="whitespace-nowrap">check-in</span> &amp; prasadam</span>
      </span>
    </button>
  </Panel>
)

export default CheckInCard
