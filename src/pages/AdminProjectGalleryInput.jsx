import { useState } from 'react';
import { Button, Card } from '../components/ui';
import { resolveProjectImages } from '../data/projects';
import { useAdminSession } from './AdminShell';

export function AdminProjectGalleryInput({ project, onChange }) {
  const { csrfToken } = useAdminSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const images = resolveProjectImages(project.gallery, project.name);

  const upload = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    setBusy(true); setError('');
    try {
      const added = [];
      for (const file of files) {
        const response = await fetch('/api/admin/media', {
          method: 'POST', headers: { 'Content-Type': file.type, 'X-CSRF-Token': csrfToken, 'X-Project-Slug': project.slug || 'new-project' }, body: file,
        });
        const result = await response.json();
        if (!response.ok || !result.ok || result.resourceType !== 'image') throw new Error(result.error || `Upload failed for ${file.name}.`);
        added.push({ file: result.url, alt: `${project.name || 'Project'} screenshot`, caption: file.name.replace(/\.[^.]+$/, ''), type: 'desktop' });
      }
      onChange([...(project.gallery || []), ...added]);
    } catch (cause) {
      setError(cause.message || 'Unable to upload project images.');
    } finally {
      setBusy(false); event.target.value = '';
    }
  };

  const remove = (file) => onChange((project.gallery || []).filter((entry) => (typeof entry === 'string' ? entry : entry.file) !== file));
  return <Card className="space-y-3 border-slate-200 bg-white p-4 sm:col-span-2">
    <div><h3 className="font-semibold text-slate-900">Project gallery</h3>
      <p className="text-sm text-slate-600">Select multiple images. Uploaded previews appear below before you publish.</p></div>
    <label className="flex min-h-11 cursor-pointer items-center justify-center rounded-button border border-border px-4 text-sm font-semibold text-ink hover:border-accent">
      {busy ? 'Uploading images…' : 'Add gallery images'}
      <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={upload} disabled={busy} />
    </label>
    {images.length > 0 && <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {images.map((image) => <div key={image.file} className="space-y-1">
        <img src={image.src} alt={image.alt} className="aspect-video w-full rounded-lg border border-slate-200 object-cover" />
        <p className="truncate text-xs text-slate-600">{image.caption || image.alt}</p>
        <Button type="button" variant="secondary" onClick={() => remove(image.file)}>Remove</Button>
      </div>)}
    </div>}
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
  </Card>;
}
