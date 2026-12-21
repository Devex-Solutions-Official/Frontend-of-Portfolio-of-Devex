import { useState } from 'react';
import { useAdminSession } from './AdminShell';

export function AdminProjectImageInput({ project, onUploaded }) {
  const { csrfToken } = useAdminSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/admin/media', {
        method: 'POST',
        headers: { 'Content-Type': file.type, 'X-CSRF-Token': csrfToken, 'X-Project-Slug': project.slug || 'new-project' },
        body: file,
      });
      const result = await response.json();
      if (!response.ok || !result.ok || result.resourceType !== 'image') throw new Error(result.error || 'Image upload failed.');
      onUploaded(result.url);
    } catch (cause) {
      setError(cause.message || 'Unable to upload image.');
    } finally {
      setBusy(false); event.target.value = '';
    }
  };

  return <div className="space-y-2 sm:col-span-2">
    <label className="flex min-h-11 cursor-pointer items-center justify-center rounded-button border border-border px-4 text-sm font-semibold text-ink hover:border-accent">
      {busy ? 'Uploading to Cloudinary…' : project.image ? 'Replace cover image' : 'Upload cover image'}
      <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/heic" className="sr-only" onChange={upload} disabled={busy} />
    </label>
    {project.image && <img src={project.image} alt={`${project.name || 'Project'} cover preview`} className="aspect-video w-full rounded-button border border-border object-cover" />}
    {project.image && <p className="text-xs text-ink-muted">Preview shown before publishing.</p>}
    {error && <p role="alert" className="text-sm text-ink">{error}</p>}
  </div>;
}
