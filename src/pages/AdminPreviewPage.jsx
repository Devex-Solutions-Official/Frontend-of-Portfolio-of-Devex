import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '../components/ui';
import { Layout } from '../components/layout';
import { ContentOverrideProvider } from '../context/ContentContext';
import { useSiteContent } from '../context/ContentContext';
import { useAdminSession } from './AdminShell';
import { HomePage } from './HomePage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const SECTIONS = new Set(['hero', 'services', 'tech-stack', 'work', 'about', 'faq', 'contact', 'media']);

async function readPayload(response, fallback) {
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.ok) throw new Error(payload?.error || fallback);
  return payload;
}

export function AdminPreviewPage() {
  const { search } = useLocation();
  const section = new URLSearchParams(search).get('section');
  const returnSection = SECTIONS.has(section) ? section : 'hero';
  const { csrfToken } = useAdminSession();
  const { refresh } = useSiteContent();
  const [content, setContent] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  useDocumentTitle('Draft preview — Devex Solutions', { path: '/fazi-admin/preview', noindex: true });

  useEffect(() => {
    let active = true;
    fetch('/api/admin/content').then((response) => readPayload(response, 'Unable to load the draft preview.'))
      .then((payload) => { if (active) setContent(payload.draftContent || payload.content || {}); })
      .catch((cause) => { if (active) setError(cause.message || 'Unable to load the preview.'); });
    return () => { active = false; };
  }, []);

  const publish = async () => {
    setBusy(true); setError(''); setMessage('');
    try {
      const payload = await readPayload(await fetch('/api/admin/content/publish', {
        method: 'POST', headers: { 'X-CSRF-Token': csrfToken },
      }), 'Unable to publish the draft.');
      setContent(payload.content); await refresh(); setMessage('Draft published to the live portfolio.');
    } catch (cause) { setError(cause.message || 'Unable to publish the draft.'); }
    finally { setBusy(false); }
  };

  if (error && !content) return <main className="grid min-h-screen place-items-center p-6">
    <div role="alert" className="max-w-lg space-y-4 text-center"><p>{error}</p><Link className="text-blue-700 underline" to={`/fazi-admin/content/${returnSection}`}>Return to editor</Link></div>
  </main>;
  if (!content) return <main className="grid min-h-screen place-items-center">Loading draft preview…</main>;

  return <div className="min-h-screen bg-bg">
    <div className="sticky top-0 z-[60] flex flex-wrap items-center justify-between gap-3 border-b border-blue-200 bg-blue-50 px-4 py-3 shadow-sm sm:px-6">
      <div><p className="text-sm font-bold text-slate-950">Draft preview</p><p className="text-xs text-slate-600">Only you can see these unpublished changes.</p></div>
      <div className="flex items-center gap-2">
        <Link to={`/fazi-admin/content/${returnSection}`} className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold">Return to editor</Link>
        <Button type="button" disabled={busy} onClick={() => setConfirming(true)}>Publish draft</Button>
      </div>
      {confirming && <div role="group" aria-label="Confirm publication" className="w-full rounded-lg border border-blue-200 bg-white p-3">
        <p className="mb-2 text-sm text-slate-800">Publish the previewed draft to the live portfolio?</p>
        <div className="flex gap-2"><Button type="button" variant="secondary" onClick={() => setConfirming(false)}>Cancel</Button>
          <Button type="button" disabled={busy} onClick={() => { setConfirming(false); publish(); }}>{busy ? 'Publishing…' : 'Confirm publish'}</Button></div>
      </div>}
      {message && <p role="status" className="w-full text-sm font-medium text-emerald-800">{message}</p>}
      {error && <p role="alert" className="w-full text-sm font-medium text-red-700">{error}</p>}
    </div>
    <ContentOverrideProvider content={content}><Layout><HomePage /></Layout></ContentOverrideProvider>
  </div>;
}
