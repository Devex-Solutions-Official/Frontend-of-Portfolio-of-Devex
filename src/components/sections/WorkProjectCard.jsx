import { ArrowDownToLine, ArrowRight, ArrowUpRight, Github } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getProjectCardImage } from '../../data/projects';
import { isProjectInProgress } from '../../data/projectFields';
import { safeExternalUrl } from '../../utils/urls';
import { Button, Card, ImagePlaceholder, Tag } from '../ui';

export function WorkProjectCard({ project, index, firstRowCount, initialCount, showAll,
  filterAnimKey, revealed, settled, cardLinkRefs, preloadProjectDetail, onProjectClick }) {
  const cardImage = getProjectCardImage(project);
  const projectHref = project.href || `/work/${project.slug}`;
  const projectStack = Array.isArray(project.stack) ? project.stack : [];
  const visibleStack = projectStack.slice(0, 3);
  const extraStackCount = projectStack.length - visibleStack.length;
  const isFirstRow = index < firstRowCount;
  const isNewlyRevealed = showAll && index >= initialCount;
  const cardStyle = isNewlyRevealed ? { animationDelay: `${(index - initialCount) * 60}ms` }
    : filterAnimKey === 0 && revealed && !settled ? { transitionDelay: `${index * 60}ms` } : undefined;
  const cardAnimation = isNewlyRevealed ? 'work-card-stagger'
    : filterAnimKey > 0 ? '' : `reveal-card ${revealed ? 'is-visible' : ''}`;

  return <Card as="article" hoverable style={cardStyle}
    className={`group !p-0 h-full overflow-hidden flex flex-col shadow-[0_2px_12px_rgba(10,19,36,0.04)] ${cardAnimation}`}>
    <div className="relative border-b border-border bg-bg-soft">
      <Link ref={(element) => { cardLinkRefs.current[index] = element; }} to={projectHref}
        onMouseEnter={preloadProjectDetail} onFocus={preloadProjectDetail}
        onClick={(event) => onProjectClick(event, projectHref)} aria-label={`Open ${project.name} project details`}
        className="block aspect-[16/10] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset">
        {cardImage ? <img src={cardImage.src} alt={cardImage.alt} width={cardImage.width} height={cardImage.height}
          loading={isFirstRow ? 'eager' : 'lazy'} decoding="async"
          className="w-full h-full object-cover object-top block transition-transform duration-200 ease-out motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-within:scale-100 group-hover:scale-[1.03] group-focus-within:scale-[1.03]" />
          : <ImagePlaceholder label="Project screenshot, 1280 x 800" />}
      </Link>
      {(isProjectInProgress(project) || project.status) && <span className={`pointer-events-none absolute top-3 right-3 z-10 inline-flex items-center px-2.5 py-0.5 rounded-full border font-mono text-[11px] font-semibold shadow-[0_2px_8px_rgba(10,19,36,0.08)] ${isProjectInProgress(project) ? 'border-accent bg-accent text-white' : 'border-border bg-bg text-ink'}`}>
        {isProjectInProgress(project) ? 'In progress' : project.status}
      </span>}
    </div>
    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
      <div className="space-y-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">{String(index + 1).padStart(2, '0')} / {project.category}</p>
        <h3 className="text-xl font-bold text-ink">{project.name}</h3>
        <p className="text-sm leading-[1.55] text-ink-muted line-clamp-2">{project.summary}</p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {visibleStack.map((tech) => <Tag key={tech}>{tech}</Tag>)}
          {extraStackCount > 0 && <Tag mono>+{extraStackCount}</Tag>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-border">
        <Button as={Link} to={projectHref} variant="primary" onMouseEnter={preloadProjectDetail} onFocus={preloadProjectDetail}
          onClick={(event) => onProjectClick(event, projectHref)}>
          <span>View project</span><ArrowRight size={16} aria-hidden="true" className="transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
        </Button>
        {safeExternalUrl(project.liveUrl) && <a href={safeExternalUrl(project.liveUrl)} target="_blank" rel="noopener noreferrer"
          title={`Open ${project.name} live site`} aria-label={`Visit ${project.name} live site (opens in a new tab)`}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-button border border-border bg-bg-soft text-ink-muted hover:border-accent hover:text-accent">
          <ArrowUpRight size={17} aria-hidden="true" />
        </a>}
        {safeExternalUrl(project.githubUrl) && project.showGithubButton !== false && <a href={safeExternalUrl(project.githubUrl)} target="_blank" rel="noopener noreferrer"
          title={`View ${project.name} source code`} aria-label={`View ${project.name} source code`}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-button border border-border bg-bg-soft text-ink-muted hover:border-accent hover:text-accent">
          <Github size={17} aria-hidden="true" />
        </a>}
        {project.type !== 'website' && safeExternalUrl(project.downloadUrl) && project.showDownloadButton !== false && <a href={safeExternalUrl(project.downloadUrl)} target="_blank" rel="noopener noreferrer"
          title={`Download or install ${project.name}`} aria-label={`Download or install ${project.name}`}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-button border border-border bg-bg-soft text-ink-muted hover:border-accent hover:text-accent">
          <ArrowDownToLine size={17} aria-hidden="true" />
        </a>}
      </div>
    </div>
  </Card>;
}
