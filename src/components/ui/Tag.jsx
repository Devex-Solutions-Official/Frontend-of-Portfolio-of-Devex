/**
 * Plain text chip with thin border.
 *
 * @param {object} props
 * @param {import('react').ReactNode} props.children
 * @param {boolean} [props.mono=false]
 * @param {'light'|'navy'} [props.surface='light']
 * @param {string} [props.className]
 */
export function Tag({ children, mono = false, surface = 'light', className = '' }) {
  const fontClass = mono ? 'font-mono text-xs' : 'text-sm';
  const surfaceClasses =
    surface === 'navy'
      ? 'bg-[#172745] border-[#2B436F] text-[#DCE6F5]'
      : 'bg-bg border-border text-ink';

  return (
    <span
      className={`inline-flex items-center px-3 py-1 border rounded-md ${surfaceClasses} ${fontClass} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
