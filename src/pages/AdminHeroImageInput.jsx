import { useState } from 'react';
import { useAdminSession } from './AdminShell';

export function AdminHeroImageInput({ url, onUploaded, onRemove }) {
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
        headers: { 'Content-Type': file.type, 'X-CSRF-Token': csrfToken, 'X-Project-Slug': 'hero' },
        body: file,
      });
      const result = await response.json();
      if (!response.ok || !result.ok || result.resourceType !== 'image') {
        throw new Error(result.error || 'Hero image upload failed.');
      }
      onUploaded(result.url);
    } catch (cause) {
      setError(cause.message || 'Unable to upload image.');
    } finally {
      setBusy(false);
      event.target.value = '';
    }
  };

  return (
    <div className="space-y-3 border-b border-slate-200 pb-5">
      <div>
        <h2 className="font-semibold text-slate-900">Hero image</h2>
        <p className="mt-1 text-sm text-slate-600">Upload an image to replace the illustration. It will be stored in Cloudinary.</p>
      </div>
      <label className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-800 hover:border-blue-600">
        {busy ? 'Uploading image…' : url ? 'Replace hero image' : 'Upload hero image'}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/heic" className="sr-only" onChange={upload} disabled={busy} />
      </label>
      {url && <>
        <img src={url} alt="Current hero preview" className="max-h-72 w-full rounded-xl border border-slate-200 object-contain" />
        <button type="button" onClick={onRemove} className="text-sm font-medium text-red-700 underline">Remove image and use illustration</button>
      </>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
