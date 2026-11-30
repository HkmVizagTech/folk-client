/**
 * Client-side navigation for plain links. A Next.js router is registered once
 * by <RouterBridge/>; until then (or outside React) it falls back to a normal
 * page load so a link never silently does nothing.
 */
let router = null;

export const registerRouter = (r) => { router = r; };

export const navigate = (path) => {
  if (typeof window === 'undefined') return;
  if (window.location.pathname + window.location.search === path) return;
  if (router) router.push(path);
  else window.location.assign(path);
};
