/**
 * Kaydırmaya bağlı film: önceden çıkarılmış WebP karelerini <canvas>'a çizer.
 * - Kaydırma ilerlemesi (0–1) → kare numarası; aşağı kaydırınca ileri, yukarı kaydırınca geri.
 * - Kareler kademeli yüklenir (önce seyrek, sonra aralar), eksik kare yerine en yakın yüklü kare çizilir.
 * - İlk ekrandaki film hemen, diğerleri yaklaşınca yüklenir.
 * - Save-Data → canlı mod kapalı, sabit poster kalır. Hareket azaltmada film yine kaydırmayla oynar.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type Conn = { saveData?: boolean };

// Hareket azaltma filmi KAPATMAZ: film kendiliğinden oynamaz, yalnızca kullanıcının kaydırmasını izler.
// Windows'ta "animasyon efektleri" kapalı olan her bilgisayar bu tercihi bildirir; onlar da videoyu görmeli.
// Hareket azaltmada sadece Lenis yumuşak kaydırması kapalı kalır (smooth.ts).
function staticOnly() {
  const conn = (navigator as Navigator & { connection?: Conn }).connection;
  return conn?.saveData === true;
}

function useMobileSet() {
  const coarse = matchMedia('(pointer: coarse)').matches;
  return innerWidth < 768 || (coarse && innerWidth < 1100);
}

/** 16'lık, 8'lik, 4'lük... adımlarla yükleme sırası: ilk turda film baştan sona kabaca oynayabilir. */
function loadOrder(n: number) {
  const seen = new Set<number>();
  const order: number[] = [];
  for (let step = 16; step >= 1; step /= 2) {
    for (let i = 0; i < n; i += step) if (!seen.has(i)) { seen.add(i); order.push(i); }
  }
  if (!seen.has(n - 1)) order.push(n - 1);
  return order;
}

class Film {
  el: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  frames: (HTMLImageElement | null)[];
  set: 'd' | 'm';
  id: string;
  seconds: number;
  current = -1;
  target = 0;
  raf = 0;
  loading = false;
  captions: { el: HTMLElement; from: number; to: number }[];

  constructor(el: HTMLElement) {
    this.el = el;
    this.canvas = el.querySelector('canvas')!;
    this.ctx = this.canvas.getContext('2d', { alpha: false })!;
    this.set = useMobileSet() ? 'm' : 'd';
    this.id = el.dataset.id!;
    this.seconds = Number(el.dataset.seconds);
    const n = Number(this.set === 'd' ? el.dataset.framesD : el.dataset.framesM);
    this.frames = new Array(n).fill(null);
    this.captions = [...el.querySelectorAll<HTMLElement>('.film__caption')].map((c) => ({
      el: c,
      from: Number(c.dataset.from),
      to: Number(c.dataset.to),
    }));

    el.classList.add('is-live');
    this.resize();
    new ResizeObserver(() => this.resize()).observe(this.canvas);

    ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (st) => this.progress(st.progress),
      onRefresh: (st) => this.progress(st.progress),
    });

    // Yumuşak geçiş: --in (film ekrana girerken 0→1), --out (film biterken 0→1).
    // İlk ekrandaki film zaten açık başlar; girişi yok.
    const setVar = (name: string) => (st: ScrollTrigger) =>
      el.style.setProperty(name, st.progress.toFixed(3));
    if (el.hasAttribute('data-priority')) el.style.setProperty('--in', '1');
    else {
      ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'top top', onUpdate: setVar('--in'), onRefresh: setVar('--in') });
    }
    ScrollTrigger.create({ trigger: el, start: 'bottom bottom', end: 'bottom 35%', onUpdate: setVar('--out'), onRefresh: setVar('--out') });

    if (el.hasAttribute('data-priority')) this.load();
    else {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) { io.disconnect(); this.load(); }
        },
        { rootMargin: '150% 0px' },
      );
      io.observe(el);
    }
  }

  src(i: number) {
    return `/media/${this.id}/${this.set}/${String(i + 1).padStart(3, '0')}.webp`;
  }

  async load() {
    if (this.loading) return;
    this.loading = true;
    const order = loadOrder(this.frames.length);
    // Aynı anda en fazla 6 istek
    let next = 0;
    const worker = async () => {
      while (next < order.length) {
        const i = order[next++];
        const img = new Image();
        img.decoding = 'async';
        img.src = this.src(i);
        try {
          await img.decode();
          this.frames[i] = img;
          if (this.current === -1 || Math.abs(i - this.target) < Math.abs(this.current - this.target)) this.schedule();
        } catch {
          /* tek kare eksikse en yakın kare kullanılır */
        }
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
  }

  progress(p: number) {
    this.el.style.setProperty('--p', p.toFixed(4));
    this.target = Math.round(p * (this.frames.length - 1));
    for (const c of this.captions) c.el.classList.toggle('is-active', p >= c.from && p <= c.to);
    this.schedule();
  }

  schedule() {
    if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.draw(); });
  }

  nearest(i: number) {
    for (let d = 0; d < this.frames.length; d++) {
      if (this.frames[i - d]) return i - d;
      if (this.frames[i + d]) return i + d;
    }
    return -1;
  }

  draw(force = false) {
    const i = this.nearest(this.target);
    if (i < 0 || (i === this.current && !force)) return;
    const img = this.frames[i]!;
    const { width: cw, height: ch } = this.canvas;
    const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    this.ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    this.current = i;
    if (!this.el.classList.contains('is-ready')) this.el.classList.add('is-ready');
  }

  resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const r = this.canvas.getBoundingClientRect();
    const w = Math.round(r.width * dpr);
    const h = Math.round(r.height * dpr);
    if (w && h && (w !== this.canvas.width || h !== this.canvas.height)) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.ctx.imageSmoothingQuality = 'high';
      this.draw(true);
    }
  }
}

let started = false;
export function initFilms() {
  if (started) return;
  started = true;
  if (staticOnly()) return;
  document.querySelectorAll<HTMLElement>('[data-film]').forEach((el) => new Film(el));
  // Uzayan bölümler sayfa yüksekliğini değiştirdi; tetikleyicileri yeniden ölç.
  requestAnimationFrame(() => ScrollTrigger.refresh());
}
