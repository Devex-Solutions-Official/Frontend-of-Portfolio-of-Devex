import test from 'node:test';
import assert from 'node:assert/strict';
import { safeEmailAddress, safeExternalUrl, safeTelephoneHref } from './urls.js';

test('safeExternalUrl accepts web URLs and rejects script or credential URLs', () => {
  assert.equal(safeExternalUrl('https://example.test/path'), 'https://example.test/path');
  assert.equal(safeExternalUrl('javascript:alert(1)'), '');
  assert.equal(safeExternalUrl('https://user:pass@example.test'), '');
  assert.equal(safeExternalUrl('//example.test/path'), '');
  assert.equal(safeExternalUrl('http://example.test/path'), '');
});

test('contact link helpers constrain email and telephone schemes', () => {
  assert.equal(safeEmailAddress('admin@example.test'), 'admin@example.test');
  assert.equal(safeEmailAddress('javascript:alert(1)'), '');
  assert.equal(safeTelephoneHref('tel:+1 202 555 0100'), 'tel:+1 202 555 0100');
  assert.equal(safeTelephoneHref('javascript:alert(1)'), '');
});
