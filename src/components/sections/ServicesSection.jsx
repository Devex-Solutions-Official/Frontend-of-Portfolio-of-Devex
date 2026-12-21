import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, ChevronDown } from 'lucide-react';
import { MARQUEE_TECH_ITEMS } from '../../data/company';
import { SERVICE_STACK_MAP, SERVICES } from '../../data/services';
import { smoothScrollToElement } from '../../hooks/useDocumentTitle';
import { Section } from '../ui';
import { useSiteContent } from '../../context/ContentContext';

const HOVER_INTENT_MS = 80;
const DESKTOP_ROWS = [
  [0, 1, 2],
  [3, 4, 5],
];

function getMaxChipsForViewport() {
  if (typeof window === 'undefined' || !window.matchMedia) return 3;
  if (
    window.matchMedia('(min-width: 900px)').matches &&
    !window.matchMedia('(min-width: 1200px)').matches
  ) {
    return 2;
  }
  return 3;
}

/**
 * Services section (Phase 2 — Fixed-Height Two-Pane Expanding Cards + Mobile Accordion):
 * - Desktop (>= 900px): Two fixed-height (256px) rows of 3 equal flex cards. Hovering (80ms
 *   hover-intent delay), focusing, or clicking expands a card horizontally (flex-grow 2.25 vs 1)
 *   into two side-by-side panes: fixed-width Left pane (no re-wrap while growing) and fading
 *   Right pane ("What you get" bullets + "Start a project" smooth scroll link). Siblings remain
 *   legible while fading their bottom chip row opacity cleanly.
 * - Mobile / touch (< 900px): Single-column 6-card list with content height, default chip row,
 *   and 250ms single-open accordion panels.
 */
export function ServicesSection() {
  const { content } = useSiteContent();
  const services = useMemo(() => {
    const overrides = new Map((Array.isArray(content.services) ? content.services : []).map((item) => [item.id, item]));
    return SERVICES.map((service) => ({ ...service, ...overrides.get(service.id) }));
  }, [content.services]);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [focusedIndex, setFocusedIndex] = useState(null);
  const [pinnedIndex, setPinnedIndex] = useState(null);
  const [suppressedHoverIndex, setSuppressedHoverIndex] = useState(null);

  const [isDesktopLayout, setIsDesktopLayout] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(min-width: 900px)').matches;
  });

  const [canHover, setCanHover] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(hover: hover)').matches;
  });

  const [maxChips, setMaxChips] = useState(getMaxChipsForViewport);

  const sectionId = useId();
  const hoverTimerRef = useRef(null);
  const pointerDownRef = useRef(false);
  const rootRef = useRef(null);

  const techByName = useMemo(() => {
    const map = new Map();
    for (const item of MARQUEE_TECH_ITEMS) {
      map.set(item.name, item);
    }
    return map;
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;

    const deskMq = window.matchMedia('(min-width: 900px)');
    const hoverMq = window.matchMedia('(hover: hover)');
    const min1200 = window.matchMedia('(min-width: 1200px)');

    const sync = () => {
      setIsDesktopLayout(deskMq.matches);
      setCanHover(hoverMq.matches);
      setMaxChips(getMaxChipsForViewport());
    };
    sync();

    deskMq.addEventListener('change', sync);
    hoverMq.addEventListener('change', sync);
    min1200.addEventListener('change', sync);
    return () => {
      deskMq.removeEventListener('change', sync);
      hoverMq.removeEventListener('change', sync);
      min1200.removeEventListener('change', sync);
    };
  }, []);

  const clearHoverTimer = useCallback(() => {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearHoverTimer(), [clearHoverTimer]);

  // Collapse active desktop or mobile cards on Escape or pointerdown outside #services.
  useEffect(() => {
    if (pinnedIndex === null && focusedIndex === null && hoveredIndex === null) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        clearHoverTimer();
        setPinnedIndex(null);
        setFocusedIndex(null);
        setHoveredIndex((prev) => {
          if (prev !== null) setSuppressedHoverIndex(prev);
          return null;
        });
      }
    };

    const handlePointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        clearHoverTimer();
        setPinnedIndex(null);
        setFocusedIndex(null);
        setHoveredIndex(null);
        setSuppressedHoverIndex(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [clearHoverTimer, focusedIndex, hoveredIndex, pinnedIndex]);

  const handleCardMouseEnter = (idx) => {
    if (!canHover || !isDesktopLayout) return;
    if (suppressedHoverIndex === idx) return;
    if (suppressedHoverIndex !== null) {
      setSuppressedHoverIndex(null);
    }
    clearHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      setHoveredIndex(idx);
      hoverTimerRef.current = null;
    }, HOVER_INTENT_MS);
  };

  const handleRowMouseLeave = (rowIndices) => {
    if (!canHover || !isDesktopLayout) return;
    clearHoverTimer();
    setHoveredIndex((prev) => (rowIndices.includes(prev) ? null : prev));
    setSuppressedHoverIndex((prev) => (rowIndices.includes(prev) ? null : prev));
  };

  const handleDesktopCardFocus = (idx) => {
    if (pointerDownRef.current) {
      pointerDownRef.current = false;
      return;
    }
    setFocusedIndex(idx);
  };

  const handleDesktopCardBlur = (idx, event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setFocusedIndex((prev) => (prev === idx ? null : prev));
    }
  };

  const handleDesktopCardClick = (idx, event, isExpanded) => {
    pointerDownRef.current = false;
    clearHoverTimer();

    if (event.detail === 0) {
      // Keyboard Enter / Space toggle
      if (isExpanded) {
        setPinnedIndex(null);
        setFocusedIndex(null);
        setHoveredIndex(null);
        setSuppressedHoverIndex(idx);
      } else {
        setPinnedIndex(idx);
        setSuppressedHoverIndex(null);
      }
      return;
    }

    if (pinnedIndex === idx) {
      setPinnedIndex(null);
      setFocusedIndex(null);
      setHoveredIndex(null);
      setSuppressedHoverIndex(idx);
    } else {
      setPinnedIndex(idx);
      setSuppressedHoverIndex(null);
    }
  };

  const handleMobileToggle = (idx) => {
    setPinnedIndex((prev) => (prev === idx ? null : idx));
  };

  const handleStartProjectClick = (event) => {
    event.preventDefault();
    smoothScrollToElement('contact');
  };

  const effectiveDesktopActive =
    hoveredIndex !== null && hoveredIndex !== suppressedHoverIndex
      ? hoveredIndex
      : focusedIndex !== null
        ? focusedIndex
        : pinnedIndex;

  const getStackSummary = (service, chipCap) => {
    const mappedNames = Array.isArray(service.stackNames) ? service.stackNames : SERVICE_STACK_MAP[service.id] || [];
    const stackItems = mappedNames.map((name) => techByName.get(name)).filter(Boolean);
    const visibleChips = stackItems.slice(0, chipCap);
    const extraCount = stackItems.length - visibleChips.length;
    return { visibleChips, extraCount };
  };

  return (
    <Section
      id="services"
      eyebrow="WHAT WE DO"
      heading={content.servicesHeading || 'Services'}
      description={content.servicesDescription || 'Focused engineering and design services built around real operational needs.'}
      align="center"
      wide
    >
      <div
        ref={rootRef}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            clearHoverTimer();
            setPinnedIndex(null);
            setFocusedIndex(null);
            setHoveredIndex((prev) => {
              if (prev !== null) setSuppressedHoverIndex(prev);
              return null;
            });
          }
        }}
      >
        {/* Desktop View (>= 900px): Fixed 256px Height Rows Expanding Side-by-Side */}
        {isDesktopLayout ? (
          <div className="space-y-5">
            {DESKTOP_ROWS.map((rowIndices) => {
              const rowActiveIdx = rowIndices.includes(effectiveDesktopActive)
                ? effectiveDesktopActive
                : null;
              const hasRowExpansion = rowActiveIdx !== null;

              return (
                <div
                  key={rowIndices.join('-')}
                  onMouseLeave={() => handleRowMouseLeave(rowIndices)}
                  className="flex flex-row gap-5 h-[256px] items-stretch"
                >
                  {rowIndices.map((idx) => {
                    const service = services[idx];
                    const Icon = service.icon;
                    const numLabel = `0${idx + 1}`;
                    const isExpanded = rowActiveIdx === idx;
                    const isNarrowedSibling = hasRowExpansion && !isExpanded;
                    const panelId = `${sectionId}-desktop-panel-${service.id}`;
                    const { visibleChips, extraCount } = getStackSummary(service, maxChips);

                    return (
                      <div
                        key={service.id}
                        onMouseEnter={() => handleCardMouseEnter(idx)}
                        onBlur={(event) => handleDesktopCardBlur(idx, event)}
                        style={{ flexGrow: isExpanded ? 2.45 : 1 }}
                        className={`group relative basis-0 shrink min-w-0 h-full bg-bg rounded-card border p-4 min-[1280px]:p-6 text-left flex items-stretch overflow-hidden transition-[flex-grow,border-color,box-shadow] duration-300 ease-out motion-reduce:transition-none ${
                          isExpanded
                            ? 'border-accent shadow-[0_10px_28px_rgba(0,92,230,0.10)]'
                            : 'border-border shadow-[0_2px_10px_rgba(10,19,36,0.04)] hover:border-[#7CA8EB]'
                        }`}
                      >
                        {/* Left Pane: Fixed inner width when expanded so copy never re-wraps */}
                        <div
                          className={`min-w-0 flex flex-col ${
                            isExpanded
                              ? 'w-[208px] lg:w-[244px] xl:w-[320px] shrink-0'
                              : 'w-full flex-1'
                          }`}
                        >
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            aria-controls={panelId}
                            onPointerDown={() => {
                              pointerDownRef.current = true;
                            }}
                            onFocus={() => handleDesktopCardFocus(idx)}
                            onClick={(event) => handleDesktopCardClick(idx, event, isExpanded)}
                            className="w-full h-full flex flex-col text-left cursor-pointer focus-visible:outline-none after:content-[''] after:absolute after:inset-0 after:z-10 after:rounded-card focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-accent focus-visible:after:-outline-offset-4"
                          >
                            {/* Header Row */}
                            <div className="w-full flex items-center justify-between gap-2 shrink-0">
                              <span
                                className={`inline-flex items-center justify-center w-9 h-9 rounded-button border transition-colors duration-200 ease-out ${
                                  isExpanded
                                    ? 'bg-[#E6F0FD] border-[#9EC2F7] text-accent'
                                    : 'bg-bg-soft border-border text-ink'
                                }`}
                              >
                                <Icon size={17} aria-hidden="true" />
                              </span>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="font-mono text-xs font-semibold text-accent">
                                  {numLabel}
                                </span>
                                <ArrowUpRight
                                  size={14}
                                  aria-hidden="true"
                                  className={`transition-opacity duration-200 ${
                                    isExpanded
                                      ? 'opacity-100 text-accent'
                                      : 'opacity-65 group-hover:opacity-100 text-ink-muted'
                                  }`}
                                />
                              </div>
                            </div>

                            {/* Title & 3-line Clamped Description */}
                            <h3 className="mt-2.5 xl:mt-3 text-[15px] xl:text-[17px] font-bold leading-[1.25] text-ink line-clamp-2 shrink-0">
                              {service.title}
                            </h3>

                            <p className="mt-1.5 text-[12.5px] xl:text-sm leading-[1.45] text-ink-muted line-clamp-3">
                              {service.description}
                            </p>

                            {/* Bottom Pinned Chips (space stays reserved; fades out on narrowed siblings) */}
                            <div
                              className={`mt-auto pt-3 w-full flex items-center gap-1 xl:gap-1.5 flex-nowrap overflow-hidden shrink-0 transition-opacity duration-200 ease-out motion-reduce:transition-none ${
                                isNarrowedSibling ? 'opacity-0' : 'opacity-100'
                              }`}
                            >
                              {visibleChips.map((tech) => (
                                <span
                                  key={tech.name}
                                  className={`inline-flex items-center gap-1 px-2 xl:px-2.5 py-1 rounded-full border bg-bg-soft text-[11px] font-medium text-ink-muted whitespace-nowrap shrink-0 transition-colors duration-200 ease-out ${
                                    isExpanded ? 'border-[#9EC2F7]' : 'border-border'
                                  }`}
                                >
                                  <svg
                                    viewBox="0 0 24 24"
                                    width="16"
                                    height="16"
                                    aria-hidden="true"
                                    style={{ color: tech.color }}
                                    className="shrink-0 fill-current"
                                  >
                                    <path d={tech.path} />
                                  </svg>
                                  <span>{tech.name}</span>
                                </span>
                              ))}
                              {extraCount > 0 && (
                                <span
                                  className={`inline-flex items-center px-2 py-1 rounded-full border bg-bg-soft font-mono text-[11px] font-medium text-ink-muted whitespace-nowrap shrink-0 transition-colors duration-200 ease-out ${
                                    isExpanded ? 'border-[#9EC2F7]' : 'border-border'
                                  }`}
                                >
                                  +{extraCount}
                                </span>
                              )}
                            </div>
                          </button>
                        </div>

                        {/* Right Pane ("What you get" + 3 bullets + "Start a project" CTA, always in DOM) */}
                        <div
                          id={panelId}
                          aria-hidden={!isExpanded}
                          className={`flex flex-col justify-between overflow-hidden ${
                            isExpanded
                              ? 'relative z-20 flex-1 min-w-0 ml-3.5 xl:ml-6 pl-3.5 xl:pl-6 border-l border-border opacity-100 translate-x-0 visible transition-[opacity,transform] duration-200 delay-75 ease-out motion-reduce:transition-none motion-reduce:delay-0 motion-reduce:translate-x-0'
                              : 'w-0 p-0 m-0 border-l-0 opacity-0 translate-x-2 invisible pointer-events-none motion-reduce:translate-x-0'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent mb-2">
                              What you get
                            </p>
                            <ul className="space-y-1.5 xl:space-y-2">
                              {service.deliverables.map((bullet) => (
                                <li
                                  key={bullet}
                                  className="flex items-start gap-2 text-xs xl:text-[13px] leading-[1.35] text-ink"
                                >
                                  <Check
                                    size={14}
                                    className="text-accent shrink-0 mt-0.5"
                                    aria-hidden="true"
                                  />
                                  <span>{bullet}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="pt-2 shrink-0">
                            <a
                              href="#contact"
                              tabIndex={isExpanded ? 0 : -1}
                              onClick={handleStartProjectClick}
                              className="inline-flex items-center gap-1.5 min-h-[44px] text-xs xl:text-sm font-semibold text-accent hover:text-accent-hover transition-colors duration-150 ease-out"
                            >
                              <span>Start a project</span>
                              <ArrowRight size={15} aria-hidden="true" />
                            </a>
                          </div>
                        </div>

                        {/* Bottom 2px Left-to-Right Accent Rule */}
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute bottom-0 left-0 h-[2px] bg-accent transition-[width] duration-[250ms] ease-out motion-reduce:transition-none ${
                            isExpanded ? 'w-full' : 'w-0 group-hover:w-full'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        ) : (
          /* Mobile / Touch View (< 900px): Single column of 6 accordion cards */
          <div className="w-[calc(100%-60px)] sm:max-w-[560px] sm:mx-auto flex flex-col gap-3.5">
            {services.map((service, idx) => {
              const Icon = service.icon;
              const isOpen = pinnedIndex === idx;
              const panelId = `${sectionId}-mobile-panel-${service.id}`;
              const numLabel = `0${idx + 1}`;
              const { visibleChips, extraCount } = getStackSummary(service, 3);

              return (
                <div
                  key={service.id}
                  className={`relative bg-bg rounded-card border overflow-hidden transition-[border-color,box-shadow] duration-200 ease-out ${
                    isOpen
                      ? 'border-accent shadow-[0_8px_22px_rgba(0,92,230,0.1)]'
                      : 'border-border shadow-[0_2px_10px_rgba(10,19,36,0.04)]'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => handleMobileToggle(idx)}
                    className="w-full min-h-[44px] p-4 sm:p-5 text-left flex flex-col gap-3"
                  >
                    <div className="w-full flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center justify-center w-9 h-9 rounded-button border transition-colors duration-150 ${
                          isOpen
                            ? 'bg-[#E6F0FD] border-[#9EC2F7] text-accent'
                            : 'bg-bg-soft border-border text-ink'
                        }`}
                      >
                        <Icon size={17} aria-hidden="true" />
                      </span>

                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-semibold text-accent">
                          {numLabel}
                        </span>
                        <ChevronDown
                          size={16}
                          aria-hidden="true"
                          className={`transition-transform duration-[250ms] ease-out motion-reduce:transition-none ${
                            isOpen ? 'rotate-180 text-accent' : 'text-ink-muted'
                          }`}
                        />
                      </div>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-ink leading-[1.25]">
                        {service.title}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm leading-[1.5] text-ink-muted">
                        {service.description}
                      </p>
                    </div>

                    {/* Default Stack Chips Row */}
                    <div className="flex items-center gap-1 flex-wrap pt-0.5">
                      {visibleChips.map((tech) => (
                        <span
                          key={tech.name}
                          className="inline-flex items-center gap-1 px-1.5 sm:px-2.5 py-1 rounded-full border border-border bg-bg-soft text-[11px] font-medium text-ink-muted whitespace-nowrap"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            width="16"
                            height="16"
                            aria-hidden="true"
                            style={{ color: tech.color }}
                            className="shrink-0 fill-current"
                          >
                            <path d={tech.path} />
                          </svg>
                          <span>{tech.name}</span>
                        </span>
                      ))}
                      {extraCount > 0 && (
                        <span className="inline-flex items-center px-1.5 sm:px-2 py-1 rounded-full border border-border bg-bg-soft font-mono text-[11px] font-medium text-ink-muted">
                          +{extraCount}
                        </span>
                      )}
                    </div>
                  </button>

                  {/* Accordion Reveal Panel */}
                  <div
                    id={panelId}
                    aria-hidden={!isOpen}
                    className={`grid transition-[grid-template-rows,opacity] duration-[250ms] ease-out motion-reduce:transition-none ${
                      isOpen
                        ? 'grid-rows-[1fr] opacity-100 visible'
                        : 'grid-rows-[0fr] opacity-0 invisible'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-4 sm:px-5 pb-4 pt-3 border-t border-border text-left space-y-3">
                        <div>
                          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent mb-2">
                            What you get
                          </p>
                          <ul className="space-y-1.5">
                            {service.deliverables.map((bullet) => (
                              <li
                                key={bullet}
                                className="flex items-start gap-2 text-xs sm:text-sm text-ink"
                              >
                                <Check
                                  size={14}
                                  className="text-accent shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <a
                            href="#contact"
                            tabIndex={isOpen ? 0 : -1}
                            onClick={handleStartProjectClick}
                            className="inline-flex items-center gap-1.5 min-h-[44px] text-xs sm:text-sm font-semibold text-accent hover:text-accent-hover transition-colors duration-150"
                          >
                            <span>Start a project</span>
                            <ArrowRight size={15} aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom 2px Accent Rule */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-0 left-0 h-[2px] bg-accent transition-[width] duration-[250ms] ease-out motion-reduce:transition-none ${
                      isOpen ? 'w-full' : 'w-0'
                    }`}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Screen-reader and search-engine DOM copy of all bullet points */}
      <div className="sr-only">
        {services.map((service) => (
          <div key={service.id}>
            <h3>{service.title}</h3>
            <p>{service.description}</p>
            <ul>
              {service.deliverables.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
