import { ChevronDown } from 'lucide-react';
import { Button } from '../ui';

export function WorkShowMore({ expanded, onToggle, buttonRef, gridId }) {
  return <div className="mt-8 flex justify-center">
    <Button ref={buttonRef} type="button" variant="secondary" aria-expanded={expanded}
      aria-controls={gridId} onClick={onToggle} className="min-h-[44px]">
      <span>{expanded ? 'Show less' : 'Show more projects'}</span>
      <ChevronDown size={16} aria-hidden="true"
        className={`transition-transform duration-200 ease-out motion-reduce:transition-none ${expanded ? 'rotate-180' : ''}`} />
    </Button>
  </div>;
}
