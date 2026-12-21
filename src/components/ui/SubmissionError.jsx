import { CircleX } from 'lucide-react';

export function SubmissionError({ message, title = 'Unable to submit', surface = 'light' }) {
  if (!message) return null;
  return <div className={`submission-error ${surface === 'navy' ? 'submission-error-navy' : ''}`} role="alert" aria-live="assertive">
    <span className="submission-error-icon"><CircleX size={24} strokeWidth={2.5} aria-hidden="true" /></span>
    <div><p className="font-bold">{title}</p><p className="mt-1 text-sm">{message}</p></div>
  </div>;
}
