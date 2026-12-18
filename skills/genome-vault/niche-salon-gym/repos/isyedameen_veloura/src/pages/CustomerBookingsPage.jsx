import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

function StatusBadge({ status }) {
  const styles = {
    PENDING:   'bg-amber-500/10 text-amber-600',
    CONFIRMED: 'bg-primary/10 text-primary',
    COMPLETED: 'bg-tertiary/10 text-tertiary',
    CANCELLED: 'bg-error/10 text-error',
  };
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${styles[status] || 'bg-surface-variant text-on-surface-variant'}`}>
      {status}
    </span>
  );
}

function ReviewModal({ booking, onClose, onSubmit, submitting }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-surface rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-5 border-b border-surface-variant flex items-center justify-between">
          <h3 className="font-headline-md text-on-surface font-semibold">Leave a Review</h3>
          <button onClick={onClose} className="text-on-surface-variant hover:text-on-surface transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="p-6 space-y-5">
          <div>
            <p className="font-label-md text-on-surface font-semibold mb-2">How was your experience at {booking.salon?.name}?</p>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`material-symbols-outlined text-[32px] transition-colors ${rating >= star ? 'text-[#F59E0B]' : 'text-surface-variant hover:text-outline'}`}
                  style={rating >= star ? { fontVariationSettings: "'FILL' 1" } : {}}
                >
                  star
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-on-surface font-label-md text-[13px] font-semibold mb-1.5">
              Additional Comments (Optional)
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell us what you liked or what could be improved..."
              className="w-full px-4 py-3 bg-surface-container-lowest border border-outline rounded-xl font-body-md text-[14px] outline-none transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
            />
          </div>
        </div>
        <div className="px-6 py-4 border-t border-surface-variant bg-surface-container-lowest flex justify-end gap-3">
          <button onClick={onClose} disabled={submitting} className="px-4 py-2 font-label-md text-[13px] text-on-surface-variant hover:bg-surface-variant rounded-xl transition-colors">
            Cancel
          </button>
          <button
            onClick={() => onSubmit({ rating, comment, salonId: booking.salon.id, bookingId: booking.id })}
            disabled={submitting}
            className="px-6 py-2 bg-primary text-on-primary font-label-md text-[13px] font-semibold rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Review'}
          </button>
        </div>
      </div>
    </div>
  );
}

function BookingCard({ booking, onCancel, cancelling, onReview }) {
  const canCancel = booking.status === 'PENDING' || booking.status === 'CONFIRMED';
  const hasReviewed = !!booking.review || !!booking.hasReviewed;
  const canReview = booking.status === 'COMPLETED' && !hasReviewed;

  return (
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 p-4 border border-outline-variant rounded-xl bg-surface hover:bg-surface-container transition-colors">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5">
          <StatusBadge status={booking.status} />
        </div>
        <h3 className="font-label-md text-on-surface font-semibold truncate">
          {booking.salon?.name || 'Unknown Salon'}
        </h3>
        <p className="font-body-sm text-on-surface-variant flex items-center gap-1 mt-1.5 mb-3">
          <span className="material-symbols-outlined text-[15px]">schedule</span>
          {new Date(booking.startTime).toLocaleDateString('en-US', {
            weekday: 'short', month: 'short', day: 'numeric',
          })}{' '}
          at{' '}
          {new Date(booking.startTime).toLocaleTimeString('en-US', {
            hour: '2-digit', minute: '2-digit',
          })}
        </p>

        <div className="space-y-2 mb-2 bg-surface-container-lowest p-3 rounded-lg border border-surface-variant/50">
          {booking.items?.map(item => (
            <div key={item.id} className="flex justify-between text-[13px]">
              <div>
                <p className="font-medium text-on-surface">{item.service?.name}</p>
                <p className="text-on-surface-variant text-[11px]">{item.staff ? `with ${item.staff.name}` : 'with Anyone'}</p>
              </div>
              <div className="text-right">
                <p className="font-medium text-primary">₹{item.service?.price}</p>
                <p className="text-on-surface-variant text-[11px]">
                  {new Date(item.startTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} - {new Date(item.endTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
        </div>
        {booking.salon?.address && (
          <p className="text-[12px] text-on-surface-variant/70 mt-0.5 flex items-center gap-1">
            <span className="material-symbols-outlined text-[13px]">location_on</span>
            {booking.salon.address}
          </p>
        )}
      </div>
      <div className="shrink-0 flex flex-col gap-2 self-start sm:self-center">
        {canCancel && (
          <button
            onClick={() => onCancel(booking.id)}
            disabled={cancelling === booking.id}
            className="text-[12px] font-semibold text-error border border-error/30 px-3 py-1.5 rounded-lg hover:bg-error/10 transition-colors disabled:opacity-50"
          >
            {cancelling === booking.id ? 'Cancelling…' : 'Cancel Appointment'}
          </button>
        )}
        {canReview && (
          <button
            onClick={() => onReview(booking)}
            className="text-[12px] font-semibold text-primary border border-primary/30 px-3 py-1.5 rounded-lg hover:bg-primary/10 transition-colors"
          >
            Leave Review
          </button>
        )}
      </div>
    </div>
  );
}

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  const [filter, setFilter] = useState('ALL');

  const [reviewModalOpen, setReviewModalOpen] = useState(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchBookings = useCallback(async () => {
    try {
      setError(null);
      const response = await api.get('/bookings/my-bookings');
      setBookings(response.data.data.bookings);
    } catch (error) {
      console.error(error);
      setError('Failed to load bookings. Please try again.');
      console.error('Failed to fetch bookings', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    setCancelling(bookingId);
    try {
      await api.patch(`/bookings/${bookingId}/cancel`);
      setBookings((prev) =>
        prev.map((b) => b.id === bookingId ? { ...b, status: 'CANCELLED' } : b)
      );
    } catch (error) {
      console.error(error);
      alert(err.response?.data?.message || 'Failed to cancel booking.');
    } finally {
      setCancelling(null);
    }
  };

  const handleReviewSubmit = async (data) => {
    setSubmittingReview(true);
    try {
      await api.post('/reviews', data);
      alert('Review submitted successfully!');
      // Mark as reviewed in UI to hide the button
      setBookings(prev => prev.map(b => b.id === data.bookingId ? { ...b, hasReviewed: true } : b));
      setReviewModalOpen(null);
    } catch (error) {
      console.error(error);
      alert(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const counts = {
    ALL: bookings.length,
    PENDING: bookings.filter((b) => b.status === 'PENDING').length,
    CONFIRMED: bookings.filter((b) => b.status === 'CONFIRMED').length,
    COMPLETED: bookings.filter((b) => b.status === 'COMPLETED').length,
    CANCELLED: bookings.filter((b) => b.status === 'CANCELLED').length,
  };

  const filtered = filter === 'ALL' ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div className="space-y-6">
      {reviewModalOpen && (
        <ReviewModal
          booking={reviewModalOpen}
          onClose={() => setReviewModalOpen(null)}
          onSubmit={handleReviewSubmit}
          submitting={submittingReview}
        />
      )}

      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-on-surface-variant text-[13px] mb-1">
            <Link to="/dashboard/customer" className="hover:text-primary transition-colors">Dashboard</Link>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            <span className="text-on-surface font-semibold">My Bookings</span>
          </div>
          <h1 className="font-display-lg text-display-lg-mobile md:text-headline-lg text-on-surface font-bold">
            My Bookings
          </h1>
          <p className="font-body-md text-on-surface-variant">
            View your upcoming appointments and past history.
          </p>
        </div>
        <Link to="/salons" className="shrink-0 flex items-center gap-2 bg-primary text-on-primary font-label-md text-[13px] font-semibold px-5 py-2.5 rounded-xl hover:bg-primary/90 transition-colors">
          <span className="material-symbols-outlined text-[18px]">add</span>
          Book New
        </Link>
      </div>

      <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant overflow-hidden">
        {/* Header + tabs */}
        <div className="px-6 pt-5 pb-0 border-b border-surface-variant bg-surface-container/30">
          <div className="flex gap-1 overflow-x-auto pb-0">
            {['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`shrink-0 px-4 py-3 text-[13px] font-semibold transition-colors border-b-2 -mb-px ${
                  filter === tab
                    ? 'border-primary text-primary bg-surface'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface hover:bg-surface/50'
                }`}
              >
                {tab === 'ALL' ? 'All' : tab.charAt(0) + tab.slice(1).toLowerCase()}
                <span className="ml-1.5 text-[11px] opacity-70 bg-surface-variant px-1.5 py-0.5 rounded-full">{counts[tab]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-3">
          {error && (
            <div className="flex items-center gap-2 text-error bg-error/10 rounded-xl p-4">
              <span className="material-symbols-outlined text-[20px]">error</span>
              <p className="font-body-sm">{error}</p>
              <button
                onClick={fetchBookings}
                className="ml-auto text-[12px] font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="animate-pulse space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 bg-surface-variant rounded-xl" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <span className="material-symbols-outlined text-5xl text-on-surface-variant/20 mb-3">
                calendar_today
              </span>
              <p className="font-body-md text-on-surface-variant mb-1">
                {filter === 'ALL' ? 'No bookings yet.' : `No ${filter.toLowerCase()} bookings.`}
              </p>
              {filter === 'ALL' && (
                <Link
                  to="/salons"
                  className="mt-3 text-primary font-label-md text-[13px] hover:underline"
                >
                  Browse salons and book your first appointment →
                </Link>
              )}
            </div>
          ) : (
            filtered.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                onCancel={handleCancel}
                cancelling={cancelling}
                onReview={setReviewModalOpen}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
