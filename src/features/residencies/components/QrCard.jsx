import React, { useState } from 'react'
import { Check, Copy, ExternalLink, QrCode, ScanLine } from 'lucide-react'
import { Button } from '../../../components/ui'
import QRView from '../../../components/qr/QRView'
import { PanelCard } from '../../staff-common/components'
import { checkinUrl } from '../lib/format'
import ClassScanModal from '../../home/components/ClassScanModal'

/** The residency's one permanent QR: print it once, it never changes whatever the schedule does. */
const QrCard = ({ residency, isAdmin, canManage = true, busy, onRotate }) => {
  const [copied, setCopied] = useState(false)
  const [scan, setScan] = useState(false)
  if (!residency.slug) return null
  const url = checkinUrl(residency.slug)
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { window.prompt('Copy this link', url) }
  }
  return (
    <PanelCard icon={QrCode} tone="gold" title="Attendance QR" description={canManage ? 'Print it once. It never changes.' : 'Scan this at class to mark your attendance.'}>
      <QRView value={url} name={residency.name} caption="Scan for class attendance" label="Attendance QR" size={190} />
      {!canManage && (
        <>
          <Button className="mt-4 w-full whitespace-nowrap" onClick={() => setScan(true)}><ScanLine size={17} aria-hidden="true" /> Scan class QR</Button>
          <ClassScanModal open={scan} onClose={() => setScan(false)} />
        </>
      )}
      <div className="mt-4 flex flex-col items-center gap-2">
        <p className="break-all text-center text-[12px] text-ink-muted">{url}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="secondary" size="sm" onClick={copy}>{copied ? <><Check size={15} aria-hidden="true" /> Copied</> : <><Copy size={15} aria-hidden="true" /> Copy link</>}</Button>
          <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white px-3.5 text-[13px] font-semibold text-ink hover:bg-paper">
            <ExternalLink size={14} aria-hidden="true" /> See what people see
          </a>
        </div>
        {canManage && <p className="max-w-[260px] text-center text-[12px] leading-relaxed text-ink-muted">It follows your class schedule by itself: cancel, move or add classes and this same QR keeps working.</p>}
      </div>
      {isAdmin && (
        <details className="mt-5 rounded-xl border border-line/70 px-4 py-2.5 text-[13px]">
          <summary className="cursor-pointer select-none font-semibold text-ink-soft">QR got misused?</summary>
          <p className="mt-2 text-ink-soft">You can replace it. The printed one then stops working and a new one must be printed, so only do this in an emergency.</p>
          <Button variant="danger" size="sm" className="mt-2" disabled={busy} onClick={() => { if (window.confirm('Replace this QR? The printed one will stop working and a new one must be printed.')) onRotate() }}>Replace QR</Button>
        </details>
      )}
    </PanelCard>
  )
}

export default QrCard
