/**
 * Site-wide motion: scroll reveals, stat count-up, image fade-in, and the smart header.
 * Runs on first load and after every page transition (astro:page-load).
 * Everything is skipped when the visitor has "reduce motion" turned on.
 */
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Scroll reveals: [data-reveal] elements fade up once. Items entering together are staggered. */
function initReveals() {
  const items = document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)');
  if (reduceMotion() || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      let i = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        el.style.transitionDelay = `${Math.min(i, 6) * 70}ms`;
        el.classList.add('is-in');
        io.unobserve(el);
        i++;
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  items.forEach((el) => io.observe(el));
}

/* Stats count up: <span data-count="1000" data-prefix="" data-suffix="A"> */
function initCounters() {
  const els = document.querySelectorAll<HTMLElement>('[data-count]');
  if (reduceMotion() || !els.length) return;
  const format = (n: number) => n.toLocaleString('en-US');
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        io.unobserve(el);
        const to = Number(el.dataset.count);
        const pre = el.dataset.prefix ?? '';
        const suf = el.dataset.suffix ?? '';
        const start = performance.now();
        const dur = 1200;
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = `${pre}${format(Math.round(to * eased))}${suf}`;
          if (t < 1) requestAnimationFrame(step);
        };
        el.textContent = `${pre}0${suf}`;
        requestAnimationFrame(step);
      }
    },
    { threshold: 0.6 },
  );
  els.forEach((el) => io.observe(el));
}

/* Images fade in when loaded instead of popping */
function initImageFade() {
  document.querySelectorAll<HTMLImageElement>('img[data-fade]').forEach((img) => {
    const done = () => img.classList.add('is-loaded');
    if (img.complete && img.naturalWidth) done();
    else {
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    }
  });
}

/* Cinematic videos: only play while on screen, so the page stays fast.
   With "reduce motion" on they never play and the still poster image shows instead. */
/* If a video can't load (for example a host that breaks iPhone streaming), swap in its
   poster as a plain image so the section never shows a black box */
function posterFallback(v: HTMLVideoElement) {
  if (!v.poster || !v.isConnected) return;
  const img = document.createElement('img');
  img.src = v.poster;
  img.alt = v.getAttribute('aria-label') ?? '';
  img.className = v.className;
  img.decoding = 'async';
  v.replaceWith(img);
}

function initVideos() {
  const vids = document.querySelectorAll<HTMLVideoElement>('video[data-cine]');
  vids.forEach((v) => {
    const fail = () => posterFallback(v);
    v.addEventListener('error', fail, { once: true });
    v.querySelectorAll('source').forEach((s) => s.addEventListener('error', fail, { once: true }));
    if (v.error) fail();
  });
  if (reduceMotion() || !vids.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const v = entry.target as HTMLVideoElement;
        if (!v.isConnected) {
          io.unobserve(v);
          continue;
        }
        if (entry.isIntersecting) {
          if (v.preload === 'none') v.preload = 'auto';
          v.play().catch(() => {
            /* Autoplay blocked (Low Power Mode) is fine, the poster stays. A failed load is not. */
            if (v.error || v.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) posterFallback(v);
          });
        } else v.pause();
      }
    },
    { threshold: 0.25 },
  );
  vids.forEach((v) => io.observe(v));
}

/* Smart header: hides on scroll down, returns on scroll up */
let lastY = 0;
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const y = window.scrollY;
    const root = document.documentElement;
    const menuOpen = document.body.style.overflow === 'hidden' || reduceMotion();
    if (!menuOpen && y > 160 && y > lastY + 4) root.classList.add('hdr-hidden');
    else if (y < lastY - 4 || y <= 160) root.classList.remove('hdr-hidden');
    lastY = y;
    ticking = false;
  });
}
window.addEventListener('scroll', onScroll, { passive: true });

document.addEventListener('astro:page-load', () => {
  document.documentElement.classList.add('js');
  document.documentElement.classList.remove('hdr-hidden');
  lastY = window.scrollY;
  initReveals();
  initCounters();
  initImageFade();
  initVideos();
});
