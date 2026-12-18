import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis: Lenis | null = null;

/** Lenis yumuşak kaydırma, GSAP ScrollTrigger ile senkron. Hareket azaltmada kapalı. */
export function initSmoothScroll() {
  if (lenis || reducedMotion()) return;
  // Dokunmatik cihazlarda tarayıcının doğal kaydırması daha iyi hissettirir.
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Mobil menü açıkken Lenis'i durdur
  new MutationObserver(() => {
    if (document.documentElement.classList.contains('menu-open')) lenis?.stop();
    else lenis?.start();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  // Sayfa içi bağlantılar (#viewing vb.) Lenis ile kayar
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
    if (!a || a.origin !== location.origin || a.pathname !== location.pathname) return;
    const target = a.hash && document.querySelector(a.hash);
    if (!target) return;
    e.preventDefault();
    lenis!.scrollTo(target as HTMLElement, { offset: -72 });
    history.pushState(null, '', a.hash);
  });
}
