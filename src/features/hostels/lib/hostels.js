import { CheckCircle2, XCircle, Ban, Clock } from 'lucide-react'

export const emptyListing = { name: '', description: '', capacity: '', amenities: '', images: [], residencyId: '', residencyName: '' }
export const emptyBooking = { checkIn: '', checkOut: '', guestCount: 1, notes: '' }

export const normalize = (status) => (status || '').toLowerCase()

export const STATUS = {
  approved: { tone: 'success', icon: CheckCircle2 },
  rejected: { tone: 'danger', icon: XCircle },
  cancelled: { tone: 'neutral', icon: Ban },
  pending: { tone: 'saffron', icon: Clock },
}
export const statusMeta = (status) => STATUS[normalize(status)] || STATUS.pending

/** All photos of a listing; older listings only have one `img`. */
export const listingImages = (listing) => (Array.isArray(listing?.images) && listing.images.length ? listing.images : listing?.img ? [listing.img] : [])

export const MAX_LISTING_IMAGES = 6

export const listingToForm = (listing) => ({
  name: listing.name || '',
  description: listing.description || '',
  capacity: listing.capacity ? String(listing.capacity) : '',
  amenities: Array.isArray(listing.amenities) ? listing.amenities.join(', ') : '',
  images: listingImages(listing),
  residencyId: listing.residencyId || '',
  residencyName: listing.residencyName || '',
})

export const listingPayload = (form) => ({
  name: form.name,
  description: form.description,
  // Capacity is optional: 0 means "not given".
  capacity: parseInt(form.capacity, 10) || 0,
  amenities: form.amenities.split(',').map((a) => a.trim()).filter(Boolean),
  residencyId: form.residencyId || '',
  residencyName: form.residencyName || '',
  images: form.images,
  img: form.images[0] || '',
})

/** Days a stay covers, counting both the check-in and the check-out day. */
export const stayDays = (b) => {
  const a = new Date(`${b.checkIn}T00:00:00`), z = new Date(`${b.checkOut}T00:00:00`)
  const n = Math.round((z - a) / 86400000) + 1
  return Number.isFinite(n) && n > 0 ? n : 1
}
export const daysLabel = (b) => `${stayDays(b)} day${stayDays(b) > 1 ? 's' : ''}`

export const guestLabel = (count) => `${count} guest${count > 1 ? 's' : ''}`

/** Downscales a chosen photo so the listing document stays small. */
export const readListingImage = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onerror = () => reject(new Error('Could not read that file.'))
  reader.onload = (ev) => {
    const img = new Image()
    img.onerror = () => reject(new Error('That image could not be opened.'))
    img.onload = () => {
      const scale = Math.min(1, 800 / img.width)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/jpeg', 0.7))
    }
    img.src = ev.target.result
  }
  reader.readAsDataURL(file)
})
