// Files in public/ are served before this route, so it only answers for images that do not exist yet.
// A real 404 lets <img onError> fall back at once instead of downloading the app page.
export function GET() {
  return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
}
