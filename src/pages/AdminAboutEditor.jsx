import { useState } from 'react';
import { Button, Card, Input, Textarea } from '../components/ui';
import { ABOUT_PRINCIPLES, TEAM_MEMBERS } from '../data/company';
import { useAdminSession } from './AdminShell';

const blankMember = { name: '', role: '', image: '', imageAlt: '', linkedin: '', github: '' };

function TeamImageInput({ member, onUploaded }) {
  const { csrfToken } = useAdminSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const upload = async (event) => {
    const file = event.target.files?.[0]; event.target.value = '';
    if (!file) return;
    setBusy(true); setError('');
    try {
      const slug = member.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'team-member';
      const response = await fetch('/api/admin/media', { method: 'POST',
        headers: { 'Content-Type': file.type, 'X-CSRF-Token': csrfToken, 'X-Project-Slug': `team-${slug}` }, body: file });
      const result = await response.json();
      if (!response.ok || !result.ok || result.resourceType !== 'image') throw new Error(result.error || 'Image upload failed.');
      onUploaded(result.url);
    } catch (cause) { setError(cause.message || 'Unable to upload portrait.'); }
    finally { setBusy(false); }
  };
  return <div className="space-y-2">
    <label className="flex min-h-10 cursor-pointer items-center justify-center rounded border border-slate-300 px-3 text-sm font-medium">
      {busy ? 'Uploading…' : member.image ? 'Replace portrait' : 'Upload portrait'}
      <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={upload} disabled={busy} />
    </label>
    {member.image && <img src={member.image} alt="Team portrait preview" className="h-32 w-24 rounded border object-cover object-top" />}
    {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
  </div>;
}

function PrinciplesEditor({ items, onChange }) {
  const update = (index, changes) => onChange(items.map((item, i) => i === index ? { ...item, ...changes } : item));
  return <section className="space-y-3">
    <h2 className="text-lg font-semibold">About principles</h2>
    {items.map((item, index) => <Card key={index} className="grid gap-3 border-slate-200 p-4 sm:grid-cols-2">
      <Input label="Principle title" value={item.title} onChange={(event) => update(index, { title: event.target.value })} />
      <Textarea label="Description" rows={2} value={item.description} onChange={(event) => update(index, { description: event.target.value })} />
      <Button type="button" variant="secondary" onClick={() => onChange(items.filter((_, i) => i !== index))}>Remove principle</Button>
    </Card>)}
    <Button type="button" variant="secondary" onClick={() => onChange([...items, { title: '', description: '' }])}>Add principle</Button>
  </section>;
}

export function AdminAboutEditor({ draft, onChange }) {
  const members = Array.isArray(draft.teamMembers) ? draft.teamMembers : TEAM_MEMBERS;
  const principles = Array.isArray(draft.aboutPrinciples) ? draft.aboutPrinciples : ABOUT_PRINCIPLES;
  const set = (key, value) => onChange((current) => ({ ...current, [key]: value }));
  const updateMember = (index, changes) => set('teamMembers', members.map((member, i) => i === index ? { ...member, ...changes } : member));
  return <div className="space-y-6">
    <PrinciplesEditor items={principles} onChange={(aboutPrinciples) => set('aboutPrinciples', aboutPrinciples)} />
    <section className="space-y-3 border-t border-slate-200 pt-5">
      <div><h2 className="text-lg font-semibold">Team members</h2><p className="text-sm text-slate-600">Add portraits, roles, and profile links shown in the About section.</p></div>
      {members.map((member, index) => <Card key={index} className="grid gap-4 border-slate-200 p-4 sm:grid-cols-[1fr_1fr]">
        <Input label="Name" value={member.name} onChange={(event) => updateMember(index, { name: event.target.value })} />
        <Input label="Role" value={member.role} onChange={(event) => updateMember(index, { role: event.target.value })} />
        <Input label="Image description" value={member.imageAlt || ''} onChange={(event) => updateMember(index, { imageAlt: event.target.value })} />
        <TeamImageInput member={member} onUploaded={(image) => updateMember(index, { image })} />
        <Input label="LinkedIn URL" value={member.linkedin || ''} onChange={(event) => updateMember(index, { linkedin: event.target.value })} />
        <Input label="GitHub URL" value={member.github || ''} onChange={(event) => updateMember(index, { github: event.target.value })} />
        <Button type="button" variant="secondary" onClick={() => set('teamMembers', members.filter((_, i) => i !== index))}>Remove member</Button>
      </Card>)}
      <Button type="button" variant="secondary" onClick={() => set('teamMembers', [...members, { ...blankMember }])}>Add team member</Button>
    </section>
  </div>;
}
