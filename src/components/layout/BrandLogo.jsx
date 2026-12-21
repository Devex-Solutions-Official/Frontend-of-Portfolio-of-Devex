import { useState } from 'react';
import { SITE } from '../../data/site';

/**
 * Renders the Devex Solutions horizontal SVG logo from /public,
 * falling back to a plain text wordmark if the asset fails to load.
 *
 * @param {object} props
 * @param {'default'|'footer'} [props.variant='default']
 * @param {string} [props.className]
 */
export function BrandLogo({ variant = 'default', className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);

  const sizeClass =
    variant === 'footer' ? 'h-16 md:h-[76px] lg:h-[82px] max-w-full' : 'h-10 sm:h-11';

  if (imgFailed) {
    return (
      <span
        className={`inline-flex items-center font-bold tracking-tight text-ink ${
          variant === 'footer' ? 'text-3xl' : 'text-xl'
        } ${className}`.trim()}
      >
        {SITE.shortName}
      </span>
    );
  }

  return (
    <img
      src="/devex-portfolio-logo-editable.svg"
      alt={SITE.name}
      width="142"
      height="38"
      onError={() => setImgFailed(true)}
      className={`${sizeClass} w-auto block ${className}`.trim()}
    />
  );
}
