import { useCallback, useEffect, useState } from 'react';
import { Button, Card, Section, SubmissionError, Tag, Textarea } from '../components/ui';
import { Link } from 'react-router-dom';
import { useAdminSession } from './AdminShell';
import { SITE } from '../data/site';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const STATUS_FILTERS = ['pending', 'approved', 'rejected', 'all'];

/**
 * Review moderation inside the authenticated admin console.
 */
export function AdminReviewsPage() {
  useDocumentTitle(`Review moderation — ${SITE.name}`, {
    description: 'Internal review moderation page for Devex Solutions.',
    path: '/fazi-admin/reviews',
    noindex: true,
  });

  const { csrfToken } = useAdminSession();
  const [statusFilter, setStatusFilter] = useState('pending');
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [error, setError] = useState('');

  const fetchAdminReviews = useCallback(async (filter) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/reviews?status=${encodeURIComponent(filter)}`);
      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload?.ok) {
        setError(payload?.error || 'Unable to load reviews.');
        return;
      }

      setReviews(Array.isArray(payload.reviews) ? payload.reviews : []);
    } catch {
      setError('Unable to reach the server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAdminReviews(statusFilter); }, [fetchAdminReviews, statusFilter]);

  const handleFilterChange = (nextFilter) => {
    setStatusFilter(nextFilter);
  };

  const handleModerate = async (id, nextStatus, reason = '') => {
    setBusyId(id);
    setError('');
    try {
      const response = await fetch(`/api/admin/reviews/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({ status: nextStatus, reason }),
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.ok) {
        setError(payload?.error || 'Failed to update review status.');
        return;
      }

      await fetchAdminReviews(statusFilter);
      setRejectingId(null); setRejectionReason('');
    } catch {
      setError('Unable to update review.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    setBusyId(id);
    setError('');
    try {
      const response = await fetch(`/api/admin/reviews/${id}`, {
        method: 'DELETE',
        headers: {
          'X-CSRF-Token': csrfToken,
        },
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.ok) {
        setError(payload?.error || 'Failed to delete review.');
        return;
      }

      await fetchAdminReviews(statusFilter);
    } catch {
      setError('Unable to delete review.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Section
      eyebrow="ADMIN"
      heading="Review moderation"
      headingAs="h1"
      description="Approve, reject, or delete submitted client reviews."
      wide
    >
      <div className="space-y-6">
          <Link to="/fazi-admin/content/hero" className="text-sm text-accent underline">Edit portfolio content</Link>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Filter reviews by status"
            >
              {STATUS_FILTERS.map((filter) => (
                <Button
                  key={filter}
                  variant={statusFilter === filter ? 'primary' : 'secondary'}
                  onClick={() => handleFilterChange(filter)}
                  disabled={loading}
                >
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                </Button>
              ))}
            </div>

          </div>

          <SubmissionError title="Review action failed" message={error} />

          {loading ? (
            <Card>
              <p className="text-sm text-ink-muted">Loading reviews...</p>
            </Card>
          ) : reviews.length === 0 ? (
            <Card>
              <p className="text-sm text-ink-muted">No reviews found for this filter.</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => {
                const isBusy = busyId === review.id;
                return (
                  <Card key={review.id} className="space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-bold text-ink">{review.name}</h2>
                          <Tag mono>{review.status}</Tag>
                          <Tag mono>{review.rating}/5</Tag>
                          {review.project && <Tag>{review.project}</Tag>}
                        </div>
                        <p className="text-xs text-ink-muted">
                          {review.email}
                          {review.role_company ? ` · ${review.role_company}` : ''}
                        </p>
                      </div>
                      <span className="font-mono text-xs text-ink-muted">{review.created_at}</span>
                    </div>

                    <p className="text-sm md:text-base text-ink leading-relaxed">
                      {review.message}
                    </p>

                    <div className="pt-3 border-t border-border flex flex-wrap gap-2">
                      {review.status !== 'approved' && (
                        <Button
                          variant="primary"
                          disabled={isBusy}
                          onClick={() => handleModerate(review.id, 'approved')}
                        >
                          Approve
                        </Button>
                      )}
                      {review.status !== 'rejected' && (
                        <Button
                          variant="secondary"
                          disabled={isBusy}
                          onClick={() => { setRejectingId(review.id); setRejectionReason(''); setError(''); }}
                        >
                          Reject
                        </Button>
                      )}
                      <Button
                        variant="secondary"
                        disabled={isBusy}
                        onClick={() => handleDelete(review.id)}
                      >
                        Delete
                      </Button>
                    </div>
                    {review.status === 'rejected' && review.rejection_reason && (
                      <p className="rounded-button border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                        Rejection reason sent to customer: {review.rejection_reason}
                      </p>
                    )}
                    {rejectingId === review.id && (
                      <form onSubmit={(event) => { event.preventDefault(); handleModerate(review.id, 'rejected', rejectionReason); }} className="space-y-3 rounded-button border border-slate-200 bg-slate-50 p-4">
                        <Textarea label="Reason to include in the customer email" rows={3} maxLength={1000} required value={rejectionReason}
                          onChange={(event) => setRejectionReason(event.target.value)} />
                        <div className="flex flex-wrap gap-2">
                          <Button type="submit" disabled={isBusy || rejectionReason.trim().length < 3}>{isBusy ? 'Sending email…' : 'Reject and email customer'}</Button>
                          <Button type="button" variant="secondary" disabled={isBusy} onClick={() => setRejectingId(null)}>Cancel</Button>
                        </div>
                      </form>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
      </div>
    </Section>
  );
}
