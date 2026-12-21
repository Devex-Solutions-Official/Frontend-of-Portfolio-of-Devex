import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSiteContent } from '../context/ContentContext';
import { DEFAULT_CONTENT } from '../data/contentFields';
import { useAdminSession } from '../pages/AdminShell';

async function readResponse(response, fallback) {
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.ok) throw new Error(payload?.error || fallback);
  return payload;
}

export function useAdminContentWorkflow(section) {
  const { setContent } = useSiteContent();
  const { csrfToken } = useAdminSession();
  const navigate = useNavigate();
  const [draft, setDraft] = useState(DEFAULT_CONTENT);
  const [savedDraft, setSavedDraft] = useState(DEFAULT_CONTENT);
  const [liveContent, setLiveContent] = useState(DEFAULT_CONTENT);
  const [revisions, setRevisions] = useState([]);
  const [publishedAt, setPublishedAt] = useState(null);
  const [draftSavedAt, setDraftSavedAt] = useState(null);
  const [selectedRevision, setSelectedRevision] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [dirty, setDirty] = useState(false);
  const isDirty = dirty;
  const needsPublish = JSON.stringify(savedDraft) !== JSON.stringify(liveContent);

  const loadSnapshot = useCallback(async () => {
    const payload = await readResponse(await fetch('/api/admin/content'), 'Unable to load the portfolio draft.');
    const nextDraft = { ...DEFAULT_CONTENT, ...(payload.draftContent || payload.content || {}) };
    setLiveContent({ ...DEFAULT_CONTENT, ...(payload.content || {}) });
    setDraft(nextDraft); setSavedDraft(nextDraft); setDirty(false);
    setRevisions(payload.revisions || []); setPublishedAt(payload.publishedAt); setDraftSavedAt(payload.draftSavedAt);
  }, []);

  useEffect(() => {
    let active = true;
    loadSnapshot().catch((cause) => { if (active) setError(cause.message || 'Unable to load the draft.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [loadSnapshot]);

  useEffect(() => {
    if (!isDirty) return undefined;
    const warn = (event) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  const changeDraft = useCallback((update) => {
    setDraft((current) => typeof update === 'function' ? update(current) : update);
    setDirty(true); setMessage(''); setError('');
  }, []);

  const saveDraft = useCallback(async () => {
    setBusy(true); setError(''); setMessage('');
    try {
      const payload = await readResponse(await fetch('/api/admin/content/draft', {
        method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
        body: JSON.stringify({ content: draft }),
      }), 'Unable to save the draft.');
      const saved = { ...DEFAULT_CONTENT, ...payload.draftContent };
      setDraft(saved); setSavedDraft(saved); setDirty(false); setDraftSavedAt(payload.draftSavedAt);
      setMessage('Draft saved. It is not live yet.');
      return saved;
    } catch (cause) {
      setError(cause.message || 'Unable to reach the server.');
      return null;
    } finally { setBusy(false); }
  }, [csrfToken, draft]);

  const publishDraft = useCallback(async () => {
    const saved = await saveDraft();
    if (!saved) return;
    setBusy(true); setError('');
    try {
      const payload = await readResponse(await fetch('/api/admin/content/publish', {
        method: 'POST', headers: { 'X-CSRF-Token': csrfToken },
      }), 'Unable to publish the draft.');
      setContent(payload.content); setLiveContent(payload.content); setPublishedAt(payload.publishedAt);
      setMessage('Changes published to the portfolio.');
      await loadSnapshot();
    } catch (cause) { setError(cause.message || 'Unable to publish the draft.'); }
    finally { setBusy(false); }
  }, [csrfToken, loadSnapshot, saveDraft, setContent]);

  const previewDraft = useCallback(async () => {
    const saved = await saveDraft();
    if (saved) navigate(`/fazi-admin/preview?section=${encodeURIComponent(section)}`);
  }, [navigate, saveDraft, section]);

  const restoreRevision = useCallback(async () => {
    if (!selectedRevision) return;
    setBusy(true); setError(''); setMessage('');
    try {
      const payload = await readResponse(await fetch(`/api/admin/content/revisions/${selectedRevision}/restore`, {
        method: 'POST', headers: { 'X-CSRF-Token': csrfToken },
      }), 'Unable to restore this revision.');
      const restored = { ...DEFAULT_CONTENT, ...payload.draftContent };
      setDraft(restored); setSavedDraft(restored); setDirty(false); setDraftSavedAt(payload.draftSavedAt);
      setMessage(payload.message); setSelectedRevision('');
    } catch (cause) { setError(cause.message || 'Unable to restore this revision.'); }
    finally { setBusy(false); }
  }, [csrfToken, selectedRevision]);

  const discardDraft = useCallback(() => { setDraft(savedDraft); setDirty(false); setError(''); setMessage('Unsaved edits discarded.'); }, [savedDraft]);
  return { draft, changeDraft, revisions, publishedAt, draftSavedAt, selectedRevision, setSelectedRevision,
    busy, loading, message, error, isDirty, needsPublish, saveDraft, publishDraft, previewDraft, restoreRevision, discardDraft };
}
