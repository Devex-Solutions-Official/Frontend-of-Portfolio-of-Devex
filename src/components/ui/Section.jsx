import { Container } from './Container';

/**
 * Standard page section with eyebrow label, heading, optional description,
 * and responsive vertical padding (64px mobile / 96px desktop).
 *
 * @param {object} props
 * @param {string} [props.id]
 * @param {string} [props.eyebrow]
 * @param {string} [props.heading]
 * @param {string} [props.description]
 * @param {'h1'|'h2'|'h3'} [props.headingAs='h2']
 * @param {'left'|'center'} [props.align='left']
 * @param {boolean} [props.soft=false]
 * @param {boolean} [props.wide=false]
 * @param {string} [props.className]
 * @param {import('react').ReactNode} props.children
 */
export function Section({
  id,
  eyebrow,
  heading,
  description,
  headingAs = 'h2',
  align = 'left',
  soft = false,
  wide = false,
  className = '',
  children,
}) {
  const HeadingTag = headingAs;
  const bgClass = soft ? 'bg-ink border-white/10' : 'bg-bg border-border';
  const headerAlignClass = align === 'center' ? 'mx-auto text-center' : 'text-left';
  const headingColorClass = soft ? 'text-white' : 'text-ink';
  const descColorClass = soft ? 'text-white/80' : 'text-ink-muted';
  const inner = (
    <>
      {(eyebrow || heading || description) && (
        <div className={`max-w-2xl mb-10 md:mb-12 ${headerAlignClass}`}>
          {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
          {heading && <HeadingTag className={headingColorClass}>{heading}</HeadingTag>}
          {description && (
            <p className={`mt-4 text-base md:text-[17px] leading-[1.6] ${descColorClass}`}>
              {description}
            </p>
          )}
        </div>
      )}
      {children}
    </>
  );

  return (
    <section
      id={id}
      className={`${bgClass} py-section-sm md:py-section-lg border-b last:border-b-0 ${className}`.trim()}
    >
      {wide ? (
        <div className="mx-auto w-full max-w-[var(--nav-container-max)] px-4 sm:px-5 lg:px-6">
          {inner}
        </div>
      ) : (
        <Container>{inner}</Container>
      )}
    </section>
  );
}
