/**
 * Broşür linki koruması: sadece kendi sitemizdeki public/brochures/ altındaki bir PDF'e izin verir.
 * Yanlışlıkla girilen javascript:, data:, dış site adresi veya ../ içeren yol derlemeyi durdurur;
 * böylece hatalı link hiçbir zaman yayına çıkmaz.
 */
const SAFE_BROCHURE = /^\/brochures\/[A-Za-z0-9][A-Za-z0-9_-]*(\.[A-Za-z0-9_-]+)*\.pdf$/;

export function brochureHref(path: string | undefined): string | undefined {
  if (!path) return undefined;
  if (!SAFE_BROCHURE.test(path)) {
    throw new Error(
      `Geçersiz broşür yolu: "${path}". Broşür public/brochures/ altında bir PDF olmalı, örn. "/brochures/villa-aster.pdf".`,
    );
  }
  return path;
}
