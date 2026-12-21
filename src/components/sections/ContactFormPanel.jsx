import { useId } from 'react';
import { Check } from 'lucide-react';
import { Button, Card, Input, SubmissionError, Textarea } from '../ui';

export function ContactFormPanel({ form, services, errors, submitError, submitSuccess, submitting, onChange, onSubmit, onResetSuccess }) {
  const serviceId = useId();
  const serviceErrorId = `${serviceId}-error`;
  return <Card surface="navy">
    {submitSuccess ? <div className="contact-success rounded-card border p-6 text-center" role="status" aria-live="polite">
      <span className="review-success-icon mx-auto grid h-14 w-14 place-items-center rounded-full text-white"><Check size={28} strokeWidth={3} aria-hidden="true" /></span>
      <h3 className="mt-4 text-lg font-bold text-white">Message sent</h3>
      <p className="mt-2 text-sm text-[#B4C6E0]">{submitSuccess}</p>
      <Button type="button" variant="secondary" surface="navy" className="mt-4" onClick={onResetSuccess}>Send another message</Button>
    </div> : <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="sr-only" aria-hidden="true"><label htmlFor="contact-note">Leave this field empty</label>
        <input id="contact-note" name="company_website_confirm" type="text" tabIndex={-1} autoComplete="new-password" value={form.website} onChange={onChange('website')} /></div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Name" name="name" required surface="navy" autoComplete="name" placeholder="Your name" value={form.name} onChange={onChange('name')} error={errors.name} />
        <Input label="Email" name="email" type="email" required surface="navy" autoComplete="email" placeholder="you@company.com" value={form.email} onChange={onChange('email')} error={errors.email} />
      </div>
      <div className="flex flex-col gap-1.5 text-left">
        <label htmlFor={serviceId} className="text-sm font-medium text-[#F8FAFC]">Service interested in <span className="ml-1 text-[#7CB3FF]" aria-hidden="true">*</span></label>
        <select id={serviceId} name="service" required value={form.service} onChange={onChange('service')} aria-invalid={errors.service ? 'true' : undefined}
          aria-describedby={errors.service ? serviceErrorId : undefined} className={`w-full min-h-[44px] rounded-button border bg-[#0D182B] px-3.5 py-2.5 text-base text-[#F8FAFC] focus:border-[#60A5FA] focus:ring-2 focus:ring-[#60A5FA]/25 ${errors.service ? 'border-[#F87171]' : 'border-[#29406B]'}`}>
          <option value="">Select a service</option>{services.filter((service) => typeof service === 'string' && service.trim()).map((service) => <option key={service} value={service}>{service}</option>)}
        </select>
        {errors.service && <p id={serviceErrorId} className="text-xs font-medium text-[#FCA5A5]" role="alert">{errors.service}</p>}
      </div>
      <Textarea label="Message" name="message" required surface="navy" rows={5} maxLength={2000} placeholder="Tell us about your project scope, timeline, or questions." value={form.message} onChange={onChange('message')} error={errors.message} />
      <SubmissionError title="Message not sent" message={submitError} surface="navy" />
      <Button type="submit" variant="primary" disabled={submitting} className="w-full sm:w-auto">{submitting ? 'Sending message...' : 'Send message'}</Button>
    </form>}
  </Card>;
}
