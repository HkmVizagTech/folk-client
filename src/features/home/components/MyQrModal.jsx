import React from 'react'
import { Modal } from '../../../components/ui'
import QRView from '../../../components/qr/QRView'

/** The member's own pass, shown right where they tapped "Show my QR". */
const MyQrModal = ({ open, onClose, user }) => (
  <Modal open={open} onClose={onClose} title="My QR pass" description="Show this to staff at programs." size="sm">
    <div className="text-center">
      {user?.qrToken
        ? <QRView value={user.qrToken} name={user.name || user.displayName || 'FOLK member'} />
        : <p className="py-8 text-[14px] text-ink-muted">Your pass is being prepared. Close this and open it again in a moment.</p>}
      <p className="mt-6 text-[12px] font-semibold uppercase tracking-label text-ink-muted">Scan for check-in &amp; prasadam</p>
    </div>
  </Modal>
)

export default MyQrModal
