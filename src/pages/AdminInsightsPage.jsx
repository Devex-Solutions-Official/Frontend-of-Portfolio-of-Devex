import { useEffect, useState } from 'react';
import { Card } from '../components/ui';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAdminSession } from './AdminShell';

const TITLES = {
  page_view: 'Portfolio visits', work_filter: 'Category filters used', work_search: 'Project searches',
  project_open: 'Project detail opens', project_contact: 'Project inquiry starts',
  contact_start: 'Contact form starts', contact_submit: 'Contact messages sent', review_submit: 'Reviews submitted',
};

function VitalCard({ metric }) {
  const average = metric?.average ?? null;
  const unit = metric?.name === 'CLS' ? '' : ' ms';
  return <Card className="space-y-2 border-slate-200 bg-white">
    <p className="text-sm font-semibold text-slate-700">{metric.name === 'INP' ? 'INP estimate average' : `${metric.name} average`}</p>
    <p className="text-2xl font-bold text-slate-950">{average === null ? '—' : `${metric.name === 'CLS' ? average.toFixed(3) : Math.round(average)}${unit}`}</p>
    <p className="text-xs text-slate-500">{metric.count} anonymous samples · max {metric.name === 'CLS' ? (metric.max || 0).toFixed(3) : `${Math.round(metric.max || 0)}${unit}`}</p>
  </Card>;
}

export function AdminInsightsPage() {
  const { csrfToken } = useAdminSession();
  const [data, setData] = useState({ metrics: [], days: 30 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useDocumentTitle('Portfolio insights — Devex Solutions', { path: '/fazi-admin/metrics', noindex: true });

  useEffect(() => {
    let active = true;
    fetch('/api/admin/metrics').then(async (response) => {
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.ok) throw new Error(payload?.error || 'Unable to load insights.');
      if (active) setData(payload);
    }).catch((cause) => { if (active) setError(cause.message || 'Unable to load insights.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [csrfToken]);

  const metrics = new Map(data.metrics.map((metric) => [metric.name, metric]));
  const vitalMetrics = ['LCP', 'INP', 'CLS'].map((name) => metrics.get(name)).filter(Boolean);
  const events = Object.entries(TITLES);
  return <div className="space-y-7">
    <header><p className="text-xs font-semibold uppercase tracking-widest text-blue-700">Portfolio performance</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Insights</h1>
      <p className="mt-2 text-sm text-slate-600">Anonymous aggregate activity and browser performance from the last {data.days} days.</p>
    </header>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>}
    {loading ? <p role="status">Loading insights…</p> : <>
      <section aria-labelledby="activity-heading" className="space-y-3">
        <h2 id="activity-heading" className="text-lg font-bold text-slate-950">Visitor actions</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {events.map(([name, title]) => <Card key={name} className="border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-600">{title}</p><p className="mt-2 text-2xl font-bold text-slate-950">{metrics.get(name)?.count || 0}</p>
          </Card>)}
        </div>
      </section>
      <section aria-labelledby="vitals-heading" className="space-y-3">
        <h2 id="vitals-heading" className="text-lg font-bold text-slate-950">Web performance</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {vitalMetrics.length ? vitalMetrics.map((metric) => <VitalCard key={metric.name} metric={metric} />)
            : <p className="text-sm text-slate-600">No browser performance samples yet. Values appear as visitors use the site.</p>}
        </div>
        <p className="text-xs leading-5 text-slate-500">LCP and INP estimates are reported in milliseconds; CLS is unitless. INP uses the 98th percentile of observed page interactions and is an estimate, not a formal Web Vitals library result. Values are averages and maximums across daily samples.</p>
      </section>
      <p className="border-t border-slate-200 pt-4 text-xs leading-5 text-slate-500">
        The site stores daily totals for 30 days. It does not store names, search terms, URLs, IP addresses, cookies, or device identifiers with these counts.
      </p>
    </>}
  </div>;
}
