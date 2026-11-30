import { Search, Ticket, UsersRound, HeartHandshake } from 'lucide-react'

const STEPS = [
  { icon: Search, title: 'Choose a yatra', body: 'Browse the journeys above and open the one that calls you.' },
  { icon: Ticket, title: 'Reserve your seat', body: 'Book in a minute and pay online or in cash, as the trip allows.' },
  { icon: UsersRound, title: 'Join the group', body: 'Get confirmation in the app and meet the people you will travel with.' },
  { icon: HeartHandshake, title: 'Travel and chant together', body: 'Take darshan, sing kirtan and share prasadam on the road.' },
]

/** What happens between choosing a yatra and coming home. */
const YatraSteps = () => (
  <section data-reveal className="mt-20 rounded-[2rem] bg-sand px-6 py-12 sm:px-10 lg:px-14 lg:py-16" aria-labelledby="steps-title">
    <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-saffron-dark">How it works</p>
    <h2 id="steps-title" className="mt-1.5 max-w-xl text-[clamp(1.6rem,3vw,2.3rem)] font-semibold leading-tight tracking-tight text-ink">From choosing a yatra to coming home</h2>
    <ol className="relative mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
      <span className="pointer-events-none absolute left-[6%] right-[6%] top-7 hidden h-px bg-saffron/30 lg:block" aria-hidden="true" />
      {STEPS.map(({ icon: Icon, title, body }, i) => (
        <li key={title} className="relative">
          <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-line bg-white text-navy shadow-card">
            <Icon size={22} aria-hidden="true" />
            <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-navy text-[11px] font-semibold text-white">{i + 1}</span>
          </span>
          <h3 className="mt-5 text-[18px] font-semibold tracking-tight text-ink">{title}</h3>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-muted">{body}</p>
        </li>
      ))}
    </ol>
  </section>
)

export default YatraSteps
