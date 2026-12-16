// Local testing only (localhost, never in a production build): `?devUid=<user id>` makes every call go out as
// `Bearer uid:<id>`, which only the local demo server (folk-server-main `npm run demo`) understands.
// Remembered for the browser tab, so moving between pages keeps the same person.
export const devToken = () => {
  if (process.env.NODE_ENV === 'production' || typeof window === 'undefined') return null;
  if (!/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) return null;
  try {
    const q = new URLSearchParams(window.location.search).get('devUid');
    if (q) window.sessionStorage.setItem('folk.devUid', q);
    const id = window.sessionStorage.getItem('folk.devUid');
    return id ? `uid:${id}` : null;
  } catch { return null; }
};
