// Sitenin tam adresi: canonical, hreflang, Open Graph, JSON-LD, sitemap ve robots.txt buradan beslenir.
// Öncelik: SITE_URL ortam değişkeni → Vercel'in üretim alan adı (VERCEL_PROJECT_PRODUCTION_URL,
// derleme sırasında Vercel verir) → yerel geliştirme için örnek adres.
const fromVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : undefined;

export const SITE_URL = process.env.SITE_URL || fromVercel || 'https://villora.example';
