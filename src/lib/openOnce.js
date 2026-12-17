// "Add member" / "New event" shortcuts: remember that the target page should open its form, and let it ask once on mount.
const KEY = 'folk.openForm'
export const requestOpen = (what) => { try { sessionStorage.setItem(KEY, what) } catch { /* private mode */ } }
export const consumeOpen = (what) => {
  try { if (sessionStorage.getItem(KEY) === what) { sessionStorage.removeItem(KEY); return true } } catch { /* private mode */ }
  return false
}
// Like consumeOpen, for a target with an id ("residency:abc"): returns the id, once.
export const consumeOpenId = (kind) => {
  try {
    const v = sessionStorage.getItem(KEY)
    if (v && v.startsWith(`${kind}:`)) { sessionStorage.removeItem(KEY); return v.slice(kind.length + 1) }
  } catch { /* private mode */ }
  return ''
}
