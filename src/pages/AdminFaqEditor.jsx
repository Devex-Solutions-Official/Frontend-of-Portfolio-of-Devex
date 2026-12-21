import { Button, Card, Input, Textarea } from '../components/ui';
import { FAQ_ITEMS } from '../data/company';

export function AdminFaqEditor({ items, onChange }) {
  const faqs = Array.isArray(items) ? items : FAQ_ITEMS;
  const update = (index, changes) => onChange(faqs.map((item, i) => i === index ? { ...item, ...changes } : item));
  const move = (index, offset) => {
    const next = [...faqs];
    const target = index + offset;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };
  const add = () => onChange([...faqs, { id: `faq-${Date.now()}`, question: '', answer: '' }]);

  return <section className="space-y-4 border-t border-slate-200 pt-5">
    <div><h2 className="text-lg font-semibold text-slate-900">Questions and answers</h2>
      <p className="text-sm text-slate-600">Edit the accordion content, change its order, or add and remove questions.</p></div>
    {faqs.map((item, index) => <Card key={item.id || index} className="space-y-3 border-slate-200 bg-slate-50 p-4">
      <Input label={`Question ${index + 1}`} value={item.question || ''}
        onChange={(event) => update(index, { question: event.target.value })} />
      <Textarea label="Answer" rows={3} value={item.answer || ''}
        onChange={(event) => update(index, { answer: event.target.value })} />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="secondary" disabled={index === 0} onClick={() => move(index, -1)}>Move up</Button>
        <Button type="button" variant="secondary" disabled={index === faqs.length - 1} onClick={() => move(index, 1)}>Move down</Button>
        <Button type="button" variant="secondary" onClick={() => onChange(faqs.filter((_, i) => i !== index))}>Remove</Button>
      </div>
    </Card>)}
    <Button type="button" variant="secondary" onClick={add}>Add question</Button>
  </section>;
}
