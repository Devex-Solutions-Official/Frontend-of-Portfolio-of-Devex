const METRIC_URL = '/api/metrics';

export function recordMetric(name, value) {
  if (typeof window === 'undefined' || window.location.pathname.startsWith('/fazi-admin')) return;
  const body = { name, ...(Number.isFinite(value) ? { value } : {}) };
  fetch(METRIC_URL, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true,
  }).catch((error) => {
    if (import.meta.env.DEV) console.debug('Anonymous metric was not recorded:', error.message);
  });
}
