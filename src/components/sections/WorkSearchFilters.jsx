import { useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { recordMetric } from '../../utils/metrics';

const FILTER_STYLE = 'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

function FilterButton({ label, count, active, onClick }) {
  return <button type="button" aria-pressed={active} onClick={onClick}
    className={`${FILTER_STYLE} ${active ? 'border-accent bg-accent text-white' : 'border-border bg-bg text-ink hover:border-accent hover:text-accent'}`}>
    <span>{label}</span><span className={`font-mono text-xs ${active ? 'text-blue-100' : 'text-ink-muted'}`}>{count}</span>
  </button>;
}

export function WorkSearchFilters({
  categories, projectCount, resultCount, activeCategory, searchTerm,
  onCategoryChange, onSearchChange, onReset,
}) {
  const hasFilters = activeCategory !== 'All' || searchTerm.trim().length > 0;
  useEffect(() => {
    if (searchTerm.trim().length < 2) return undefined;
    const timer = window.setTimeout(() => recordMetric('work_search'), 900);
    return () => window.clearTimeout(timer);
  }, [searchTerm]);
  return <div className="mx-auto mb-7 w-full space-y-4">
    <label className="relative mx-auto block max-w-xl">
      <span className="sr-only">Search projects by name, service, or technology</span>
      <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
      <input type="search" value={searchTerm} onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search projects, services, or technologies"
        className="min-h-12 w-full rounded-full border border-border bg-bg py-2.5 pl-11 pr-12 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20" />
      {searchTerm && <button type="button" onClick={() => onSearchChange('')} aria-label="Clear project search"
        className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-ink-muted hover:bg-bg-soft hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
        <X size={16} aria-hidden="true" />
      </button>}
    </label>
    {categories.length > 1 && <div role="group" aria-label="Filter projects by category" className="flex flex-wrap items-center justify-center gap-2.5">
      <FilterButton label="All" count={projectCount} active={activeCategory === 'All'} onClick={() => onCategoryChange('All')} />
      {categories.map((category) => <FilterButton key={category.id} label={category.label} count={category.count}
        active={activeCategory === category.id} onClick={() => onCategoryChange(category.id)} />)}
    </div>}
    <div className="flex min-h-5 items-center justify-center gap-3 text-xs text-ink-muted" aria-live="polite">
      <span>{resultCount} {resultCount === 1 ? 'project' : 'projects'} found</span>
      {hasFilters && <button type="button" onClick={onReset} className="font-semibold text-accent underline-offset-4 hover:underline">Clear filters</button>}
    </div>
  </div>;
}
