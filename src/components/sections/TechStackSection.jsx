import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { TECH_STACK_GROUPS } from '../../data/company';
import { Section } from '../ui';
import { TechStackTechnology } from './TechStackTechnology';

const LAYER_SHADES = [
  {
    top: '#2458A6',
    leftEdge: '#1A4587',
    rightEdge: '#13356B',
    highlight: '#73A6F2',
  },
  {
    top: '#1C478A',
    leftEdge: '#14366E',
    rightEdge: '#0E2854',
    highlight: '#598CE0',
  },
  {
    top: '#15376E',
    leftEdge: '#0F2954',
    rightEdge: '#0A1E40',
    highlight: '#4574C7',
  },
  {
    top: '#0E2852',
    leftEdge: '#0A1D3D',
    rightEdge: '#06142B',
    highlight: '#355FA8',
  },
];

const ACTIVE_LAYER_SHADE = {
  top: '#005CE6',
  leftEdge: '#0047B3',
  rightEdge: '#00368A',
  highlight: '#B3D4FF',
};

// Layer-to-side assignment: Frontend (right), Backend (left), Database (right), Tools (left).
const LAYER_SIDE = ['right', 'left', 'right', 'left'];

const LAYER_COUNT = TECH_STACK_GROUPS.length;
const SVG_W = 480;
const SVG_H = 390;
const CX = 240;
const RX = 176;
const RY = 72;
const THICKNESS = 11;
const BASE_Y = 144;
const TIGHT_STEP_Y = 30;
const EXPANDED_STEP_Y = 60;
const LIFT_Y = -12;
const HIDE_DELAY_MS = 150;

function isometricFacePoints(cx, cy) {
  return `${cx},${cy - RY} ${cx + RX},${cy} ${cx},${cy + RY} ${cx - RX},${cy}`;
}

function isometricLeftEdgePoints(cx, cy) {
  return `${cx - RX},${cy} ${cx},${cy + RY} ${cx},${cy + RY + THICKNESS} ${cx - RX},${cy + THICKNESS}`;
}

function isometricRightEdgePoints(cx, cy) {
  return `${cx},${cy + RY} ${cx + RX},${cy} ${cx + RX},${cy + THICKNESS} ${cx},${cy + RY + THICKNESS}`;
}

function isometricTopEdgePoints(cx, cy) {
  return `${cx - RX},${cy} ${cx},${cy - RY} ${cx + RX},${cy}`;
}

/**
 * Interactive 4-layer isometric Tech Stack section:
 * - Desktop (>= 900px): Centered 3-zone layout. At rest, all 4 labels appear subtly beside
 *   the stack. When any layer or label is hovered, focused, or clicked, ONLY that active layer's
 *   callout card and animated curved connector show prominently, while other layers dim down
 *   strongly (0.28 opacity) and other side cards fade away. Clicking toggles the chip grid.
 * - Mobile / touch (< 900px): Centered stack at top (expands once on scroll) and
 *   44px+ accordion rows underneath.
 */
export function TechStackSection({ groups, heading = 'Tech stack', description = 'Four architecture layers from interface to daily tools. Hover or select any layer to inspect its technologies.' }) {
  const layers = Array.isArray(groups) && groups.length === TECH_STACK_GROUPS.length
    ? TECH_STACK_GROUPS.map((base, index) => ({ ...base, ...groups[index], items: Array.isArray(groups[index]?.items) ? groups[index].items : base.items }))
    : TECH_STACK_GROUPS;
  const [hoveredLayer, setHoveredLayer] = useState(null);
  const [stackHovered, setStackHovered] = useState(false);
  const [pinnedIndex, setPinnedIndex] = useState(null);
  const [mountedMap, setMountedMap] = useState({});
  const [visualExpandedIndex, setVisualExpandedIndex] = useState(null);
  const [touchExpanded, setTouchExpanded] = useState(false);
  const [connectors, setConnectors] = useState([]);

  const [isDesktopLayout, setIsDesktopLayout] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(min-width: 900px)').matches;
  });

  const [canHover, setCanHover] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(hover: hover)').matches;
  });

  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const sectionRootRef = useRef(null);
  const stageRef = useRef(null);
  const svgStackWrapRef = useRef(null);
  const leftAnchorRefs = useRef([]);
  const rightAnchorRefs = useRef([]);
  const desktopHeaderRefs = useRef([]);
  const mobileCardRefs = useRef([]);
  const hideTimerRef = useRef(null);

  const sectionId = useId();
  const activeLayerIndex = hoveredLayer !== null ? hoveredLayer : pinnedIndex;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;

    const deskMq = window.matchMedia('(min-width: 900px)');
    const hoverMq = window.matchMedia('(hover: hover)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    setIsDesktopLayout(deskMq.matches);
    setCanHover(hoverMq.matches);
    setReducedMotion(motionMq.matches);

    const onDesk = (e) => setIsDesktopLayout(e.matches);
    const onHover = (e) => setCanHover(e.matches);
    const onMotion = (e) => setReducedMotion(e.matches);

    deskMq.addEventListener('change', onDesk);
    hoverMq.addEventListener('change', onHover);
    motionMq.addEventListener('change', onMotion);

    return () => {
      deskMq.removeEventListener('change', onDesk);
      hoverMq.removeEventListener('change', onHover);
      motionMq.removeEventListener('change', onMotion);
    };
  }, []);

  // Automatically expand the stack once when scrolled into view on touch/narrow screens.
  useEffect(() => {
    if (touchExpanded || !svgStackWrapRef.current) return undefined;
    if (canHover && isDesktopLayout) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setTouchExpanded(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setTouchExpanded(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(svgStackWrapRef.current);
    return () => observer.disconnect();
  }, [canHover, isDesktopLayout, touchExpanded]);

  useEffect(() => {
    if (pinnedIndex === null || reducedMotion) {
      setVisualExpandedIndex(pinnedIndex);
      return undefined;
    }
    const raf = window.requestAnimationFrame(() => {
      setVisualExpandedIndex(pinnedIndex);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [pinnedIndex, reducedMotion]);

  const markMounted = useCallback((idx) => {
    setMountedMap((prev) => (prev[idx] ? prev : { ...prev, [idx]: true }));
  }, []);

  const cancelHide = useCallback(() => {
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const scheduleHide = useCallback(() => {
    cancelHide();
    hideTimerRef.current = window.setTimeout(() => {
      setHoveredLayer(null);
      setStackHovered(false);
    }, HIDE_DELAY_MS);
  }, [cancelHide]);

  useEffect(() => () => cancelHide(), [cancelHide]);

  useEffect(() => {
    if (pinnedIndex === null) return undefined;

    const handlePointerDown = (event) => {
      if (sectionRootRef.current && !sectionRootRef.current.contains(event.target)) {
        setPinnedIndex(null);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setPinnedIndex(null);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [pinnedIndex]);

  const isExpandedStack =
    stackHovered || hoveredLayer !== null || pinnedIndex !== null || touchExpanded;

  // Measure real DOM positions to compute curved connector lines.
  const computeConnectors = useCallback(() => {
    if (!isDesktopLayout || !stageRef.current) {
      setConnectors([]);
      return;
    }

    const stageRect = stageRef.current.getBoundingClientRect();
    const next = [];

    for (let idx = 0; idx < LAYER_COUNT; idx += 1) {
      const side = LAYER_SIDE[idx];
      const anchorEl = side === 'left' ? leftAnchorRefs.current[idx] : rightAnchorRefs.current[idx];
      const headerEl = desktopHeaderRefs.current[idx];

      if (!anchorEl || !headerEl) continue;

      const anchorRect = anchorEl.getBoundingClientRect();
      const headerRect = headerEl.getBoundingClientRect();

      const rawX1 = anchorRect.left + anchorRect.width / 2 - stageRect.left;
      const y1 = anchorRect.top + anchorRect.height / 2 - stageRect.top;
      const x1 = side === 'left' ? rawX1 - 4 : rawX1 + 4;

      const x2 =
        side === 'left'
          ? headerRect.right - stageRect.left + 2
          : headerRect.left - stageRect.left - 2;
      const y2 = headerRect.top + headerRect.height / 2 - stageRect.top;

      const dx = x2 - x1;
      const cx1 = x1 + dx * 0.45;
      const cx2 = x1 + dx * 0.55;
      const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${cx1.toFixed(1)} ${y1.toFixed(1)}, ${cx2.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;

      next.push({ idx, d, x1, y1 });
    }

    setConnectors(next);
  }, [isDesktopLayout]);

  useEffect(() => {
    if (!isDesktopLayout || !stageRef.current) {
      setConnectors([]);
      return undefined;
    }

    let rafId = null;
    const start = performance.now();

    const tick = () => {
      computeConnectors();
      if (!reducedMotion && performance.now() - start < 400) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => computeConnectors());
      resizeObserver.observe(stageRef.current);
    }

    window.addEventListener('resize', computeConnectors);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', computeConnectors);
    };
  }, [
    computeConnectors,
    hoveredLayer,
    isDesktopLayout,
    isExpandedStack,
    pinnedIndex,
    reducedMotion,
  ]);

  const handleDesktopEnter = (idx) => {
    if (!canHover || !isDesktopLayout) return;
    cancelHide();
    markMounted(idx);
    setStackHovered(true);
    setHoveredLayer(idx);
  };

  const handleDesktopLeave = () => {
    if (!canHover || !isDesktopLayout) return;
    scheduleHide();
  };

  const handleFocusLayer = (idx) => {
    cancelHide();
    markMounted(idx);
    if (isDesktopLayout) {
      setStackHovered(true);
      setHoveredLayer(idx);
    }
  };

  const handleToggleLayer = (idx, fromSvgMobile = false) => {
    markMounted(idx);
    if (fromSvgMobile && !isDesktopLayout) {
      setPinnedIndex(idx);
      window.requestAnimationFrame(() => {
        mobileCardRefs.current[idx]?.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'center',
        });
      });
      return;
    }
    setPinnedIndex((prev) => (prev === idx ? null : idx));
  };

  const drawOrder = [3, 2, 1, 0];
  const slotTopMap = {
    0: 'min-[900px]:top-[44px] xl:top-[60px]',
    1: 'min-[900px]:top-[110px] xl:top-[132px]',
    2: 'min-[900px]:top-[176px] xl:top-[198px]',
    3: 'min-[900px]:top-[242px] xl:top-[264px]',
  };

  const renderLabelCard = (idx) => {
    const layer = layers[idx];
    const isHighlighted = activeLayerIndex === idx;
    const isSuppressed = isDesktopLayout && activeLayerIndex !== null && !isHighlighted;
    const isExpandedBox = pinnedIndex === idx || (canHover && hoveredLayer === idx);
    const isVisualOpen = isExpandedBox || visualExpandedIndex === idx;
    const isMounted = Boolean(mountedMap[idx]);
    const panelId = `${sectionId}-panel-${layer.id}`;
    const slotTopClass = slotTopMap[idx];

    return (
      <div
        key={layer.id}
        ref={
          !isDesktopLayout
            ? (el) => {
                mobileCardRefs.current[idx] = el;
              }
            : undefined
        }
        onMouseEnter={() => {
          if (!isSuppressed) handleDesktopEnter(idx);
        }}
        onMouseLeave={handleDesktopLeave}
        className={`${
          isDesktopLayout
            ? `min-[900px]:absolute min-[900px]:inset-x-0 ${slotTopClass} ${
                isExpandedBox ? 'z-30' : isHighlighted ? 'z-20' : 'z-10'
              }`
            : 'relative w-full scroll-mt-24'
        } bg-[#111E36] text-[#F8FAFC] border ${
          isHighlighted
            ? 'border-[#60A5FA] shadow-[0_18px_42px_rgba(0,92,230,0.28)]'
            : 'border-[#243B63] shadow-[0_10px_28px_rgba(0,0,0,0.24)]'
        } border-t-[3px] border-t-accent rounded-card overflow-hidden transition-[opacity,transform,border-color,box-shadow] duration-[220ms] ease-out motion-reduce:transition-none ${
          isDesktopLayout
            ? isSuppressed
              ? 'opacity-0 scale-95 pointer-events-none'
              : isHighlighted
                ? 'opacity-100 scale-[1.03]'
                : 'opacity-100 scale-100'
            : ''
        }`}
      >
        <button
          ref={
            isDesktopLayout
              ? (el) => {
                  desktopHeaderRefs.current[idx] = el;
                }
              : undefined
          }
          type="button"
          tabIndex={isSuppressed ? -1 : 0}
          aria-hidden={isSuppressed || undefined}
          aria-expanded={isExpandedBox}
          aria-controls={panelId}
          onFocus={() => handleFocusLayer(idx)}
          onClick={() => handleToggleLayer(idx)}
          className="w-full min-h-[56px] px-4 py-3.5 text-left flex items-center justify-between gap-3 hover:bg-accent/[0.08] focus-visible:bg-accent/[0.08] transition-colors duration-200 ease-out"
        >
          <div className="min-w-0">
            <h3
              className={`text-base font-bold truncate transition-colors duration-200 ease-out ${
                isHighlighted ? 'text-[#60A5FA]' : 'text-white'
              }`}
            >
              {layer.title}
            </h3>
            <p className="mt-0.5 font-mono text-xs text-[#94A3B8]">
              {layer.items.length} technologies
            </p>
          </div>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={`shrink-0 transition-[transform,color] duration-[250ms] ease-out motion-reduce:transition-none ${
              isHighlighted ? 'text-[#60A5FA]' : 'text-[#94A3B8]'
            } ${isExpandedBox ? 'rotate-180' : ''}`}
          />
        </button>

        {isMounted && (
          <div
            id={panelId}
            aria-hidden={!isExpandedBox}
            className={`grid transition-[grid-template-rows,opacity,visibility] duration-[250ms] ease-out motion-reduce:transition-none ${
              isVisualOpen
                ? 'grid-rows-[1fr] opacity-100 visible'
                : 'grid-rows-[0fr] opacity-0 invisible'
            }`}
          >
            <div className="overflow-hidden">
              <div className="p-3.5 border-t border-[#243B63]">
                <ul className="grid grid-cols-2 sm:grid-cols-3 min-[900px]:grid-cols-2 xl:grid-cols-3 gap-2">
                  {layer.items.map((item) => (
                    <li
                      key={item.name}
                      className="flex items-center gap-1.5 xl:gap-2 min-h-[42px] px-2 xl:px-2.5 py-2 rounded-button border border-[#243B63] bg-[#0B172B] hover:border-accent hover:bg-accent/[0.12] transition-colors duration-200 ease-out"
                    >
                      <TechStackTechnology item={item} />
                      <span className="text-[11.5px] sm:text-[12.5px] xl:text-[13px] font-medium leading-tight text-[#F8FAFC]">
                        {item.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // When a layer is hovered/focused/clicked on desktop, show ONLY that layer's connector line prominently.
  const visibleConnectors =
    activeLayerIndex !== null ? connectors.filter((c) => c.idx === activeLayerIndex) : connectors;

  return (
    <Section
      id="tools"
      eyebrow="TOOLS"
      heading={heading}
      description={description}
      align="center"
      wide
      soft
    >
      <div
        ref={sectionRootRef}
        className="relative"
        onKeyDown={(event) => {
          if (event.key === 'Escape' && (pinnedIndex !== null || hoveredLayer !== null)) {
            setPinnedIndex(null);
            setHoveredLayer(null);
            setStackHovered(false);
          }
        }}
      >
        <div
          ref={stageRef}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              scheduleHide();
            }
          }}
          className="relative grid grid-cols-1 min-[900px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-6 min-[900px]:gap-7 xl:gap-9 items-start min-[900px]:min-h-[470px]"
        >
          {/* Desktop Curved Connector Lines SVG Overlay */}
          {isDesktopLayout && visibleConnectors.length > 0 && (
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full z-10 overflow-visible"
            >
              {visibleConnectors.map(({ idx, d, x1, y1 }) => {
                const isActiveConn = activeLayerIndex === idx;
                const strokeColor = isActiveConn ? '#3B82F6' : '#475569';
                return (
                  <g key={`${idx}-${isActiveConn ? 'active' : 'idle'}`}>
                    <circle
                      cx={x1}
                      cy={y1}
                      r={isActiveConn ? '3.2' : '2.5'}
                      fill={strokeColor}
                      className="transition-colors duration-200 ease-out"
                    />
                    <path
                      d={d}
                      pathLength="100"
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={isActiveConn ? '2' : '1.5'}
                      strokeLinecap="round"
                      className={
                        isActiveConn
                          ? 'process-arrow-draw'
                          : 'transition-colors duration-200 ease-out'
                      }
                    />
                  </g>
                );
              })}
            </svg>
          )}

          {/* Left Column (Desktop >= 900px): Backend (1) & Tools (3) */}
          {isDesktopLayout && (
            <div className="relative min-[900px]:min-h-[470px]">
              {[1, 3].map((idx) => renderLabelCard(idx))}
            </div>
          )}

          {/* Centre Zone: Enlarged 4-Layer Isometric SVG Stack */}
          <div
            ref={svgStackWrapRef}
            onMouseEnter={() => {
              if (canHover && isDesktopLayout) {
                cancelHide();
                setStackHovered(true);
              }
            }}
            onMouseLeave={handleDesktopLeave}
            className="w-full max-w-[280px] min-[900px]:max-w-[420px] xl:max-w-[440px] min-[900px]:w-[420px] xl:w-[440px] mx-auto shrink-0"
          >
            <svg
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              width="100%"
              aria-label="Interactive 4-layer isometric tech stack diagram: Frontend, Backend, Database, and Tools"
              className="w-full h-auto block select-none overflow-visible"
            >
              {drawOrder.map((idx) => {
                const layer = layers[idx];
                const isHighlighted = activeLayerIndex === idx;
                const anyActive = activeLayerIndex !== null;
                const isDimmed = anyActive && !isHighlighted;
                const palette = isHighlighted ? ACTIVE_LAYER_SHADE : LAYER_SHADES[idx];

                const restY = BASE_Y + idx * TIGHT_STEP_Y;
                const spreadOffset = isExpandedStack
                  ? (idx - (LAYER_COUNT - 1) / 2) * (EXPANDED_STEP_Y - TIGHT_STEP_Y)
                  : 0;
                const liftOffset = isHighlighted && !reducedMotion ? LIFT_Y : 0;
                const translateY = spreadOffset + liftOffset;
                const scaleVal = isHighlighted && !reducedMotion ? 1.04 : isDimmed ? 0.96 : 1;

                return (
                  <g
                    key={layer.id}
                    role="button"
                    tabIndex={0}
                    aria-expanded={pinnedIndex === idx}
                    aria-label={`${layer.title} layer — ${layer.items.length} technologies. Select to toggle details.`}
                    onMouseEnter={() => handleDesktopEnter(idx)}
                    onMouseLeave={handleDesktopLeave}
                    onFocus={() => handleFocusLayer(idx)}
                    onClick={() => handleToggleLayer(idx, true)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        handleToggleLayer(idx, true);
                      }
                    }}
                    style={{
                      transformBox: 'fill-box',
                      transformOrigin: 'center',
                      transform: `translate3d(0, ${translateY}px, 0) scale(${scaleVal})`,
                      opacity: isDimmed ? 0.28 : 1,
                      transition: reducedMotion
                        ? 'none'
                        : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out',
                    }}
                    className="cursor-pointer focus:outline-none [&:focus-visible_.tech-layer-focus]:opacity-100"
                  >
                    <polygon points={isometricLeftEdgePoints(CX, restY)} fill={palette.leftEdge} />
                    <polygon
                      points={isometricRightEdgePoints(CX, restY)}
                      fill={palette.rightEdge}
                    />
                    <polygon points={isometricFacePoints(CX, restY)} fill={palette.top} />
                    <polyline
                      points={isometricTopEdgePoints(CX, restY)}
                      fill="none"
                      stroke={palette.highlight}
                      strokeWidth={isHighlighted ? '2.8' : '2.2'}
                      strokeLinejoin="round"
                    />
                    <polygon
                      points={isometricFacePoints(CX, restY)}
                      fill="none"
                      stroke="#93C5FD"
                      strokeWidth="3"
                      strokeLinejoin="round"
                      className="tech-layer-focus opacity-0 pointer-events-none"
                    />
                    {/* Invisible outer-edge anchor nodes used by getBoundingClientRect */}
                    <rect
                      ref={(el) => {
                        leftAnchorRefs.current[idx] = el;
                      }}
                      x={CX - RX}
                      y={restY - 2}
                      width="4"
                      height="4"
                      fill="transparent"
                      aria-hidden="true"
                    />
                    <rect
                      ref={(el) => {
                        rightAnchorRefs.current[idx] = el;
                      }}
                      x={CX + RX - 4}
                      y={restY - 2}
                      width="4"
                      height="4"
                      fill="transparent"
                      aria-hidden="true"
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right Column (Desktop >= 900px): Frontend (0) & Database (2) */}
          {isDesktopLayout && (
            <div className="relative min-[900px]:min-h-[470px]">
              {[0, 2].map((idx) => renderLabelCard(idx))}
            </div>
          )}

          {/* Mobile / Touch (< 900px): Stacked Accordion Rows Below Stack */}
          {!isDesktopLayout && (
            <div className="w-[calc(100%-60px)] sm:max-w-[540px] sm:mx-auto flex flex-col gap-3">
              {[0, 1, 2, 3].map((idx) => renderLabelCard(idx))}
            </div>
          )}
        </div>
      </div>

      {/* Screen-reader and search-engine readable DOM copy of all technologies */}
      <div className="sr-only">
        {layers.map((layer) => (
          <div key={layer.id}>
            <h3>{layer.title}</h3>
            <ul>
              {layer.items.map((item) => (
                <li key={item.name}>{item.name}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
