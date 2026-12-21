export const DEFAULT_PROJECT_FIELDS = [
  { id: 'web-development', label: 'Web Development' },
  { id: 'automation', label: 'Automation' },
  { id: 'system-software', label: 'System Software' },
  { id: 'mobile-application', label: 'Mobile Application' },
];

export function getProjectFieldId(project) {
  if (project.fieldId) return project.fieldId;
  if (project.type === 'mobileApp') return 'mobile-application';
  if (/automation/i.test(project.category || '')) return 'automation';
  if (/application|system|software/i.test(project.category || '')) return 'system-software';
  return 'web-development';
}

export function isProjectInProgress(project) {
  return Boolean(project.inProgress || /^in[ -]progress$/i.test(String(project.status || '').trim()));
}
