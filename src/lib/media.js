// Where the site's photographs are served from: the Cloudflare R2 bucket's public address,
// under site/photos/<name>.jpg. Set NEXT_PUBLIC_MEDIA_URL to move them (for example to a custom domain).
const DEFAULT_MEDIA_URL = 'https://pub-0442eb2a1ea84738818c7445dae5c208.r2.dev/site';

export const MEDIA_URL = (process.env.NEXT_PUBLIC_MEDIA_URL || DEFAULT_MEDIA_URL).replace(/\/+$/, '');

/** Public link for a site photo, e.g. photoUrl('hero-main'). */
export const photoUrl = (name) => `${MEDIA_URL}/photos/${name}.jpg`;
