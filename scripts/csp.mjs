// vercel.json güvenlik başlıklarını üretir. Derlemeden sonra çalıştır: npm run build && npm run csp
// CSP, sitedeki satır içi scriptlerin SHA-256 özetlerini içerir; script değişirse bu komutu tekrar çalıştır.
// (tests/headers.spec.ts, özetler güncel değilse hata verir.)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

function inlineScriptHashes(dir) {
  const out = new Set();
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) inlineScriptHashes(p).forEach((h) => out.add(h));
    else if (p.endsWith('.html')) {
      const html = readFileSync(p, 'utf8');
      for (const m of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
        if (/application\/ld\+json/.test(m[1])) continue;
        out.add(`'sha256-${createHash('sha256').update(m[2]).digest('base64')}'`);
      }
    }
  }
  return out;
}

const hashes = [...inlineScriptHashes('dist')].sort();
const csp = [
  "default-src 'self'",
  `script-src 'self' ${hashes.join(' ')}`,
  // Kaydırmalı film ve bileşenler style="--değişken" kullanır; stil enjeksiyonu script çalıştıramaz.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  // Vite küçük font alt kümelerini CSS içine data: olarak gömer
  "font-src 'self' data:",
  "media-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

const config = {
  $schema: 'https://openapi.vercel.sh/vercel.json',
  trailingSlash: true,
  headers: [
    {
      source: '/(.*)',
      headers: [
        { key: 'Content-Security-Policy', value: csp },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
        { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
        { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
      ],
    },
    {
      // Adı içerik özetli derleme dosyaları ve video kareleri: uzun süre önbellekte kalabilir
      source: '/_astro/(.*)',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
    },
    {
      source: '/media/(.*)',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }],
    },
  ],
};

writeFileSync('vercel.json', JSON.stringify(config, null, 2) + '\n');
console.log(`vercel.json yazıldı — ${hashes.length} satır içi script özeti CSP'de.`);
