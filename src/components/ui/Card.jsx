import { Image as ImageIcon } from 'lucide-react';

/**
 * Plain surface card with 1px border and 12px radius.
 *
 * @param {object} props
 * @param {'div'|string|import('react').ElementType} [props.as='div']
 * @param {boolean} [props.hoverable=false]
 * @param {'light'|'navy'} [props.surface='light']
 * @param {string} [props.className]
 * @param {import('react').ReactNode} props.children
 */
export function Card({
  as: Component = 'div',
  hoverable = false,
  surface = 'light',
  className = '',
  children,
  ...rest
}) {
  const hoverClasses = hoverable ? 'interactive-card' : '';
  const surfaceClasses =
    surface === 'navy'
      ? 'bg-[#111E36] text-[#F8FAFC] border-[#243B63]'
      : 'bg-bg text-ink border-border';

  return (
    <Component
      className={`border rounded-card p-6 text-left ${surfaceClasses} ${hoverClasses} ${className}`.trim()}
      {...rest}
    >
      {children}
    </Component>
  );
}

/**
 * Shared neutral image placeholder with a subtle CSS diagonal line pattern,
 * small center icon, and monospace dimension label.
 *
 * @param {object} props
 * @param {string} [props.label='Project screenshot, 1280 x 800']
 * @param {import('react').ElementType} [props.icon]
 * @param {string} [props.className]
 */
export function ImagePlaceholder({
  label = 'Project screenshot, 1280 x 800',
  icon: Icon = ImageIcon,
  className = '',
}) {
  return (
    <div
      role="img"
      aria-label={label}
      style={{
        backgroundImage:
          'repeating-linear-gradient(-45deg, rgba(201, 215, 235, 0.28) 0px, rgba(201, 215, 235, 0.28) 1px, transparent 1px, transparent 10px)',
      }}
      className={`w-full h-full bg-bg-soft flex flex-col items-center justify-center gap-2 p-4 text-center select-none ${className}`.trim()}
    >
      <span className="inline-flex items-center justify-center w-9 h-9 rounded-button bg-bg border border-border text-ink-muted">
        <Icon size={18} aria-hidden="true" />
      </span>
      <span className="font-mono text-xs text-ink-muted">{label}</span>
    </div>
  );
}
