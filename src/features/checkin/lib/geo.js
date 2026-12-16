/**
 * This phone's position, once, for the centre's optional location check. Resolves to { lat, lng } or null when it
 * is unavailable, denied or slow: the server decides what a missing location means (flag it, or ask again).
 */
export const getPosition = (timeoutMs = 8000) => new Promise((resolve) => {
  if (typeof navigator === 'undefined' || !navigator.geolocation) { resolve(null); return }
  const timer = setTimeout(() => resolve(null), timeoutMs + 1000)
  navigator.geolocation.getCurrentPosition(
    (p) => { clearTimeout(timer); resolve({ lat: p.coords.latitude, lng: p.coords.longitude }) },
    () => { clearTimeout(timer); resolve(null) },
    { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 60000 },
  )
})
