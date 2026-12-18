/** A yatra can price by category (Student, Working professional…): `trip.priceTiers = [{ id, label, price }]`. */
export const tiersOf = (trip) => (Array.isArray(trip?.priceTiers) ? trip.priceTiers : [])
  .filter((t) => t && t.id && Number.isFinite(Number(t.price)) && Number(t.price) >= 0)
  .map((t) => ({ id: String(t.id), label: String(t.label || t.id), price: Number(t.price) }))

/** The category with this id, or the first one; null when the yatra has a single price. */
export const tierOf = (trip, id) => {
  const list = tiersOf(trip)
  return list.length ? (list.find((t) => t.id === id) || list[0]) : null
}

/** Lowest per-person price (what a card shows after "From"). */
export const fromPrice = (trip) => {
  const list = tiersOf(trip)
  return list.length ? Math.min(...list.map((t) => t.price)) : Number(trip?.price) || 0
}
export const hasTiers = (trip) => tiersOf(trip).length > 1
