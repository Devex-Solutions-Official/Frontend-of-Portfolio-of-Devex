import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { SERVICES } from '../../data/services';
import { PROJECTS } from '../../data/projects';
import { getProjectContactIntent } from '../../data/projectContactIntent';
import { recordMetric } from '../../utils/metrics';
import { useSiteContent } from '../../context/ContentContext';
import { Section } from '../ui';
import { ContactChannels } from './ContactChannels';
import { ContactFormPanel } from './ContactFormPanel';

const INITIAL_FORM = { name: '', email: '', service: '', message: '', website: '' };

function validateContactForm(values) {
  const errors = {};
  if (values.name.trim().length < 2 || values.name.trim().length > 120) errors.name = 'Please enter your name (2–120 characters).';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Please enter a valid email address.';
  if (!values.service.trim()) errors.service = 'Please select the service you are interested in.';
  if (values.message.trim().length < 10 || values.message.trim().length > 2000) errors.message = 'Please tell us a little about your project (10–2000 characters).';
  return errors;
}

export function ContactSection() {
  const { content } = useSiteContent();
  const location = useLocation();
  const lastPrefillRef = useRef({ slug: '', key: '', message: '', service: '' });
  const projects = Array.isArray(content.projects) ? content.projects : PROJECTS;
  const services = useMemo(() => Array.isArray(content.contactServices)
    ? content.contactServices : SERVICES.map((service) => service.title), [content.contactServices]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  useEffect(() => {
    const intent = getProjectContactIntent(location.search, projects, services);
    const key = intent ? `${intent.slug}:${intent.service}:${intent.message}` : '';
    const previous = lastPrefillRef.current;
    if (key !== previous.key) {
      lastPrefillRef.current = intent ? { slug: intent.slug, key, message: intent.message, service: intent.service } : { slug: '', key: '', message: '', service: '' };
      if (intent) {
        setForm((current) => ({ ...current,
          service: previous.slug !== intent.slug || !current.service || current.service === previous.service ? intent.service : current.service,
          message: previous.slug !== intent.slug || !current.message || current.message === previous.message ? intent.message : current.message,
        }));
        setFieldErrors((current) => ({ ...current, service: '', message: '' }));
        setSubmitError('');
        recordMetric('project_contact');
      }
    }
  }, [location.search, projects, services]);

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
    if (fieldErrors[field]) setFieldErrors((current) => ({ ...current, [field]: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault(); setSubmitError(''); setSubmitSuccess('');
    const errors = validateContactForm(form);
    if (Object.keys(errors).length) { setFieldErrors(errors); setSubmitError('Please correct the highlighted fields and try again.'); return; }
    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name.trim(), email: form.email.trim(), service: form.service, message: form.message.trim(), company_website_confirm: form.website }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.ok) {
        if (payload?.fields && typeof payload.fields === 'object') setFieldErrors(payload.fields);
        throw new Error(payload?.error || 'Unable to send your message. Please try again.');
      }
      setForm(INITIAL_FORM); setFieldErrors({});
      setSubmitSuccess(payload.message || 'Thanks for reaching out. We have received your message and will reply soon.');
      recordMetric('contact_submit');
    } catch (error) {
      setSubmitError(error.message || 'Unable to reach the server right now. Please try email or WhatsApp.');
    } finally { setSubmitting(false); }
  };

  return <Section id="contact" eyebrow="CONTACT" heading={content.contactHeading || "Let's talk about your project"}
    description={content.contactDescription || 'Share what you want to build and we will get back to you directly.'} soft>
    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
      <div className="lg:col-span-5"><ContactChannels content={content} /></div>
      <div className="lg:col-span-7" onFocusCapture={() => recordMetric('contact_start')}><ContactFormPanel form={form} services={services} errors={fieldErrors}
        submitError={submitError} submitSuccess={submitSuccess} submitting={submitting} onChange={handleChange}
        onSubmit={handleSubmit} onResetSuccess={() => setSubmitSuccess('')} /></div>
    </div>
  </Section>;
}
