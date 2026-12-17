import { useEffect, useRef, useState } from 'react';
import { InstallButton } from '../layout/InstallPrompt';
import { Menu, X, Phone, MessageCircle, MapPin, ArrowUpRight, ArrowRight, Instagram, Youtube, Facebook } from 'lucide-react';
import { SITE, whatsappLink } from '../../content/site';
import { gsap, prefersReducedMotion } from '../../lib/motion';
import { cn } from '../../lib/utils';
import SiteLink from './SiteLink';

export const NAV_LINKS = [
  { href: '/about', label: 'About' },
  { href: '/programs', label: 'Programs' },
  { href: '/events', label: 'Events' },
  { href: '/trips', label: 'Yatras' },
  { href: '/residency', label: 'Residency' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/contact', label: 'Contact' },
];

const telHref = (phone) => `tel:${phone.replace(/\s/g, '')}`;

/**
 * Floating glass navigation. It sits clear of the page edge, tucks away while
 * you read down and returns the moment you scroll back up; a pill slides to
 * whichever link the pointer is on (or the current page).
 */
export const SiteHeader = ({ onLoginClick, active, signedIn = false }) => {
  const [open, setOpen] = useState(false);
  const bar = useRef(null);
  const rail = useRef(null);
  const pill = useRef(null);
  const hidden = useRef(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const down = y > last && y > 160;
      if (down !== hidden.current && !open) {
        hidden.current = down;
        gsap.to(bar.current, { yPercent: down ? -160 : 0, duration: 0.5, ease: 'power3.out', overwrite: true });
      }
      last = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [open]);

  // Sliding pill under the hovered / current link.
  useEffect(() => {
    const move = (el, instant) => {
      if (!el || !pill.current || !rail.current) {
        if (pill.current) gsap.to(pill.current, { autoAlpha: 0, duration: 0.2 });
        return;
      }
      const r = rail.current.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      const to = { x: b.left - r.left, width: b.width, autoAlpha: 1 };
      if (instant || prefersReducedMotion()) gsap.set(pill.current, to);
      else gsap.to(pill.current, { ...to, duration: 0.35, ease: 'power3.out' });
    };
    const current = () => rail.current?.querySelector('[aria-current="page"]');
    move(current(), true);
    const links = Array.from(rail.current?.querySelectorAll('a') || []);
    const enter = (e) => move(e.currentTarget);
    const leave = () => move(current());
    links.forEach((l) => { l.addEventListener('mouseenter', enter); l.addEventListener('focus', enter); });
    rail.current?.addEventListener('mouseleave', leave);
    const rl = rail.current;
    return () => {
      links.forEach((l) => { l.removeEventListener('mouseenter', enter); l.removeEventListener('focus', enter); });
      rl?.removeEventListener('mouseleave', leave);
    };
  }, [active]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open]);

  return (
    <>
      <header ref={bar} className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
        <div
          className={cn(
            'mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 rounded-full border pl-2.5 pr-2.5 backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-500 sm:h-[72px] sm:pl-3',
            'border-white bg-white/90 shadow-[0_12px_40px_-14px_rgba(24,24,27,0.28)] ring-1 ring-black/[0.04]',
          )}
        >
          <SiteLink href={signedIn ? '/home' : '/'} className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-full" aria-label={`${SITE.name} home`}>
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-navy-100/70 sm:h-12 sm:w-12"><img src={'/folk_logo_blue.png'} alt="" className="h-7 w-auto sm:h-8" /></span>
            <span className={cn('hidden pr-2 font-display text-[18px] font-semibold tracking-tight sm:block', 'text-ink')}>{SITE.name}</span>
          </SiteLink>

          <nav ref={rail} className="relative hidden items-center lg:flex" aria-label="Main">
            <span
              ref={pill}
              className={cn('pointer-events-none absolute inset-y-0 left-0 rounded-full opacity-0', 'bg-navy-100')}
              style={{ visibility: 'hidden' }}
              aria-hidden="true"
            />
            {NAV_LINKS.map((l) => (
              <SiteLink
                key={l.href}
                href={l.href}
                aria-current={active === l.href ? 'page' : undefined}
                className={cn(
                  'relative z-10 rounded-full px-[18px] py-2.5 text-[14.5px] font-semibold transition-colors',
                  'text-ink/70 hover:text-ink aria-[current=page]:text-navy',
                )}
              >
                {l.label}
              </SiteLink>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onLoginClick}
              className="group inline-flex h-11 items-center gap-2 rounded-full bg-navy pl-5 pr-4 text-[14px] font-semibold text-white hover:bg-navy-800 transition-transform hover:scale-[1.03] active:scale-[0.98] sm:h-11"
            >
              {signedIn ? 'My dashboard' : 'Login'} <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className={cn('inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors lg:hidden', 'text-ink hover:bg-ink/5')}
            >
              <Menu size={21} />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-[70] flex flex-col bg-paper text-ink lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
                    <div className="relative flex h-20 items-center justify-between px-5">
            <img src="/folk_logo_blue.png" alt={SITE.name} className="h-9 w-auto" />
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-ink/5 hover:bg-ink/10"><X size={22} /></button>
          </div>
          <nav className="relative flex flex-1 flex-col justify-center gap-1 px-6" aria-label="Main">
            {NAV_LINKS.map((l, i) => (
              <SiteLink
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                style={{ animationDelay: `${i * 45}ms` }}
                className={cn('animate-sheet-up flex items-center justify-between border-b border-ink/10 py-4 font-display text-[clamp(1.7rem,7vw,2.4rem)] font-semibold tracking-tight', active === l.href ? 'text-marigold' : 'text-ink')}
              >
                {l.label} <ArrowUpRight size={22} className="opacity-50" aria-hidden="true" />
              </SiteLink>
            ))}
          </nav>
          <div className="relative flex items-center justify-between gap-4 px-6 pb-8 pt-6">
            <a href={telHref(SITE.contact.phone)} className="inline-flex items-center gap-2 text-[14px] text-ink-muted"><Phone size={16} /> {SITE.contact.phone}</a>
            <button type="button" onClick={() => { setOpen(false); onLoginClick?.(); }} className="inline-flex h-12 items-center gap-2 rounded-full bg-saffron px-7 font-semibold">{signedIn ? 'My dashboard' : 'Login'}</button>
          </div>
        </div>
      )}
    </>
  );
};

const SOCIALS = [
  { href: SITE.social.instagram, label: 'Instagram', Icon: Instagram },
  { href: SITE.social.youtube, label: 'YouTube', Icon: Youtube },
  { href: SITE.social.facebook, label: 'Facebook', Icon: Facebook },
].filter((s) => s.href);

const FooterHeading = ({ children }) => (
  <h2 className="font-sans text-[12px] font-bold uppercase tracking-[0.16em] text-ink/40">{children}</h2>
);

export const SiteFooter = () => {
  const wa = whatsappLink();
  const year = new Date().getFullYear();
  const linkClass = 'transition-colors hover:text-ink';
  return (
    <footer className="relative overflow-hidden border-t border-line bg-white text-ink-muted">
      <div className="relative mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8 lg:pt-24">
        <div className="flex flex-col gap-8 border-b border-line pb-14 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="max-w-3xl font-display text-[clamp(2.4rem,6vw,4.75rem)] font-semibold leading-[1] tracking-tight text-ink">
            Come as you are.<br /><span className="text-navy">Grow together.</span>
          </h2>
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="group inline-flex h-14 w-fit items-center gap-3 rounded-full bg-ink pl-7 pr-3 font-semibold text-white transition-transform hover:scale-[1.03]">
              Say hello on WhatsApp
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink transition-transform group-hover:rotate-45"><ArrowUpRight size={18} aria-hidden="true" /></span>
            </a>
          )}
        </div>

        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-12">
          <div className="max-w-sm sm:col-span-2 lg:col-span-5">
            <img src="/folk_logo_blue.png" alt={SITE.name} className="h-14 w-auto" />
            <p className="mt-5 text-[15px] leading-relaxed">
              {SITE.name} is the youth wing of the {SITE.parent}, for students and young working professionals.
            </p>
            <div className="mt-6 flex items-center gap-2">
              {SOCIALS.map(({ href, label, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex h-10 w-10 items-center justify-center rounded-full border border-line transition-colors hover:border-ink/30 hover:bg-ink/5 hover:text-ink">
                  <Icon size={17} />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-3">
            <FooterHeading>Explore</FooterHeading>
            <ul className="mt-4 space-y-1 text-[15px]">
              {NAV_LINKS.map((l) => (
                <li key={l.href}><SiteLink href={l.href} className={cn('inline-flex min-h-[34px] items-center', linkClass)}>{l.label}</SiteLink></li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <FooterHeading>Reach us</FooterHeading>
            <ul className="mt-4 space-y-3.5 text-[15px]">
              {SITE.contact.address && (
                <li className="flex gap-3">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-marigold" aria-hidden="true" />
                  {SITE.contact.mapsUrl
                    ? <a href={SITE.contact.mapsUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>{SITE.contact.address}</a>
                    : <span>{SITE.contact.address}</span>}
                </li>
              )}
              {SITE.contact.phone && (
                <li className="flex gap-3">
                  <Phone size={18} className="mt-0.5 shrink-0 text-marigold" aria-hidden="true" />
                  <a href={telHref(SITE.contact.phone)} className={`${linkClass} inline-flex min-h-[44px] items-center -my-2`}>{SITE.contact.phone}</a>
                </li>
              )}
              {SITE.contact.email && (
                <li className="flex gap-3">
                  <MessageCircle size={18} className="mt-0.5 shrink-0 text-marigold" aria-hidden="true" />
                  <a href={`mailto:${SITE.contact.email}`} className={`${linkClass} inline-flex min-h-[44px] items-center -my-2 break-all`}>{SITE.contact.email}</a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 border-t border-line py-6 text-[13px] text-ink/40 sm:flex-row sm:justify-between">
          <span>© {year} {SITE.name} · {SITE.parent}</span>
          <span>Hare Krishna Hare Krishna Krishna Krishna Hare Hare</span>
          <InstallButton variant="outline" size="sm" />
        </div>
      </div>
    </footer>
  );
};
