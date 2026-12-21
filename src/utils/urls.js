export function safeExternalUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const input = value.trim();
    if (input.startsWith('//')) return '';
    const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(input);
    const url = new URL(hasScheme ? input : `https://${input}`);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}

export function safeTelephoneHref(value) {
  return typeof value === 'string' && /^tel:\+?[\d().\s-]{5,30}$/i.test(value.trim()) ? value.trim() : '';
}

export function safeEmailAddress(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? value.trim() : '';
}
