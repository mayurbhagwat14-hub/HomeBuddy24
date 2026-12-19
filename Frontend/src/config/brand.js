// Single source of truth for the app brand (name, logo, colours).
// Admin "Branding Settings" values (from the API) override these when set.

export const BRAND_NAME = 'K2 Pure';
export const BRAND_LOGO = '/k2pure-logo.png'; // square logo, already contains the "K2 PURE" wordmark
export const BRAND_BADGE = '/k2pure-badge.png'; // mountain only, for tiny icons
export const BRAND_SUPPORT_EMAIL = 'support@k2pure.in';

export const BRAND_COLORS = {
  navy: '#0B1F66', // "K2"
  blue: '#1A6FE0', // "PURE" / mountain
};

/** Resolve a logo path coming from branding settings into a usable URL */
export const resolveLogoUrl = (logo) => {
  const src = logo || BRAND_LOGO;
  if (src.startsWith('http') || src.startsWith('/') || src.startsWith('data:')) return src;
  const apiOrigin = import.meta.env.VITE_API_BASE_URL?.replace(/\/api\/?$/, '') || 'http://localhost:5000';
  return `${apiOrigin}/${src}`;
};
