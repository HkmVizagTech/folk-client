import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Ticket } from 'lucide-react'
import { Button } from '../../../components/ui'

/** The top-of-page Reserve button. Shows a spinner the moment it is tapped, so a slow sign-in or modal never feels dead. */
const QuickBookButton = ({ label = 'Reserve your seat', onBook, className = '', spin = true }) => {
  const [busy, setBusy] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  const click = () => {
    if (spin) setBusy(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setBusy(false), 2500)
    onBook?.()
  }
  return (
    <Button onClick={click} loading={busy} className={`shrink-0 rounded-full shadow-premium-lg ${className}`}>
      {!busy && <Ticket size={16} className="shrink-0" aria-hidden="true" />}
      <span className="whitespace-nowrap">{label}</span>
      {!busy && <ArrowRight size={16} className="hidden shrink-0 sm:block" aria-hidden="true" />}
    </Button>
  )
}

export default QuickBookButton
