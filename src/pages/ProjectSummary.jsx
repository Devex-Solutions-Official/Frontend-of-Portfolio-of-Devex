import { ArrowDownToLine, ArrowUpRight, Github } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, Tag } from '../components/ui';
import { safeExternalUrl } from '../utils/urls';
import { isProjectInProgress } from '../data/projectFields';
import { ProjectCaseStudy } from './ProjectCaseStudy';

export function ProjectSummary({ project }) {
  const liveUrl = safeExternalUrl(project.liveUrl);
  const downloadUrl = safeExternalUrl(project.downloadUrl);
  const githubUrl = safeExternalUrl(project.githubUrl);
  const stack = Array.isArray(project.stack) ? project.stack : [];
  return <>
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="eyebrow">{project.category}</span><Tag mono>{isProjectInProgress(project) ? 'In progress' : project.status || 'Live'}</Tag>
      </div>
      <h1 className="text-ink">{project.name}</h1>
      <p className="max-w-2xl text-base leading-relaxed text-ink-muted md:text-lg">{project.summary}</p>
      <div className="flex flex-wrap gap-2">
        {liveUrl && <Button as="a" href={liveUrl} target="_blank" rel="noopener noreferrer">{project.type === 'webApp' ? 'Open web app' : 'Visit live site'} <ArrowUpRight size={16} /></Button>}
        {downloadUrl && project.type !== 'website' && project.showDownloadButton !== false && <Button as="a" href={downloadUrl} target="_blank" rel="noopener noreferrer" variant="secondary">{project.type === 'mobileApp' ? 'Download & install' : 'Install / download'} <ArrowDownToLine size={16} /></Button>}
        {githubUrl && project.showGithubButton !== false && <Button as="a" href={githubUrl} target="_blank" rel="noopener noreferrer" variant="secondary">Source code <Github size={16} /></Button>}
      </div>
      <Button as={Link} to={`/?project=${encodeURIComponent(project.slug)}#contact`} variant="secondary">
        Discuss a similar project <ArrowUpRight size={16} aria-hidden="true" />
      </Button>
      <div className="flex flex-wrap gap-2">{stack.map((item) => <Tag key={item}>{item}</Tag>)}</div>
    </div>
    <ProjectCaseStudy project={project} />
  </>;
}
