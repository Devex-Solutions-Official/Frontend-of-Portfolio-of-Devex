import { useCallback, useEffect, useState } from 'react';
import { Button, Card, Tag, Textarea } from '../components/ui';
import { useAdminSession } from './AdminShell';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { SITE } from '../data/site';

const FILTERS = ['unread', 'read', 'all'];

export function AdminInboxPage() {
  const { csrfToken } = useAdminSession();
  const [filter, setFilter] = useState('unread');
  const [messages, setMessages] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  useDocumentTitle(`Contact inbox — ${SITE.name}`, { path: '/fazi-admin/inbox', noindex: true });

  const load = useCallback(async (status = filter) => {
    setLoading(true); setError('');
    try {
      const response = await fetch(`/api/admin/contacts?status=${status}`);
      const payload = await response.json();
      if (!response.ok || !payload.ok) throw new Error(payload.error || 'Unable to load messages.');
      setMessages(Array.isArray(payload.messages) ? payload.messages : []);
    } catch (cause) { setError(cause.message || 'Unable to reach the server.'); }
    finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { load(filter); }, [filter, load]);

  const markRead = async (id) => {
    setBusyId(id); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/admin/contacts/${id}/read`, { method: 'PATCH', headers: { 'X-CSRF-Token': csrfToken } });
      const payload = await response.json();
      if (!response.ok || !payload.ok) throw new Error(payload.error || 'Unable to mark message as read.');
      setNotice('Message marked as read.'); await load(filter);
    } catch (cause) { setError(cause.message || 'Unable to update the message.'); }
    finally { setBusyId(''); }
  };

  const sendReply = async (event, item) => {
    event.preventDefault(); setBusyId(item.id); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/admin/contacts/${item.id}/reply`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
        body: JSON.stringify({ message: drafts[item.id] || '' }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.ok) throw new Error(payload.error || 'Unable to send reply.');
      setDrafts((current) => ({ ...current, [item.id]: '' }));
      setNotice(`Reply sent to ${item.email}.`); await load(filter);
    } catch (cause) { setError(cause.message || 'Unable to send reply.'); }
    finally { setBusyId(''); }
  };

  return <div className="w-full max-w-none space-y-6">
    <header><p className="text-xs font-semibold uppercase tracking-widest text-blue-700">Messages</p>
      <h1 className="mt-2 text-3xl font-bold text-slate-950">Contact inbox</h1>
      <p className="mt-2 text-sm text-slate-600">Read customer inquiries and reply by email using the configured SMTP account.</p></header>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter messages">
      {FILTERS.map((value) => <Button key={value} variant={filter === value ? 'primary' : 'secondary'} onClick={() => setFilter(value)}>
        {value[0].toUpperCase() + value.slice(1)}
      </Button>)}
    </div>
    {error && <p role="alert" className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {notice && <p role="status" className="rounded border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">{notice}</p>}
    {loading ? <Card><p className="text-sm text-slate-600">Loading messages…</p></Card> : messages.length === 0 ?
      <Card><p className="text-sm text-slate-600">No messages in this view.</p></Card> :
      <div className="space-y-4">{messages.map((item) => <Card key={item.id} className="space-y-4 border-slate-200 bg-white p-5">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div><div className="flex flex-wrap items-center gap-2"><h2 className="font-bold">{item.name}</h2><Tag mono>{item.status || 'unread'}</Tag><Tag>{item.service}</Tag></div>
            <a className="text-sm text-blue-700 underline" href={`mailto:${item.email}`}>{item.email}</a></div>
          <time className="text-xs text-slate-500">{new Date(item.created_at).toLocaleString()}</time>
        </header>
        <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">{item.message}</p>
        {item.status !== 'read' && <Button variant="secondary" disabled={busyId === item.id} onClick={() => markRead(item.id)}>Mark as read</Button>}
        {Array.isArray(item.replies) && item.replies.map((reply, index) => <div key={index} className="rounded border border-slate-200 bg-slate-50 p-3">
          <p className="text-xs font-semibold uppercase text-slate-500">Sent reply</p><p className="mt-1 whitespace-pre-wrap text-sm">{reply.message}</p>
        </div>)}
        <form onSubmit={(event) => sendReply(event, item)} className="space-y-3 border-t border-slate-200 pt-4">
          <Textarea label="Reply by email" rows={3} value={drafts[item.id] || ''}
            onChange={(event) => setDrafts((current) => ({ ...current, [item.id]: event.target.value }))} />
          <Button type="submit" disabled={busyId === item.id || !drafts[item.id]?.trim()}>{busyId === item.id ? 'Sending…' : 'Send reply'}</Button>
        </form>
      </Card>)}</div>}
  </div>;
}
