import { createContext, useContext, useEffect, useRef, useState } from 'react';

export const PageTransitionContext = createContext(null);

export function usePageTransitionNavigate() {
  return useContext(PageTransitionContext);
}

let activeScrollRaf = null;
let cancelActiveScroll = null;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Cancels any in-progress programmatic rAF scroll animation and detaches listeners.
 */
export function stopSmoothScroll() {
  if (cancelActiveScroll) {
    cancelActiveScroll();
  }
}

/**
 * Smoothly scrolls window vertically to `targetY` using requestAnimationFrame and easeInOutCubic.
 * Cancels immediately if the user scrolls, touches, or presses a key; jumps instantly when
 * prefers-reduced-motion is enabled.
 *
 * @param {number} targetY
 */
export function smoothScrollToY(targetY) {
  if (typeof window === 'undefined') return;
  stopSmoothScroll();

  const clampedY = Math.max(0, Math.round(targetY));
  const reducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion) {
    window.scrollTo({ top: clampedY, left: 0, behavior: 'instant' });
    return;
  }

  const startY = window.scrollY || window.pageYOffset || 0;
  const distance = clampedY - startY;
  if (Math.abs(distance) < 2) {
    window.scrollTo({ top: clampedY, left: 0, behavior: 'instant' });
    return;
  }

  const duration = Math.min(1100, Math.max(500, Math.abs(distance) * 0.35));
  const startTime = performance.now();

  const cleanup = () => {
    if (activeScrollRaf !== null) {
      window.cancelAnimationFrame(activeScrollRaf);
      activeScrollRaf = null;
    }
    window.removeEventListener('wheel', cleanup, { passive: true });
    window.removeEventListener('touchstart', cleanup, { passive: true });
    window.removeEventListener('keydown', cleanup);
    cancelActiveScroll = null;
  };

  cancelActiveScroll = cleanup;
  window.addEventListener('wheel', cleanup, { passive: true });
  window.addEventListener('touchstart', cleanup, { passive: true });
  window.addEventListener('keydown', cleanup);

  const step = (now) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const eased = easeInOutCubic(progress);
    window.scrollTo({ top: startY + distance * eased, left: 0, behavior: 'instant' });

    if (progress < 1) {
      activeScrollRaf = window.requestAnimationFrame(step);
    } else {
      cleanup();
    }
  };

  activeScrollRaf = window.requestAnimationFrame(step);
}

/**
 * Smoothly scrolls to a section element by id while accounting for the sticky navbar height.
 *
 * @param {string} targetId
 */
export function smoothScrollToElement(targetId) {
  if (typeof window === 'undefined' || !targetId) return;
  const el = document.getElementById(targetId);
  if (!el) return;

  const header = document.querySelector('header');
  const headerHeight = header ? header.getBoundingClientRect().height : 64;
  const top = el.getBoundingClientRect().top + (window.scrollY || 0) - headerHeight - 16;
  smoothScrollToY(top);
}

/**
 * Observes a section container once to trigger staggered card reveal animations.
 * Respects prefers-reduced-motion by returning true immediately.
 */
export function useRevealOnce() {
  const ref = useRef(null);
  const [revealed, setRevealed] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return true;
    }
    return (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    );
  });
  const [settled, setSettled] = useState(revealed);

  useEffect(() => {
    if (revealed || !ref.current) {
      return undefined;
    }

    const rect = ref.current.getBoundingClientRect();
    if (rect.top <= window.innerHeight + 80) {
      setRevealed(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: '0px 0px 80px 0px' }
    );

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [revealed]);

  useEffect(() => {
    if (!revealed || settled) {
      return undefined;
    }
    const timer = window.setTimeout(() => setSettled(true), 700);
    return () => window.clearTimeout(timer);
  }, [revealed, settled]);

  return { ref, revealed, settled };
}

function upsertMeta(attrName, attrValue, content) {
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/**
 * Updates document title, meta description, canonical URL, Open Graph / Twitter tags,
 * and optional robots noindex directive per route.
 *
 * @param {string} title
 * @param {object} [options]
 * @param {string} [options.description]
 * @param {string} [options.path]
 * @param {boolean} [options.noindex=false]
 */
export function useDocumentTitle(title, options = {}) {
  const { description, path = '/', noindex = false } = options;

  useEffect(() => {
    document.title = title;

    const baseUrl = typeof window !== 'undefined'
      ? window.location.origin.replace(/\/+$/, '')
      : (import.meta.env.VITE_SITE_URL || '').replace(/\/+$/, '');
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const fullUrl = baseUrl ? `${baseUrl}${normalizedPath}` : normalizedPath;

    if (description) {
      upsertMeta('name', 'description', description);
      upsertMeta('property', 'og:description', description);
      upsertMeta('name', 'twitter:description', description);
    }

    upsertMeta('property', 'og:title', title);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('property', 'og:url', fullUrl);
    upsertCanonical(fullUrl);

    if (baseUrl) {
      const ogImage = `${baseUrl}/og-image.png`;
      upsertMeta('property', 'og:image', ogImage);
      upsertMeta('name', 'twitter:image', ogImage);
    }

    const existingRobots = document.head.querySelector('meta[name="robots"]');
    if (noindex) {
      upsertMeta('name', 'robots', 'noindex, nofollow');
    } else if (existingRobots) {
      existingRobots.remove();
    }
  }, [title, description, path, noindex]);
}
