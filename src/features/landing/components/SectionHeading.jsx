import { cn } from '../../../lib/utils';
import { useSplitReveal } from '../../../hooks/useSplitReveal';

/** One heading style for every band: pill label, big display title, lead copy, optional action. */
const SectionHeading = ({ eyebrow, title, accent, body, action, align = 'left', dark = false, className }) => {
  const centered = align === 'center';
  const titleRef = useSplitReveal();
  return (
    <div
      data-reveal
      className={cn(
        'flex flex-col gap-6 md:flex-row md:items-end md:justify-between',
        centered && 'items-center text-center md:flex-col md:items-center',
        className,
      )}
    >
      <div className={cn('max-w-2xl', centered && 'mx-auto')}>
        <p className={cn(
          'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.16em]',
          dark ? 'border-white/15 bg-white/5 text-marigold' : 'border-saffron/20 bg-saffron-50 text-saffron-dark',
        )}>
          <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />{eyebrow}
        </p>
        <h2 ref={titleRef} className={cn('mt-5 font-display text-[clamp(1.6rem,3.6vw,2.8rem)] font-semibold leading-[1.15] tracking-tight', dark ? 'text-white' : 'text-ink')}>
          {title}
          {accent && <span className={dark ? 'hero-gold italic' : 'text-navy'}> {accent}</span>}
        </h2>
        {body && <p className={cn('mt-5 text-[16.5px] leading-relaxed', dark ? 'text-white/65' : 'text-ink-muted')}>{body}</p>}
      </div>
      {action}
    </div>
  );
};

export default SectionHeading;
