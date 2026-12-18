export type Lang = 'en' | 'tr';
export const langs: Lang[] = ['en', 'tr'];

export type RouteKey = 'home' | 'properties' | 'property' | 'contact';

const paths: Record<Lang, Record<RouteKey, string>> = {
  en: { home: '/', properties: '/properties/', property: '/properties/:slug/', contact: '/contact/' },
  tr: { home: '/tr/', properties: '/tr/mulkler/', property: '/tr/mulkler/:slug/', contact: '/tr/iletisim/' },
};

export function path(lang: Lang, key: RouteKey, slug?: string) {
  return paths[lang][key].replace(':slug', slug ?? '');
}

/** Aynı sayfanın her dildeki karşılığı (hreflang ve dil değiştirici için). */
export function alternates(key: RouteKey, slug?: string): Record<Lang, string> {
  return { en: path('en', key, slug), tr: path('tr', key, slug) };
}

export const htmlLang: Record<Lang, string> = { en: 'en', tr: 'tr' };
export const ogLocale: Record<Lang, string> = { en: 'en_US', tr: 'tr_TR' };
