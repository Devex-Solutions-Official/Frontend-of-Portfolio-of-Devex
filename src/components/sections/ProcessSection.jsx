import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Code2, Compass, LifeBuoy, PenTool, Rocket, X } from 'lucide-react';
import { PROCESS_STEPS } from '../../data/company';
import { Section } from '../ui';

const CX = 250;
const CY = 250;
const R_IN = 94;
const R_OUT = 216;
const R_MID = 155;
const HIDE_DELAY_MS = 150;

// Side assignment keeps arrows short and never crossing the circle:
// 0 (top), 1 (upper-right), 2 (lower-right) -> right; 3 (lower-left), 4 (upper-left) -> left.
const SLICE_SIDE = ['right', 'right', 'right', 'left', 'left'];

const SLICE_POPUP_TOP = ['top-[8%]', 'top-[34%]', 'top-[60%]', 'top-[58%]', 'top-[24%]'];

const SLICE_PALETTE = [
  {
    fill: '#EEF4FC',
    activeFill: '#005CE6',
    text: '#0A1324',
    numColor: '#005CE6',
    shortLines: ['Discovery'],
    icon: Compass,
  },
  {
    fill: '#DCE8FA',
    activeFill: '#005CE6',
    text: '#0A1324',
    numColor: '#005CE6',
    shortLines: ['Planning', '& Design'],
    icon: PenTool,
  },
  {
    fill: '#005CE6',
    activeFill: '#0044A8',
    text: '#FFFFFF',
    numColor: '#BFDBFE',
    shortLines: ['Development'],
    icon: Code2,
  },
  {
    fill: '#152C4E',
    activeFill: '#005CE6',
    text: '#FFFFFF',
    numColor: '#93C5FD',
    shortLines: ['Testing', '& Launch'],
    icon: Rocket,
  },
  {
    fill: '#0A1324',
    activeFill: '#005CE6',
    text: '#FFFFFF',
    numColor: '#93C5FD',
    shortLines: ['Support'],
    icon: LifeBuoy,
  },
];

function pt(radius, angleDeg, perpOffset = 0) {
  const rad = (angleDeg * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);
  const tx = -uy;
  const ty = ux;
  return {
    x: Number((CX + radius * ux + perpOffset * tx).toFixed(2)),
    y: Number((CY + radius * uy + perpOffset * ty).toFixed(2)),
  };
}

function buildPuzzleSlicePath(index, total) {
  const stepDeg = 360 / total;
  const midDeg = -90 + index * stepDeg;
  const a0 = midDeg - stepDeg / 2;
  const a1 = midDeg + stepDeg / 2;

  const p0In = pt(R_IN, a0);
  const p0N1 = pt(142, a0);
  const p0C1 = pt(147, a0, 0);
  const p0C2 = pt(133, a0, 22);
  const p0Tip = pt(R_MID, a0, 22);
  const p0C3 = pt(177, a0, 22);
  const p0C4 = pt(163, a0, 0);
  const p0N2 = pt(168, a0);
  const p0Out = pt(R_OUT, a0);

  const p1Out = pt(R_OUT, a1);
  const p1N2 = pt(168, a1);
  const p1C4 = pt(163, a1, 0);
  const p1C3 = pt(177, a1, 22);
  const p1Tip = pt(R_MID, a1, 22);
  const p1C2 = pt(133, a1, 22);
  const p1C1 = pt(147, a1, 0);
  const p1N1 = pt(142, a1);
  const p1In = pt(R_IN, a1);

  return [
    `M ${p0In.x} ${p0In.y}`,
    `L ${p0N1.x} ${p0N1.y}`,
    `C ${p0C1.x} ${p0C1.y} ${p0C2.x} ${p0C2.y} ${p0Tip.x} ${p0Tip.y}`,
    `C ${p0C3.x} ${p0C3.y} ${p0C4.x} ${p0C4.y} ${p0N2.x} ${p0N2.y}`,
    `L ${p0Out.x} ${p0Out.y}`,
    `A ${R_OUT} ${R_OUT} 0 0 1 ${p1Out.x} ${p1Out.y}`,
    `L ${p1N2.x} ${p1N2.y}`,
    `C ${p1C4.x} ${p1C4.y} ${p1C3.x} ${p1C3.y} ${p1Tip.x} ${p1Tip.y}`,
    `C ${p1C2.x} ${p1C2.y} ${p1C1.x} ${p1C1.y} ${p1N1.x} ${p1N1.y}`,
    `L ${p1In.x} ${p1In.y}`,
    `A ${R_IN} ${R_IN} 0 0 0 ${p0In.x} ${p0In.y}`,
    'Z',
  ].join(' ');
}

/**
 * Centered 5-piece interactive circular puzzle diagram:
 * - Desktop (>= 900px): Centered circular puzzle; hovering, focusing, or clicking
 *   any puzzle piece highlights it and reveals its detail popup beside its side of
 *   the circle connected by an animated curved bent SVG arrow.
 * - Mobile / touch (< 900px): Centered puzzle at top with tappable slices and step
 *   buttons showing the active stage card directly underneath (no arrows/hover).
 */
export function ProcessSection() {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [pinnedIndex, setPinnedIndex] = useState(null);
  const [mountedSteps, setMountedSteps] = useState({});
  const [arrowGeo, setArrowGeo] = useState(null);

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
  const sliceAnchorRefs = useRef([]);
  const popupRefs = useRef([]);
  const hideTimerRef = useRef(null);

  const sectionId = useId();
  const activeIndex = hoveredIndex !== null ? hoveredIndex : pinnedIndex;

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

  const markMounted = useCallback((idx) => {
    setMountedSteps((prev) => (prev[idx] ? prev : { ...prev, [idx]: true }));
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
      setHoveredIndex(null);
    }, HIDE_DELAY_MS);
  }, [cancelHide]);

  useEffect(() => () => cancelHide(), [cancelHide]);

  // Dismiss active/pinned popup on Esc key or pointerdown outside the section.
  useEffect(() => {
    if (pinnedIndex === null && hoveredIndex === null) return undefined;

    const handlePointerDown = (event) => {
      if (sectionRootRef.current && !sectionRootRef.current.contains(event.target)) {
        setPinnedIndex(null);
        setHoveredIndex(null);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setPinnedIndex(null);
        setHoveredIndex(null);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [hoveredIndex, pinnedIndex]);

  // Compute curved bent arrow endpoints from actual slice rim anchor and popup box positions.
  const computeArrow = useCallback(() => {
    if (!isDesktopLayout || activeIndex === null || !stageRef.current) {
      setArrowGeo(null);
      return;
    }

    const anchorEl = sliceAnchorRefs.current[activeIndex];
    const popupEl = popupRefs.current[activeIndex];
    if (!anchorEl || !popupEl) {
      setArrowGeo(null);
      return;
    }

    const stageRect = stageRef.current.getBoundingClientRect();
    const anchorRect = anchorEl.getBoundingClientRect();
    const popupRect = popupEl.getBoundingClientRect();

    const side = SLICE_SIDE[activeIndex];
    const dir = side === 'right' ? 1 : -1;

    const x1 = anchorRect.left + anchorRect.width / 2 - stageRect.left;
    const y1 = anchorRect.top + anchorRect.height / 2 - stageRect.top;

    const x2 = (side === 'right' ? popupRect.left : popupRect.right) - stageRect.left - dir * 4;
    const y2 = popupRect.top - stageRect.top + 36;

    const dx = x2 - x1;
    let cx1;
    let cy1;
    let cx2;
    let cy2;

    if (activeIndex === 0) {
      // Top slice arcs gracefully sideways right into the top-right card.
      cx1 = x1 + Math.max(42, dx * 0.45);
      cy1 = y1 - 8;
      cx2 = x1 + dx * 0.6;
      cy2 = y2;
    } else {
      cx1 = x1 + dx * 0.45;
      cy1 = y1;
      cx2 = x1 + dx * 0.55;
      cy2 = y2;
    }

    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    const head = `M ${(x2 - 6 * dir).toFixed(1)} ${(y2 - 4).toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${(x2 - 6 * dir).toFixed(1)} ${(y2 + 4).toFixed(1)}`;

    setArrowGeo({
      key: `${activeIndex}-${Math.round(stageRect.width)}`,
      d,
      head,
      dotX: x1,
      dotY: y1,
    });
  }, [activeIndex, isDesktopLayout]);

  useEffect(() => {
    if (!isDesktopLayout || activeIndex === null) {
      setArrowGeo(null);
      return undefined;
    }

    let rafId = null;
    const start = performance.now();
    const tick = () => {
      computeArrow();
      if (!reducedMotion && performance.now() - start < 260) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined' && stageRef.current) {
      resizeObserver = new ResizeObserver(() => computeArrow());
      resizeObserver.observe(stageRef.current);
    }

    window.addEventListener('resize', computeArrow);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', computeArrow);
    };
  }, [activeIndex, computeArrow, isDesktopLayout, reducedMotion]);

  const handleSliceEnter = (idx) => {
    if (!canHover || !isDesktopLayout) return;
    cancelHide();
    markMounted(idx);
    setHoveredIndex(idx);
  };

  const handleSliceLeave = () => {
    if (!canHover || !isDesktopLayout) return;
    scheduleHide();
  };

  const handleSliceFocus = (idx) => {
    cancelHide();
    markMounted(idx);
    if (isDesktopLayout) {
      setHoveredIndex(idx);
    }
  };

  const handleSliceClick = (idx) => {
    cancelHide();
    markMounted(idx);
    setPinnedIndex((prev) => (prev === idx ? null : idx));
  };

  const handleSliceKeyDown = (event, idx) => {
    const total = PROCESS_STEPS.length;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleSliceClick(idx);
    } else if (event.key === 'Escape') {
      setPinnedIndex(null);
      setHoveredIndex(null);
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      const next = (idx + 1) % total;
      markMounted(next);
      setPinnedIndex(next);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      const prev = (idx - 1 + total) % total;
      markMounted(prev);
      setPinnedIndex(prev);
    }
  };

  const activeStep = activeIndex !== null ? PROCESS_STEPS[activeIndex] : null;
  const activeStyle = activeIndex !== null ? SLICE_PALETTE[activeIndex] : null;
  const ActiveIcon = activeStyle?.icon || Compass;

  const renderDesktopPopup = (side) => {
    if (!isDesktopLayout || activeIndex === null || SLICE_SIDE[activeIndex] !== side) {
      return null;
    }
    if (!mountedSteps[activeIndex]) {
      return null;
    }

    const step = PROCESS_STEPS[activeIndex];
    const StyleIcon = SLICE_PALETTE[activeIndex].icon;
    const popupId = `${sectionId}-popup-${step.number}`;
    const titleId = `${sectionId}-title-${step.number}`;
    const topPosClass = SLICE_POPUP_TOP[activeIndex];

    return (
      <div
        key={step.number}
        className={`pointer-events-none absolute inset-x-0 ${topPosClass} z-30 flex ${
          side === 'left' ? 'justify-end pr-4 lg:pr-8' : 'justify-start pl-4 lg:pl-8'
        }`}
      >
        <div
          ref={(el) => {
            popupRefs.current[activeIndex] = el;
          }}
          id={popupId}
          role="region"
          aria-labelledby={titleId}
          onMouseEnter={() => handleSliceEnter(activeIndex)}
          onMouseLeave={handleSliceLeave}
          className={`pointer-events-auto w-full max-w-[320px] bg-bg border border-border border-t-[3px] border-t-accent rounded-card p-5 shadow-[0_16px_40px_rgba(10,19,36,0.12)] text-left ${
            side === 'left' ? 'process-popup-from-left' : 'process-popup-from-right'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="inline-flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-button bg-bg-soft text-accent border border-border">
                <StyleIcon size={16} aria-hidden="true" />
              </span>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                Step {step.number}
              </span>
            </div>

            {pinnedIndex === activeIndex && (
              <button
                type="button"
                aria-label={`Close step ${step.number} details`}
                onClick={() => {
                  setPinnedIndex(null);
                  setHoveredIndex(null);
                }}
                className="inline-flex items-center justify-center w-9 h-9 -mt-1.5 -mr-1.5 rounded-button text-ink-muted hover:text-ink hover:bg-bg-soft transition-colors duration-ui"
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>

          <h3 id={titleId} className="mt-3 text-lg font-bold text-ink">
            {step.title}
          </h3>
          <p className="mt-1.5 text-sm leading-[1.6] text-ink-muted">{step.description}</p>
        </div>
      </div>
    );
  };

  return (
    <Section
      id="process"
      eyebrow="HOW WE WORK"
      heading="Process"
      description="Five straightforward steps from the first conversation to post-launch support. Hover or select any puzzle piece to inspect that stage."
      align="center"
      wide
    >
      <div
        ref={sectionRootRef}
        className="relative"
        onKeyDown={(event) => {
          if (event.key === 'Escape' && (pinnedIndex !== null || hoveredIndex !== null)) {
            setPinnedIndex(null);
            setHoveredIndex(null);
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
          className="relative grid grid-cols-1 min-[900px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-6 min-[900px]:gap-5 xl:gap-8 items-center"
        >
          {/* Desktop Curved Bent Arrow SVG Overlay */}
          {isDesktopLayout && arrowGeo && (
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full z-20 overflow-visible"
            >
              <circle cx={arrowGeo.dotX} cy={arrowGeo.dotY} r="3" fill="var(--accent)" />
              <path
                key={arrowGeo.key}
                d={arrowGeo.d}
                pathLength="100"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.5"
                strokeLinecap="round"
                className="process-arrow-draw"
              />
              <path
                d={arrowGeo.head}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}

          {/* Left Desktop Detail Column (Testing & Launch, Support) */}
          {isDesktopLayout && (
            <div className="relative min-[900px]:min-h-[380px] lg:min-h-[420px]">
              {renderDesktopPopup('left')}
            </div>
          )}

          {/* Centre Circular Puzzle Diagram */}
          <div
            role="region"
            aria-label="Interactive five-step process circular puzzle"
            className="w-full max-w-[320px] min-[900px]:w-[340px] lg:w-[370px] xl:w-[440px] min-[900px]:max-w-none mx-auto shrink-0"
          >
            <svg
              viewBox="0 0 500 500"
              width="100%"
              className="w-full h-auto block select-none overflow-visible"
            >
              <defs>
                <filter id="puzzleActiveShadow" x="-15%" y="-15%" width="130%" height="130%">
                  <feDropShadow
                    dx="0"
                    dy="6"
                    stdDeviation="6"
                    floodColor="#0a1324"
                    floodOpacity="0.18"
                  />
                </filter>
              </defs>

              {PROCESS_STEPS.map((step, index) => {
                const palette = SLICE_PALETTE[index];
                const isActive = activeIndex === index;
                const anyActive = activeIndex !== null;
                const isDimmed = anyActive && !isActive;
                const midDeg = -90 + index * (360 / PROCESS_STEPS.length);
                const popVector = pt(isActive && !reducedMotion ? 8 : 0, midDeg);
                const dx = popVector.x - CX;
                const dy = popVector.y - CY;
                const labelPos = pt(R_MID + 2, midDeg + 3.5);
                const anchorDeg = index === 0 ? midDeg + 18 : midDeg;
                const rimAnchor = pt(R_OUT + 2, anchorDeg);
                const fillColor = isActive ? palette.activeFill : palette.fill;
                const textColor = isActive ? '#FFFFFF' : palette.text;
                const numColor = isActive ? '#DBEAFE' : palette.numColor;

                return (
                  <g
                    key={step.number}
                    role="button"
                    tabIndex={0}
                    aria-expanded={isActive}
                    aria-controls={
                      isDesktopLayout
                        ? `${sectionId}-popup-${step.number}`
                        : `${sectionId}-mobile-panel`
                    }
                    aria-label={`${step.number} ${palette.shortLines.join(' ')}`}
                    onMouseEnter={() => handleSliceEnter(index)}
                    onMouseLeave={handleSliceLeave}
                    onFocus={() => handleSliceFocus(index)}
                    onClick={() => handleSliceClick(index)}
                    onKeyDown={(event) => handleSliceKeyDown(event, index)}
                    filter={isActive ? 'url(#puzzleActiveShadow)' : undefined}
                    style={{
                      transform: `translate(${dx}px, ${dy}px)`,
                      opacity: isDimmed ? 0.65 : 1,
                      transition: reducedMotion
                        ? 'none'
                        : 'transform 220ms ease-out, opacity 200ms ease-out',
                    }}
                    className="cursor-pointer focus:outline-none [&:focus-visible_.puzzle-focus-ring]:opacity-100"
                  >
                    <path
                      d={buildPuzzleSlicePath(index, PROCESS_STEPS.length)}
                      fill={fillColor}
                      stroke="#FFFFFF"
                      strokeWidth="3.5"
                      strokeLinejoin="round"
                      className="transition-colors duration-200 ease-out"
                    />
                    <path
                      d={buildPuzzleSlicePath(index, PROCESS_STEPS.length)}
                      fill="none"
                      stroke="#0A1324"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                      className="puzzle-focus-ring opacity-0 pointer-events-none"
                    />
                    <g className="pointer-events-none">
                      <text
                        x={labelPos.x}
                        y={labelPos.y - (palette.shortLines.length > 1 ? 10 : 5)}
                        textAnchor="middle"
                        fill={numColor}
                        fontFamily="'JetBrains Mono', ui-monospace, monospace"
                        fontSize="12"
                        fontWeight="600"
                      >
                        {`${step.number} `}
                      </text>
                      <text
                        x={labelPos.x}
                        y={labelPos.y + (palette.shortLines.length > 1 ? 7 : 12)}
                        textAnchor="middle"
                        fill={textColor}
                        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                        fontSize="13.5"
                        fontWeight="700"
                      >
                        {palette.shortLines.map((line, lineIdx) => (
                          <tspan key={line} x={labelPos.x} dy={lineIdx === 0 ? 0 : 16}>
                            {lineIdx === 0 ? line : ` ${line}`}
                          </tspan>
                        ))}
                      </text>
                    </g>
                    <circle
                      ref={(el) => {
                        sliceAnchorRefs.current[index] = el;
                      }}
                      cx={rimAnchor.x}
                      cy={rimAnchor.y}
                      r="3"
                      fill="transparent"
                      aria-hidden="true"
                    />
                  </g>
                );
              })}

              {/* Center Hub Circle */}
              <g aria-hidden="true" className="pointer-events-none">
                <circle cx={CX} cy={CY} r="82" fill="#FFFFFF" stroke="#C9D7EB" strokeWidth="2" />
                <text
                  x={CX}
                  y={CY - 8}
                  textAnchor="middle"
                  fill="#005CE6"
                  fontFamily="'JetBrains Mono', ui-monospace, monospace"
                  fontSize="12"
                  fontWeight="600"
                  letterSpacing="1.5"
                >
                  {activeStep ? `STEP ${activeStep.number}` : '5 STEPS'}
                </text>
                <text
                  x={CX}
                  y={CY + 16}
                  textAnchor="middle"
                  fill="#0A1324"
                  fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                  fontSize="15"
                  fontWeight="700"
                >
                  {activeStep ? SLICE_PALETTE[activeIndex].shortLines[0] : 'Delivery'}
                </text>
              </g>
            </svg>
          </div>

          {/* Right Desktop Detail Column (Discovery, Planning & Design, Development) */}
          {isDesktopLayout && (
            <div className="relative min-[900px]:min-h-[380px] lg:min-h-[420px]">
              {renderDesktopPopup('right')}
            </div>
          )}

          {/* Mobile / Touch Detail Card & Step Buttons Below Puzzle (< 900px) */}
          {!isDesktopLayout && (
            <div
              id={`${sectionId}-mobile-panel`}
              className="w-[calc(100%-60px)] sm:max-w-[520px] sm:mx-auto text-left space-y-4"
            >
              <div className="flex flex-wrap justify-center gap-2">
                {PROCESS_STEPS.map((step, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={step.number}
                      type="button"
                      onClick={() => handleSliceClick(idx)}
                      aria-pressed={selected}
                      className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-button border font-mono text-xs font-semibold transition-colors duration-ui ${
                        selected
                          ? 'bg-accent text-white border-accent'
                          : 'bg-bg text-ink-muted border-border hover:border-accent hover:text-accent'
                      }`}
                    >
                      <span>{step.number}</span>
                      <span className="font-sans font-semibold">{step.title}</span>
                    </button>
                  );
                })}
              </div>

              {activeStep && (
                <div
                  key={activeStep.number}
                  role="region"
                  aria-label={`Step ${activeStep.number}: ${activeStep.title}`}
                  className="bg-bg border border-border border-t-[3px] border-t-accent rounded-card p-5 shadow-[0_12px_28px_rgba(10,19,36,0.08)]"
                >
                  <div className="inline-flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-button bg-bg-soft text-accent border border-border">
                      <ActiveIcon size={16} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                      Step {activeStep.number}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-ink">{activeStep.title}</h3>
                  <p className="mt-1.5 text-sm leading-[1.6] text-ink-muted">
                    {activeStep.description}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Screen-reader and search-engine readable DOM copy of all steps */}
      <div className="sr-only">
        <ol>
          {PROCESS_STEPS.map((step) => (
            <li key={step.number}>
              {step.number} {step.title}: {step.description}
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
