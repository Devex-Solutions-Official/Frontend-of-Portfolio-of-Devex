import { useState } from 'react';
import { Button, Card, Input, Textarea } from '../components/ui';
import { TechStackTechnology } from '../components/sections/TechStackTechnology';

const defaultColor = '#2563EB';

export function AdminTechStackEditor({ groups, onChange }) {
  const [newNames, setNewNames] = useState({});
  const [error, setError] = useState({});
  const updateGroup = (id, changes) => onChange(groups.map((group) => group.id === id ? { ...group, ...changes } : group));
  const updateItem = (groupId, index, changes) => updateGroup(groupId, {
    items: groups.find((group) => group.id === groupId).items.map((item, itemIndex) => itemIndex === index ? { ...item, ...changes } : item),
  });
  const addItem = (group) => {
    const name = (newNames[group.id] || '').trim();
    if (!name) return setError((current) => ({ ...current, [group.id]: 'Enter a technology name.' }));
    if (group.items.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
      return setError((current) => ({ ...current, [group.id]: 'This technology is already in this layer.' }));
    }
    updateGroup(group.id, { items: [...group.items, { name, color: defaultColor, usage: '', path: '' }] });
    setNewNames((current) => ({ ...current, [group.id]: '' }));
    setError((current) => ({ ...current, [group.id]: '' }));
  };

  return <div className="space-y-4 border-t border-slate-200 pt-5">
    <div><h2 className="text-lg font-semibold text-slate-900">Architecture layers and technologies</h2>
      <p className="text-sm text-slate-600">Rename layers, edit technologies, and upload path based SVG logos.</p></div>
    {groups.map((group) => <Card key={group.id} className="space-y-4 border-slate-200 bg-slate-50 p-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Layer name" value={group.title}
          onChange={(event) => updateGroup(group.id, { title: event.target.value })} />
        <Textarea label="Layer description" rows={2} value={group.description || ''}
          onChange={(event) => updateGroup(group.id, { description: event.target.value })} />
      </div>
      <div className="space-y-3">
        {group.items.map((item, index) => <div key={`${group.id}-${index}`} className="grid items-end gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-[1fr_110px_1.4fr_auto]">
          <div className="flex items-end gap-2"><span className="mb-1 grid h-10 w-10 shrink-0 place-items-center rounded border border-slate-200 bg-slate-50"><TechStackTechnology item={item} /></span>
          <Input label="Technology" value={item.name}
            onChange={(event) => updateItem(group.id, index, { name: event.target.value })} /></div>
          <Input label="Brand color" type="color" value={item.color || defaultColor}
            onChange={(event) => updateItem(group.id, index, { color: event.target.value })} />
          <Input label="Short use description" value={item.usage || ''}
            onChange={(event) => updateItem(group.id, index, { usage: event.target.value })} />
          <label className="sm:col-span-3 flex cursor-pointer flex-wrap items-center gap-2 text-xs font-medium text-slate-700">
            <span className="rounded border border-slate-300 px-3 py-2">Upload SVG logo</span>
            <span>{item.path ? 'Custom SVG is ready' : 'Uses letter icon if no logo is set'}</span>
            <input type="file" accept="image/svg+xml,.svg" className="sr-only" onChange={async (event) => {
              const file = event.target.files?.[0]; event.target.value = '';
              if (!file) return;
              try {
                if (file.size > 64000) throw new Error('SVG must be smaller than 64 KB.');
                const doc = new DOMParser().parseFromString(await file.text(), 'image/svg+xml');
                const root = doc.documentElement;
                const paths = [...root.querySelectorAll('path')].map((node) => node.getAttribute('d')).filter(Boolean);
                const viewBox = root.getAttribute('viewBox');
                if (root.tagName.toLowerCase() !== 'svg' || doc.querySelector('parsererror') || !paths.length) {
                  throw new Error('Choose a valid SVG containing path shapes.');
                }
                if (paths.some((path) => path.length > 50000)) throw new Error('SVG path data is too large.');
                updateItem(group.id, index, { path: paths.join(' '), viewBox: viewBox || '0 0 24 24' });
                setError((current) => ({ ...current, [group.id]: '' }));
              } catch (cause) {
                setError((current) => ({ ...current, [group.id]: cause.message || 'Unable to read this SVG.' }));
              }
            }} />
            {item.path && <button type="button" className="underline" onClick={() => updateItem(group.id, index, { path: '', viewBox: '' })}>Remove logo</button>}
          </label>
          <Button type="button" variant="secondary" onClick={() => updateGroup(group.id, {
            items: group.items.filter((_, itemIndex) => itemIndex !== index),
          })}>Remove</Button>
        </div>)}
      </div>
      <div className="flex flex-wrap items-end gap-3 border-t border-slate-200 pt-4">
        <div className="min-w-[220px] flex-1"><Input label={`Add technology to ${group.title}`} value={newNames[group.id] || ''}
          onChange={(event) => setNewNames((current) => ({ ...current, [group.id]: event.target.value }))} /></div>
        <Button type="button" variant="secondary" onClick={() => addItem(group)}>Add technology</Button>
      </div>
      {error[group.id] && <p role="alert" className="text-sm text-red-700">{error[group.id]}</p>}
    </Card>)}
  </div>;
}
