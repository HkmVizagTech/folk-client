/** How a FOLK guide is shown everywhere: "GPVD · Gopeshwara Dasa" (code first), or just the name when there is no code. */
export const guideLabel = (u) => {
  const name = String((u && (u.name || u.fullName || u.displayName)) || '').trim().replace(/\s+/g, ' ')
  const code = String((u && u.guideCode) || '').trim().toUpperCase()
  return code && name ? `${code} · ${name}` : (name || code)
}
