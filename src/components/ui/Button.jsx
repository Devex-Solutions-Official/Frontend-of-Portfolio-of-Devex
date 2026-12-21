import { forwardRef } from 'react';

/**
 * Button primitive supporting button, anchor, or router Link rendering.
 *
 * @param {object} props
 * @param {'primary'|'secondary'} [props.variant='primary']
 * @param {'light'|'navy'} [props.surface='light']
 * @param {import('react').ElementType} [props.as='button']
 * @param {string} [props.className]
 * @param {import('react').ReactNode} props.children
 */
export const Button = forwardRef(function Button(
  {
    variant = 'primary',
    surface = 'light',
    as: Component = 'button',
    className = '',
    children,
    ...rest
  },
  ref
) {
  const baseClasses =
    'inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold rounded-button transition-[background-color,border-color,color,transform] duration-ui ease-out hover:-translate-y-0.5 disabled:opacity-60 disabled:pointer-events-none';

  const secondaryClasses =
    surface === 'navy'
      ? 'bg-[#172745] text-[#F8FAFC] border border-[#2D4775] hover:border-[#7CB3FF] hover:text-[#7CB3FF]'
      : 'bg-bg text-ink border border-border hover:border-ink/40';

  const variantClasses =
    variant === 'secondary'
      ? secondaryClasses
      : 'bg-accent text-white border border-transparent hover:bg-accent-hover';

  const extraProps = Component === 'button' && !rest.type ? { type: 'button' } : {};

  return (
    <Component
      ref={ref}
      className={`${baseClasses} ${variantClasses} ${className}`.trim()}
      {...extraProps}
      {...rest}
    >
      {children}
    </Component>
  );
});
