import { Navigate, useParams } from 'react-router-dom';
import { Card } from '../components/ui';
import { CONTENT_FIELDS, DEFAULT_CONTENT } from '../data/contentFields';
import { SITE } from '../data/site';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ContentField } from './ContentField';
import { PROJECTS } from '../data/projects';
import { AdminMediaManager } from './AdminMediaManager';
import { AdminProjectManager } from './AdminProjectManager';
import { AdminHeroImageInput } from './AdminHeroImageInput';
import { AdminServicesEditor } from './AdminServicesEditor';
import { AdminProjectFieldsEditor } from './AdminProjectFieldsEditor';
import { DEFAULT_PROJECT_FIELDS } from '../data/projectFields';
import { TECH_STACK_GROUPS } from '../data/company';
import { AdminTechStackEditor } from './AdminTechStackEditor';
import { AdminAboutEditor } from './AdminAboutEditor';
import { AdminFaqEditor } from './AdminFaqEditor';
import { AdminContactServicesEditor } from './AdminContactServicesEditor';
import { useAdminContentWorkflow } from '../hooks/useAdminContentWorkflow';
import { AdminContentActions } from './AdminContentActions';

const panels = {
  hero: { title: 'Hero', description: 'Edit the headline and primary action at the top of your portfolio.' },
  services: { title: 'Services', description: 'Manage the heading and introduction for your services.' },
  process: { title: 'Project process', description: 'Manage the timeline checkpoints and next step shown to potential clients.' },
  'tech-stack': { title: 'Tech stack', description: 'Edit the architecture layers and their technologies shown on your site.' },
  work: { title: 'Work', description: 'Edit the Work section and manage the projects shown in your portfolio.' },
  about: { title: 'About', description: 'Update the company introduction shown on your portfolio.' },
  faq: { title: 'FAQ', description: 'Manage the FAQ section heading and introduction.' },
  contact: { title: 'Contact', description: 'Edit the contact section heading and introduction.' },
  media: { title: 'Project media', description: 'Upload project videos. Save and publish to attach them to the project.' },
};

function PanelContent({ section, draft, projects, fields, onChange }) {
  if (section === 'hero') return <>
    <AdminHeroImageInput url={draft.heroImage || ''}
      onUploaded={(url) => onChange((current) => ({ ...current, heroImage: url }))}
      onRemove={() => onChange((current) => ({ ...current, heroImage: '' }))} />
    {CONTENT_FIELDS.filter((field) => field.group === 'Hero').map((field) => (
      <ContentField key={field.key} field={field} value={draft[field.key] ?? DEFAULT_CONTENT[field.key]}
        onChange={(key, value) => onChange((current) => ({ ...current, [key]: value }))} />
    ))}
  </>;
  if (section === 'work') return <>
    {CONTENT_FIELDS.filter((field) => field.group === 'Projects').map((field) => (
      <ContentField key={field.key} field={field} value={draft[field.key] ?? DEFAULT_CONTENT[field.key]}
        onChange={(key, value) => onChange((current) => ({ ...current, [key]: value }))} />
    ))}
    <AdminProjectFieldsEditor fields={fields} projects={projects}
      onChange={(projectFields) => onChange((current) => ({ ...current, projectFields }))} />
    <AdminProjectManager fields={fields} projects={projects.map((project) => ({
      ...project, videoUrl: draft[`projectVideo_${project.slug}`] || project.videoUrl || '',
    }))}
      onChange={(nextProjects) => onChange((current) => ({
        ...current,
        projects: nextProjects,
        ...Object.fromEntries(nextProjects.map((project) => [`projectVideo_${project.slug}`, project.videoUrl || ''])),
      }))} />
  </>;
  if (section === 'services') return <>
    {CONTENT_FIELDS.filter((field) => field.group === 'Services').map((field) => (
      <ContentField key={field.key} field={field} value={draft[field.key] ?? DEFAULT_CONTENT[field.key]}
        onChange={(key, value) => onChange((current) => ({ ...current, [key]: value }))} />
    ))}
    <AdminServicesEditor services={draft.services}
      onChange={(services) => onChange((current) => ({ ...current, services }))} />
  </>;
  if (section === 'process') return CONTENT_FIELDS.filter((field) => field.group === 'Process').map((field) => (
    <ContentField key={field.key} field={field} value={draft[field.key] ?? DEFAULT_CONTENT[field.key]}
      onChange={(key, value) => onChange((current) => ({ ...current, [key]: value }))} />
  ));
  if (section === 'tech-stack') return <>
    {CONTENT_FIELDS.filter((field) => field.group === 'Tech Stack').map((field) => (
      <ContentField key={field.key} field={field} value={draft[field.key] ?? DEFAULT_CONTENT[field.key]}
        onChange={(key, value) => onChange((current) => ({ ...current, [key]: value }))} />
    ))}
    <AdminTechStackEditor groups={draft.techStack || TECH_STACK_GROUPS}
      onChange={(techStack) => onChange((current) => ({ ...current, techStack }))} />
  </>;
  if (section === 'media') return projects.map((project) => (
    <AdminMediaManager key={project.slug} project={project}
      url={draft[`projectVideo_${project.slug}`] || project.videoUrl || ''}
      onUploaded={(url) => onChange((current) => ({ ...current, [`projectVideo_${project.slug}`]: url }))} />
  ));
  if (section === 'about') return <>
    {CONTENT_FIELDS.filter((field) => field.group === 'About').map((field) => (
      <ContentField key={field.key} field={field} value={draft[field.key] ?? DEFAULT_CONTENT[field.key]}
        onChange={(key, value) => onChange((current) => ({ ...current, [key]: value }))} />
    ))}
    <AdminAboutEditor draft={draft} onChange={onChange} />
  </>;
  if (section === 'faq') return <>
    {CONTENT_FIELDS.filter((field) => field.group === 'FAQ').map((field) => (
      <ContentField key={field.key} field={field} value={draft[field.key] ?? DEFAULT_CONTENT[field.key]}
        onChange={(key, value) => onChange((current) => ({ ...current, [key]: value }))} />
    ))}
    <AdminFaqEditor items={draft.faqItems}
      onChange={(faqItems) => onChange((current) => ({ ...current, faqItems }))} />
  </>;
  if (section === 'contact') return <>
    {CONTENT_FIELDS.filter((field) => field.group === 'Contact').map((field) => (
      <ContentField key={field.key} field={field} value={draft[field.key] ?? DEFAULT_CONTENT[field.key]}
        onChange={(key, value) => onChange((current) => ({ ...current, [key]: value }))} />
    ))}
    <AdminContactServicesEditor values={draft.contactServices}
      onChange={(contactServices) => onChange((current) => ({ ...current, contactServices }))} />
  </>;
  const group = section === 'work' ? 'Projects' : section[0].toUpperCase() + section.slice(1);
  return CONTENT_FIELDS.filter((field) => field.group === group).map((field) => (
    <ContentField key={field.key} field={field} value={draft[field.key] ?? DEFAULT_CONTENT[field.key]}
      onChange={(key, value) => onChange((current) => ({ ...current, [key]: value }))} />
  ));
}

export function AdminContentPage() {
  const { section = 'hero' } = useParams();
  const panel = panels[section];
  const workflow = useAdminContentWorkflow(section);
  const { draft, changeDraft, loading } = workflow;
  useDocumentTitle(`${panel?.title || 'Content'} — ${SITE.name}`, { path: `/fazi-admin/content/${section}`, noindex: true });
  if (!panel) return <Navigate to="/fazi-admin/content/hero" replace />;
  if (loading) return <p role="status" className="text-sm text-slate-600">Loading saved portfolio content…</p>;
  const projects = Array.isArray(draft.projects) ? draft.projects : PROJECTS;
  const fields = Array.isArray(draft.projectFields) && draft.projectFields.length
    ? draft.projectFields : DEFAULT_PROJECT_FIELDS;

  return (
    <div className="w-full max-w-none space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-blue-700">Portfolio settings</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{panel.title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{panel.description}</p>
      </div>
      <form onSubmit={(event) => event.preventDefault()} className="space-y-5">
        <Card className="w-full space-y-5 border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <PanelContent section={section} draft={draft} projects={projects} fields={fields} onChange={changeDraft} />
        </Card>
        <AdminContentActions state={{ ...workflow, sectionTitle: panel.title, dirty: workflow.isDirty, onSave: workflow.saveDraft, onPublish: workflow.publishDraft,
          onPreview: workflow.previewDraft, onRestore: workflow.restoreRevision, onDiscard: workflow.discardDraft }} />
      </form>
    </div>
  );
}
