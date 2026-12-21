import { Input, Textarea } from '../components/ui';

export function ContentField({ field, value, onChange }) {
  const props = {
    label: field.label,
    name: field.key,
    value: value ?? '',
    onChange: (event) => onChange(field.key, event.target.value),
  };
  return field.multiline ? <Textarea {...props} /> : <Input {...props} />;
}
