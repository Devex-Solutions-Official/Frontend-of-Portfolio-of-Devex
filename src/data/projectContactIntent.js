function suggestedService(project, services) {
  const category = String(project.category || '').toLowerCase();
  const type = String(project.type || '').toLowerCase();
  const matcher = /automation|AI/i.test(category) ? /automation|AI/i
    : /e.?commerce/i.test(category) ? /e.?commerce/i
      : /mobile/i.test(type) ? /mobile|application/i
        : /software|system/i.test(category) ? /software|system/i
          : /application|webapp/i.test(type) || /web/i.test(category) ? /web|application/i
            : null;
  return matcher ? services.find((service) => matcher.test(service)) || '' : '';
}

export function getProjectContactIntent(search, projects, services) {
  const slug = new URLSearchParams(search).get('project');
  const project = slug && projects.find((item) => item.slug === slug);
  if (!project) return null;
  return {
    slug,
    service: suggestedService(project, services),
    message: `I'm interested in a project similar to ${project.name}.`,
  };
}
