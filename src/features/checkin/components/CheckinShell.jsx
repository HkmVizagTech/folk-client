import React from 'react'
import { MapPin } from 'lucide-react'

/** The bare, phone-first frame of the scan page: no site chrome, no login prompts. */
const CheckinShell = ({ residency, children }) => (
  <div className="min-h-screen bg-paper px-4 py-8 sm:py-12">
    <main className="mx-auto w-full max-w-md">
      <header className="mb-6 text-center">
        <img src="/folk_logo_blue.png" alt="FOLK Vizag" className="mx-auto h-12 w-auto" />
        <p className="mt-3 text-[12px] font-semibold uppercase tracking-label text-marigold-dark">Class attendance</p>
        {residency?.name && (
          <h1 className="mt-1 font-display text-[22px] font-semibold leading-tight text-ink">{residency.name}</h1>
        )}
        {residency?.address && (
          <p className="mt-1 inline-flex items-center gap-1 text-[13px] text-ink-muted">
            <MapPin size={13} aria-hidden="true" />
            {residency.mapUrl ? <a className="underline underline-offset-2" href={residency.mapUrl} target="_blank" rel="noreferrer">{residency.address}</a> : residency.address}
          </p>
        )}
      </header>
      {children}
      <p className="mt-8 text-center text-[12px] text-ink-muted">Hare Krishna 🙏 Friends of Lord Krishna</p>
    </main>
  </div>
)

export default CheckinShell
