import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export const PAGE_SIZES = [10, 25, 50, 100]

/**
 * Client-side paging for a list that is already loaded. `resetKey` (the search text, filters ...) sends the list back to
 * page 1 when it changes, and the page is clamped if the list shrinks (a delete, a filter) so it never shows an empty page.
 * `anchorRef` goes on the top of the list: changing page scrolls it into view when it has been scrolled past.
 */
export const usePagination = (items, { pageSize: initial = 25, resetKey = '' } = {}) => {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(initial)
  const anchorRef = useRef(null)
  const total = items.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const current = Math.min(page, pageCount)

  useEffect(() => { setPage(1) }, [resetKey, pageSize])

  const pageItems = useMemo(() => items.slice((current - 1) * pageSize, current * pageSize), [items, current, pageSize])

  const goTo = useCallback((n) => {
    setPage(Math.min(Math.max(1, n), pageCount))
    const el = anchorRef.current
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [pageCount])

  return {
    pageItems, page: current, pageCount, pageSize, total, goTo, anchorRef,
    setPageSize: (n) => setPageSize(n),
    from: total === 0 ? 0 : (current - 1) * pageSize + 1,
    to: Math.min(current * pageSize, total),
  }
}
