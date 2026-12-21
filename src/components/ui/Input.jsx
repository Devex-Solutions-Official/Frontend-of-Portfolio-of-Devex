import { useId } from 'react';

const fieldBaseLight =
  'w-full bg-bg text-ink border border-border rounded-button px-3.5 py-2.5 text-base placeholder:text-ink-muted/70 transition-[border-color,box-shadow] duration-ui focus:border-accent focus:ring-2 focus:ring-accent/20';

const fieldBaseNavy =
  'w-full bg-[#0D182B] text-[#F8FAFC] border border-[#29406B] rounded-button px-3.5 py-2.5 text-base placeholder:text-[#8BA3C7] transition-[border-color,box-shadow] duration-ui focus:border-[#60A5FA] focus:ring-2 focus:ring-[#60A5FA]/25';

/**
 * Accessible text input with bound label, optional hint, and error state.
 *
 * @param {object} props
 * @param {string} props.label
 * @param {string} [props.id]
 * @param {string} [props.hint]
 * @param {string} [props.error]
 * @param {boolean} [props.required]
 * @param {string} [props.className]
 */
export function Input({
  label,
  id,
  hint,
  error,
  required = false,
  surface = 'light',
  className = '',
  ...rest
}) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  const isNavy = surface === 'navy';
  const fieldBase = isNavy ? fieldBaseNavy : fieldBaseLight;

  return (
    <div className="flex flex-col gap-1.5 text-left">
      <label
        htmlFor={fieldId}
        className={`text-sm font-medium ${isNavy ? 'text-[#F8FAFC]' : 'text-ink'}`}
      >
        {label}
        {required && (
          <span className={`ml-1 ${isNavy ? 'text-[#7CB3FF]' : 'text-accent'}`} aria-hidden="true">
            *
          </span>
        )}
      </label>
      <input
        id={fieldId}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`${fieldBase} min-h-[44px] ${
          error ? (isNavy ? 'border-[#F87171]' : 'border-ink') : ''
        } ${className}`.trim()}
        {...rest}
      />
      {hint && !error && (
        <p id={hintId} className={`text-xs ${isNavy ? 'text-[#B4C6E0]' : 'text-ink-muted'}`}>
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          className={`text-xs font-medium ${isNavy ? 'text-[#FCA5A5]' : 'text-ink'}`}
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Accessible multiline textarea with bound label, optional hint, and error state.
 *
 * @param {object} props
 * @param {string} props.label
 * @param {string} [props.id]
 * @param {string} [props.hint]
 * @param {string} [props.error]
 * @param {boolean} [props.required]
 * @param {number} [props.rows=4]
 * @param {string} [props.className]
 */
export function Textarea({
  label,
  id,
  hint,
  error,
  required = false,
  surface = 'light',
  rows = 4,
  className = '',
  ...rest
}) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  const isNavy = surface === 'navy';
  const fieldBase = isNavy ? fieldBaseNavy : fieldBaseLight;

  return (
    <div className="flex flex-col gap-1.5 text-left">
      <label
        htmlFor={fieldId}
        className={`text-sm font-medium ${isNavy ? 'text-[#F8FAFC]' : 'text-ink'}`}
      >
        {label}
        {required && (
          <span className={`ml-1 ${isNavy ? 'text-[#7CB3FF]' : 'text-accent'}`} aria-hidden="true">
            *
          </span>
        )}
      </label>
      <textarea
        id={fieldId}
        rows={rows}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`${fieldBase} min-h-[88px] resize-y ${
          error ? (isNavy ? 'border-[#F87171]' : 'border-ink') : ''
        } ${className}`.trim()}
        {...rest}
      />
      {hint && !error && (
        <p id={hintId} className={`text-xs ${isNavy ? 'text-[#B4C6E0]' : 'text-ink-muted'}`}>
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          className={`text-xs font-medium ${isNavy ? 'text-[#FCA5A5]' : 'text-ink'}`}
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}
