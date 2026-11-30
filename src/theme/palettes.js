// FOLK colours: Krishna blue and gold. One place defines every brand colour;
// Tailwind reads the CSS variables built from it (see tailwind.config.js), so
// changing a value here recolours the whole site: public pages, member app and
// admin screens. More themes can be added to THEMES and switched with
// <html data-theme="name">.
//
// Only the brand colours change between themes:
//   primary    -> the `navy` tokens (buttons, headings, active states)
//   highlight  -> the `saffron` tokens (kickers, icons, badges, accents)
//   gold       -> the `marigold` tokens
//   surfaces   -> sand / blush / sage / paper / line
// Text (ink), leaf and coral stay the same everywhere.

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const toHex = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`
const mix = (a, b, t) => { const x = hex(a); const y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)) }

/** 50-900 scale around a primary (700): tints toward white, shades toward black. */
export const scale = (primary) => ({
  50: mix(primary, '#ffffff', 0.93),
  100: mix(primary, '#ffffff', 0.83),
  200: mix(primary, '#ffffff', 0.66),
  300: mix(primary, '#ffffff', 0.46),
  400: mix(primary, '#ffffff', 0.26),
  500: mix(primary, '#ffffff', 0.12),
  600: mix(primary, '#ffffff', 0.05),
  700: primary,
  800: mix(primary, '#000000', 0.22),
  900: mix(primary, '#000000', 0.42),
})

export const THEMES = {
  royal: {
    label: 'Krishna blue & gold',
    primary: '#24408E',
    saffron: { light: '#E3C77E', DEFAULT: '#C9A24B', dark: '#765A17', 50: '#FAF5E6', 100: '#F1E5BE' },
    marigold: { light: '#EAD392', DEFAULT: '#D4AE55', dark: '#8F7220' },
    sand: '#EEF0F6', blush: '#F6ECEA', sage: '#E8EFEA', paper: '#FAF8F3', paperDark: '#EFEDE7', line: '#E6E4DE',
  },
}

export const DEFAULT_THEME = 'royal'

const triplet = (h) => hex(h).join(' ')

/** CSS custom properties (space-separated RGB, so Tailwind can add opacity) for one theme. */
export const themeVars = (t) => {
  const vars = {}
  const navy = scale(t.primary)
  Object.entries(navy).forEach(([k, v]) => { vars[`--c-navy-${k}`] = triplet(v) })
  vars['--c-saffron'] = triplet(t.saffron.DEFAULT)
  vars['--c-saffron-light'] = triplet(t.saffron.light)
  vars['--c-saffron-dark'] = triplet(t.saffron.dark)
  vars['--c-saffron-50'] = triplet(t.saffron[50])
  vars['--c-saffron-100'] = triplet(t.saffron[100])
  vars['--c-marigold'] = triplet(t.marigold.DEFAULT)
  vars['--c-marigold-light'] = triplet(t.marigold.light)
  vars['--c-marigold-dark'] = triplet(t.marigold.dark)
  vars['--c-sand'] = triplet(t.sand)
  vars['--c-blush'] = triplet(t.blush)
  vars['--c-sage'] = triplet(t.sage)
  vars['--c-paper'] = triplet(t.paper)
  vars['--c-paper-dark'] = triplet(t.paperDark)
  vars['--c-line'] = triplet(t.line)
  return vars
}
