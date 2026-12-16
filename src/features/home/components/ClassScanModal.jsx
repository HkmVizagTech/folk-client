import React, { useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { Button, Modal } from '../../../components/ui'
import QRScanner from '../../../components/qr/QRScanner'

/** The residency's printed QR holds a link like https://site/a/<slug>; only the path is trusted. */
export const slugFromQr = (text) => {
  try {
    const m = new URL(String(text).trim(), window.location.origin).pathname.match(/^\/a\/([A-Za-z0-9_-]+)\/?$/)
    return m ? m[1] : null
  } catch { return null }
}

/** Lets a member scan the class QR from inside the app instead of the phone camera app. */
const ClassScanModal = ({ open, onClose }) => {
  const [error, setError] = useState('')
  const [key, setKey] = useState(0)

  const onScan = (text) => {
    const slug = slugFromQr(text)
    if (slug) { window.location.assign(`/a/${slug}`); return }
    setError('That QR is not a FOLK class QR. Scan the one displayed at your class.')
  }
  const retry = () => { setError(''); setKey((k) => k + 1) }
  const close = () => { setError(''); onClose() }

  return (
    <Modal open={open} onClose={close} title="Scan class QR" description="Point your camera at the QR shown at your class.">
      {error ? (
        <div className="space-y-4">
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-[14px] text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p>{error}</p>
          </div>
          <Button onClick={retry} className="w-full">Scan again</Button>
        </div>
      ) : (
        open && <QRScanner key={key} onScan={onScan} />
      )}
    </Modal>
  )
}

export default ClassScanModal
