import { useState } from 'react';
import { Button, Card } from '../components/ui';
import { useAdminSession } from './AdminShell';

export function AdminMediaManager({ project, url, onUploaded }) {
  const { csrfToken } = useAdminSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/admin/media', {
        method: 'POST', headers: { 'Content-Type': file.type, 'X-CSRF-Token': csrfToken, 'X-Project-Slug': project.slug }, body: file,
      });
      const payload = await response.json();
      if (!response.ok || !payload.ok || payload.resourceType !== 'video') throw new Error(payload.error || 'Video upload failed.');
      onUploaded(payload.url);
    } catch (cause) {
      setError(cause.message || 'Unable to upload this video.');
    } finally {
      setBusy(false); event.target.value = '';
    }
  };

  return <Card className="space-y-3">
    <div><h3 className="font-bold text-ink">{project.name}</h3>
      <p className="text-xs text-ink-muted">MP4, WebM, or Ogg · up to 100 MB. Play the preview before publishing.</p></div>
    <label className="flex min-h-11 cursor-pointer items-center justify-center rounded-button border border-border px-4 text-sm font-semibold text-ink hover:border-accent">
      {busy ? 'Uploading video…' : url ? 'Replace video' : 'Choose video'}
      <input type="file" accept="video/mp4,video/webm,video/ogg" className="sr-only" onChange={upload} disabled={busy} />
    </label>
    {url && <div className="space-y-2"><video src={url} controls preload="metadata" className="aspect-video w-full rounded-button bg-[#0A1324]" />
      <Button type="button" variant="secondary" onClick={() => onUploaded('')}>Remove from project</Button></div>}
    {error && <p role="alert" className="text-sm text-ink">{error}</p>}
  </Card>;
}
