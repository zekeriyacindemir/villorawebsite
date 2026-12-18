import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

// vercel.json'daki güvenlik başlıkları: CSP, sitenin satır içi scriptlerini kapsamalı
// ve başlıklar uygulandığında site (film, galeri, menü) bozulmadan çalışmalı.
type Header = { key: string; value: string };
const vercel = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
  headers: { source: string; headers: Header[] }[];
};
const global = vercel.headers.find((h) => h.source === '/(.*)')!;
const headers = Object.fromEntries(global.headers.map((h) => [h.key.toLowerCase(), h.value]));
const csp = headers['content-security-policy'];

function inlineScriptHashes(dir = 'dist'): Set<string> {
  const out = new Set<string>();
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

test('vercel.json temel güvenlik başlıklarını içerir', () => {
  expect(csp).toBeTruthy();
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).toContain("object-src 'none'");
  expect(csp).not.toMatch(/script-src[^;]*'unsafe-inline'/);
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['permissions-policy']).toBeTruthy();
});

test('CSP derlenmiş sitedeki her satır içi scripti kapsar (güncel değilse: npm run csp)', () => {
  const missing = [...inlineScriptHashes()].filter((h) => !csp.includes(h));
  expect(missing).toEqual([]);
});

for (const path of ['/', '/tr/', '/properties/villa-aster/', '/tr/mulkler/villa-corvo/', '/contact/']) {
  test(`başlıklar uygulanınca ${path} bozulmaz`, async ({ page }) => {
    const violations: string[] = [];
    page.on('console', (m) => {
      if (/Content Security Policy|Refused to/i.test(m.text())) violations.push(m.text());
    });
    await page.route('**/*', async (route) => {
      try {
        const res = await route.fetch();
        await route.fulfill({ response: res, headers: { ...res.headers(), ...headers } });
      } catch {
        // Sayfa değişirken iptal edilen istek (ör. film kareleri): yok say
      }
    });
    await page.goto(path);
    if (await page.locator('[data-film]').count()) {
      await expect(page.locator('[data-film]').first()).toHaveClass(/is-ready/);
    }
    if (await page.locator('.gallery__open').count()) {
      // Galeri betiği (define:vars) CSP altında çalışmalı: lightbox açılır ve sayaç yazılır
      const first = page.locator('.gallery__open').first();
      await first.scrollIntoViewIfNeeded();
      await first.click();
      await expect(page.locator('[data-lightbox] [data-lb-count]')).toHaveText(/^1 /);
    }
    expect(violations).toEqual([]);
  });
}
