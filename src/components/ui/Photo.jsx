import { createContext, useContext, useState } from 'react';
import { Lotus } from '../site/Ornament';
import { cn } from '../../lib/utils';
import { photoUrl } from '../../lib/media';

/**
 * Images already on the site (event photos...) lent to photo slots that have no file yet.
 * Each image is handed out once, in the order slots ask, so nothing repeats; slots left over show the lotus placeholder.
 */
export const PhotoFallbackContext = createContext({ pool: [], claim: () => undefined });

/**
 * Photo slot. Looks for the photo <name> in the media bucket (see lib/media.js); until that file exists it shows
 * `fallback` (or an image the site already has), and finally a soft lotus
 * placeholder, so layouts built around photography never look broken.
 *   <Photo name="about-main" fallback="/hero.png" alt="..." className="aspect-[4/5]" />
 */
const Photo = ({ name = 'photo', fallback, alt = '', className, imgClassName, position = 'center', priority = false }) => {
  const { claim } = useContext(PhotoFallbackContext);
  const [stage, setStage] = useState(0); // 0 = /photos file, 1 = stand-in, 2 = placeholder
  const standIn = fallback || (stage >= 1 ? claim(name) : undefined);
  const src = stage === 0 ? photoUrl(name) : standIn;

  if (stage >= 2 || (stage === 1 && !standIn)) {
    return (
      <div className={cn('relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-sand via-blush to-sage', className)} role={alt ? 'img' : undefined} aria-label={alt || undefined}>
        <span className="absolute inset-6 rounded-[inherit] border border-saffron/20" aria-hidden="true" />
        <Lotus className="h-10 w-auto text-saffron/50" />
      </div>
    );
  }
  return (
    <div className={cn('relative overflow-hidden bg-sand', className)}>
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setStage((s) => s + 1)}
        style={{ objectPosition: position }}
        className={cn('h-full w-full object-cover', imgClassName)}
      />
    </div>
  );
};

export default Photo;
