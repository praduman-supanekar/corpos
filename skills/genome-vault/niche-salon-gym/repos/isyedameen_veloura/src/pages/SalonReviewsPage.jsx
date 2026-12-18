import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

function SectionError({ message, onRetry }) {
  return (
    <div className="flex items-center gap-2 text-error bg-error/10 rounded-xl p-4">
      <span className="material-symbols-outlined text-[18px]">error</span>
      <p className="font-body-sm text-[13px] flex-1">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="text-[12px] font-semibold underline shrink-0">Retry</button>
      )}
    </div>
  );
}

export default function SalonReviewsPage() {
  const [salon, setSalon] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [avgRatingFromApi, setAvgRatingFromApi] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const salonRes = await api.get('/salons/my-salon');
      const s = salonRes.data.data.salon;
      setSalon(s);

      if (s?.id) {
        const reviewsRes = await api.get(`/reviews/salon/${s.id}`);
        setReviews(reviewsRes.data.data.reviews || []);
        setAvgRatingFromApi(reviewsRes.data.averageRating || null);
      }
    } catch (error) {
      console.error(error);
      setError('Failed to load reviews. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const avgRating = avgRatingFromApi !== null && avgRatingFromApi > 0
    ? avgRatingFromApi.toFixed(1)
    : null;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-on-surface-variant text-[13px] mb-1">
            <Link to="/dashboard/owner" className="hover:text-primary transition-colors">Dashboard</Link>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            <span className="text-on-surface font-semibold">Reviews</span>
          </div>
          <h1 className="font-display-lg text-display-lg-mobile md:text-headline-lg text-on-surface font-bold">
            Customer Reviews
          </h1>
          <p className="font-body-md text-on-surface-variant">
            {salon?.name ?? '…'} · See what customers are saying about your services.
          </p>
        </div>
      </div>

      {error && <SectionError message={error} onRetry={fetchAll} />}

      {!loading && !salon && !error && (
        <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant p-10 text-center">
          <span className="material-symbols-outlined text-5xl text-on-surface-variant/20 mb-3 block">storefront</span>
          <p className="font-body-md text-on-surface-variant">
            You need to create your salon first.{' '}
            <Link to="/dashboard/setup" className="text-primary hover:underline">Set up your salon →</Link>
          </p>
        </div>
      )}

      {loading && (
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-surface-variant rounded-2xl" />
          <div className="grid gap-3">
            {[1, 2, 3].map(i => <div key={i} className="h-24 bg-surface-variant rounded-2xl" />)}
          </div>
        </div>
      )}

      {!loading && salon && (
        <div className="space-y-6">
          {/* Summary Card */}
          <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary shrink-0">
                <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
              </div>
              <div>
                <p className="text-[13px] font-semibold text-on-surface-variant uppercase tracking-wider mb-1">
                  Overall Rating
                </p>
                {avgRating ? (
                  <div className="flex items-end gap-3">
                    <p className="font-display-lg text-4xl text-on-surface font-bold leading-none">{avgRating}</p>
                    <p className="text-[14px] text-on-surface-variant mb-1">
                      out of 5
                    </p>
                  </div>
                ) : (
                  <p className="font-headline-md text-on-surface-variant font-bold text-2xl">—</p>
                )}
              </div>
            </div>
            <div className="md:border-l md:border-surface-variant md:pl-6 text-center md:text-left">
              <p className="text-[13px] font-semibold text-on-surface-variant uppercase tracking-wider mb-1">
                Total Reviews
              </p>
              <p className="font-display-md text-3xl text-on-surface font-bold leading-none">
                {reviews.length}
              </p>
            </div>
          </div>

          {/* Reviews List */}
          <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant overflow-hidden">
            <div className="px-6 py-4 border-b border-surface-variant bg-surface-container/30">
              <h2 className="font-headline-md text-on-surface font-semibold">All Reviews</h2>
            </div>
            
            <div className="p-6">
              {reviews.length === 0 ? (
                <div className="flex flex-col items-center py-12 text-center">
                  <span className="material-symbols-outlined text-5xl text-on-surface-variant/20 mb-3">rate_review</span>
                  <p className="font-body-md text-on-surface font-semibold mb-1">No reviews yet</p>
                  <p className="text-[13px] text-on-surface-variant">
                    When customers leave reviews for their bookings, they will appear here.
                  </p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {reviews.map((review) => {
                    const initials = (review.customer?.name || 'U')
                      .split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
                    
                    return (
                      <div key={review.id} className="p-5 rounded-xl bg-surface border border-surface-variant hover:border-primary/30 transition-colors">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          
                          <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-[14px] shrink-0">
                              {initials}
                            </div>
                            <div>
                              <p className="font-label-md text-on-surface font-semibold text-[15px] mb-1">
                                {review.customer?.name || 'Anonymous Customer'}
                              </p>
                              <div className="flex text-primary mb-2">
                                {Array.from({ length: review.rating }, (_, i) => (
                                  <span key={i} className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                                ))}
                                {Array.from({ length: 5 - review.rating }, (_, i) => (
                                  <span key={i} className="material-symbols-outlined text-[16px] text-on-surface-variant/30">star_outline</span>
                                ))}
                              </div>
                              {review.comment && (
                                <p className="text-[14px] text-on-surface leading-relaxed">{review.comment}</p>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex flex-col items-end shrink-0 text-right">
                            <span className="text-[12px] font-medium text-on-surface-variant bg-surface-variant/50 px-2.5 py-1 rounded-lg">
                              {new Date(review.createdAt).toLocaleDateString('en-US', {
                                month: 'short', day: 'numeric', year: 'numeric'
                              })}
                            </span>
                            {review.booking?.items?.length > 0 && (
                              <p className="text-[11px] text-on-surface-variant mt-2 max-w-[150px] truncate">
                                Service: <span className="font-medium text-on-surface">{review.booking.items?.map(i => i.service?.name).join(', ')}</span>
                              </p>
                            )}
                          </div>
                          
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
