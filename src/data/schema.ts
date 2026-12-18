// schema.org yapılandırılmış veri üreticileri. Sahte fiyat/adres yok; yer tutucu iletişim bilgisi eklenmez.
import { brand, contact } from '../config/site';
import { path, type Lang } from '../i18n/routes';
import type { FaqItem } from '../i18n/ui';
import type { Property } from './properties';

const abs = (site: URL, p: string) => new URL(p, site).href;

export function agency(site: URL, lang: Lang) {
  const node: Record<string, unknown> = {
    '@type': 'RealEstateAgent',
    '@id': abs(site, '/#agency'),
    name: brand.plainName,
    alternateName: brand.name,
    url: abs(site, path(lang, 'home')),
    logo: abs(site, '/favicon.svg'),
    image: abs(site, '/og/villora.jpg'),
  };
  if (!contact.isPlaceholder) {
    node.email = contact.email;
    node.telephone = `+${contact.whatsapp}`;
  }
  return node;
}

export function website(site: URL) {
  return {
    '@type': 'WebSite',
    '@id': abs(site, '/#website'),
    name: brand.plainName,
    url: abs(site, '/'),
    inLanguage: ['en', 'tr'],
    publisher: { '@id': abs(site, '/#agency') },
  };
}

export function breadcrumbs(site: URL, items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(site, it.path) })),
  };
}

export function faqPage(site: URL, pagePath: string, items: FaqItem[], lang: Lang) {
  return {
    '@type': 'FAQPage',
    '@id': abs(site, pagePath) + '#faq',
    inLanguage: lang,
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

const num = (v: string) => Number(v.replace(/[^\d]/g, '')) || undefined;

export function listing(site: URL, p: Property, lang: Lang, images: string[]) {
  const url = abs(site, path(lang, 'property', p.slug));
  const spec = (k: string) => p.specs.find((s) => s.key === k)?.value.en ?? '';
  return [
    {
      '@type': 'RealEstateListing',
      '@id': url + '#listing',
      url,
      name: p.name,
      description: p.description[lang],
      inLanguage: lang,
      image: images,
      provider: { '@id': abs(site, '/#agency') },
      about: { '@id': url + '#residence' },
    },
    {
      '@type': 'SingleFamilyResidence',
      '@id': url + '#residence',
      name: p.name,
      description: p.description[lang],
      numberOfBedrooms: num(spec('bed')),
      numberOfBathroomsTotal: num(spec('bath')),
      floorSize: { '@type': 'QuantitativeValue', value: num(spec('area')), unitCode: 'MTK' },
      amenityFeature: p.specs
        .filter((s) => ['pool', 'garage', 'garden', 'smart', 'outdoor'].includes(s.key))
        .map((s) => ({ '@type': 'LocationFeatureSpecification', name: s.label[lang], value: s.value[lang] })),
    },
  ];
}
