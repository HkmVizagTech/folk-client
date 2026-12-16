export const TRIP_STATUSES = ['draft', 'upcoming', 'ongoing', 'completed', 'cancelled']
export const REG_STATUSES = ['pending', 'confirmed', 'waitlisted', 'cancelled']

// Images live in the R2 bucket and the trip document only holds their URLs.
export const GALLERY_MAX = 12

export const UPLOAD_PHASE_LABEL = {
  compressing: 'Compressing…',
  requesting: 'Preparing…',
  uploading: 'Uploading…',
}

// Stable key for a location row - React keys and reordering both depend on it.
export const newLocationId = () => {
  const uuid = globalThis.crypto?.randomUUID?.()
  if (uuid) return uuid
  return `loc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export const EMPTY_FORM = {
  slug: '',
  title: '',
  subtitle: '',
  location: '',
  // Where the group sets off from; the route on the Yatras page starts here.
  departFrom: '',
  // Same yatra every year? Give every edition the same series name and they link together.
  series: '',
  // Heading and intro of the past-editions section; blank = a generic one built from the place name.
  editionsTitle: '',
  editionsIntro: '',
  description: '',
  coverImage: '',
  gallery: [],
  startDate: '',
  endDate: '',
  durationLabel: '',
  price: '',
  // What the yatra really costs when the temple subsidises it; shown struck through.
  originalPrice: '',
  advanceAmount: '',
  balanceDueDate: '',
  capacity: '',
  // Optional free text such as 'College students'; blank means everyone.
  eligibility: '',
  status: 'draft',
  registrationOpen: false,
  // Online defaults ON so a trip that predates these fields behaves as before.
  onlinePaymentEnabled: true,
  cashPaymentEnabled: false,
  highlights: [],
  itinerary: [],
  // Extra questions and answers shown on the trip page, after the standard ones.
  faqs: [],
  locations: [],
  inclusions: [],
  exclusions: [],
  meetingPoint: '',
  contactPhone: '',
}
