import React, { useState } from 'react'
import { QrCode, ScanLine } from 'lucide-react'
import Panel from './Panel'
import ClassScanModal from './ClassScanModal'

const Tile = ({ icon: Icon, title, hint, onClick, solid }) => (
  <button type="button" onClick={onClick} className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron sm:gap-4 ${solid ? 'border-saffron bg-saffron text-white hover:bg-saffron-dark' : 'border-saffron/20 bg-saffron-50 hover:bg-saffron-100'}`}>
    <Icon className={`h-8 w-8 shrink-0 sm:h-9 sm:w-9 ${solid ? 'text-white' : 'text-saffron-dark'}`} aria-hidden="true" />
    <span className="min-w-0">
      <span className="block font-display text-[16px] font-semibold sm:text-[17px]">{title}</span>
      <span className={`block text-[13px] leading-snug sm:text-[14px] ${solid ? 'text-white/90' : 'text-ink-muted'}`}>{hint}</span>
    </span>
  </button>
)

const CheckInCard = ({ onOpen }) => {
  const [scan, setScan] = useState(false)
  return (
    <Panel title="Check-in">
      <div className="flex flex-1 flex-col gap-3">
        <Tile solid icon={ScanLine} title="Scan class QR" hint="Mark your class attendance" onClick={() => setScan(true)} />
        <Tile icon={QrCode} title="Show my QR" hint="Staff scan it for events & prasadam" onClick={onOpen} />
      </div>
      <ClassScanModal open={scan} onClose={() => setScan(false)} />
    </Panel>
  )
}

export default CheckInCard
