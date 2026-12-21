import { useState } from 'react';
import { Button } from '../components/ui';

function formatDate(value) {
  if (!value) return 'Not published yet';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleString();
}

export function AdminContentActions({ state }) {
  const { busy, dirty, needsPublish, message, error, draftSavedAt, publishedAt, revisions, selectedRevision,
    setSelectedRevision, onSave, onPublish, onPreview, onRestore, onDiscard } = state;
  const [confirming, setConfirming] = useState(false);
  return <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5" aria-label="Draft and publishing controls">
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <span className={`rounded-full px-3 py-1 font-semibold ${dirty ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'}`}>
        {dirty ? 'Unsaved edits' : needsPublish ? 'Saved changes ready to publish' : 'Draft matches live content'}
      </span>
      <span className="text-slate-600">Draft: {formatDate(draftSavedAt)}</span>
      <span className="text-slate-600">Live: {formatDate(publishedAt)}</span>
    </div>
    {message && <p role="status" className="text-sm font-medium text-emerald-800">{message}</p>}
    {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
    {revisions.length > 0 && <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
      <label className="flex-1 text-sm font-medium text-slate-800">Previous published version
        <select value={selectedRevision} onChange={(event) => setSelectedRevision(event.target.value)}
          className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3">
          <option value="">Choose a version to restore as draft</option>
          {revisions.map((revision) => <option key={revision.id} value={revision.id}>{formatDate(revision.createdAt)}</option>)}
        </select>
      </label>
      <Button type="button" variant="secondary" disabled={busy || !selectedRevision} onClick={onRestore}>Restore as draft</Button>
    </div>}
    <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
      <Button type="button" variant="secondary" disabled={busy || !dirty} onClick={onDiscard}>Discard unsaved edits</Button>
      <Button type="button" variant="secondary" disabled={busy} onClick={onPreview}>Preview draft</Button>
      <Button type="button" variant="secondary" disabled={busy || !dirty} onClick={onSave}>{busy ? 'Saving…' : 'Save draft'}</Button>
      <Button type="button" disabled={busy || (!dirty && !needsPublish)} onClick={() => setConfirming(true)}>Publish changes</Button>
    </div>
    {confirming && <div role="group" aria-label="Confirm portfolio publication" className="flex flex-wrap items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 p-3">
      <p className="mr-auto text-sm text-slate-800">Publish the {state.sectionTitle} changes to the live portfolio?</p>
      <Button type="button" variant="secondary" disabled={busy} onClick={() => setConfirming(false)}>Cancel</Button>
      <Button type="button" disabled={busy} onClick={() => { setConfirming(false); onPublish(); }}>{busy ? 'Publishing…' : 'Confirm publish'}</Button>
    </div>}
  </section>;
}
