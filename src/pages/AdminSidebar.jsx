import { NavLink } from 'react-router-dom';
import { Activity, BriefcaseBusiness, CircleHelp, FileText, Images, LayoutDashboard, Mail, MessageSquareQuote, Send, Users, Wrench, Workflow } from 'lucide-react';

const portfolioTabs = [
  { label: 'Hero', path: 'content/hero', icon: LayoutDashboard },
  { label: 'Services', path: 'content/services', icon: BriefcaseBusiness },
  { label: 'Tech stack', path: 'content/tech-stack', icon: Wrench },
  { label: 'Work section', path: 'content/work', icon: FileText },
  { label: 'Project process', path: 'content/process', icon: Workflow },
  { label: 'About', path: 'content/about', icon: Users },
  { label: 'FAQ', path: 'content/faq', icon: CircleHelp },
  { label: 'Contact', path: 'content/contact', icon: Send },
  { label: 'Project media', path: 'content/media', icon: Images },
  { label: 'Reviews', path: 'reviews', icon: MessageSquareQuote },
  { label: 'Inbox', path: 'inbox', icon: Mail },
  { label: 'Insights', path: 'metrics', icon: Activity },
];

const linkClass = ({ isActive }) => [
  'flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
  isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950',
].join(' ');

export function AdminSidebar() {
  return (
    <aside className="shrink-0 border-b border-slate-200 bg-white p-3 md:sticky md:top-16 md:h-[calc(100vh-4rem)] md:w-60 md:overflow-y-auto md:border-b-0 md:border-r md:p-5">
      <p className="hidden px-3 pb-3 text-xs font-semibold uppercase tracking-wider text-slate-400 md:block">Manage portfolio</p>
      <nav aria-label="Admin sections" className="flex gap-1 overflow-x-auto md:flex-col">
        {portfolioTabs.map(({ label, path, icon: Icon }) => (
          <NavLink key={path} to={`/fazi-admin/${path}`} className={linkClass}>
            <Icon size={17} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
