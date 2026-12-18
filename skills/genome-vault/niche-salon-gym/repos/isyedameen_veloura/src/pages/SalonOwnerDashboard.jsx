import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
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

function SectionError({ message, onRetry }) {
  return (
    <div className="flex items-center gap-2 text-error bg-error/10 rounded-xl p-3">
      <span className="material-symbols-outlined text-[18px]">error</span>
      <p className="font-body-sm text-[13px] flex-1">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="text-[12px] font-semibold underline shrink-0">
          Retry
        </button>
      )}
    </div>
  );
}

function SectionSkeleton({ rows = 3, height = 'h-16' }) {
  return (
    <div className="animate-pulse space-y-3">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={`${height} bg-surface-variant rounded-xl`} />
      ))}
    </div>
  );
}

export default function SalonOwnerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const firstName = user?.name?.split(' ')[0] || 'there';

  // ── State ──────────────────────────────────────────────────────────────────
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const [salon, setSalon] = useState(null);
  const [salonLoading, setSalonLoading] = useState(true);
  const [salonError, setSalonError] = useState(null);

  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState(null);

  const [staff, setStaff] = useState([]);
  const [staffLoading, setStaffLoading] = useState(false);
  const [staffError, setStaffError] = useState(null);

  const [reviews, setReviews] = useState([]);
  const [avgRatingFromApi, setAvgRatingFromApi] = useState(null);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState(null);

  const [monthlyStats, setMonthlyStats] = useState(null);
  const [monthlyStatsLoading, setMonthlyStatsLoading] = useState(false);

  // ── Fetch my salon ─────────────────────────────────────────────────────────
  const fetchSalon = useCallback(async () => {
    setSalonLoading(true);
    setSalonError(null);
    try {
      const res = await api.get('/salons/my-salon');
      setSalon(res.data.data.salon);
    } catch (error) {
      console.error(error);
      setSalonError('Could not load your salon. Please try again.');
    } finally {
      setSalonLoading(false);
    }
  }, []);

  // ── Fetch monthly analytics ────────────────────────────────────────────────
  const fetchMonthlyAnalytics = useCallback(async (salonId) => {
    setMonthlyStatsLoading(true);
    try {
      const [year, month] = selectedMonth ? selectedMonth.split('-') : ['', ''];
      const res = await api.get(`/analytics/salon/${salonId}/monthly?month=${month}&year=${year}`);
      setMonthlyStats(res.data.data);
    } catch (error) {
      console.error('Failed to load monthly analytics', error);
    } finally {
      setMonthlyStatsLoading(false);
    }
  }, [selectedMonth]);

  // ── Fetch bookings (needs salonId) ─────────────────────────────────────────
  const fetchBookings = useCallback(async (salonId) => {
    setBookingsLoading(true);
    setBookingsError(null);
    try {
      const res = await api.get(`/bookings/salon/${salonId}`);
      setBookings(res.data.data.bookings);
    } catch (error) {
      console.error(error);
      setBookingsError('Could not load bookings.');
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  // ── Fetch staff ────────────────────────────────────────────────────────────
  const fetchStaff = useCallback(async (salonId) => {
    setStaffLoading(true);
    setStaffError(null);
    try {
      const res = await api.get(`/staff/salon/${salonId}`);
      setStaff(res.data.data.staff || []);
    } catch (error) {
      console.error(error);
      setStaffError('Could not load staff.');
    } finally {
      setStaffLoading(false);
    }
  }, []);

  // ── Fetch reviews ──────────────────────────────────────────────────────────
  const fetchReviews = useCallback(async (salonId) => {
    setReviewsLoading(true);
    setReviewsError(null);
    try {
      const res = await api.get(`/reviews/salon/${salonId}`);
      setReviews(res.data.data.reviews || []);
      setAvgRatingFromApi(res.data.averageRating || null);
    } catch (error) {
      console.error(error);
      setReviewsError('Could not load reviews.');
    } finally {
      setReviewsLoading(false);
    }
  }, []);

  // ── Bootstrap: fetch salon first, then cascade ─────────────────────────────
  useEffect(() => {
    fetchSalon();
  }, [fetchSalon]);

  useEffect(() => {
    if (salon?.id) {
      fetchBookings(salon.id);
      fetchStaff(salon.id);
      fetchReviews(salon.id);
    }
  }, [salon?.id, fetchBookings, fetchStaff, fetchReviews]);

  useEffect(() => {
    if (salon?.id) {
      fetchMonthlyAnalytics(salon.id);
    }
  }, [salon?.id, fetchMonthlyAnalytics]);

  // ── Derived stats from real data ───────────────────────────────────────────
  const todayStr = new Date().toDateString();
  const todayBookings = bookings.filter(
    (b) => new Date(b.startTime).toDateString() === todayStr
  );
  const pendingCount = bookings.filter((b) => b.status === 'PENDING').length;
  // Use backend-computed average rating (more accurate)
  const avgRating = avgRatingFromApi !== null && avgRatingFromApi > 0
    ? avgRatingFromApi.toFixed(1)
    : null;

  // ── Render ─────────────────────────────────────────────────────────────────
  if (salonLoading) {
    return (
      <div className="space-y-8">
        <div className="h-10 w-64 bg-surface-variant rounded-xl animate-pulse" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <div key={i} className="h-28 bg-surface-variant rounded-2xl animate-pulse" />)}
        </div>
      </div>
    );
  }

  // ── No salon yet → redirect to setup ─────────────────────────────────────
  if (!salon && !salonLoading) {
    if (salonError) {
      return (
        <div className="space-y-4">
          <div>
            <h1 className="font-display-lg text-display-lg-mobile text-on-surface mb-1">
              Welcome, {firstName}
            </h1>
            <p className="font-body-md text-on-surface-variant">We couldn't load your salon data.</p>
          </div>
          <SectionError message={salonError} onRetry={fetchSalon} />
        </div>
      );
    }
    // No error, no salon → navigate to setup
    navigate('/dashboard/setup', { replace: true });
    return (
      <div className="flex items-center gap-3 text-on-surface-variant py-12">
        <span className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        <span className="font-body-md">Redirecting to salon setup…</span>
      </div>
    );
  }


  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-1">
            {salon.name}
          </h1>
          <p className="font-body-md text-on-surface-variant flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px]">location_on</span>
            {salon.address}, {salon.city}, {salon.state}
            {salon.phone && (
              <>
                <span className="mx-1 opacity-30">·</span>
                <span className="material-symbols-outlined text-[16px]">call</span>
                {salon.phone}
              </>
            )}
          </p>
          {salon.description && (
            <p className="font-body-sm text-on-surface-variant/70 mt-1 max-w-lg">
              {salon.description}
            </p>
          )}
        </div>
        
        <div className="flex items-center gap-2 bg-surface-container-lowest border border-surface-variant rounded-xl p-2 shadow-[0_4px_20px_rgba(91,58,94,0.05)] shrink-0 self-start md:self-auto">
          <span className="material-symbols-outlined text-on-surface-variant ml-2">calendar_month</span>
          <input 
            type="month" 
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-transparent border-none text-on-surface font-label-md focus:ring-0 cursor-pointer outline-none"
          />
        </div>
      </div>

      {/* KPI Row — real data */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-surface-container-lowest rounded-2xl p-5 border border-surface-variant">
          <p className="font-label-sm text-on-surface-variant mb-1">
            {selectedMonth ? 'Monthly Revenue' : 'Lifetime Revenue'}
          </p>
          {monthlyStatsLoading ? (
            <div className="h-8 w-20 bg-surface-variant rounded animate-pulse my-1" />
          ) : (
            <p className="font-headline-md text-emerald-600 font-bold text-2xl">
              ₹{monthlyStats?.revenue?.toFixed(2) ?? '0.00'}
            </p>
          )}
          <p className="text-[12px] text-on-surface-variant/70 mt-1">
            {selectedMonth ? 'for selected month' : 'all time'}
          </p>
        </div>
        <div className="bg-surface-container-lowest rounded-2xl p-5 border border-surface-variant">
          <p className="font-label-sm text-on-surface-variant mb-1">Today's Bookings</p>
          <p className="font-headline-md text-primary font-bold text-2xl">{todayBookings.length}</p>
          {pendingCount > 0 && (
            <p className="text-[12px] text-amber-600 mt-1">{pendingCount} pending confirmation</p>
          )}
        </div>
        <div className="bg-surface-container-lowest rounded-2xl p-5 border border-surface-variant">
          <p className="font-label-sm text-on-surface-variant mb-1">Total Bookings</p>
          <p className="font-headline-md text-on-surface font-bold text-2xl">{bookings.length}</p>
          <p className="text-[12px] text-on-surface-variant/70 mt-1">all time</p>
        </div>
        <div className="bg-surface-container-lowest rounded-2xl p-5 border border-surface-variant">
          <p className="font-label-sm text-on-surface-variant mb-1">Average Rating</p>
          {avgRating ? (
            <div className="flex items-end gap-2">
              <p className="font-headline-md text-on-surface font-bold text-2xl">{avgRating}</p>
              <div className="flex text-primary mb-0.5">
                {Array.from({ length: Math.round(Number(avgRating)) }, (_, i) => (
                  <span key={i} className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                ))}
              </div>
            </div>
          ) : (
            <p className="font-headline-md text-on-surface-variant font-bold text-2xl">—</p>
          )}
          <p className="text-[12px] text-on-surface-variant/70 mt-1">
            {reviews.length} review{reviews.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="bg-surface-container-lowest rounded-2xl p-5 border border-surface-variant">
          <p className="font-label-sm text-on-surface-variant mb-1">Services</p>
          <p className="font-headline-md text-on-surface font-bold text-2xl">
            {salon.services?.length ?? '—'}
          </p>
          <p className="text-[12px] text-on-surface-variant/70 mt-1">
            {staff.length} staff member{staff.length !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* ── Bookings ── */}
        <div className="lg:col-span-8 bg-surface-container-lowest rounded-2xl border border-surface-variant overflow-hidden">
          <div className="px-6 pt-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-headline-md text-on-surface font-semibold">Today's Schedule</h2>
              <Link to="/dashboard/owner/bookings" className="text-[12px] font-semibold text-primary hover:underline">
                View All {bookings.length} Bookings →
              </Link>
            </div>
          </div>

          <div className="p-6 space-y-3">
            {bookingsError && <SectionError message={bookingsError} onRetry={() => fetchBookings(salon.id)} />}
            {bookingsLoading ? (
              <SectionSkeleton rows={4} />
            ) : todayBookings.length === 0 ? (
              <div className="flex flex-col items-center py-10 text-center">
                <span className="material-symbols-outlined text-4xl text-on-surface-variant/20 mb-2">calendar_month</span>
                <p className="font-body-sm text-on-surface-variant">
                  No bookings scheduled for today.
                </p>
              </div>
            ) : (
              todayBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 p-4 border border-outline-variant rounded-xl bg-surface hover:bg-surface-container transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <StatusBadge status={booking.status} />
                      {booking.items?.some(i => i.staff?.name) && (
                        <span className="text-[11px] text-on-surface-variant">
                          {Array.from(new Set(booking.items.map(i => i.staff?.name).filter(Boolean))).join(', ')}
                        </span>
                      )}
                    </div>
                    <h3 className="font-label-md text-on-surface font-semibold">
                      {booking.customer?.name || 'Unknown Customer'}
                    </h3>
                    <p className="text-[13px] text-on-surface-variant">
                      {booking.items?.map(i => i.service?.name).join(', ') || 'Unknown Service'}
                      {booking.items?.length > 0 && ` · ₹${booking.items.reduce((sum, i) => sum + (i.service?.price || 0), 0)}`}
                      {booking.items?.length > 0 && ` · ${booking.items.reduce((sum, i) => sum + (i.service?.duration || 0), 0)} min`}
                    </p>
                    <p className="text-[12px] text-on-surface-variant flex items-center gap-1 mt-1">
                      <span className="material-symbols-outlined text-[14px]">schedule</span>
                      {new Date(booking.startTime).toLocaleDateString('en-US', {
                        weekday: 'short', month: 'short', day: 'numeric',
                      })}{' '}
                      at{' '}
                      {new Date(booking.startTime).toLocaleTimeString('en-US', {
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </p>
                    {booking.customer?.email && (
                      <p className="text-[11px] text-on-surface-variant/60 mt-0.5">{booking.customer.email}</p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right column: Staff + Reviews */}
        <div className="lg:col-span-4 space-y-6">

          {/* Staff */}
          <div className="bg-surface-container-lowest rounded-2xl p-5 border border-surface-variant">
            <h2 className="font-headline-md text-on-surface font-semibold mb-4">Staff</h2>
            {staffError && <SectionError message={staffError} onRetry={() => fetchStaff(salon.id)} />}
            {staffLoading ? (
              <SectionSkeleton rows={3} height="h-14" />
            ) : staff.length === 0 ? (
              <div className="flex flex-col items-center py-6 text-center">
                <span className="material-symbols-outlined text-4xl text-on-surface-variant/20 mb-2">people</span>
                <p className="font-body-sm text-on-surface-variant text-[13px]">No staff added yet.</p>
                <p className="text-[11px] text-on-surface-variant/50 mt-1">Use POST /api/staff to add staff members.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {staff.map((member) => {
                  const initials = member.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <div key={member.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-surface-variant transition-colors">
                      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                        {initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-label-md text-on-surface text-[13px] font-semibold truncate">{member.name}</p>
                        {member.title && (
                          <p className="text-[11px] text-on-surface-variant truncate">{member.title}</p>
                        )}
                      </div>
                      {member.services?.length > 0 && (
                        <span className="text-[10px] text-on-surface-variant/60 shrink-0">
                          {member.services.length} service{member.services.length !== 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Services */}
          <div className="bg-surface-container-lowest rounded-2xl p-5 border border-surface-variant">
            <h2 className="font-headline-md text-on-surface font-semibold mb-4">Services</h2>
            {!salon.services || salon.services.length === 0 ? (
              <div className="flex flex-col items-center py-6 text-center">
                <span className="material-symbols-outlined text-4xl text-on-surface-variant/20 mb-2">content_cut</span>
                <p className="font-body-sm text-on-surface-variant text-[13px]">No services added yet.</p>
                <p className="text-[11px] text-on-surface-variant/50 mt-1">Use POST /api/services to add services.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {salon.services.map((svc) => (
                  <div key={svc.id} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-variant transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="font-label-md text-on-surface text-[13px] font-semibold truncate">{svc.name}</p>
                      {svc.category?.name && (
                        <p className="text-[11px] text-on-surface-variant">{svc.category.name} · {svc.duration} min</p>
                      )}
                    </div>
                    <span className="font-semibold text-primary text-[13px] shrink-0 ml-2">₹{svc.price}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reviews */}
          <div className="bg-surface-container-lowest rounded-2xl p-5 border border-surface-variant">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-headline-md text-on-surface font-semibold">Recent Reviews</h2>
              {reviews.length > 0 && (
                <Link to="/dashboard/owner/reviews" className="text-[12px] font-semibold text-primary hover:underline">
                  View All {reviews.length} →
                </Link>
              )}
            </div>
            {reviewsError && <SectionError message={reviewsError} onRetry={() => fetchReviews(salon.id)} />}
            {reviewsLoading ? (
              <SectionSkeleton rows={2} height="h-20" />
            ) : reviews.length === 0 ? (
              <div className="flex flex-col items-center py-6 text-center">
                <span className="material-symbols-outlined text-4xl text-on-surface-variant/20 mb-2">star</span>
                <p className="font-body-sm text-on-surface-variant text-[13px]">No reviews yet.</p>
                <p className="text-[11px] text-on-surface-variant/50 mt-1">Reviews appear once customers submit them.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {reviews.slice(0, 3).map((review) => {
                  const initials = (review.customer?.name || 'U')
                    .split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
                  return (
                    <div key={review.id} className="p-3 rounded-xl bg-surface-container-low border border-surface-variant">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-[11px] shrink-0">
                            {initials}
                          </div>
                          <div>
                            <p className="font-label-sm text-on-surface text-[12px] font-semibold">
                              {review.customer?.name || 'Anonymous'}
                            </p>
                            <div className="flex text-primary">
                              {Array.from({ length: review.rating }, (_, i) => (
                                <span key={i} className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                              ))}
                              {Array.from({ length: 5 - review.rating }, (_, i) => (
                                <span key={i} className="material-symbols-outlined text-[12px] text-on-surface-variant/30">star_outline</span>
                              ))}
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] text-on-surface-variant/50 shrink-0">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      {review.comment && (
                        <p className="text-[12px] text-on-surface line-clamp-3 mt-1">{review.comment}</p>
                      )}
                      {review.booking?.items?.length > 0 && (
                        <p className="text-[10px] text-on-surface-variant/50 mt-1">
                          Service: {review.booking.items?.map(i => i.service?.name).join(', ')}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
