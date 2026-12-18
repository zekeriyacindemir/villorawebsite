import type { ImageMetadata } from 'astro';
import type { Lang } from '../i18n/routes';
import type { FaqItem } from '../i18n/ui';

/** Yerelleştirilmiş metin. */
type T = Record<Lang, string>;

/** Kaydırmalı film tanımı. Kareler scripts/build-media.sh ile public/media/<id>/ altına üretilir. */
export type Film = {
  id: string;
  /** Masaüstü / mobil kare sayısı (build-media.sh ile aynı olmalı). */
  frames: { d: number; m: number };
  /** Kaynak videonun süresi (saniye) — zaman göstergesi için. */
  seconds: number;
  /** Karelerin genişlik/yükseklik oranı. */
  ratio: number;
  /** Altyazılar: videonun hangi ilerleme aralığında (0–1) görünecekleri. */
  captions: { from: number; to: number; text: T }[];
  alt: T;
};

export type Spec = { key: string; label: T; value: T };

export type Property = {
  slug: string;
  name: string;
  /** Kartta ve sayfa başında görünen tek satır. */
  tagline: T;
  setting: T;
  description: T;
  intro: { title: T; body: T[] };
  exterior: { film: Film; title: T; body: T[]; points: { title: T; body: T }[] };
  interior?: { film: Film; title: T; body: T[]; points: { title: T; body: T }[] };
  specs: Spec[];
  /** Galeri: src/assets/stills altındaki dosya adı önekleri ve alt metinleri. */
  gallery: { file: string; alt: T }[];
  location: { title: T; body: T[]; nearby: { title: T; body: T }[] };
  faq: Record<Lang, FaqItem[]>;
  /** Gerçek broşür gelince public/brochures/ altına koy ve yolu yaz; boşsa düğme gizlenir. */
  brochure?: string;
  og: string;
  /** Tüm rakamlar demo — doğrulanınca false yap. */
  demo: boolean;
};

const aster: Property = {
  slug: 'villa-aster',
  name: 'Villa Aster',
  tagline: {
    en: 'A limestone villa on a Mediterranean clifftop',
    tr: 'Akdeniz’de bir yarın üstünde kireçtaşı villa',
  },
  setting: { en: 'Mediterranean coast', tr: 'Akdeniz kıyısı' },
  description: {
    en: 'Villa Aster is a two-storey limestone villa on a clifftop above the sea, with an infinity pool, a terraced garden and an open-plan interior around a marble kitchen island.',
    tr: 'Villa Aster, denizin üzerindeki bir yarda yer alan iki katlı kireçtaşı bir villa: sonsuzluk havuzu, teraslı bahçe ve mermer mutfak adası etrafında açık planlı bir iç mekân.',
  },
  intro: {
    title: { en: 'Built along the edge of the cliff', tr: 'Yarın kenarı boyunca kurulmuş' },
    body: [
      {
        en: 'The house is laid out as two long limestone volumes stepping down towards the water. Every main room faces the same direction: out over the pool to the open sea.',
        tr: 'Ev, suya doğru basamaklanan iki uzun kireçtaşı kütleden oluşur. Bütün ana odalar aynı yöne bakar: havuzun üzerinden açık denize.',
      },
      {
        en: 'Floor-to-ceiling glass slides away on the ground floor, so the living room, kitchen and terrace become one space in summer.',
        tr: 'Zemin kattaki yerden tavana camlar tamamen açılır; yazın salon, mutfak ve teras tek bir alana dönüşür.',
      },
    ],
  },
  exterior: {
    film: {
      id: 'coast-exterior',
      seconds: 10,
      frames: { d: 120, m: 60 },
      ratio: 16 / 9,
      alt: {
        en: 'Aerial film approaching a white limestone villa on a clifftop, with an infinity pool above the sea and palm trees.',
        tr: 'Deniz üzerindeki bir yarda, sonsuzluk havuzlu ve palmiyeli beyaz kireçtaşı villaya yaklaşan hava çekimi.',
      },
      captions: [
        { from: 0.04, to: 0.3, text: { en: 'On the cliff, above open water.', tr: 'Yarın üstünde, açık denize karşı.' } },
        { from: 0.36, to: 0.62, text: { en: 'An infinity pool that meets the horizon.', tr: 'Ufka karışan bir sonsuzluk havuzu.' } },
        { from: 0.68, to: 0.96, text: { en: 'Two floors of glass facing the sea.', tr: 'Denize bakan iki kat cam cephe.' } },
      ],
    },
    title: { en: 'Pool, garden and terrace', tr: 'Havuz, bahçe ve teras' },
    body: [
      {
        en: 'The pool runs the full width of the lower terrace and ends in an overflow edge above the rocks. Olive trees and palms are planted in raised stone beds around it.',
        tr: 'Havuz alt terasın bütün genişliği boyunca uzanır ve kayaların üzerinde taşmalı bir kenarla biter. Çevresinde yükseltilmiş taş tarhlarda zeytin ağaçları ve palmiyeler var.',
      },
    ],
    points: [
      { title: { en: 'Infinity pool', tr: 'Sonsuzluk havuzu' }, body: { en: 'Overflow edge facing the sea, with a sun deck along its length.', tr: 'Denize bakan taşmalı kenar, boyu boyunca güneşlenme terası.' } },
      { title: { en: 'Terraced garden', tr: 'Teraslı bahçe' }, body: { en: 'Mediterranean planting on stepped stone terraces down to the cliff.', tr: 'Yara kadar inen basamaklı taş teraslarda Akdeniz bitkileri.' } },
      { title: { en: 'Outdoor living', tr: 'Açık hava yaşamı' }, body: { en: 'Covered dining terrace, lounge areas and an outdoor kitchen.', tr: 'Üstü kapalı yemek terası, oturma alanları ve dış mutfak.' } },
    ],
  },
  interior: {
    film: {
      id: 'coast-interior',
      seconds: 10,
      frames: { d: 120, m: 60 },
      ratio: 16 / 9,
      alt: {
        en: 'Film moving through a dark open-plan living room past a black marble kitchen island towards glass doors overlooking the pool and sea.',
        tr: 'Koyu tonlu açık planlı salonda, siyah mermer mutfak adasının yanından havuz ve denize bakan cam kapılara ilerleyen çekim.',
      },
      captions: [
        { from: 0.04, to: 0.3, text: { en: 'One open room for living, dining and cooking.', tr: 'Oturma, yemek ve mutfak için tek açık alan.' } },
        { from: 0.36, to: 0.64, text: { en: 'A black marble island with a waterfall edge.', tr: 'Şelale kenarlı siyah mermer ada.' } },
        { from: 0.7, to: 0.96, text: { en: 'Glass that slides open to the pool.', tr: 'Havuza doğru tamamen açılan camlar.' } },
      ],
    },
    title: { en: 'Living room and kitchen', tr: 'Salon ve mutfak' },
    body: [
      {
        en: 'The ground floor is one continuous room: a sunken lounge with a linear fireplace, a dining area, and an American-style kitchen built around a single block of black marble.',
        tr: 'Zemin kat kesintisiz tek bir mekân: doğrusal şömineli bir oturma alanı, yemek bölümü ve tek parça siyah mermer blok etrafında kurulmuş Amerikan mutfak.',
      },
    ],
    points: [
      { title: { en: 'Marble island', tr: 'Mermer ada' }, body: { en: 'Veined black marble with integrated lighting along its base.', tr: 'Tabanı boyunca gömme aydınlatmalı, damarlı siyah mermer.' } },
      { title: { en: 'Natural materials', tr: 'Doğal malzemeler' }, body: { en: 'Oak floors, stone walls and bronze-framed glazing.', tr: 'Meşe zemin, taş duvarlar ve bronz çerçeveli camlar.' } },
      { title: { en: 'Panoramic windows', tr: 'Panoramik camlar' }, body: { en: 'Floor-to-ceiling sliding glass along the whole sea front.', tr: 'Deniz cephesi boyunca yerden tavana sürgülü cam.' } },
    ],
  },
  specs: [
    { key: 'area', label: { en: 'Interior area', tr: 'Kapalı alan' }, value: { en: '640 m²', tr: '640 m²' } },
    { key: 'land', label: { en: 'Land area', tr: 'Arsa' }, value: { en: '2,400 m²', tr: '2.400 m²' } },
    { key: 'bed', label: { en: 'Bedrooms', tr: 'Yatak odası' }, value: { en: '5, all en suite', tr: '5, hepsi banyolu' } },
    { key: 'bath', label: { en: 'Bathrooms', tr: 'Banyo' }, value: { en: '6', tr: '6' } },
    { key: 'pool', label: { en: 'Swimming pool', tr: 'Yüzme havuzu' }, value: { en: '22 m infinity pool', tr: '22 m sonsuzluk havuzu' } },
    { key: 'garage', label: { en: 'Garage', tr: 'Garaj' }, value: { en: '3 cars', tr: '3 araçlık' } },
    { key: 'garden', label: { en: 'Garden', tr: 'Bahçe' }, value: { en: 'Terraced, Mediterranean planting', tr: 'Teraslı, Akdeniz bitkileri' } },
    { key: 'smart', label: { en: 'Smart home', tr: 'Akıllı ev' }, value: { en: 'Lighting, climate, shading and security', tr: 'Aydınlatma, iklim, gölgelik ve güvenlik' } },
    { key: 'outdoor', label: { en: 'Outdoor entertaining', tr: 'Açık hava eğlence' }, value: { en: 'Dining terrace, outdoor kitchen, sun deck', tr: 'Yemek terası, dış mutfak, güneşlenme terası' } },
  ],
  gallery: [
    { file: 'coast-exterior-01', alt: { en: 'Villa Aster from the air, with the infinity pool and terraced garden on the cliff edge.', tr: 'Havadan Villa Aster: yarın kenarında sonsuzluk havuzu ve teraslı bahçe.' } },
    { file: 'coast-exterior-03', alt: { en: 'The infinity pool and sun loungers in front of the limestone facade.', tr: 'Kireçtaşı cephenin önünde sonsuzluk havuzu ve şezlonglar.' } },
    { file: 'coast-exterior-05', alt: { en: 'The two-storey glass facade of Villa Aster seen across the pool.', tr: 'Havuzun karşısından Villa Aster’in iki katlı cam cephesi.' } },
    { file: 'coast-interior-01', alt: { en: 'Open-plan living room with a linear fireplace and the black marble kitchen island.', tr: 'Doğrusal şömineli açık planlı salon ve siyah mermer mutfak adası.' } },
    { file: 'coast-interior-03', alt: { en: 'The marble kitchen island with the pool and sea beyond the glass.', tr: 'Camın ötesinde havuz ve denizle mermer mutfak adası.' } },
    { file: 'coast-interior-05', alt: { en: 'Kitchen counter and sliding glass doors opening to the terrace.', tr: 'Mutfak tezgâhı ve terasa açılan sürgülü cam kapılar.' } },
  ],
  location: {
    title: { en: 'On the Mediterranean coast', tr: 'Akdeniz kıyısında' },
    body: [
      {
        en: 'Villa Aster sits on a private clifftop plot directly above the sea, surrounded by pine and olive groves. The exact location is shared with buyers when a viewing is arranged.',
        tr: 'Villa Aster, çam ve zeytinliklerle çevrili, denizin hemen üstündeki özel bir yar parselinde yer alır. Tam konum, gösterim ayarlandığında alıcılarla paylaşılır.',
      },
    ],
    nearby: [
      { title: { en: 'Beaches', tr: 'Plajlar' }, body: { en: 'Coves and sandy beaches along the same stretch of coast.', tr: 'Aynı kıyı şeridinde koylar ve kumsallar.' } },
      { title: { en: 'Restaurants', tr: 'Restoranlar' }, body: { en: 'Harbour restaurants and village tavernas within a short drive.', tr: 'Kısa bir sürüş mesafesinde liman restoranları ve köy tavernaları.' } },
      { title: { en: 'Marina', tr: 'Marina' }, body: { en: 'Moorings for private boats nearby. Details on request.', tr: 'Yakında özel tekne bağlama yerleri. Ayrıntılar talep üzerine.' } },
    ],
  },
  faq: {
    en: [
      { q: 'Is the furniture included?', a: 'The house is presented furnished. Which pieces are included in a sale is agreed with the buyer.' },
      { q: 'Is the pool heated?', a: 'Pool heating and the other technical systems are listed in the specification sheet we send on request.' },
    ],
    tr: [
      { q: 'Mobilyalar dahil mi?', a: 'Ev mobilyalı olarak gösterilir. Satışa hangi parçaların dahil olduğu alıcıyla birlikte belirlenir.' },
      { q: 'Havuz ısıtmalı mı?', a: 'Havuz ısıtması ve diğer teknik sistemler, talep üzerine gönderdiğimiz özellik belgesinde yer alır.' },
    ],
  },
  og: '/og/villa-aster.jpg',
  demo: true,
};

const corvo: Property = {
  slug: 'villa-corvo',
  name: 'Villa Corvo',
  tagline: {
    en: 'A dark stone villa cantilevered over a mountain forest',
    tr: 'Dağ ormanının üzerine uzanan koyu taş bir villa',
  },
  setting: { en: 'Mountain forest', tr: 'Dağ ormanı' },
  description: {
    en: 'Villa Corvo is a dark stone villa built into a forested mountainside, with a cantilevered upper floor, full-height glazing and a black reflecting pool facing the valley.',
    tr: 'Villa Corvo, ormanlık bir dağ yamacına oturtulmuş koyu taş bir villa: havada duran üst kat, tam boy camlar ve vadiye bakan siyah bir yansıma havuzu.',
  },
  intro: {
    title: { en: 'Set into the rock', tr: 'Kayanın içine yerleştirilmiş' },
    body: [
      {
        en: 'The lower floor is built into the mountainside; the upper floor projects out over the slope, clad in dark stone that weathers with the forest around it.',
        tr: 'Alt kat dağ yamacının içine oturur; üst kat yamacın üzerine doğru uzanır ve çevresindeki ormanla birlikte yaşlanan koyu taşla kaplıdır.',
      },
      {
        en: 'At dusk the house almost disappears into the trees, leaving only its lit glass and the line of the pool.',
        tr: 'Akşam karanlığında ev ağaçların arasında neredeyse kaybolur; geriye yalnızca ışıklı camları ve havuzun çizgisi kalır.',
      },
    ],
  },
  exterior: {
    film: {
      id: 'mountain-exterior',
      seconds: 12,
      frames: { d: 120, m: 60 },
      ratio: 1904 / 880,
      alt: {
        en: 'Film at dusk flying over a pine forest to a dark stone villa on a mountainside, past a lit terrace and along a black reflecting pool.',
        tr: 'Akşam karanlığında çam ormanının üzerinden dağ yamacındaki koyu taş villaya uçan, ışıklı terastan geçip siyah yansıma havuzu boyunca ilerleyen çekim.',
      },
      captions: [
        { from: 0.04, to: 0.28, text: { en: 'Above the pines, facing the valley.', tr: 'Çamların üstünde, vadiye karşı.' } },
        { from: 0.34, to: 0.6, text: { en: 'A reflecting pool along the terrace.', tr: 'Teras boyunca bir yansıma havuzu.' } },
        { from: 0.66, to: 0.96, text: { en: 'Full-height glass under a stone overhang.', tr: 'Taş saçağın altında tam boy camlar.' } },
      ],
    },
    title: { en: 'Stone, glass and still water', tr: 'Taş, cam ve durgun su' },
    body: [
      {
        en: 'A long terrace runs along the valley side of the house. The pool is finished in dark stone, so at night it reads as a mirror of the sky and the lit rooms above it.',
        tr: 'Evin vadiye bakan tarafı boyunca uzun bir teras uzanır. Havuz koyu taşla kaplıdır; geceleri gökyüzünün ve üstündeki ışıklı odaların aynası gibi görünür.',
      },
    ],
    points: [
      { title: { en: 'Reflecting pool', tr: 'Yansıma havuzu' }, body: { en: 'Dark stone finish with an overflow edge towards the valley.', tr: 'Vadiye doğru taşmalı kenarlı, koyu taş kaplama.' } },
      { title: { en: 'Forest garden', tr: 'Orman bahçesi' }, body: { en: 'Native pines and rock planting kept as found around the house.', tr: 'Evin çevresinde olduğu gibi korunan yerli çamlar ve kaya bitkileri.' } },
      { title: { en: 'Fire terrace', tr: 'Ateş terası' }, body: { en: 'A sheltered terrace with an outdoor fireplace for cool evenings.', tr: 'Serin akşamlar için dış şömineli, korunaklı bir teras.' } },
    ],
  },
  specs: [
    { key: 'area', label: { en: 'Interior area', tr: 'Kapalı alan' }, value: { en: '520 m²', tr: '520 m²' } },
    { key: 'land', label: { en: 'Land area', tr: 'Arsa' }, value: { en: '8,000 m²', tr: '8.000 m²' } },
    { key: 'bed', label: { en: 'Bedrooms', tr: 'Yatak odası' }, value: { en: '4, all en suite', tr: '4, hepsi banyolu' } },
    { key: 'bath', label: { en: 'Bathrooms', tr: 'Banyo' }, value: { en: '5', tr: '5' } },
    { key: 'pool', label: { en: 'Swimming pool', tr: 'Yüzme havuzu' }, value: { en: '18 m reflecting pool', tr: '18 m yansıma havuzu' } },
    { key: 'garage', label: { en: 'Garage', tr: 'Garaj' }, value: { en: '2 cars', tr: '2 araçlık' } },
    { key: 'garden', label: { en: 'Garden', tr: 'Bahçe' }, value: { en: 'Natural forest and rock garden', tr: 'Doğal orman ve kaya bahçesi' } },
    { key: 'smart', label: { en: 'Smart home', tr: 'Akıllı ev' }, value: { en: 'Lighting, underfloor heating and security', tr: 'Aydınlatma, yerden ısıtma ve güvenlik' } },
    { key: 'outdoor', label: { en: 'Outdoor entertaining', tr: 'Açık hava eğlence' }, value: { en: 'Valley terrace with outdoor fireplace', tr: 'Dış şömineli vadi terası' } },
  ],
  gallery: [
    { file: 'mountain-exterior-02', alt: { en: 'Villa Corvo’s cantilevered upper floor above the pine forest at dusk.', tr: 'Akşam karanlığında çam ormanının üzerinde Villa Corvo’nun havada duran üst katı.' } },
    { file: 'mountain-exterior-03', alt: { en: 'The terrace and reflecting pool looking out to the mountains.', tr: 'Dağlara bakan teras ve yansıma havuzu.' } },
    { file: 'mountain-exterior-04', alt: { en: 'Full-height glazing of the living room reflected in the dark pool.', tr: 'Salonun tam boy camları koyu havuzda yansıyor.' } },
    { file: 'mountain-exterior-05', alt: { en: 'The lit living room under the stone overhang, seen across the pool.', tr: 'Havuzun karşısından, taş saçağın altındaki ışıklı salon.' } },
    { file: 'mountain-exterior-06', alt: { en: 'Villa Corvo from above, set into the rock of the mountainside.', tr: 'Yukarıdan Villa Corvo: dağ yamacının kayasına oturmuş.' } },
    { file: 'mountain-exterior-01', alt: { en: 'The forested mountain valley around Villa Corvo at dusk.', tr: 'Akşam karanlığında Villa Corvo’yu çevreleyen ormanlık vadi.' } },
  ],
  location: {
    title: { en: 'In the mountains', tr: 'Dağlarda' },
    body: [
      {
        en: 'Villa Corvo stands on a large wooded plot on a mountainside, with long views across a valley. The exact location is shared with buyers when a viewing is arranged.',
        tr: 'Villa Corvo, bir dağ yamacında, vadiye uzanan geniş manzaralı büyük ve ağaçlık bir arazide yer alır. Tam konum, gösterim ayarlandığında alıcılarla paylaşılır.',
      },
    ],
    nearby: [
      { title: { en: 'Walking trails', tr: 'Yürüyüş yolları' }, body: { en: 'Forest and ridge trails starting close to the property.', tr: 'Mülkün yakınından başlayan orman ve sırt patikaları.' } },
      { title: { en: 'Restaurants', tr: 'Restoranlar' }, body: { en: 'Mountain restaurants and villages in the surrounding valleys.', tr: 'Çevredeki vadilerde dağ restoranları ve köyler.' } },
      { title: { en: 'Seasons', tr: 'Mevsimler' }, body: { en: 'Usable year-round; access and winter conditions explained at viewing.', tr: 'Dört mevsim kullanılabilir; ulaşım ve kış koşulları gösterimde anlatılır.' } },
    ],
  },
  faq: {
    en: [
      { q: 'Is the house accessible in winter?', a: 'Road access and winter maintenance are explained in detail during the viewing.' },
      { q: 'Can I see the interior before visiting?', a: 'Interior photographs and floor plans are shared with prospective buyers on request.' },
    ],
    tr: [
      { q: 'Eve kışın ulaşılabiliyor mu?', a: 'Yol erişimi ve kış bakımı gösterim sırasında ayrıntılı olarak anlatılır.' },
      { q: 'İç mekânı ziyaretten önce görebilir miyim?', a: 'İç mekân fotoğrafları ve kat planları talep üzerine alıcı adaylarıyla paylaşılır.' },
    ],
  },
  og: '/og/villa-corvo.jpg',
  demo: true,
};

export const properties: Property[] = [aster, corvo];

export function getProperty(slug: string) {
  return properties.find((p) => p.slug === slug);
}

const stills = import.meta.glob<{ default: ImageMetadata }>('../assets/stills/*.png', { eager: true });

export function still(file: string): ImageMetadata {
  const mod = stills[`../assets/stills/${file}.png`];
  if (!mod) throw new Error(`Görsel bulunamadı: ${file}`);
  return mod.default;
}
