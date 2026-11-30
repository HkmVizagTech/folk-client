/** @type {import('next').NextConfig} */

// Legacy Vite env names (VITE_*) are still honoured so existing Vercel
// settings keep working; new deployments should use NEXT_PUBLIC_*.
const pick = (name) => process.env[`NEXT_PUBLIC_${name}`] ?? process.env[`VITE_${name}`] ?? '';
const legacyEnv = Object.fromEntries(
  [
    'BACKEND_URL', 'API_BASE_URL', 'RAZORPAY_KEY', 'RAZORPAY_KEY_ID',
    'FIREBASE_API_KEY', 'FIREBASE_AUTH_DOMAIN', 'FIREBASE_PROJECT_ID',
    'FIREBASE_STORAGE_BUCKET', 'FIREBASE_MESSAGING_SENDER_ID',
    'FIREBASE_APP_ID', 'FIREBASE_MEASUREMENT_ID', 'SITE_URL',
  ].map((n) => [`NEXT_PUBLIC_${n}`, pick(n)]),
);

const nextConfig = {
  distDir: process.env.NEXT_DIST_DIR || '.next',
  reactStrictMode: true,
  poweredByHeader: false,
  env: legacyEnv,
  images: { remotePatterns: [{ protocol: 'https', hostname: '**' }] },
  experimental: { optimizePackageImports: ['lucide-react', 'date-fns', 'recharts'] },
  async headers() {
    return [
      { source: '/sw.js', headers: [
        { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
        { key: 'Service-Worker-Allowed', value: '/' },
      ] },
      { source: '/:path*', headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ] },
    ];
  },
};

export default nextConfig;
