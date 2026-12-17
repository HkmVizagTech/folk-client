import React, { useState } from 'react'
import { Modal } from '../../components/ui'
import { EmptyState } from '../../components/common'
import { UserRound } from 'lucide-react'
import { MemberProfileView, useMemberProfile } from './MemberProfilePage'

const Body = ({ memberId }) => {
  const { data, error } = useMemberProfile(memberId)
  if (error) return <EmptyState icon={UserRound} title="Can't open this profile" description={error} />
  if (!data) return <p className="py-8 text-center text-[15px] text-ink-muted">Loading profile…</p>
  return <MemberProfileView data={data} />
}

/** A member's name that opens their complete profile in a pop-up (admin and FOLK guide). */
const MemberLink = ({ memberId, children, className = 'hover:text-saffron-dark hover:underline', ...rest }) => {
  const [open, setOpen] = useState(false)
  if (!memberId) return <>{children}</>
  return (
    <>
      <button type="button" onClick={(e) => { e.stopPropagation(); setOpen(true) }} className={`text-left ${className}`} {...rest}>{children}</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Member profile" size="xl">
        {open && <Body memberId={memberId} />}
      </Modal>
    </>
  )
}

export default MemberLink
