import { SITE_URL } from '../lib/seo/site';

export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/admin', '/access', '/createadmin', '/devotees', '/my-members', '/reports', '/messages', '/activity', '/edit-history', '/attendance', '/a/', '/residencies', '/my-residency', '/profile', '/sadhana', '/trips/manage'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
