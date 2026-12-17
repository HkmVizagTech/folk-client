// "Add member" / "New event" shortcuts: remember that the target page should open its form, and let it ask once on mount.
const KEY = 'folk.openForm'
export const requestOpen = (what) => { try { sessionStorage.setItem(KEY, what) } catch { /* private mode */ } }
export const consumeOpen = (what) => {
  try { if (sessionStorage.getItem(KEY) === what) { sessionStorage.removeItem(KEY); return true } } catch { /* private mode */ }
  return false
}
