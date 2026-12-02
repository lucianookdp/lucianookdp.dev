import Lenis from 'lenis';

// One Lenis instance per page. Astro's ClientRouter swaps the document on
// navigation, so the layout destroys it on astro:before-swap and recreates it
// on astro:page-load; anything that scrolls programmatically goes through
// scrollToTarget() so it works with or without smooth scrolling active.
let lenis: Lenis | null = null;
let rafId = 0;
let hashFrame = 0;

function alignHash(): void {
  cancelAnimationFrame(hashFrame);
  hashFrame = requestAnimationFrame(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    const target = id && document.getElementById(id);
    if (target) scrollToTarget(target, { immediate: true });
  });
}

// Same-page #links are handled here alone. Astro's ClientRouter would jump
// natively and Lenis' own anchor handling would then animate from a stale
// position back to the top (seen on "Como funciona" and "Contato").
function onAnchorClick(event: MouseEvent): void {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href]');
  // the mobile menu closes itself first and scrolls on its own
  if (!link || link.hasAttribute('data-menu-link') || (link.target && link.target !== '_self')) return;
  const url = new URL(link.href, location.href);
  if (!url.hash || url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search) return;
  const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
  if (!target) return;
  event.preventDefault();
  event.stopPropagation();
  if (location.hash !== url.hash) history.replaceState(history.state, '', url.hash);
  scrollToTarget(target);
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
}

export const HEADER_OFFSET = -96;

export function getLenis(): Lenis | null {
  return lenis;
}

export function initLenis(): void {
  destroyLenis();
  document.addEventListener('click', onAnchorClick, true);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  lenis = new Lenis({
    lerp: 0.09,
    smoothWheel: true
  });

  const raf = (time: number) => {
    lenis?.raf(time);
    rafId = requestAnimationFrame(raf);
  };
  rafId = requestAnimationFrame(raf);
  // Native hash navigation must cancel any remaining wheel inertia. Wait one
  // frame for responsive enhancement to finish moving the service illustrations.
  window.addEventListener('hashchange', alignHash);
  if (location.hash) alignHash();
}

export function destroyLenis(): void {
  cancelAnimationFrame(rafId);
  cancelAnimationFrame(hashFrame);
  window.removeEventListener('hashchange', alignHash);
  document.removeEventListener('click', onAnchorClick, true);
  lenis?.destroy();
  lenis = null;
}

export function scrollToTarget(target: string | HTMLElement | number, options: { offset?: number; immediate?: boolean } = {}): void {
  const offset = options.offset ?? HEADER_OFFSET;
  if (lenis) {
    const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
    const top = typeof el === 'number' ? el : el ? el.getBoundingClientRect().top + window.scrollY : null;
    if (top !== null) lenis.scrollTo(top, { offset: typeof target === 'number' ? 0 : offset, duration: 1.4, immediate: options.immediate });
    return;
  }

  const behavior: ScrollBehavior = options.immediate || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior });
    return;
  }
  const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior });
}

export function lockScroll(): void {
  lenis?.stop();
  document.documentElement.style.overflow = 'hidden';
}

export function unlockScroll(): void {
  lenis?.start();
  document.documentElement.style.overflow = '';
}
