import Link from 'next/link';

/**
 * Real, crawlable content for a page whose interface is built in the browser: a heading, a short intro and a list of links.
 * It is shown until the interface has loaded, so search engines (and anyone on a slow connection) get the page's substance.
 */
export default function CrawlFallback({ kicker, title, intro, facts = [], items = [], children }) {
  return (
    <main className="min-h-screen bg-cream px-5 py-10 text-ink">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-[14px] font-semibold text-saffron-dark">FOLK Vizag</Link>
        {kicker && <p className="mt-8 text-[12px] font-semibold uppercase tracking-label text-saffron-dark">{kicker}</p>}
        <h1 className="mt-2 font-display text-[32px] font-semibold leading-tight">{title}</h1>
        {intro && <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">{intro}</p>}
        {facts.length > 0 && (
          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            {facts.map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-white p-4"><dt className="text-[12px] font-semibold uppercase tracking-label text-ink-muted">{k}</dt><dd className="mt-1 text-[15px] font-medium">{v}</dd></div>
            ))}
          </dl>
        )}
        {children}
        {items.length > 0 && (
          <ul className="mt-8 space-y-3">
            {items.map((it) => (
              <li key={it.href}><Link href={it.href} className="block rounded-2xl bg-white p-4"><span className="block text-[17px] font-semibold">{it.title}</span>{it.meta && <span className="mt-1 block text-[14px] text-ink-muted">{it.meta}</span>}</Link></li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
