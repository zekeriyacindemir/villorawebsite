<div align="center">

# VİLLORA

**A cinematic, scroll-driven website for a (fictional) luxury villa agency.**<br>
Scroll down and the film plays forward; scroll up and it rewinds.

**[Live demo → villorawebsite.vercel.app](https://villorawebsite.vercel.app)** · [Features](#features) · [How the scroll film works](#how-the-scroll-film-works) · [Run locally](#run-locally) · [Türkçe](#türkçe)

![Astro](https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-ScrollTrigger-88CE02?logo=greensock&logoColor=black)
![Playwright](https://img.shields.io/badge/tests-Playwright-2EAD33?logo=playwright&logoColor=white)
![Vercel](https://img.shields.io/badge/deploy-Vercel-000?logo=vercel&logoColor=white)

<img src="docs/screenshots/scroll-film.gif" alt="Scrolling the home page: the villa film plays with the scroll, captions change, then the film fades into the next section" width="720">

</div>

> **Demo project.** VİLLORA, its properties, specifications and contact details are fictional, and the villa
> footage is AI-generated. Every figure on the site is labelled *"Demo content — not verified"*.

---

## Features

- **Scroll-scrubbed films.** Each property is shown as a film that plays forward or backward with the scroll position, frame-accurate in every browser.
- **Soft transitions.** Films fade in from the page background, settle into place, then darken back into it. Captions appear and disappear with the film. Section text rises in as it enters the viewport.
- **Built for real devices.**
  - Separate lighter frame sets for phones.
  - Frames load progressively, coarse first and then the gaps.
  - Only the film on screen downloads.
  - *Save-Data* users get a still poster.
- **Accessible.**
  - Keyboard-navigable menu and full-screen gallery (arrow keys, Escape, focus return).
  - Visible focus and semantic HTML.
  - Respects `prefers-reduced-motion`: smooth scrolling and decorative motion turn off, and the film stays user-controlled.
- **Bilingual (EN / TR).** `/` and `/tr/`, a language switcher on every page, and full Turkish character support in the self-hosted fonts.
- **SEO.** Per-language titles and descriptions, `hreflang` + `x-default`, canonical URLs, Open Graph cards, JSON-LD (`RealEstateAgent`, `RealEstateListing`, `BreadcrumbList`, `FAQPage`), a language-aware sitemap and `robots.txt`.
- **Secure by default.**
  - Strict Content-Security-Policy (no `unsafe-inline` scripts), generated with SHA-256 hashes for the few inline scripts.
  - Clickjacking protection, `nosniff`, Referrer-Policy and Permissions-Policy.
  - Audited with a structured security review (see [Security](#security)).
- **Data-driven.** Adding a property means adding one entry to [`src/data/properties.ts`](src/data/properties.ts) plus a media folder. Pages in both languages are generated from it.
- **Tested.** End-to-end Playwright suite on desktop (1440px) and mobile (390px), described under [Testing](#testing).

## Screenshots

| Home | Scroll film with captions |
|---|---|
| ![Home page hero](docs/screenshots/desktop-hero.jpg) | ![Film mid-scroll with caption](docs/screenshots/desktop-film.jpg) |
| **Interior film** | **Current residences** |
| ![Interior film of Villa Aster](docs/screenshots/desktop-interior.jpg) | ![Property cards](docs/screenshots/desktop-residences.jpg) |
| **Specifications (labelled demo content)** | **Full-screen gallery** |
| ![Specification sheet](docs/screenshots/desktop-specs.jpg) | ![Gallery lightbox](docs/screenshots/desktop-lightbox.jpg) |

**Mobile (Turkish version)**

![Mobile: home, property film, menu](docs/screenshots/mobile-trio.jpg)

## Tech stack

| | |
|---|---|
| Framework | [Astro 7](https://astro.build), static output with zero JS by default |
| Language | TypeScript |
| Animation | [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/), [Lenis](https://lenis.darkroom.engineering/) smooth scroll |
| Rendering | `<canvas>` frame sequences (WebP) |
| Media pipeline | `ffmpeg` shell script (frames, posters, optimised MP4, gallery stills) |
| Images | Astro image optimisation (AVIF + WebP, responsive `srcset`) |
| Fonts | Self-hosted Bodoni Moda + Hanken Grotesk (Fontsource) |
| Testing | Playwright |
| Hosting | Vercel (headers in `vercel.json`) |

The shipped JavaScript is about **52 KB gzipped** in total, and most of it is ScrollTrigger.

## How the scroll film works

```
 videos/*.mp4 ──ffmpeg──▶ public/media/<film>/d/001…120.webp   (desktop, 1280–1904 px)
                          public/media/<film>/m/001…060.webp   (mobile, 960–1080 px)
                          poster.webp, clip.mp4, gallery stills

 scroll position ──ScrollTrigger──▶ progress 0…1 ──▶ frame index ──▶ canvas.drawImage()
```

**Why frames instead of `<video>`?** Setting `video.currentTime` on every scroll event stutters in Safari and Firefox and freezes when scrubbing backwards. Pre-extracted frames drawn on a canvas are smooth in every browser and in both directions.

**Loading strategy** ([`src/scripts/scroll-film.ts`](src/scripts/scroll-film.ts)):
1. The first film on the page starts loading immediately. The others wait until they come within 1.5 screens.
2. Frames load in passes (every 16th, then every 8th, 4th, …), so the whole film can play roughly after the first pass.
3. If a frame is not loaded yet, the nearest loaded frame is drawn. The film never shows a blank screen.
4. Phones get a lighter frame set. *Save-Data* gets a static poster.

**Transitions.** Two extra ScrollTriggers expose `--in` (film entering) and `--out` (film ending) as CSS custom properties. CSS uses them to scale, dim, mask and fade captions. All of this is pure CSS with no per-frame JavaScript styling.

## Project structure

```
src/
├─ components/      ScrollFilm, Gallery, Header, SeoHead, SpecSheet, ViewingCta, …
├─ config/          site URL, contact links, brochure-link guard
├─ data/            properties.ts (single source of truth), schema.ts (JSON-LD)
├─ i18n/            routes + all UI strings (EN / TR)
├─ layouts/         Base.astro
├─ pages/           EN pages + /tr/ mirrors, robots.txt
├─ scripts/         scroll-film.ts, smooth.ts (Lenis), reveal.ts
├─ styles/          global.css (design tokens, type scale)
└─ views/           page bodies shared by both languages
scripts/            build-media.sh (ffmpeg), csp.mjs (security headers)
tests/              Playwright end-to-end tests
```

## Run locally

Requirements: Node.js 22.23 or newer (required by Astro 7).

```bash
npm ci
npm run dev        # http://localhost:4321
```

Production build and preview:

```bash
npm run build
npm run preview
```

Regenerate the film frames from source videos (requires `ffmpeg`; the raw videos are not committed):

```bash
bash scripts/build-media.sh
```

## Testing

```bash
npm run build
npm test
```

The suite runs against the production build on desktop (1440 × 900) and mobile (390 × 844). It checks:

- Every page loads with no console errors, has exactly one `<h1>` and no horizontal overflow.
- Canonical, `hreflang`, Open Graph and JSON-LD tags are correct, and the language switcher leads to the mirrored page.
- All internal links resolve, external links are safe (`rel="noopener"`), and the 404 page is `noindex`.
- The scroll film plays forward and backward, only the first film's frames load on arrival, and it still works with reduced motion.
- Film enter/exit transitions and caption fades behave as expected.
- The gallery opens full screen and works with the keyboard.
- The security headers cover every inline script, and the site runs without CSP violations when they are applied.
- The brochure-link guard rejects `javascript:`, `data:`, external and path-traversal URLs.

## Deploy (Vercel)

1. Import the repository in Vercel. The framework (Astro) is detected automatically.
2. Deploy. The site URL used for canonical links, Open Graph and the sitemap is taken from Vercel's
   `VERCEL_PROJECT_PRODUCTION_URL`, or from a `SITE_URL` environment variable if you set one.
3. Security headers come from [`vercel.json`](vercel.json). If you change an inline script, run
   `npm run build && npm run csp` to refresh the CSP hashes. A test fails if they are out of date.

## Security

The project went through a structured, source-level security audit. Its scope covered injection into the JSON-LD block, DOM sinks in the client scripts, outbound links, clickjacking and headers, dependency resolution, the media build script, secrets, and a wildcard pass. The audit found **no vulnerabilities**. Its hardening recommendations are applied:

- A strict CSP and security headers ([`scripts/csp.mjs`](scripts/csp.mjs)).
- A guard that only allows `/brochures/*.pdf` links ([`src/config/brochure.ts`](src/config/brochure.ts)).
- A `.gitignore` that also covers key and credential files.

`npm audit` reports 4 moderate advisories in a build-time SVG optimiser bundled with Astro (`svgo → css-what`). This project never invokes it: no SVG optimisation is configured, so it does not affect the site.

## Challenges & what I learned

- **The film looked like a still photo on some machines.** Windows' *"Show animations"* setting makes Chrome report `prefers-reduced-motion: reduce`, and the first version turned the film off in that case. Reduced motion is about *unexpected* movement. A film that only moves when the user scrolls is user-controlled, so now only smooth-scroll inertia and decorative motion are disabled.
- **A 1-pixel seam at film edges.** A gradient overlay and the canvas are composited on different layers and rounded to different sub-pixels, which left a bright line. I measured the pixel rows to find it, then moved the feathering into a `mask-image` on the image itself.
- **CSP vs. the build tool.** The header test caught Vite inlining small font subsets as `data:` URLs. Generating the policy from the actual build output, and testing it in a real browser, caught that before deployment.

---

## Türkçe

**VİLLORA**, hayali bir lüks villa emlak ofisi için hazırlanmış, kaydırmayla oynayan sinematik bir web sitesi. Aşağı kaydırınca villa filmi ileri, yukarı kaydırınca geri oynuyor.

- **Teknoloji:** Astro 7, TypeScript, GSAP ScrollTrigger, Lenis, `<canvas>` kare dizileri, ffmpeg, Playwright, Vercel.
- **Öne çıkanlar:**
  - Kaydırmaya bağlı, her tarayıcıda akıcı video.
  - Yumuşak video geçişleri.
  - Mobil için ayrı, hafif kare seti.
  - İngilizce ve Türkçe sayfalar.
  - Kapsamlı SEO.
  - Klavye ve erişilebilirlik desteği.
  - Sıkı güvenlik başlıkları (CSP).
  - Masaüstü ve mobilde uçtan uca testler.
- **Not:** Bu bir **demo projedir**. Ofis, mülkler, özellikler ve iletişim bilgileri hayalidir; videolar yapay zekâ ile üretilmiştir.

Çalıştırmak için: `npm ci` ve ardından `npm run dev`.
