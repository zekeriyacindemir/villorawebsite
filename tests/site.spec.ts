import { test, expect, type Page } from '@playwright/test';

const SITE = 'https://villora.example';
const PAGES = [
  { path: '/', lang: 'en', alt: '/tr/' },
  { path: '/tr/', lang: 'tr', alt: '/' },
  { path: '/properties/', lang: 'en', alt: '/tr/mulkler/' },
  { path: '/tr/mulkler/', lang: 'tr', alt: '/properties/' },
  { path: '/properties/villa-aster/', lang: 'en', alt: '/tr/mulkler/villa-aster/' },
  { path: '/tr/mulkler/villa-aster/', lang: 'tr', alt: '/properties/villa-aster/' },
  { path: '/properties/villa-corvo/', lang: 'en', alt: '/tr/mulkler/villa-corvo/' },
  { path: '/tr/mulkler/villa-corvo/', lang: 'tr', alt: '/properties/villa-corvo/' },
  { path: '/contact/', lang: 'en', alt: '/tr/iletisim/' },
  { path: '/tr/iletisim/', lang: 'tr', alt: '/contact/' },
];

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  return errors;
}

for (const p of PAGES) {
  test.describe(p.path, () => {
    test('açılır, konsol temiz, tek h1, yatay taşma yok', async ({ page }) => {
      const errors = collectErrors(page);
      const res = await page.goto(p.path);
      expect(res?.status()).toBe(200);
      await page.waitForLoadState('networkidle');
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('html')).toHaveAttribute('lang', p.lang);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });

    test('SEO: canonical, hreflang, Open Graph, JSON-LD', async ({ page }) => {
      await page.goto(p.path);
      const head = page.locator('head');
      await expect(head.locator('link[rel=canonical]')).toHaveAttribute('href', SITE + p.path);
      await expect(head.locator(`link[hreflang=${p.lang}]`)).toHaveAttribute('href', SITE + p.path);
      const other = p.lang === 'en' ? 'tr' : 'en';
      await expect(head.locator(`link[hreflang=${other}]`)).toHaveAttribute('href', SITE + p.alt);
      const enPath = p.lang === 'en' ? p.path : p.alt;
      await expect(head.locator('link[hreflang=x-default]')).toHaveAttribute('href', SITE + enPath);
      await expect(head.locator('meta[property="og:title"]')).toHaveCount(1);
      await expect(head.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https:\/\/villora\.example\/og\/.+\.jpg$/);
      await expect(head.locator('meta[property="og:locale"]')).toHaveAttribute('content', p.lang === 'en' ? 'en_US' : 'tr_TR');
      await expect(head.locator('meta[name=description]')).toHaveAttribute('content', /.{50,}/);
      const ld = await head.locator('script[type="application/ld+json"]').textContent();
      const data = JSON.parse(ld!);
      const types = data['@graph'].map((n: { '@type': string }) => n['@type']);
      expect(types).toContain('RealEstateAgent');
      if (p.path.includes('villa-')) {
        expect(types).toEqual(expect.arrayContaining(['RealEstateListing', 'SingleFamilyResidence', 'BreadcrumbList', 'FAQPage']));
        expect(ld).not.toMatch(/"price"|"address"/);
      }
    });

    test('dil değiştirici karşı sayfaya gider', async ({ page }) => {
      await page.goto(p.path);
      const href = await page.locator('header a[hreflang]').first().getAttribute('href');
      expect(href).toBe(p.alt);
    });
  });
}

test('tüm iç bağlantılar çalışır, dış bağlantılar güvenli', async ({ page, request }) => {
  const internal = new Set<string>();
  for (const p of PAGES) {
    await page.goto(p.path);
    const links = await page.locator('a[href]').evaluateAll((as) =>
      as.map((a) => ({ href: a.getAttribute('href')!, target: a.getAttribute('target'), rel: a.getAttribute('rel') })),
    );
    for (const l of links) {
      if (l.href.startsWith('/')) internal.add(l.href.split('#')[0]);
      if (l.target === '_blank') expect(l.rel, l.href).toContain('noopener');
      expect(l.href, 'dış bağlantı olmamalı').not.toMatch(/^https?:/);
    }
  }
  for (const href of internal) {
    const r = await request.get(href);
    expect(r.status(), href).toBe(200);
  }
});

test('bilinmeyen adres 404 sayfası verir ve indekslenmez', async ({ page }) => {
  const res = await page.goto('/yok-boyle-sayfa/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
});

test('sitemap iki dilin alternatiflerini içerir', async ({ request }) => {
  const xml = await (await request.get('/sitemap-0.xml')).text();
  expect(xml).toContain(`${SITE}/tr/mulkler/villa-aster/`);
  expect(xml).toMatch(/hreflang="tr"/);
  expect(xml).not.toContain('404');
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
});

test.describe('kaydırmalı film', () => {
  test('kaydırma ileri ve geri sarar, altyazı değişir', async ({ page }) => {
    await page.goto('/');
    const film = page.locator('[data-film]').first();
    await expect(film).toHaveClass(/is-ready/);
    const len = await film.evaluate((el) => el.offsetHeight - innerHeight);
    const at = async (f: number) => {
      await page.evaluate((y) => window.scrollTo(0, y), Math.round(len * f));
      await page.waitForTimeout(700);
      return film.evaluate((el) => Number(el.style.getPropertyValue('--p')));
    };
    expect(await at(0.5)).toBeCloseTo(0.5, 1);
    await expect(film.locator('.film__caption.is-active')).toHaveCount(1);
    expect(await at(0.9)).toBeCloseTo(0.9, 1);
    expect(await at(0.2)).toBeCloseTo(0.2, 1); // geri sarma
    await expect(film.locator('.film__time, [data-time]')).toHaveCount(0); // saniye barı yok
  });

  test('film yumuşak girer ve çıkar, yazılar birlikte solar', async ({ page }) => {
    await page.goto('/properties/villa-aster/');
    const films = page.locator('[data-film]');
    const inner = films.nth(1); // iç mekân filmi: sayfanın ortasında
    const v = (name: string) => inner.evaluate((el, n) => Number(getComputedStyle(el).getPropertyValue(n) || 'NaN'), name);
    const top = await inner.evaluate((el) => el.getBoundingClientRect().top + scrollY);
    const len = await inner.evaluate((el) => el.offsetHeight);
    const vh = await page.evaluate(() => innerHeight);
    // Film ekranın alt yarısındayken: giriş yarım
    await page.evaluate((y) => scrollTo(0, y), Math.round(top - vh / 2));
    await page.waitForTimeout(500);
    const half = await v('--in');
    expect(half).toBeGreaterThan(0.3);
    expect(half).toBeLessThan(0.7);
    // Tam sabitlendiğinde: giriş bitti, çıkış başlamadı
    await page.evaluate((y) => scrollTo(0, y), Math.round(top + 10));
    await page.waitForTimeout(500);
    expect(await v('--in')).toBe(1);
    expect(await v('--out')).toBe(0);
    // Film biterken: çıkış ilerler
    await page.evaluate((y) => scrollTo(0, y), Math.round(top + len - vh * 0.6));
    await page.waitForTimeout(500);
    expect(await v('--out')).toBeGreaterThan(0.3);
    const capsOpacity = await inner.locator('.film__captions').evaluate((el) => Number(getComputedStyle(el).opacity));
    expect(capsOpacity).toBeLessThan(0.6);
  });

  test('bölüm yazıları görünür alana girince belirir', async ({ page }) => {
    await page.goto('/');
    const wrap = page.locator('main .section > .wrap').first();
    await expect(wrap).not.toHaveClass(/is-in/);
    await wrap.scrollIntoViewIfNeeded();
    await expect(wrap).toHaveClass(/is-in/);
  });

  test('ilk açılışta sadece ilk filmin kareleri iner', async ({ page }) => {
    const frames: string[] = [];
    page.on('request', (r) => /\/media\/[^/]+\/(d|m)\//.test(r.url()) && frames.push(r.url()));
    await page.goto('/properties/villa-aster/');
    await page.waitForTimeout(1500);
    expect(frames.length).toBeGreaterThan(0);
    expect(frames.every((u) => u.includes('/coast-exterior/'))).toBe(true);
  });

  // Windows'ta "animasyon efektleri" kapalıysa Chrome hareket azaltma bildirir; film yine de
  // kaydırmayla oynamalı (kullanıcı kontrolünde, kendiliğinden oynamaz). Sadece yumuşak kaydırma kapanır.
  test('hareket azaltmada film yine kaydırmayla oynar, yumuşak kaydırma kapalı', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const frames: string[] = [];
    page.on('request', (r) => /\/media\/[^/]+\/(d|m)\//.test(r.url()) && frames.push(r.url()));
    await page.goto('/');
    await page.waitForTimeout(1000);
    expect(frames.length).toBeGreaterThan(0);
    await expect(page.locator('[data-film]').first()).toHaveClass(/is-live/);
    await expect(page.locator('html')).not.toHaveClass(/lenis/);
  });
});

// Büyük resim gelemese bile (yavaş/kopuk bağlantı, kapalı sunucu) tam ekran boş kalmamalı:
// önce zaten yüklü küçük resim gösterilir, büyük resim gelince yerine geçer.
test('galeri: büyük resim yüklenemezse küçük resim görünür kalır', async ({ page }) => {
  await page.goto('/properties/villa-corvo/');
  const first = page.locator('.gallery__open').first();
  await first.scrollIntoViewIfNeeded();
  await expect.poll(() => first.locator('img').evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  const fullUrls = await first.evaluate((b: HTMLElement) => [b.dataset.full!, b.dataset.fullWebp!]);
  await page.route((u) => fullUrls.some((f) => u.pathname === f), (r) => r.abort());
  await first.click();
  const img = page.locator('[data-lightbox] [data-lb-img]');
  await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
});

test('galeri: büyük resim yüklenince küçük resmin yerine geçer', async ({ page }) => {
  await page.goto('/properties/villa-corvo/');
  const first = page.locator('.gallery__open').first();
  await first.scrollIntoViewIfNeeded();
  const fullUrls = await first.evaluate((b: HTMLElement) => [b.dataset.full!, b.dataset.fullWebp!]);
  await first.click();
  const img = page.locator('[data-lightbox] [data-lb-img]');
  await expect.poll(() => img.evaluate((i: HTMLImageElement) => new URL(i.currentSrc).pathname)).toMatch(
    new RegExp(fullUrls.map((u) => u.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')),
  );
});

test('galeri tam ekran açılır, klavyeyle gezilir', async ({ page }) => {
  await page.goto('/properties/villa-corvo/');
  const first = page.locator('.gallery__open').first();
  await first.scrollIntoViewIfNeeded();
  await first.click();
  const dlg = page.locator('[data-lightbox]');
  await expect(dlg).toBeVisible();
  await expect(dlg.locator('[data-lb-count]')).toHaveText(/^1 /);
  await page.keyboard.press('ArrowRight');
  await expect(dlg.locator('[data-lb-count]')).toHaveText(/^2 /);
  await page.keyboard.press('Escape');
  await expect(dlg).toBeHidden();
  await expect(first).toBeFocused();
});

test('iletişim: WhatsApp butonu göstermelik (bağlantı yok), e-posta çalışır, sahte form yok', async ({ page }) => {
  await page.goto('/tr/iletisim/');
  await expect(page.locator('form')).toHaveCount(0);
  await expect(page.locator('a[href*="wa.me"], a[href*="whatsapp"]')).toHaveCount(0);
  const wa = page.locator('#viewing button.btn', { hasText: 'WhatsApp' });
  await expect(wa).toBeVisible();
  const before = page.url();
  await wa.click();
  await page.waitForTimeout(300);
  expect(page.url()).toBe(before);
  expect(page.context().pages()).toHaveLength(1);
  await expect(page.locator('#viewing a[href^="mailto:"]').first()).toBeVisible();
});
