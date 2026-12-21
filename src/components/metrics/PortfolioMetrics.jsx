import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { recordMetric } from '../../utils/metrics';

function observe(type, callback, observers) {
  try {
    const observer = new PerformanceObserver((list) => list.getEntries().forEach(callback));
    observer.observe(type === 'event' ? { type, buffered: true, durationThreshold: 16 } : { type, buffered: true });
    observers.push(observer);
  } catch (error) {
    if (import.meta.env.DEV) console.debug(`Browser does not report ${type} entries:`, error.message);
  }
}

function startVitalCollection() {
  if (!('PerformanceObserver' in window)) return undefined;
  const observers = [];
  let lcp = 0; let cls = 0;
  const interactions = new Map();
  observe('largest-contentful-paint', (entry) => { lcp = Math.max(lcp, entry.startTime); }, observers);
  observe('event', (entry) => {
    if (entry.interactionId) interactions.set(entry.interactionId, Math.max(interactions.get(entry.interactionId) || 0, entry.duration || 0));
  }, observers);
  observe('layout-shift', (entry) => { if (!entry.hadRecentInput) cls += entry.value || 0; }, observers);
  const flush = () => {
    observers.forEach((observer) => observer.disconnect());
    if (lcp > 0) recordMetric('LCP', lcp);
    const durations = [...interactions.values()].sort((left, right) => left - right);
    if (durations.length) recordMetric('INP', durations[Math.min(durations.length - 1, Math.floor(durations.length * 0.98))]);
    if (cls > 0) recordMetric('CLS', cls);
  };
  window.addEventListener('pagehide', flush, { once: true });
  return () => { window.removeEventListener('pagehide', flush); observers.forEach((observer) => observer.disconnect()); };
}

export function PortfolioMetrics() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!pathname.startsWith('/fazi-admin')) recordMetric('page_view');
  }, [pathname]);
  useEffect(() => startVitalCollection(), []);
  return null;
}
