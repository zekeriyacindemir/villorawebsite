/**
 * Bölüm içeriği görünür alana girince yumuşakça belirir (bir kez).
 * Stil global.css'te; JS yoksa içerik zaten görünür.
 */
export function initReveal() {
  const items = document.querySelectorAll<HTMLElement>('main .section > .wrap');
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  );
  items.forEach((el) => io.observe(el));
}
