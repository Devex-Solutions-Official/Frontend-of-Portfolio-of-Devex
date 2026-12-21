import { useEffect, useId, useState } from 'react';
import { Check, ChevronDown, Star } from 'lucide-react';
import { PROJECTS } from '../../data/projects';
import { recordMetric } from '../../utils/metrics';
import { Button, Card, Input, Section, SubmissionError, Tag, Textarea } from '../ui';

const INITIAL_FORM = {
  name: '',
  email: '',
  role_company: '',
  project: '',
  rating: '5',
  message: '',
  website: '',
};

function formatReviewDate(rawDate) {
  if (!rawDate) {
    return '';
  }

  const normalized = rawDate.includes('T') ? rawDate : `${rawDate.replace(' ', 'T')}Z`;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsed);
}

function validateForm(values) {
  const errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const roleCompany = values.role_company.trim();
  const message = values.message.trim();
  const rating = Number(values.rating);

  if (name.length < 2 || name.length > 120) {
    errors.name = 'Please enter your name (2–120 characters).';
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (roleCompany.length > 160) {
    errors.role_company = 'Role or company must be 160 characters or fewer.';
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = 'Please select a rating from 1 to 5.';
  }

  if (message.length < 20 || message.length > 600) {
    errors.message = 'Please write between 20 and 600 characters.';
  }

  return errors;
}

function StarRating({ rating }) {
  return (
    <div className="inline-flex items-center gap-1" aria-label={`Rated ${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          size={16}
          aria-hidden="true"
          className={value <= rating ? 'text-ink fill-ink' : 'text-border'}
        />
      ))}
      <span className="ml-1.5 font-mono text-xs text-ink-muted">{rating}/5</span>
    </div>
  );
}

/**
 * Client reviews section displaying approved reviews and a moderated submission form.
 */
export function ReviewsSection() {
  const [reviews, setReviews] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [hoveredRating, setHoveredRating] = useState(0);

  const projectSelectId = useId();
  const moreDetailsId = useId();

  useEffect(() => {
    let active = true;

    async function loadReviews() {
      try {
        const response = await fetch('/api/reviews');
        if (!response.ok) {
          throw new Error('Failed to load reviews');
        }
        const payload = await response.json();
        if (active && payload?.ok && Array.isArray(payload.reviews)) {
          setReviews(payload.reviews);
          setLoadError(false);
        } else if (active) {
          setLoadError(true);
        }
      } catch {
        if (active) {
          setLoadError(true);
        }
      } finally {
        if (active) {
          setLoadingList(false);
        }
      }
    }

    loadReviews();
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    const errors = validateForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError('Please correct the highlighted fields and try again.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          role_company: form.role_company.trim(),
          project: form.project,
          rating: Number(form.rating),
          message: form.message.trim(),
          company_website_confirm: form.website,
        }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload?.ok) {
        if (payload?.fields && typeof payload.fields === 'object') {
          setFieldErrors(payload.fields);
          if (payload.fields.email || payload.fields.role_company || payload.fields.project) {
            setShowMoreDetails(true);
          }
        }
        setSubmitError(payload?.error || 'Unable to submit your review. Please try again.');
        return;
      }

      setForm(INITIAL_FORM);
      setFieldErrors({});
      setHoveredRating(0);
      setShowMoreDetails(false);
      setSubmitSuccess(payload.message || 'Thanks. Your review will appear after approval.');
      recordMetric('review_submit');
      requestAnimationFrame(() => {
        document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } catch {
      setSubmitError('Unable to reach the server right now. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  const messageLength = form.message.trim().length;

  return (
    <Section
      id="reviews"
      eyebrow="REVIEWS"
      heading="Client reviews"
      description="Feedback from clients we have built software with."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          {loadingList ? (
            <Card>
              <p className="text-sm text-ink-muted">Loading reviews...</p>
            </Card>
          ) : loadError ? (
            <Card>
              <p className="text-base text-ink-muted">Reviews are unavailable right now.</p>
            </Card>
          ) : reviews.length === 0 ? (
            <Card>
              <p className="text-base text-ink-muted">
                No reviews yet. Worked with us? Share your experience.
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => {
                const formattedDate = formatReviewDate(review.created_at);
                return (
                  <Card key={review.id} className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <StarRating rating={review.rating} />
                      {formattedDate && (
                        <time
                          dateTime={review.created_at}
                          className="font-mono text-xs text-ink-muted"
                        >
                          {formattedDate}
                        </time>
                      )}
                    </div>

                    <p className="text-sm md:text-base leading-[1.6] text-ink">{review.message}</p>

                    <div className="pt-2 border-t border-border flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-ink">{review.name}</p>
                        {review.role_company && (
                          <p className="text-xs text-ink-muted">{review.role_company}</p>
                        )}
                      </div>
                      {review.project && <Tag mono>{review.project}</Tag>}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          <Card className="p-5 sm:p-6">
            <h3 className="text-lg font-bold text-ink">Share your experience</h3>
            <p className="mt-1 text-sm text-ink-muted">
              Submitted reviews are checked before appearing on the site.
            </p>

            {submitSuccess ? (
              <div className="review-success mt-5 rounded-card border border-emerald-200 bg-emerald-50 p-6 text-center" role="status" aria-live="polite">
                <span className="review-success-icon mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-600 text-white">
                  <Check size={28} strokeWidth={3} aria-hidden="true" />
                </span>
                <h4 className="mt-4 text-lg font-bold text-ink">Review submitted</h4>
                <p className="mt-1 text-sm text-ink-muted">Your review is awaiting approval. It will appear here after the admin approves it.</p>
                <Button type="button" variant="secondary" className="mt-4" onClick={() => setSubmitSuccess('')}>
                  Submit another review
                </Button>
              </div>
            ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3.5">
              {/* Honeypot field to catch automated spam submissions */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="review-note">Leave this field empty</label>
                <input
                  id="review-note"
                  name="company_website_confirm"
                  type="text"
                  tabIndex={-1}
                  autoComplete="new-password"
                  value={form.website}
                  onChange={handleChange('website')}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] gap-3.5 items-start">
                <Input
                  label="Name"
                  name="name"
                  required
                  autoComplete="name"
                  placeholder="Your name"
                  value={form.name}
                  onChange={handleChange('name')}
                  error={fieldErrors.name}
                />

                <fieldset className="text-left">
                  <legend className="block text-sm font-medium text-ink mb-1.5">
                    Rating
                    <span className="text-accent ml-1" aria-hidden="true">
                      *
                    </span>
                  </legend>
                  <div
                    className="inline-flex items-center min-h-[46px] px-1 rounded-button border border-border bg-bg transition-[border-color,box-shadow] duration-ui focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20"
                    onMouseLeave={() => setHoveredRating(0)}
                  >
                    {[1, 2, 3, 4, 5].map((num) => {
                      const val = String(num);
                      const checked = form.rating === val;
                      const active = num <= (hoveredRating || Number(form.rating));
                      return (
                        <label
                          key={val}
                          onMouseEnter={() => setHoveredRating(num)}
                          className="relative min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
                        >
                          <input
                            type="radio"
                            name="rating"
                            value={val}
                            checked={checked}
                            aria-label={`${val} ${val === '1' ? 'star' : 'stars'}`}
                            onChange={handleChange('rating')}
                            className="sr-only peer"
                          />
                          <span className="w-8 h-8 rounded-[6px] flex items-center justify-center transition-colors duration-ui hover:bg-accent/[0.06] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
                            <Star
                              size={18}
                              aria-hidden="true"
                              className={
                                active
                                  ? 'text-accent fill-accent transition-colors duration-ui'
                                  : 'text-ink-muted transition-colors duration-ui'
                              }
                            />
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {fieldErrors.rating && (
                    <p className="mt-1.5 text-xs font-medium text-ink" role="alert">
                      {fieldErrors.rating}
                    </p>
                  )}
                </fieldset>
              </div>

              <Textarea
                label="Message"
                name="message"
                required
                rows={3}
                maxLength={600}
                placeholder="Share what we built together and how the experience was."
                hint={`${messageLength} / 600 characters (minimum 20)`}
                value={form.message}
                onChange={handleChange('message')}
                error={fieldErrors.message}
              />

              <div className="border-t border-border/70 pt-2">
                <button
                  type="button"
                  aria-expanded={showMoreDetails}
                  aria-controls={moreDetailsId}
                  onClick={() => setShowMoreDetails((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-1 text-sm font-medium text-ink-muted hover:text-accent transition-colors duration-ui rounded-button"
                >
                  <span>Add more details</span>
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={`transition-transform duration-200 ease-out motion-reduce:transition-none ${
                      showMoreDetails ? 'rotate-180 text-accent' : ''
                    }`}
                  />
                </button>

                <div
                  id={moreDetailsId}
                  aria-hidden={!showMoreDetails}
                  className={`grid transition-[grid-template-rows,opacity,visibility] duration-250 ease-out motion-reduce:transition-none ${
                    showMoreDetails
                      ? 'grid-rows-[1fr] opacity-100 visible'
                      : 'grid-rows-[0fr] opacity-0 invisible'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="pt-2.5 space-y-3.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <Input
                          label="Role / Company"
                          name="role_company"
                          autoComplete="organization-title"
                          placeholder="Optional (e.g. Founder)"
                          value={form.role_company}
                          onChange={handleChange('role_company')}
                          error={fieldErrors.role_company}
                        />

                        <Input
                          label="Email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          placeholder="Private email address"
                          value={form.email}
                          onChange={handleChange('email')}
                          error={fieldErrors.email}
                          required
                        />
                      </div>

                      <div className="flex flex-col gap-1.5 text-left">
                        <label htmlFor={projectSelectId} className="text-sm font-medium text-ink">
                          Project worked on
                        </label>
                        <select
                          id={projectSelectId}
                          name="project"
                          value={form.project}
                          onChange={handleChange('project')}
                          className="w-full min-h-[44px] bg-bg text-ink border border-border rounded-button px-3.5 py-2.5 text-base transition-[border-color,box-shadow] duration-ui focus:border-accent focus:ring-2 focus:ring-accent/20"
                        >
                          <option value="">Select a project (optional)</option>
                          {PROJECTS.map((proj) => (
                            <option key={proj.slug} value={proj.name}>
                              {proj.name}
                            </option>
                          ))}
                          <option value="Other">Other</option>
                        </select>
                        {fieldErrors.project && (
                          <p className="text-xs font-medium text-ink" role="alert">
                            {fieldErrors.project}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <SubmissionError title="Review not submitted" message={submitError} />

              <div className="pt-1 flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={submitting}
                  className="w-full sm:w-auto"
                >
                  {submitting ? 'Submitting...' : 'Submit review'}
                </Button>
              </div>
            </form>
            )}
          </Card>
        </div>
      </div>
    </Section>
  );
}
