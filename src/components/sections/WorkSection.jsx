import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PROJECTS } from '../../data/projects';
import {
  smoothScrollToElement,
  usePageTransitionNavigate,
  useRevealOnce,
} from '../../hooks/useDocumentTitle';
import { Section } from '../ui';
import { useSiteContent } from '../../context/ContentContext';
import { DEFAULT_PROJECT_FIELDS, getProjectFieldId } from '../../data/projectFields';
import { useWorkFilters } from '../../hooks/useWorkFilters';
import { useWorkViewportLayout } from '../../hooks/useWorkViewportLayout';
import { WorkSearchFilters } from './WorkSearchFilters';
import { WorkProjectCard } from './WorkProjectCard';
import { WorkShowMore } from './WorkShowMore';
import { recordMetric } from '../../utils/metrics';

/**
 * Scalable Selected Work section:
 * - Compact 16:10 cards in a 3-col desktop / 2-col tablet / 1-col mobile grid
 *   (uses 2 columns when 1-2 projects are visible).
 * - Category filter pills appear automatically once >= 4 projects span >= 2 categories.
 * - "Show more projects" / "Show less" caps initial view at 6 desktop / 4 tablet / 3 mobile
 *   cards with eager loading limited to the first row and lazy loading on subsequent rows.
 */
export function WorkSection({ projects = PROJECTS }) {
  const { content } = useSiteContent();
  const projectFields = Array.isArray(content.projectFields) && content.projectFields.length
    ? content.projectFields : DEFAULT_PROJECT_FIELDS;
  const { ref: revealRef, revealed, settled } = useRevealOnce();
  const transitionNavigate = usePageTransitionNavigate();
  const routerNavigate = useNavigate();
  const navigateWithTransition = transitionNavigate || routerNavigate;

  const [showAll, setShowAll] = useState(false);
  const [filterAnimKey, setFilterAnimKey] = useState(0);
  const [lockedMinHeight, setLockedMinHeight] = useState(null);
  const viewportLayout = useWorkViewportLayout();

  const gridWrapRef = useRef(null);
  const toggleBtnRef = useRef(null);
  const cardLinkRefs = useRef([]);
  const minHeightTimerRef = useRef(null);
  const gridId = useId();
  const { searchTerm, category, setSearchTerm, setCategory, resetFilters } = useWorkFilters();

  useEffect(() => {
    return () => {
      if (minHeightTimerRef.current) {
        window.clearTimeout(minHeightTimerRef.current);
      }
    };
  }, []);

  const categories = useMemo(() => {
    const counts = new Map();
    projects.forEach((project) => {
      const fieldId = getProjectFieldId(project);
      counts.set(fieldId, (counts.get(fieldId) || 0) + 1);
    });
    return projectFields.map((field) => ({ ...field, count: counts.get(field.id) || 0 }))
      .filter((field) => field.count > 0);
  }, [projectFields, projects]);

  const activeCategory =
    category === 'All' || categories.some((c) => c.id === category)
      ? category
      : 'All';

  const searchIndex = useMemo(() => new Map(projects.map((project) => [
    project.slug,
    [project.name, project.summary, project.longDescription, project.category, ...(Array.isArray(project.stack) ? project.stack : [])]
      .filter(Boolean).join(' ').toLocaleLowerCase(),
  ])), [projects]);

  const filteredProjects = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase();
    return projects.filter((item) => {
      const categoryMatch = activeCategory === 'All' || getProjectFieldId(item) === activeCategory;
      return categoryMatch && (!query || searchIndex.get(item.slug)?.includes(query));
    });
  }, [activeCategory, projects, searchIndex, searchTerm]);

  const initialCap = viewportLayout.initialCount;
  const hasMore = filteredProjects.length > initialCap;
  const visibleProjects =
    showAll || !hasMore ? filteredProjects : filteredProjects.slice(0, initialCap);

  const isTwoColLayout = visibleProjects.length <= 2;
  const effectiveFirstRowCount = isTwoColLayout
    ? Math.min(2, viewportLayout.firstRowCount === 1 ? 1 : 2)
    : viewportLayout.firstRowCount;

  const gridColsClass = isTwoColLayout
    ? 'grid-cols-1 md:grid-cols-2'
    : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  const preloadProjectDetail = () => {
    import('../../pages/ProjectDetailPage');
  };

  const handleProjectClick = (event, to) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    navigateWithTransition(to);
  };

  const handleFilterSelect = useCallback(
    (categoryName) => {
      if (categoryName === activeCategory) return;

      if (gridWrapRef.current) {
        const currentH = Math.ceil(gridWrapRef.current.getBoundingClientRect().height);
        if (currentH > 0) {
          setLockedMinHeight(currentH);
          if (minHeightTimerRef.current) {
            window.clearTimeout(minHeightTimerRef.current);
          }
          minHeightTimerRef.current = window.setTimeout(() => {
            setLockedMinHeight(null);
            minHeightTimerRef.current = null;
          }, 240);
        }
      }

      setCategory(categoryName);
      recordMetric('work_filter');
      setShowAll(false);
      setFilterAnimKey((k) => k + 1);
    },
    [activeCategory, setCategory]
  );

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setShowAll(false);
  };

  const handleResetFilters = () => {
    resetFilters();
    setShowAll(false);
    setFilterAnimKey((key) => key + 1);
  };

  const handleToggleShowAll = () => {
    if (showAll) {
      setShowAll(false);
      smoothScrollToElement('work');
      window.requestAnimationFrame(() => {
        toggleBtnRef.current?.focus({ preventScroll: true });
      });
      return;
    }

    const firstNewIndex = initialCap;
    setShowAll(true);
    window.requestAnimationFrame(() => {
      cardLinkRefs.current[firstNewIndex]?.focus({ preventScroll: true });
    });
  };

  return (
    <Section
      id="work"
      eyebrow="SELECTED WORK"
      heading={content.workHeading || 'Work'}
      description={content.workDescription || 'Live client systems and web applications we built from planning through deployment.'}
      align="center"
      wide
      className="!bg-bg-soft"
    >
      <WorkSearchFilters categories={categories} projectCount={projects.length} resultCount={filteredProjects.length}
        activeCategory={activeCategory} searchTerm={searchTerm} onCategoryChange={handleFilterSelect}
        onSearchChange={handleSearchChange} onReset={handleResetFilters} />

      {/* Grid Wrapper locks minHeight momentarily during category filter switch */}
      <div
        ref={(node) => {
          gridWrapRef.current = node;
          revealRef.current = node;
        }}
        style={lockedMinHeight ? { minHeight: `${lockedMinHeight}px` } : undefined}
      >
        <div
          id={gridId}
          key={filterAnimKey}
          className={`grid ${gridColsClass} gap-6 items-stretch ${
            filterAnimKey > 0 ? 'work-filter-enter' : ''
          }`}
        >
          {visibleProjects.length === 0 ? <p role="status" className="col-span-full rounded-card border border-border bg-bg p-8 text-center text-ink-muted">
            No projects match those filters. <button type="button" onClick={handleResetFilters} className="font-semibold text-accent underline underline-offset-4">Clear filters</button>
          </p> : visibleProjects.map((project, index) => <WorkProjectCard key={project.slug} project={project} index={index}
            firstRowCount={effectiveFirstRowCount} initialCount={initialCap} showAll={showAll} filterAnimKey={filterAnimKey}
            revealed={revealed} settled={settled} cardLinkRefs={cardLinkRefs} preloadProjectDetail={preloadProjectDetail}
            onProjectClick={handleProjectClick} />)}
        </div>
      </div>

      {/* Show More / Show Less Toggle */}
      {hasMore && (
        <WorkShowMore expanded={showAll} onToggle={handleToggleShowAll} buttonRef={toggleBtnRef} gridId={gridId} />
      )}
    </Section>
  );
}
