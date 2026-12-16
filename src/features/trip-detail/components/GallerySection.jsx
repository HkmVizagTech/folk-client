import { Camera } from 'lucide-react'
import Photo from '../../trips/components/Photo'
import { surfaceFor } from '../../trips/lib/locations'
import DetailSection from './DetailSection'

// Pinterest-style masonry: tiles keep different heights and flow down the columns.
const RATIOS = ['aspect-[4/5]', 'aspect-square', 'aspect-[3/4]', 'aspect-[4/3]', 'aspect-[5/6]', 'aspect-[1/1]']

const GallerySection = ({ trip, images, onOpen }) => (
  <DetailSection id="gallery" icon={Camera} kicker="Gallery" title="A glimpse of the road">
    <div className="columns-2 gap-3 sm:columns-3 sm:gap-4">
      {images.map((src, i) => (
        <button
          key={i} type="button" onClick={() => onOpen(i)} aria-label={`Open gallery image ${i + 1} of ${images.length}`}
          className="group mb-3 block w-full break-inside-avoid overflow-hidden rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 sm:mb-4"
        >
          <Photo
            src={src} alt={`${trip.title || 'Yatra'} photo ${i + 1}`} tone={surfaceFor(`${trip.slug || trip.id}-${i}`)} icon={<Camera size={22} strokeWidth={1.5} />}
            className={`w-full ${RATIOS[i % RATIOS.length]}`} imgClassName="group-hover:scale-105"
          />
        </button>
      ))}
    </div>
  </DetailSection>
)

export default GallerySection
