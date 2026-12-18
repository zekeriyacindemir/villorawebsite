import { test, expect } from '@playwright/test';
import { brochureHref } from '../src/config/brochure';

// Broşür linki sadece kendi sitemizdeki /brochures/ altındaki bir PDF'e gidebilir.
// Yanlışlıkla girilmiş javascript:, data: veya dış site adresi derlemeyi durdurmalı.
test.describe('broşür linki koruması', () => {
  test('geçerli yolu aynen kabul eder', () => {
    expect(brochureHref('/brochures/villa-aster.pdf')).toBe('/brochures/villa-aster.pdf');
  });

  test('boş değer düğmeyi gizler', () => {
    expect(brochureHref(undefined)).toBeUndefined();
    expect(brochureHref('')).toBeUndefined();
  });

  for (const bad of [
    'javascript:alert(1)',
    'data:application/pdf;base64,AAAA',
    'https://baska-site.example/brosur.pdf',
    '//baska-site.example/brosur.pdf',
    '/brochures/../secret.pdf',
    '/brochures/villa.exe',
    '/other/villa.pdf',
  ]) {
    test(`reddeder: ${bad}`, () => {
      expect(() => brochureHref(bad)).toThrow(/broşür/i);
    });
  }
});
