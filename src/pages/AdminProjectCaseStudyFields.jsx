import { Textarea } from '../components/ui';

export function AdminProjectCaseStudyFields({ project, onChange }) {
  const update = (field) => (event) => onChange({ ...project, [field]: event.target.value });
  return <>
    <Textarea label="Client challenge (optional)" value={project.challenge || ''} maxLength={2000}
      hint="Describe the problem this project was meant to solve." onChange={update('challenge')} />
    <Textarea label="Solution delivered (optional)" value={project.solution || ''} maxLength={2000}
      hint="Explain what your team built and how it helped." onChange={update('solution')} />
    <Textarea label="Verified outcomes (one per line, optional)" value={project.outcomesText || ''} maxLength={1200}
      hint="Only include outcomes or figures that you can substantiate." onChange={update('outcomesText')} />
  </>;
}
