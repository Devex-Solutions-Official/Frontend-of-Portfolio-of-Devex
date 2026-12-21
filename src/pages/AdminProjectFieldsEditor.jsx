import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Button, Card, Input } from '../components/ui';
import { getProjectFieldId } from '../data/projectFields';

const slugify = (value) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function AdminProjectFieldsEditor({ fields, projects, onChange }) {
  const [label, setLabel] = useState('');
  const [error, setError] = useState('');
  const add = () => {
    const cleanLabel = label.trim();
    const id = slugify(cleanLabel);
    if (!cleanLabel) return setError('Enter a filter name.');
    if (fields.some((item) => item.id === id)) return setError('This filter already exists.');
    onChange([...fields, { id, label: cleanLabel }]); setLabel(''); setError('');
  };
  const rename = (id, nextLabel) => onChange(fields.map((item) => item.id === id ? { ...item, label: nextLabel } : item));
  const remove = (id) => {
    if (projects.some((project) => getProjectFieldId(project) === id)) return;
    onChange(fields.filter((item) => item.id !== id));
  };
  const move = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= fields.length) return;
    const next = [...fields];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return <Card className="space-y-4 border-slate-200 bg-white p-4">
    <div><h3 className="font-semibold text-slate-900">Customer filters</h3>
      <p className="text-sm text-slate-600">Manage the categories customers use to browse projects.</p></div>
    {fields.map((field, index) => {
      const inUse = projects.some((project) => getProjectFieldId(project) === field.id);
      return <div key={field.id} className="flex flex-wrap items-end gap-3">
        <div className="min-w-[220px] flex-1"><Input label="Filter name" value={field.label}
          onChange={(event) => rename(field.id, event.target.value)} /></div>
        <div className="flex gap-1">
          <Button type="button" variant="secondary" disabled={index === 0} aria-label={`Move ${field.label} filter up`} onClick={() => move(index, -1)}><ChevronUp size={16} /></Button>
          <Button type="button" variant="secondary" disabled={index === fields.length - 1} aria-label={`Move ${field.label} filter down`} onClick={() => move(index, 1)}><ChevronDown size={16} /></Button>
        </div>
        <Button type="button" variant="secondary" disabled={inUse || fields.length <= 1} onClick={() => remove(field.id)}>
          {inUse ? 'In use' : fields.length <= 1 ? 'Keep one filter' : 'Remove'}
        </Button>
      </div>;
    })}
    <div className="flex flex-wrap items-end gap-3 border-t border-slate-200 pt-4">
      <div className="min-w-[220px] flex-1"><Input label="New filter name" value={label}
        onChange={(event) => { setLabel(event.target.value); setError(''); }} /></div>
      <Button type="button" variant="secondary" onClick={add}>Add filter</Button>
    </div>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
  </Card>;
}
