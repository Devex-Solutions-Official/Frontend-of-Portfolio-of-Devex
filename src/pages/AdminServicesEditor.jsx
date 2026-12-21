import { Card, Input, Textarea } from '../components/ui';
import { SERVICES } from '../data/services';

const cleanService = (service) => ({
  id: service.id,
  title: service.title,
  description: service.description,
  deliverables: service.deliverables || [],
  stackNames: service.stackNames || [],
});

export function AdminServicesEditor({ services, onChange }) {
  const saved = new Map((services || []).map((service) => [service.id, service]));
  const items = SERVICES.map((defaults) => cleanService({ ...defaults, ...saved.get(defaults.id) }));

  const update = (id, key, value) => onChange(items.map((service) => (
    service.id === id ? { ...service, [key]: value } : service
  )));

  return <div className="space-y-4 border-t border-slate-200 pt-5">
    <div><h2 className="text-lg font-semibold text-slate-900">Service cards</h2>
      <p className="text-sm text-slate-600">Edit each card, its deliverables, and technology chips.</p></div>
    {items.map((service) => <Card key={service.id} className="space-y-4 border-slate-200 bg-slate-50 p-4">
      <h3 className="font-semibold text-slate-900">{service.title}</h3>
      <Input label="Service title" value={service.title}
        onChange={(event) => update(service.id, 'title', event.target.value)} />
      <Textarea label="Card description" rows={3} value={service.description}
        onChange={(event) => update(service.id, 'description', event.target.value)} />
      <Textarea label="What you get (one item per line)" rows={3} value={service.deliverables.join('\n')}
        onChange={(event) => update(service.id, 'deliverables', event.target.value.split('\n').map((line) => line.trim()).filter(Boolean))} />
      <Input label="Technologies (comma separated)" value={service.stackNames.join(', ')}
        onChange={(event) => update(service.id, 'stackNames', event.target.value.split(',').map((name) => name.trim()).filter(Boolean))} />
    </Card>)}
  </div>;
}
