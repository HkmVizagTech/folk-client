import React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../../lib/utils'
import { PAGE_SIZES } from '../../hooks/usePagination'

/** 1 … 4 5 6 … 20: always the first, the last and the neighbours of the current page. */
const windowOf = (page, count) => {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1)
  const set = new Set([1, count, page - 1, page, page + 1])
  if (page <= 3) { set.add(2); set.add(3); set.add(4) }
  if (page >= count - 2) { set.add(count - 1); set.add(count - 2); set.add(count - 3) }
  const sorted = [...set].filter((n) => n >= 1 && n <= count).sort((a, b) => a - b)
  return sorted.flatMap((n, i) => (i > 0 && n - sorted[i - 1] > 1 ? ['…' + n, n] : [n]))
}

const base = 'inline-flex h-11 min-w-[44px] items-center justify-center rounded-full text-[14px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron disabled:cursor-not-allowed disabled:opacity-40'

/**
 * Page controls for a list: "Showing 21–40 of 134", previous / next, numbered pages (phones show "Page 2 of 7" instead)
 * and a rows-per-page choice. Renders nothing while everything fits on one page of the smallest size.
 * `pager` is what usePagination returns.
 */
const Pagination = ({ pager, label = 'items', className, sizes = PAGE_SIZES }) => {
  const { page, pageCount, pageSize, total, from, to, goTo, setPageSize } = pager
  if (total <= Math.min(...sizes)) return null
  return (
    <nav aria-label={`${label} pages`} className={cn('flex flex-col items-stretch gap-3 rounded-3xl border border-line bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between', className)}>
      <p className="text-center text-[13px] text-ink-muted sm:text-left" aria-live="polite">
        Showing <strong className="font-semibold text-ink">{from}–{to}</strong> of <strong className="font-semibold text-ink">{total}</strong> {label}
      </p>
      <div className="flex items-center justify-center gap-1.5">
        <button type="button" className={cn(base, 'w-11 bg-paper-dark text-ink hover:bg-saffron-50')} onClick={() => goTo(page - 1)} disabled={page <= 1} aria-label="Previous page"><ChevronLeft size={18} /></button>
        <span className="px-3 text-[14px] font-semibold text-ink sm:hidden">Page {page} of {pageCount}</span>
        <div className="hidden items-center gap-1.5 sm:flex">
          {windowOf(page, pageCount).map((n) => (typeof n === 'string'
            ? <span key={n} className="px-1 text-ink-muted" aria-hidden="true">…</span>
            : <button key={n} type="button" onClick={() => goTo(n)} aria-label={`Page ${n}`} aria-current={n === page ? 'page' : undefined}
              className={cn(base, 'px-3', n === page ? 'bg-saffron text-white shadow-sm' : 'text-ink-soft hover:bg-saffron-50')}>{n}</button>))}
        </div>
        <button type="button" className={cn(base, 'w-11 bg-paper-dark text-ink hover:bg-saffron-50')} onClick={() => goTo(page + 1)} disabled={page >= pageCount} aria-label="Next page"><ChevronRight size={18} /></button>
      </div>
      <label className="flex items-center justify-center gap-2 text-[13px] text-ink-muted sm:justify-end">
        Rows
        <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))} aria-label="Rows per page"
          className="h-11 rounded-full border border-line bg-paper px-3 text-[14px] font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron">
          {sizes.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </label>
    </nav>
  )
}

export default Pagination
