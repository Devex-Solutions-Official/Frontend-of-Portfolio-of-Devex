import { useState } from 'react';
import { Button, Card, Input, Textarea } from '../components/ui';
import { AdminProjectImageInput } from './AdminProjectImageInput';
import { AdminProjectGalleryInput } from './AdminProjectGalleryInput';
import { AdminMediaManager } from './AdminMediaManager';
import { getProjectFieldId } from '../data/projectFields';
import { isProjectInProgress } from '../data/projectFields';
import { AdminProjectCaseStudyFields } from './AdminProjectCaseStudyFields';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { safeExternalUrl } from '../utils/urls';

const blankProject = () => ({
  slug: '', name: '', category: 'Web Application', type: 'webApp', role: 'Development',
  status: 'In progress', inProgress: true, summary: '', longDescription: '', stack: [],
  liveUrl: '', downloadUrl: '', githubUrl: '', showDownloadButton: false, showGithubButton: false,
  image: '', imageAlt: '', gallery: [], capabilities: [], capabilitiesText: '',
  challenge: '', solution: '', outcomes: [], outcomesText: '', videoUrl: '',
});

const slugify = (value) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function ProjectEditor({ project, fields, onChange }) {
  const update = (key, value) => onChange({ ...project, [key]: value });
  const field = (key, label, multiline = false) => {
    const Component = multiline ? Textarea : Input;
    const isUrl = /Url$/.test(key);
    return <Component key={key} label={label} value={project[key] || ''}
      placeholder={isUrl ? 'https://example.com' : undefined}
      hint={isUrl ? 'Paste a full link; https:// is added if you omit it.' : undefined}
      onChange={(event) => update(key, event.target.value)} />;
  };
  return <div className="grid gap-4 sm:grid-cols-2">
    {field('name', 'Project name')}{field('category', 'Category')}
    <AdminProjectImageInput project={project} onUploaded={(url) => update('image', url)} />
    {field('imageAlt', 'Cover image description')}
    {field('summary', 'Card summary', true)}{field('longDescription', 'Detail description', true)}
    <div className="sm:col-span-2"><AdminProjectCaseStudyFields project={project} onChange={onChange} /></div>
    {field('liveUrl', 'Live website URL')}{field('downloadUrl', 'Download or install URL')}
    {field('githubUrl', 'GitHub source URL')}{field('role', 'Delivery role')}
    {field('stackText', 'Technology stack (comma separated)')}
  {field('capabilitiesText', 'What it includes (one point per line)', true)}
  <label className="flex min-h-11 items-center gap-3 rounded-button border border-border p-3 text-sm font-medium text-ink">
    <input type="checkbox" checked={project.showDownloadButton ?? Boolean(project.downloadUrl)}
      onChange={(event) => update('showDownloadButton', event.target.checked)} />Show download / install button
  </label>
  <label className="flex min-h-11 items-center gap-3 rounded-button border border-border p-3 text-sm font-medium text-ink">
    <input type="checkbox" checked={project.showGithubButton ?? Boolean(project.githubUrl)}
      onChange={(event) => update('showGithubButton', event.target.checked)} />Show source code button
  </label>
  <AdminProjectGalleryInput project={project} onChange={(gallery) => update('gallery', gallery)} />
  <div className="sm:col-span-2"><AdminMediaManager project={project} url={project.videoUrl || ''}
    onUploaded={(videoUrl) => update('videoUrl', videoUrl)} /></div>
    <label className="flex min-h-11 items-center gap-3 rounded-button border border-border p-3 text-sm font-medium text-ink">
      <input type="checkbox" checked={isProjectInProgress(project)} onChange={(event) => {
        const inProgress = event.target.checked;
        onChange({ ...project, inProgress, status: inProgress ? 'In progress' : 'Live' });
      }} />In progress badge
    </label>
    <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">Project type
      <select value={project.type || 'website'} onChange={(event) => update('type', event.target.value)}
        className="min-h-11 rounded-button border border-border bg-bg px-3">
        <option value="website">Website</option><option value="webApp">Web app</option><option value="mobileApp">Mobile app</option>
      </select>
    </label>
    <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">Customer filter
      <select value={project.fieldId || fields[0]?.id || ''} onChange={(event) => update('fieldId', event.target.value)}
        className="min-h-11 rounded-button border border-border bg-bg px-3">
        {fields.map((field) => <option key={field.id} value={field.id}>{field.label}</option>)}
      </select>
    </label>
  </div>;
}

function ProjectEditorPanel({ project, fields, error, onChange, onClose, onSave }) {
  return <Card className="max-w-4xl space-y-5 border-blue-200 bg-blue-50/40 p-4 shadow-sm sm:p-6"
    aria-labelledby="project-dialog-title">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div><p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Work / Projects</p>
          <h2 id="project-dialog-title" className="mt-1 text-2xl font-bold text-slate-950">{project.slug ? 'Edit project' : 'New project'}</h2></div>
        <Button type="button" variant="secondary" onClick={onClose}>Close</Button>
      </div>
      <ProjectEditor project={project} fields={fields} onChange={onChange} />
      {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
      <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-4">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="button" onClick={onSave}>Save project details</Button>
      </div>
      <p className="mt-3 text-right text-xs text-slate-500">Use the page’s Save and publish button to publish your changes.</p>
  </Card>;
}

export function AdminProjectManager({ projects, fields, onChange }) {
  const [activeProject, setActiveProject] = useState(null);
  const [error, setError] = useState('');
  const openNew = () => { setActiveProject({ ...blankProject(), fieldId: fields[0]?.id || '', stackText: '' }); setError(''); };
  const openEdit = (project) => { setActiveProject({ ...project, stackText: (project.stack || []).join(', '),
    fieldId: getProjectFieldId(project),
    inProgress: isProjectInProgress(project),
    capabilitiesText: (project.capabilities || []).join('\n'), outcomesText: (project.outcomes || []).join('\n'),
    showDownloadButton: project.showDownloadButton ?? Boolean(project.downloadUrl),
    showGithubButton: project.showGithubButton ?? Boolean(project.githubUrl) }); setError(''); };

  const saveProject = () => {
    const name = activeProject?.name.trim() || '';
    const slug = activeProject.slug || slugify(name);
    const duplicate = projects.some((item) => item.slug === slug && item.slug !== activeProject.slug);
    if (!name || !slug) return setError('Enter a project name to continue.');
    if (duplicate) return setError('A project with this name already exists.');
    if (!activeProject.category?.trim()) return setError('Enter a project category.');
    if (!fields.some((item) => item.id === activeProject.fieldId)) return setError('Choose a valid customer filter.');
    if ((activeProject.summary || '').trim().length < 10) return setError('Add a project summary (at least 10 characters).');
    if ((activeProject.longDescription || '').trim().length < 20) return setError('Add a project detail description (at least 20 characters).');
    const linkKeys = ['liveUrl', 'downloadUrl', 'githubUrl'];
    const links = Object.fromEntries(linkKeys.map((key) => [key, safeExternalUrl(activeProject[key] || '')]));
    if (linkKeys.some((key) => activeProject[key]?.trim() && !links[key])) return setError('Use valid HTTPS links for project buttons.');
    if (activeProject.showGithubButton && !links.githubUrl) return setError('Add a GitHub link or turn off its button.');
    if (activeProject.type !== 'website' && activeProject.showDownloadButton && !links.downloadUrl) return setError('Add an install link or turn off its button.');
    const { stackText, capabilitiesText, outcomesText, ...projectFields } = activeProject;
    const saved = { ...projectFields, name, slug,
      ...links,
      stack: (stackText || '').split(',').map((item) => item.trim()).filter(Boolean),
      capabilities: (capabilitiesText || '').split('\n').map((item) => item.trim()).filter(Boolean),
      outcomes: (outcomesText || '').split('\n').map((item) => item.trim()).filter(Boolean),
      href: `/work/${slug}` };
    onChange(activeProject.slug ? projects.map((item) => item.slug === activeProject.slug ? saved : item) : [...projects, saved]);
    setActiveProject(null);
  };

  const moveProject = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= projects.length) return;
    const next = [...projects];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return <section className="max-w-4xl space-y-4 border-t border-slate-200 pt-6" aria-labelledby="project-manager-heading">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 id="project-manager-heading" className="text-xl font-bold text-slate-950">Projects</h2>
        <p className="text-sm text-slate-600">Add a project or edit its content, links, media, and technology list.</p></div>
      <Button type="button" onClick={openNew}>New project</Button>
    </div>
    {activeProject && <ProjectEditorPanel project={activeProject} fields={fields} error={error} onChange={setActiveProject}
      onClose={() => setActiveProject(null)} onSave={saveProject} />}
    <div className="grid gap-3 sm:grid-cols-2">
      {projects.map((project, index) => <Card key={project.slug} className="flex items-center justify-between gap-3 border-slate-200 bg-white p-4">
        <div className="min-w-0"><h3 className="truncate font-semibold text-slate-900">{project.name}</h3>
          <p className="mt-1 text-xs text-slate-500">{project.category || project.type} · {isProjectInProgress(project) ? 'In progress' : project.status || 'Live'}</p></div>
        <div className="flex shrink-0 gap-1">
          <Button type="button" variant="secondary" disabled={index === 0} aria-label={`Move ${project.name} up`} onClick={() => moveProject(index, -1)}><ArrowUp size={15} /></Button>
          <Button type="button" variant="secondary" disabled={index === projects.length - 1} aria-label={`Move ${project.name} down`} onClick={() => moveProject(index, 1)}><ArrowDown size={15} /></Button>
        </div>
        <Button type="button" variant="secondary" onClick={() => openEdit(project)}>Edit</Button>
      </Card>)}
    </div>
  </section>;
}
