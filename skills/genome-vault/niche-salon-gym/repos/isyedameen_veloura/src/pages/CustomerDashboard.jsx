import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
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

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBookings = useCallback(async () => {
    try {
      setError(null);
      const response = await api.get('/bookings/my-bookings');
      setBookings(response.data.data.bookings || []);
    } catch (error) {
      console.error(error);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const firstName = user?.name?.split(' ')[0] || 'there';

  const counts = {
    ALL: bookings.length,
    PENDING: bookings.filter((b) => b.status === 'PENDING').length,
    CONFIRMED: bookings.filter((b) => b.status === 'CONFIRMED').length,
    COMPLETED: bookings.filter((b) => b.status === 'COMPLETED').length,
    CANCELLED: bookings.filter((b) => b.status === 'CANCELLED').length,
  };

  const upcoming = bookings.filter(
    (b) => b.status === 'PENDING' || b.status === 'CONFIRMED'
  );

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-primary mb-1">
          Welcome back, {firstName}
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">
          Here's what's happening with your appointments.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-error bg-error/10 rounded-xl p-4">
          <span className="material-symbols-outlined text-[20px]">error</span>
          <p className="font-body-sm">{error}</p>
          <button onClick={fetchBookings} className="ml-auto text-[12px] font-semibold underline">Retry</button>
        </div>
      )}

      {loading ? (
        <div className="animate-pulse space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => <div key={i} className="h-28 bg-surface-variant rounded-2xl" />)}
          </div>
          <div className="h-32 bg-surface-variant rounded-2xl" />
        </div>
      ) : (
        <>
          {/* Stats Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-surface-container-lowest rounded-2xl p-6 border border-surface-variant shadow-[0_4px_20px_rgba(91,58,94,0.03)] flex flex-col justify-center">
              <p className="font-label-md text-on-surface-variant mb-1 uppercase tracking-wider text-[11px]">Total Bookings</p>
              <p className="font-headline-md text-primary font-bold text-3xl">{counts.ALL}</p>
            </div>
            <div className="bg-surface-container-lowest rounded-2xl p-6 border border-surface-variant shadow-[0_4px_20px_rgba(91,58,94,0.03)] flex flex-col justify-center">
              <p className="font-label-md text-on-surface-variant mb-1 uppercase tracking-wider text-[11px]">Upcoming</p>
              <p className="font-headline-md text-on-surface font-bold text-3xl">
                {counts.PENDING + counts.CONFIRMED}
              </p>
            </div>
            <div className="bg-surface-container-lowest rounded-2xl p-6 border border-surface-variant shadow-[0_4px_20px_rgba(91,58,94,0.03)] flex flex-col justify-center">
              <p className="font-label-md text-on-surface-variant mb-1 uppercase tracking-wider text-[11px]">Completed</p>
              <p className="font-headline-md text-on-surface font-bold text-3xl">{counts.COMPLETED}</p>
            </div>
            <div className="bg-surface-container-lowest rounded-2xl p-6 border border-surface-variant shadow-[0_4px_20px_rgba(91,58,94,0.03)] flex flex-col justify-center">
              <p className="font-label-md text-on-surface-variant mb-1 uppercase tracking-wider text-[11px]">Cancelled</p>
              <p className="font-headline-md text-on-surface font-bold text-3xl">{counts.CANCELLED}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Next Appointment highlight */}
            <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant shadow-[0_4px_20px_rgba(91,58,94,0.03)] p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-headline-md text-on-surface font-semibold">Next Appointment</h2>
                {upcoming.length > 0 && (
                  <Link to="/dashboard/customer/bookings" className="text-primary font-label-md text-[13px] hover:underline">
                    View all
                  </Link>
                )}
              </div>
              
              {upcoming.length > 0 ? (
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary mt-1">
                    <span className="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      calendar_today
                    </span>
                  </div>
                  <div>
                    <StatusBadge status={upcoming[0].status} />
                    <h3 className="font-label-md text-on-surface font-semibold mt-2 text-[15px]">
                      {upcoming[0].salon?.name}
                    </h3>
                    <p className="font-body-sm text-on-surface-variant text-[13px] mt-1">
                      {upcoming[0].service?.name}
                    </p>
                    <p className="font-body-sm text-on-surface font-medium text-[13px] mt-2">
                      {new Date(upcoming[0].startTime).toLocaleString('en-US', {
                        weekday: 'short', month: 'long', day: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <span className="material-symbols-outlined text-4xl text-on-surface-variant/20 mb-2">event_available</span>
                  <p className="font-body-md text-on-surface-variant mb-3">No upcoming appointments.</p>
                  <Link to="/salons" className="bg-primary/10 text-primary font-label-md px-4 py-2 rounded-lg hover:bg-primary/20 transition-colors">
                    Book a Salon
                  </Link>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant shadow-[0_4px_20px_rgba(91,58,94,0.03)] p-6">
              <h2 className="font-headline-md text-on-surface font-semibold mb-6">Quick Links</h2>
              <div className="space-y-3">
                <Link to="/dashboard/customer/bookings" className="flex items-center justify-between p-4 rounded-xl bg-surface-container hover:bg-surface-variant transition-colors group">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors">calendar_month</span>
                    <span className="font-label-md text-on-surface text-[14px]">Manage Bookings</span>
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant text-[18px]">chevron_right</span>
                </Link>
                <Link to="/dashboard/customer/reviews" className="flex items-center justify-between p-4 rounded-xl bg-surface-container hover:bg-surface-variant transition-colors group">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors">rate_review</span>
                    <span className="font-label-md text-on-surface text-[14px]">My Reviews</span>
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant text-[18px]">chevron_right</span>
                </Link>
                <Link to="/dashboard/customer/profile" className="flex items-center justify-between p-4 rounded-xl bg-surface-container hover:bg-surface-variant transition-colors group">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors">person</span>
                    <span className="font-label-md text-on-surface text-[14px]">Edit Profile</span>
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant text-[18px]">chevron_right</span>
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
