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

export default function SalonBookingsPage() {
  const [salon, setSalon] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [updatingBooking, setUpdatingBooking] = useState(null);
  const [bookingFilter, setBookingFilter] = useState('ALL');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const salonRes = await api.get('/salons/my-salon');
      const s = salonRes.data.data.salon;
      setSalon(s);

      if (s?.id) {
        const bookingsRes = await api.get(`/bookings/salon/${s.id}`);
        setBookings(bookingsRes.data.data.bookings);
      }
    } catch (error) {
      console.error(error);
      setError('Failed to load bookings. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleUpdateStatus = async (bookingId, newStatus) => {
    setUpdatingBooking(bookingId);
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status: newStatus });
      setBookings((prev) =>
        prev.map((b) => b.id === bookingId ? { ...b, status: newStatus } : b)
      );
    } catch (error) {
      console.error(error);
      alert(err.response?.data?.message || 'Failed to update booking status.');
    } finally {
      setUpdatingBooking(null);
    }
  };

  const bookingCounts = {
    ALL: bookings.length,
    PENDING: bookings.filter((b) => b.status === 'PENDING').length,
    CONFIRMED: bookings.filter((b) => b.status === 'CONFIRMED').length,
    COMPLETED: bookings.filter((b) => b.status === 'COMPLETED').length,
    CANCELLED: bookings.filter((b) => b.status === 'CANCELLED').length,
  };

  const filteredBookings =
    bookingFilter === 'ALL' ? bookings : bookings.filter((b) => b.status === bookingFilter);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-on-surface-variant text-[13px] mb-1">
            <Link to="/dashboard/owner" className="hover:text-primary transition-colors">Dashboard</Link>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            <span className="text-on-surface font-semibold">Bookings</span>
          </div>
          <h1 className="font-display-lg text-display-lg-mobile md:text-headline-lg text-on-surface font-bold">
            Bookings
          </h1>
          <p className="font-body-md text-on-surface-variant">
            {salon?.name ?? '…'} · Manage your upcoming and past appointments.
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
          <div className="flex gap-2 mb-4">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-8 w-20 bg-surface-variant rounded-lg" />)}
          </div>
          {[1, 2, 3, 4].map(i => <div key={i} className="h-24 bg-surface-variant rounded-2xl" />)}
        </div>
      )}

      {!loading && salon && (
        <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant overflow-hidden">
          {/* Tabs */}
          <div className="px-6 pt-5 bg-surface-container/30">
            <div className="flex gap-2 overflow-x-auto border-b border-surface-variant pb-0 hide-scrollbar">
              {['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setBookingFilter(tab)}
                  className={`shrink-0 px-4 py-3 text-[12px] font-semibold rounded-t-xl transition-colors border-b-2 -mb-px ${
                    bookingFilter === tab
                      ? 'border-primary text-primary bg-primary/5'
                      : 'border-transparent text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/50'
                  }`}
                >
                  {tab === 'ALL' ? 'All Bookings' : tab.charAt(0) + tab.slice(1).toLowerCase()}
                  <span className={`ml-1.5 px-1.5 py-0.5 rounded-md text-[10px] ${bookingFilter === tab ? 'bg-primary/10 text-primary' : 'bg-surface-variant text-on-surface-variant'}`}>
                    {bookingCounts[tab]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 space-y-3">
            {filteredBookings.length === 0 ? (
              <div className="flex flex-col items-center py-16 text-center">
                <span className="material-symbols-outlined text-5xl text-on-surface-variant/20 mb-3">calendar_month</span>
                <p className="font-body-md text-on-surface font-semibold mb-1">
                  {bookingFilter === 'ALL' ? 'No bookings yet' : `No ${bookingFilter.toLowerCase()} bookings`}
                </p>
                <p className="text-[13px] text-on-surface-variant">
                  {bookingFilter === 'ALL' 
                    ? 'When customers book your services, they will appear here.'
                    : `You don't have any bookings in the ${bookingFilter.toLowerCase()} status.`}
                </p>
              </div>
            ) : (
              <div className="grid gap-3">
                {filteredBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 border border-surface-variant rounded-xl bg-surface hover:bg-surface-container transition-colors"
                  >
                    <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                      
                      {/* Customer Info */}
                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          <StatusBadge status={booking.status} />
                        </div>
                        <h3 className="font-label-md text-on-surface font-semibold text-[14px]">
                          {booking.customer?.name || 'Unknown Customer'}
                        </h3>
                        {booking.customer?.email && (
                          <p className="text-[12px] text-on-surface-variant/70 mt-0.5 truncate">{booking.customer.email}</p>
                        )}
                      </div>

                      {/* Service Details */}
                      <div className="col-span-2 sm:col-span-1 space-y-2">
                        {booking.items?.map(item => (
                          <div key={item.id} className="text-[13px] bg-surface-container-lowest p-2 rounded-lg border border-surface-variant/50">
                            <div className="flex justify-between font-semibold text-on-surface mb-0.5">
                              <span>{item.service?.name}</span>
                              <span className="text-primary">₹{item.service?.price}</span>
                            </div>
                            <div className="flex justify-between text-[11px] text-on-surface-variant">
                              <span>{item.staff ? `with ${item.staff.name}` : 'with Anyone'}</span>
                              <span>
                                {new Date(item.startTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} - {new Date(item.endTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Date & Time */}
                      <div className="flex md:flex-col items-center md:items-start gap-2 md:gap-0">
                        <span className="material-symbols-outlined text-[16px] text-on-surface-variant md:hidden">schedule</span>
                        <p className="text-[13px] text-on-surface font-medium">
                          {new Date(booking.startTime).toLocaleDateString('en-US', {
                            weekday: 'short', month: 'short', day: 'numeric',
                          })}
                        </p>
                        <p className="text-[12px] text-on-surface-variant md:mt-0.5">
                          {new Date(booking.startTime).toLocaleTimeString('en-US', {
                            hour: '2-digit', minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 shrink-0 md:border-l md:border-surface-variant md:pl-6 md:ml-2">
                      {booking.status === 'PENDING' && (
                        <>
                          <button
                            onClick={() => handleUpdateStatus(booking.id, 'CONFIRMED')}
                            disabled={updatingBooking === booking.id}
                            className="text-[12px] font-semibold text-primary border border-primary/30 px-4 py-2 rounded-xl hover:bg-primary/10 transition-colors disabled:opacity-50"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(booking.id, 'CANCELLED')}
                            disabled={updatingBooking === booking.id}
                            className="text-[12px] font-semibold text-error border border-error/30 px-4 py-2 rounded-xl hover:bg-error/10 transition-colors disabled:opacity-50"
                          >
                            Decline
                          </button>
                        </>
                      )}
                      {booking.status === 'CONFIRMED' && (
                        <button
                          onClick={() => handleUpdateStatus(booking.id, 'COMPLETED')}
                          disabled={updatingBooking === booking.id}
                          className="shrink-0 text-[12px] font-semibold text-tertiary border border-tertiary/30 px-4 py-2 rounded-xl hover:bg-tertiary/10 transition-colors disabled:opacity-50"
                        >
                          Mark Complete
                        </button>
                      )}
                      {(booking.status === 'COMPLETED' || booking.status === 'CANCELLED') && (
                        <div className="text-[12px] text-on-surface-variant/50 px-4 py-2 bg-surface-variant/30 rounded-xl cursor-default">
                          No actions available
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
