import { useState } from 'react';
import { Button, Card, Input } from '../components/ui';
import { SERVICES } from '../data/services';

export function AdminContactServicesEditor({ values, onChange }) {
  const options = Array.isArray(values) ? values : SERVICES.map((service) => service.title);
  const [newOption, setNewOption] = useState('');
  const [error, setError] = useState('');
  const update = (index, value) => onChange(options.map((item, i) => i === index ? value : item));
  const add = () => {
    const value = newOption.trim();
    if (!value) return setError('Enter a service name.');
    if (options.some((option) => option.toLowerCase() === value.toLowerCase())) return setError('This service is already listed.');
    onChange([...options, value]); setNewOption(''); setError('');
  };
  const move = (index, offset) => {
    const target = index + offset;
    if (target < 0 || target >= options.length) return;
    const next = [...options]; [next[index], next[target]] = [next[target], next[index]]; onChange(next);
  };

  return <section className="space-y-4 border-t border-slate-200 pt-5">
    <div><h2 className="text-lg font-semibold text-slate-900">Contact form services</h2>
      <p className="text-sm text-slate-600">These options appear in the customer contact form. Save and publish to update the form and server validation.</p></div>
    {options.map((option, index) => <Card key={`${option}-${index}`} className="flex flex-wrap items-end gap-3 border-slate-200 p-4">
      <div className="min-w-[220px] flex-1"><Input label={`Service ${index + 1}`} value={option}
        onChange={(event) => update(index, event.target.value)} /></div>
      <Button type="button" variant="secondary" disabled={index === 0} onClick={() => move(index, -1)}>Move up</Button>
      <Button type="button" variant="secondary" disabled={index === options.length - 1} onClick={() => move(index, 1)}>Move down</Button>
      <Button type="button" variant="secondary" onClick={() => onChange(options.filter((_, i) => i !== index))}>Remove</Button>
    </Card>)}
    <div className="flex flex-wrap items-end gap-3">
      <div className="min-w-[220px] flex-1"><Input label="Add service option" value={newOption} onChange={(event) => setNewOption(event.target.value)} /></div>
      <Button type="button" variant="secondary" onClick={add}>Add option</Button>
    </div>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
  </section>;
}
