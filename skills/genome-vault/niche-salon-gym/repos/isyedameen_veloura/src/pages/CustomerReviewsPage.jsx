import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

function ReviewCard({ review, onDelete, deleting }) {
  const stars = Array.from({ length: 5 }, (_, i) => i < review.rating);
  
  return (
    <div className="flex flex-col p-5 border border-outline-variant rounded-xl bg-surface hover:bg-surface-container transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-label-md text-on-surface font-semibold mb-1">
            {review.salon?.name || 'Unknown Salon'}
          </h3>
          <p className="text-[12px] text-on-surface-variant flex items-center gap-1 mb-2">
            <span className="material-symbols-outlined text-[14px]">content_cut</span>
            {review.booking?.items?.map(i => i.service?.name).join(', ') || 'General Review'}
          </p>
          <div className="flex items-center gap-0.5">
            {stars.map((filled, i) => (
              <span 
                key={i} 
                className={`material-symbols-outlined text-[16px] ${filled ? 'text-[#F59E0B]' : 'text-outline-variant'}`}
                style={filled ? { fontVariationSettings: "'FILL' 1" } : {}}
              >
                star
              </span>
            ))}
          </div>
        </div>
        <button
          onClick={() => onDelete(review.id)}
          disabled={deleting === review.id}
          className="shrink-0 text-[12px] font-semibold text-error/70 hover:text-error hover:bg-error/10 px-2 py-1.5 rounded-lg transition-colors disabled:opacity-50"
        >
          {deleting === review.id ? 'Deleting...' : 'Delete'}
        </button>
      </div>
      <p className="font-body-md text-[14px] text-on-surface-variant italic mb-3 flex-grow">
        "{review.comment || 'No comment provided.'}"
      </p>
      <p className="text-[11px] text-on-surface-variant/70 mt-auto pt-3 border-t border-outline-variant/30">
        Posted on {new Date(review.createdAt).toLocaleDateString('en-US', {
          year: 'numeric', month: 'short', day: 'numeric'
        })}
      </p>
    </div>
  );
}

export default function CustomerReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const fetchReviews = useCallback(async () => {
    try {
      setError(null);
      const res = await api.get('/reviews/my-reviews');
      setReviews(res.data.data.reviews || []);
    } catch (error) {
      console.error(error);
      setError('Failed to load your reviews.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;
    
    setDeleting(id);
    try {
      await api.delete(`/reviews/${id}`);
      setReviews(prev => prev.filter(r => r.id !== id));
    } catch (error) {
      console.error(error);
      alert('Failed to delete review.');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-on-surface-variant text-[13px] mb-1">
            <Link to="/dashboard/customer" className="hover:text-primary transition-colors">Dashboard</Link>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            <span className="text-on-surface font-semibold">My Reviews</span>
          </div>
          <h1 className="font-display-lg text-display-lg-mobile md:text-headline-lg text-on-surface font-bold">
            My Reviews
          </h1>
          <p className="font-body-md text-on-surface-variant">
            Manage the feedback you've left for salons.
          </p>
        </div>
      </div>

      <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant overflow-hidden">
        <div className="p-6">
          {error && (
            <div className="flex items-center gap-2 text-error bg-error/10 rounded-xl p-4 mb-4">
              <span className="material-symbols-outlined text-[20px]">error</span>
              <p className="font-body-sm flex-1">{error}</p>
              <button onClick={fetchReviews} className="text-[12px] font-semibold underline">Retry</button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map(i => <div key={i} className="h-40 bg-surface-variant rounded-xl animate-pulse" />)}
            </div>
          ) : reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <span className="material-symbols-outlined text-5xl text-on-surface-variant/20 mb-3">
                rate_review
              </span>
              <p className="font-body-md text-on-surface-variant mb-2">
                You haven't reviewed any salons yet.
              </p>
              <Link to="/dashboard/customer" className="text-primary font-label-md text-[13px] hover:underline">
                View your completed bookings to leave a review →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {reviews.map(review => (
                <ReviewCard 
                  key={review.id} 
                  review={review} 
                  onDelete={handleDelete} 
                  deleting={deleting} 
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
