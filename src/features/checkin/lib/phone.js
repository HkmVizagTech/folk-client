/** Ten-digit Indian mobile from whatever was typed or pasted (+91, 0, spaces, dashes), or '' when it cannot be one. */
export const tenDigits = (value) => {
  let d = String(value || '').replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  return /^[6-9]\d{9}$/.test(d) ? d : ''
}
