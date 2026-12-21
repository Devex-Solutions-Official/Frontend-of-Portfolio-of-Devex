import test from 'node:test';
import assert from 'node:assert/strict';
import { getProjectContactIntent } from './projectContactIntent.js';

const projects = [
  { slug: 'underpure', name: 'UnderPure', category: 'E-commerce', type: 'website' },
  { slug: 'app', name: 'Field App', category: 'Operations', type: 'mobileApp' },
];
const services = ['Web Development', 'E-commerce', 'Mobile Application'];

test('project links prefill a matching service and editable inquiry context', () => {
  assert.deepEqual(getProjectContactIntent('?project=underpure', projects, services), {
    slug: 'underpure', service: 'E-commerce', message: "I'm interested in a project similar to UnderPure.",
  });
  assert.equal(getProjectContactIntent('?project=app', projects, services).service, 'Mobile Application');
});

test('unknown or absent project context does not prefill the contact form', () => {
  assert.equal(getProjectContactIntent('?project=missing', projects, services), null);
  assert.equal(getProjectContactIntent('', projects, services), null);
});
