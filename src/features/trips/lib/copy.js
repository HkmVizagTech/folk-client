import { useSiteContent } from '../../../lib/siteContent'

/** The Yatras page wording as built in; the super admin can change any of it under Website content. */
export const YATRA_COPY = {
  headline: 'Upcoming yatras',
  accent: '',
  body: '',
  stepsTitle: 'From choosing a yatra to coming home',
  pastTitle: 'Past journeys',
  pastBody: 'Where the crew has been. Every finished yatra keeps its photos here.',
  ctaTitle: 'Group rates & custom yatras',
  ctaBody: 'Families, colleges and offices: we plan the route, stay and prasadam for you.',
  ctaLabel: 'Plan with us',
  items: [
    { title: 'Choose a yatra', description: 'Browse the journeys above and open the one that calls you.' },
    { title: 'Reserve your seat', description: 'Book in a minute and pay online or in cash, as the trip allows.' },
    { title: 'Join the group', description: 'Get confirmation in the app and meet the people you will travel with.' },
    { title: 'Travel and chant together', description: 'Take darshan, sing kirtan and share prasadam on the road.' },
  ],
}

/** Built-in wording with the admin's saved edits laid over it (blank fields keep the original). */
export const useYatraCopy = () => {
  const { data } = useSiteContent('yatras')
  if (!data) return YATRA_COPY
  const merged = { ...YATRA_COPY }
  Object.keys(YATRA_COPY).forEach((k) => { if (k !== 'items' && typeof data[k] === 'string' && data[k].trim()) merged[k] = data[k].trim() })
  if (Array.isArray(data.items)) merged.items = data.items.filter((s) => s && s.active !== false && s.title)
  return merged
}
