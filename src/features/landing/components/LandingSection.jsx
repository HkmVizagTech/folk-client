import { cn } from '../../../lib/utils';

const TONES = {
  paper: 'bg-paper',
  white: 'bg-white',
  sand: 'bg-sand',
  blush: 'bg-blush/70',
  sage: 'bg-sage/70',
  dark: 'bg-night text-white',
  navy: 'bg-navy-900 text-white border-t border-white/10',
};

/** Page band: anchor id, vertical rhythm, tone and centred container. */
const LandingSection = ({ id, tone = 'paper', className, containerClassName, children }) => (
  <section id={id} className={cn('relative scroll-mt-20 overflow-hidden px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20', TONES[tone], className)}>
    <div className={cn('relative mx-auto max-w-[1216px]', containerClassName)}>{children}</div>
  </section>
);

export default LandingSection;
