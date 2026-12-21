import { ArrowRight, CalendarCheck, Check, Compass, LifeBuoy, PenTool, Rocket, Code2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteContent } from '../../context/ContentContext';
import { DEFAULT_CONTENT } from '../../data/contentFields';
import { PROCESS_STEPS } from '../../data/company';
import { Button, Card, Section } from '../ui';

const ICONS = [Compass, PenTool, Code2, Rocket, LifeBuoy];
const TIMING_KEYS = [
  'processDiscoveryTiming', 'processPlanningTiming', 'processDevelopmentTiming',
  'processLaunchTiming', 'processSupportTiming',
];

function TimelineStep({ step, index, timing }) {
  const Icon = ICONS[index] || Check;
  return <Card className="relative flex h-full flex-col gap-4 border-border bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between gap-3">
      <span className="font-mono text-xs font-semibold tracking-widest text-accent">{step.number}</span>
      <span className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-bg-soft text-accent">
        <Icon size={19} aria-hidden="true" />
      </span>
    </div>
    <div>
      <h3 className="text-base font-bold text-ink">{step.title}</h3>
      <p className="mt-2 text-sm leading-6 text-ink-muted">{step.description}</p>
    </div>
    <p className="mt-auto flex items-start gap-2 border-t border-border pt-3 text-xs font-semibold leading-5 text-ink">
      <CalendarCheck size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />{timing}
    </p>
  </Card>;
}

export function ProjectStartTimeline() {
  const { content } = useSiteContent();
  const text = (key) => content[key] || DEFAULT_CONTENT[key];
  return <Section eyebrow="WHAT TO EXPECT" heading={text('processTimelineHeading')}
    description={text('processTimelineDescription')} align="center" wide>
    <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {PROCESS_STEPS.map((step, index) => <li key={step.number} className="min-w-0">
        <TimelineStep step={step} index={index} timing={text(TIMING_KEYS[index])} />
      </li>)}
    </ol>
    <div className="mt-7 flex flex-col items-start justify-between gap-4 rounded-card border border-blue-200 bg-blue-50 p-5 sm:flex-row sm:items-center sm:p-6">
      <p className="max-w-2xl text-sm leading-6 text-ink">{text('processNextStep')}</p>
      <Button as={Link} to="/#contact" className="shrink-0">Start a conversation <ArrowRight size={16} aria-hidden="true" /></Button>
    </div>
  </Section>;
}
