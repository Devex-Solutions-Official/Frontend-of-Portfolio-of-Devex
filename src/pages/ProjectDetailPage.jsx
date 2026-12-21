import { useEffect } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Container, Button } from '../components/ui';
import { PROJECTS, resolveProjectImages } from '../data/projects';
import { SITE } from '../data/site';
import { useSiteContent } from '../context/ContentContext';
import { useDocumentTitle, usePageTransitionNavigate } from '../hooks/useDocumentTitle';
import { NotFoundPage } from './NotFoundPage';
import { ProjectMedia } from './ProjectMedia';
import { ProjectSummary } from './ProjectSummary';
import { recordMetric } from '../utils/metrics';

export function ProjectDetailPage() {
  const { slug } = useParams();
  const routerNavigate = useNavigate();
  const transition = usePageTransitionNavigate();
  const { content } = useSiteContent();
  const projects = Array.isArray(content.projects) ? content.projects : PROJECTS;
  const index = projects.findIndex((item) => item.slug === slug);
  const project = projects[index];
  useDocumentTitle(project ? `${project.name} — ${SITE.name}` : `Page not found — ${SITE.name}`, {
    description: project?.summary || 'The requested project page could not be found.',
    path: project ? `/work/${project.slug}` : `/work/${slug || ''}`,
    noindex: !project,
  });
  useEffect(() => { if (slug) recordMetric('project_open'); }, [slug]);
  if (!project) return <NotFoundPage />;

  const navigate = transition || routerNavigate;
  const handleBack = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault(); navigate('/#work');
  };
  const next = projects[(index + 1) % projects.length];
  const videoUrl = content[`projectVideo_${project.slug}`] || project.videoUrl;
  const gallery = resolveProjectImages(project.gallery, project.name);

  return <article className="bg-bg py-8 md:py-14">
    <Container className="space-y-9 md:space-y-12">
      <Link to="/#work" onClick={handleBack} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink-muted hover:text-accent">
        <ArrowLeft size={16} aria-hidden="true" />All projects
      </Link>
      <div className="grid items-start gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-12">
        <ProjectSummary project={project} />
        <ProjectMedia projectName={project.name} videoUrl={videoUrl} gallery={gallery} />
      </div>
      {next && next.slug !== project.slug && <nav aria-label="Next project" className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
        <div><p className="eyebrow">NEXT PROJECT</p><p className="mt-1 font-bold text-ink">{next.name} <span className="font-normal text-ink-muted">· {next.category}</span></p></div>
        <Button as={Link} to={next.href} variant="secondary">Explore {next.name}<ArrowRight size={16} /></Button>
      </nav>}
    </Container>
  </article>;
}
