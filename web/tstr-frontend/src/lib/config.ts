// src/lib/config.ts
// Central configuration with build-time fallbacks
// Cloudflare Pages env vars (PUBLIC_*) are replaced at build time, but if not set,
// we fall back to the production domain.

export const BASE_URL = import.meta.env.PUBLIC_BASE_URL || 'https://tstrhub.com';

export const SITE_NAME = 'TSTR Hub';
export const SITE_DESCRIPTION = 'Specialist Testing Services, Products and Solutions Directory';
export const OG_IMAGE = `${BASE_URL}/og/default.png`;
export const FAVICON_32 = `${BASE_URL}/favicon-32x32.png`;
