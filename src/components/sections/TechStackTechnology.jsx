export function TechStackTechnology({ item }) {
  const color = item.color || '#60A5FA';
  if (!item.path) return <span aria-hidden="true" style={{ color }}
    className="grid h-5 w-5 shrink-0 place-items-center rounded bg-white/10 text-[10px] font-bold">
    {(item.name || '?').slice(0, 1).toUpperCase()}
  </span>;
  return <svg viewBox={item.viewBox || '0 0 24 24'} width="20" height="20" aria-hidden="true"
    style={{ color }} className="shrink-0 fill-current">
    <path d={item.path} />
  </svg>;
}
