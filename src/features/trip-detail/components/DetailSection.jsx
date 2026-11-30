import { cn } from '../../../lib/utils'

/** Eyebrow + big title (+ optional description), shared by every detail section. */
export const SectionHeading = ({ icon: Icon, kicker, title, description, className }) => (
  <div className={cn('user-text-box mb-6 sm:mb-8', className)}>
    <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.16em] text-saffron-dark">
      {Icon && <Icon size={14} className="shrink-0" aria-hidden="true" />} {kicker}
    </p>
    <h2 className="mt-2 text-[clamp(1.6rem,3vw,2.3rem)] font-semibold leading-[1.15] tracking-tight text-ink">{title}</h2>
    {description && <p className="mt-2.5 max-w-xl text-[15.5px] leading-relaxed text-ink-muted">{description}</p>}
  </div>
)

/** An open editorial section: a hairline above, generous air, no box. */
const DetailSection = ({ id, className, children, ...heading }) => (
  <section id={id} data-reveal className={cn('user-text-box scroll-mt-28 border-t border-line pt-10 sm:pt-14', className)}>
    <SectionHeading {...heading} />
    {children}
  </section>
)

export default DetailSection
