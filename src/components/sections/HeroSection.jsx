import { Link } from 'react-router-dom';
import { MARQUEE_TECH_ITEMS } from '../../data/company';
import { smoothScrollToElement } from '../../hooks/useDocumentTitle';
import { Button } from '../ui';
import { useSiteContent } from '../../context/ContentContext';


/**
 * Flat services dashboard SVG using pure geometric shapes/paths and CSS variables only
 * (zero <text> elements, zero gradients/glow/neon) paired with subtle CSS float motion.
 */
function ServicesDashboardIllustration() {
  return (
    <svg
      viewBox="0 0 600 500"
      width="100%"
      role="img"
      aria-label="Services dashboard illustration showing a web development browser surrounded by UI/UX design, custom software, e-commerce, and AI automation cards"
      className="w-full h-auto max-h-[400px] sm:max-h-[440px] lg:max-h-none block select-none"
    >
      <defs>
        <filter id="heroCardShadow" x="-12%" y="-12%" width="124%" height="130%">
          <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#0a1324" floodOpacity="0.06" />
        </filter>
      </defs>

      {/* Soft backdrop plate */}
      <rect
        x="56"
        y="44"
        width="488"
        height="412"
        rx="20"
        fill="var(--bg-soft)"
        stroke="var(--border)"
        strokeWidth="1"
      />

      {/* Center: Browser window (Web Development) */}
      <g filter="url(#heroCardShadow)">
        <rect
          x="110"
          y="88"
          width="380"
          height="276"
          rx="12"
          fill="var(--bg)"
          stroke="var(--border)"
          strokeWidth="1.5"
        />
        <line x1="110" y1="124" x2="490" y2="124" stroke="var(--border)" strokeWidth="1.5" />

        {/* Browser window controls & mini navbar */}
        <circle cx="128" cy="106" r="3.5" fill="var(--border)" />
        <circle cx="140" cy="106" r="3.5" fill="var(--border)" />
        <circle cx="152" cy="106" r="3.5" fill="var(--border)" />

        <rect x="296" y="103" width="28" height="6" rx="3" fill="var(--border)" />
        <rect x="334" y="103" width="28" height="6" rx="3" fill="var(--border)" />
        <rect x="372" y="103" width="28" height="6" rx="3" fill="var(--border)" />
        <rect x="416" y="97" width="56" height="18" rx="6" fill="var(--accent)" />

        {/* Browser hero block */}
        <rect x="130" y="144" width="140" height="11" rx="3.5" fill="var(--text)" />
        <rect x="130" y="162" width="102" height="11" rx="3.5" fill="var(--text)" />
        <rect x="130" y="183" width="148" height="6" rx="3" fill="var(--border)" />
        <rect x="130" y="195" width="118" height="6" rx="3" fill="var(--border)" />
        <rect x="130" y="212" width="66" height="18" rx="6" fill="var(--accent)" />
        <rect
          x="204"
          y="212"
          width="52"
          height="18"
          rx="6"
          fill="var(--bg-soft)"
          stroke="var(--border)"
          strokeWidth="1.5"
        />

        {/* Browser hero right preview frame */}
        <rect
          x="312"
          y="142"
          width="158"
          height="88"
          rx="8"
          fill="var(--bg-soft)"
          stroke="var(--border)"
          strokeWidth="1"
        />
        <circle cx="336" cy="166" r="8" fill="var(--accent)" />
        <path
          d="M324 214 L358 182 L386 204 L416 172 L456 214 Z"
          fill="var(--border)"
          stroke="var(--text-muted)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Browser 3 content blocks */}
        <rect
          x="130"
          y="248"
          width="104"
          height="96"
          rx="8"
          fill="var(--bg-soft)"
          stroke="var(--border)"
          strokeWidth="1"
        />
        <rect x="142" y="262" width="18" height="18" rx="5" fill="var(--accent)" />
        <rect x="142" y="292" width="72" height="7" rx="3" fill="var(--text)" />
        <rect x="142" y="307" width="80" height="5" rx="2.5" fill="var(--border)" />
        <rect x="142" y="318" width="60" height="5" rx="2.5" fill="var(--border)" />

        <rect
          x="248"
          y="248"
          width="104"
          height="96"
          rx="8"
          fill="var(--bg-soft)"
          stroke="var(--border)"
          strokeWidth="1"
        />
        <rect x="260" y="262" width="18" height="18" rx="5" fill="var(--text)" />
        <rect x="260" y="292" width="68" height="7" rx="3" fill="var(--text)" />
        <rect x="260" y="307" width="80" height="5" rx="2.5" fill="var(--border)" />
        <rect x="260" y="318" width="54" height="5" rx="2.5" fill="var(--border)" />

        <rect
          x="366"
          y="248"
          width="104"
          height="96"
          rx="8"
          fill="var(--bg-soft)"
          stroke="var(--border)"
          strokeWidth="1"
        />
        <rect x="378" y="262" width="18" height="18" rx="5" fill="var(--accent)" />
        <rect x="378" y="292" width="74" height="7" rx="3" fill="var(--text)" />
        <rect x="378" y="307" width="80" height="5" rx="2.5" fill="var(--border)" />
        <rect x="378" y="318" width="64" height="5" rx="2.5" fill="var(--border)" />
      </g>

      {/* Floating Card 1: UI/UX Design (wireframe + selected box + cursor) */}
      <g id="card-ux" className="hero-float hero-float-1" filter="url(#heroCardShadow)">
        <rect
          x="18"
          y="24"
          width="176"
          height="130"
          rx="12"
          fill="var(--bg)"
          stroke="var(--border)"
          strokeWidth="1.5"
        />
        <rect x="32" y="38" width="46" height="6" rx="3" fill="var(--text)" />
        <circle cx="174" cy="41" r="3.5" fill="var(--accent)" />

        {/* Unselected wireframe column */}
        <rect
          x="32"
          y="56"
          width="48"
          height="82"
          rx="6"
          fill="var(--bg-soft)"
          stroke="var(--border)"
          strokeWidth="1"
        />
        <rect x="40" y="66" width="32" height="10" rx="3" fill="var(--border)" />
        <rect x="40" y="84" width="28" height="6" rx="2.5" fill="var(--border)" />
        <rect x="40" y="96" width="24" height="6" rx="2.5" fill="var(--border)" />

        {/* Selected wireframe component box */}
        <rect
          x="90"
          y="56"
          width="88"
          height="66"
          rx="6"
          fill="var(--bg-soft)"
          stroke="var(--accent)"
          strokeWidth="1.5"
        />
        <rect x="98" y="66" width="52" height="8" rx="3" fill="var(--accent)" />
        <rect x="98" y="82" width="70" height="6" rx="2.5" fill="var(--border)" />
        <rect x="98" y="94" width="48" height="14" rx="4" fill="var(--bg)" stroke="var(--border)" />

        {/* Selection corner handles */}
        <rect
          x="87"
          y="53"
          width="6"
          height="6"
          rx="1"
          fill="var(--bg)"
          stroke="var(--accent)"
          strokeWidth="1.5"
        />
        <rect
          x="175"
          y="53"
          width="6"
          height="6"
          rx="1"
          fill="var(--bg)"
          stroke="var(--accent)"
          strokeWidth="1.5"
        />
        <rect
          x="87"
          y="119"
          width="6"
          height="6"
          rx="1"
          fill="var(--bg)"
          stroke="var(--accent)"
          strokeWidth="1.5"
        />
        <rect
          x="175"
          y="119"
          width="6"
          height="6"
          rx="1"
          fill="var(--bg)"
          stroke="var(--accent)"
          strokeWidth="1.5"
        />

        {/* Pointer cursor */}
        <path
          d="M150 100 L150 124 L157 118 L163 130 L168 128 L162 116 L170 116 Z"
          fill="var(--text)"
          stroke="var(--bg)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </g>

      {/* Floating Card 2: Custom Software (</> icon paths + code lines) */}
      <g id="card-code" className="hero-float hero-float-2" filter="url(#heroCardShadow)">
        <rect
          x="404"
          y="30"
          width="178"
          height="114"
          rx="12"
          fill="var(--bg)"
          stroke="var(--border)"
          strokeWidth="1.5"
        />
        {/* Code emblem </> using geometric paths */}
        <rect x="418" y="42" width="44" height="22" rx="6" fill="var(--bg-soft)" />
        <path
          d="M430 49 L425 53 L430 57"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M442 48 L437 58"
          fill="none"
          stroke="var(--text)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M449 49 L454 53 L449 57"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="562" cy="53" r="4" fill="var(--accent)" />

        {/* Structured code lines */}
        <rect x="418" y="76" width="52" height="6" rx="3" fill="var(--accent)" />
        <rect x="476" y="76" width="76" height="6" rx="3" fill="var(--border)" />
        <rect x="430" y="90" width="84" height="6" rx="3" fill="var(--text)" />
        <rect x="520" y="90" width="44" height="6" rx="3" fill="var(--border)" />
        <rect x="430" y="104" width="42" height="6" rx="3" fill="var(--border)" />
        <rect x="478" y="104" width="64" height="6" rx="3" fill="var(--accent)" />
        <rect x="418" y="118" width="90" height="6" rx="3" fill="var(--border)" />
      </g>

      {/* Floating Card 3: E-commerce (product frame + cart emblem + price tag pill) */}
      <g id="card-ecom" className="hero-float hero-float-3" filter="url(#heroCardShadow)">
        <rect
          x="24"
          y="328"
          width="172"
          height="142"
          rx="12"
          fill="var(--bg)"
          stroke="var(--border)"
          strokeWidth="1.5"
        />
        <rect
          x="38"
          y="342"
          width="144"
          height="68"
          rx="8"
          fill="var(--bg-soft)"
          stroke="var(--border)"
          strokeWidth="1"
        />
        {/* Minimalist shopping bag/cart path icon */}
        <path
          d="M100 364 H120 L122 390 H98 Z"
          fill="none"
          stroke="var(--text)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M105 364 C105 357, 115 357, 115 364"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Product title bar & price tag pill */}
        <rect x="38" y="422" width="86" height="8" rx="3" fill="var(--text)" />
        <rect x="38" y="437" width="60" height="6" rx="3" fill="var(--border)" />
        <rect x="134" y="422" width="48" height="22" rx="6" fill="var(--accent)" />
        <rect x="144" y="430" width="28" height="6" rx="3" fill="var(--bg)" />
      </g>

      {/* Floating Card 4: AI Automation (4 connected rounded nodes) */}
      <g id="card-ai" className="hero-float hero-float-4" filter="url(#heroCardShadow)">
        <rect
          x="390"
          y="330"
          width="188"
          height="136"
          rx="12"
          fill="var(--bg)"
          stroke="var(--border)"
          strokeWidth="1.5"
        />
        {/* Node header indicators */}
        <rect x="406" y="344" width="56" height="6" rx="3" fill="var(--text)" />
        <circle cx="560" cy="347" r="4" fill="var(--accent)" />

        {/* Orthogonal flow connectors */}
        <path
          d="M446 392 H472 M506 392 C520 392, 514 374, 528 374 M506 392 C520 392, 514 418, 528 418"
          fill="none"
          stroke="var(--border)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="468" cy="392" r="2.5" fill="var(--accent)" />

        {/* Node 1: Trigger */}
        <rect
          x="408"
          y="376"
          width="38"
          height="32"
          rx="8"
          fill="var(--bg-soft)"
          stroke="var(--accent)"
          strokeWidth="1.5"
        />
        <circle cx="427" cy="392" r="6" fill="var(--accent)" />

        {/* Node 2: Logic hub */}
        <rect x="472" y="376" width="34" height="32" rx="8" fill="var(--accent)" />
        <rect x="482" y="387" width="14" height="10" rx="2.5" fill="var(--bg)" />

        {/* Node 3 & 4: Branches */}
        <rect
          x="528"
          y="358"
          width="36"
          height="28"
          rx="8"
          fill="var(--bg-soft)"
          stroke="var(--border)"
          strokeWidth="1.5"
        />
        <rect x="537" y="369" width="18" height="6" rx="3" fill="var(--text)" />

        <rect
          x="528"
          y="404"
          width="36"
          height="28"
          rx="8"
          fill="var(--bg-soft)"
          stroke="var(--border)"
          strokeWidth="1.5"
        />
        <rect x="537" y="415" width="18" height="6" rx="3" fill="var(--accent)" />

        {/* Subtle status strip */}
        <rect x="408" y="438" width="94" height="6" rx="3" fill="var(--border)" />
        <rect x="408" y="438" width="46" height="6" rx="3" fill="var(--accent)" />
      </g>
    </svg>
  );
}

/**
 * Hero section in a 2-column layout (copy left, flat services dashboard SVG right)
 * paired with an edge-to-edge subtle glass tech marquee directly below.
 */
export function HeroSection() {
  const { content } = useSiteContent();
  const handleHeroAnchor = (event, href, targetId) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    window.history.replaceState(null, '', href);
    smoothScrollToElement(targetId);
  };

  return (
    <>
      <section className="bg-bg border-b border-border py-10 sm:py-12 lg:py-14 lg:min-h-[82vh] flex items-center">
        <div className="mx-auto w-full max-w-[var(--nav-container-max)] px-4 sm:px-5 lg:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] gap-8 lg:gap-10 xl:gap-12 items-center">
            <div className="text-left hero-fade-up">
              <p className="eyebrow mb-3">{content.heroEyebrow || 'SOFTWARE HOUSE, LAHORE'}</p>
              <h1 className="text-ink text-[clamp(2.6rem,5vw,4.5rem)] font-extrabold leading-[1.05] tracking-[-0.02em]">
                <span className="block">{content.heroTitle || 'Web, AI, and custom software for growing businesses.'}</span>
              </h1>
              <p className="mt-4 text-[15px] md:text-base leading-[1.6] text-ink-muted max-w-[440px]">
                {content.heroDescription || 'Websites, custom web apps, e-commerce stores, and AI tools built from planning to production for growing businesses.'}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  as={Link}
                  to="/#work"
                  variant="primary"
                  onClick={(event) => handleHeroAnchor(event, '/#work', 'work')}
                >
                  {content.heroPrimaryCta || 'View our work'}
                </Button>
                <Button
                  as={Link}
                  to="/#contact"
                  variant="secondary"
                  onClick={(event) => handleHeroAnchor(event, '/#contact', 'contact')}
                >
                  {content.heroSecondaryCta || 'Contact us'}
                </Button>
              </div>
            </div>

            <div className="w-full max-w-[540px] mx-auto lg:max-w-none flex items-center justify-center">
              {content.heroImage ? (
                <img src={content.heroImage} alt={content.heroImageAlt || 'Portfolio hero image'}
                  className="block h-auto max-h-[440px] w-full rounded-2xl object-contain" />
              ) : <ServicesDashboardIllustration />}
            </div>
          </div>
        </div>
      </section>

      <div className="hero-marquee-glass py-5">
        <div className="mx-auto w-full max-w-[var(--nav-container-max)] px-4 sm:px-5 lg:px-6">
          <div aria-label="Technologies we work with" className="marquee-wrapper overflow-hidden">
            <div className="marquee-track items-center py-1">
              <div className="marquee-group flex items-center gap-3 pr-3 shrink-0">
                {MARQUEE_TECH_ITEMS.map((item) => {
                  const brandHoverColor =
                    item.name === 'GitHub'
                      ? '#F8FAFC'
                      : item.name === 'Antigravity' || item.name === 'TypeScript'
                        ? '#60A5FA'
                        : item.color;
                  return (
                    <div
                      key={item.name}
                      style={{ '--brand-color': brandHoverColor }}
                      className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-button border border-[#243B63] bg-[#111E36] text-sm text-[#E2ECFA] shrink-0 transition-[border-color,color] duration-200 ease-out hover:border-[#3B82F6] hover:text-white"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="16"
                        height="16"
                        aria-hidden="true"
                        className="shrink-0 fill-current text-[#9FB6D8] transition-colors duration-200 ease-out group-hover:text-[var(--brand-color)]"
                      >
                        <path d={item.path} />
                      </svg>
                      <span className="font-medium whitespace-nowrap">{item.name}</span>
                    </div>
                  );
                })}
              </div>

              <div
                aria-hidden="true"
                className="marquee-group marquee-clone flex items-center gap-3 pr-3 shrink-0"
              >
                {MARQUEE_TECH_ITEMS.map((item) => {
                  const brandHoverColor =
                    item.name === 'GitHub'
                      ? '#F8FAFC'
                      : item.name === 'Antigravity' || item.name === 'TypeScript'
                        ? '#60A5FA'
                        : item.color;
                  return (
                    <div
                      key={`${item.name}-clone`}
                      style={{ '--brand-color': brandHoverColor }}
                      className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-button border border-[#243B63] bg-[#111E36] text-sm text-[#E2ECFA] shrink-0 transition-[border-color,color] duration-200 ease-out hover:border-[#3B82F6] hover:text-white"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="16"
                        height="16"
                        aria-hidden="true"
                        className="shrink-0 fill-current text-[#9FB6D8] transition-colors duration-200 ease-out group-hover:text-[var(--brand-color)]"
                      >
                        <path d={item.path} />
                      </svg>
                      <span className="font-medium whitespace-nowrap">{item.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
