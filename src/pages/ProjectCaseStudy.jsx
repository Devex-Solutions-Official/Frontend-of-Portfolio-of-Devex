import { Check } from 'lucide-react';
import { Card } from '../components/ui';

export function ProjectCaseStudy({ project }) {
  const outcomes = Array.isArray(project.outcomes) ? project.outcomes.filter((item) => typeof item === 'string' && item.trim()) : [];
  const capabilities = Array.isArray(project.capabilities) ? project.capabilities.filter(Boolean) : [];
  return <div className="grid gap-8 border-y border-border py-8 md:grid-cols-[1.2fr_0.8fr]">
    <div className="space-y-6">
      {project.challenge && <section className="space-y-2" aria-labelledby="project-challenge-heading">
        <p className="eyebrow">THE CHALLENGE</p><h2 id="project-challenge-heading" className="text-xl text-ink">What needed to change</h2>
        <p className="leading-relaxed text-ink-muted">{project.challenge}</p>
      </section>}
      <section className="space-y-2" aria-labelledby="project-solution-heading">
        <p className="eyebrow">PROJECT OVERVIEW</p><h2 id="project-solution-heading" className="text-xl text-ink">{project.solution ? 'What we built' : 'Built around the way the business works'}</h2>
        <p className="leading-relaxed text-ink-muted">{project.solution || project.longDescription}</p>
      </section>
      {project.role && <p className="border-t border-border pt-4 text-sm text-ink-muted"><span className="font-semibold text-ink">Our role: </span>{project.role}</p>}
      {outcomes.length > 0 && <section className="space-y-3" aria-labelledby="project-outcomes-heading">
        <p className="eyebrow">VERIFIED OUTCOMES</p><h2 id="project-outcomes-heading" className="text-xl text-ink">What changed</h2>
        <ul className="space-y-2">{outcomes.map((outcome) => <li key={outcome} className="flex gap-2 text-sm text-ink-muted">
          <Check size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" /><span>{outcome}</span>
        </li>)}</ul>
      </section>}
    </div>
    {capabilities.length > 0 && <Card className="space-y-4"><h2 className="text-lg font-bold text-ink">What we delivered</h2>
      <ul className="space-y-3">{capabilities.map((item) => <li key={item} className="flex gap-2 text-sm text-ink-muted">
        <Check size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" /><span>{item}</span>
      </li>)}</ul>
    </Card>}
  </div>;
}
