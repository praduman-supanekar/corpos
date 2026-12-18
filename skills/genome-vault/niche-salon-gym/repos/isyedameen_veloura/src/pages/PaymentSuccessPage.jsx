import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const orderId = searchParams.get('order_id');
  const bookingId = searchParams.get('booking_id');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    const verifyPayment = async () => {
      if (!orderId || !bookingId) {
        setError('Invalid payment verification parameters.');
        setLoading(false);
        return;
      }

      try {
        const res = await api.post('/payments/verify', { order_id: orderId, booking_id: bookingId });
        setBooking(res.data.data.booking);
        // Let's fetch the full booking details to show salon name and services
        const myBookingsRes = await api.get('/bookings/my-bookings');
        const fullBooking = myBookingsRes.data.data.bookings.find(b => b.id === bookingId);
        if (fullBooking) {
          setBooking(fullBooking);
        }
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || 'Payment verification failed. Please contact support if your amount was deducted.');
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [orderId, bookingId]);

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
        <p className="font-body-md text-on-surface-variant animate-pulse">Verifying your payment securely...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto mt-20 p-8 bg-surface-container rounded-3xl text-center">
        <span className="material-symbols-outlined text-error text-5xl mb-4">error</span>
        <h2 className="font-headline-md mb-2">Payment Verification Failed</h2>
        <p className="text-on-surface-variant font-body-md mb-6">{error}</p>
        <button onClick={() => navigate('/dashboard/customer/bookings')} className="bg-primary text-on-primary px-6 py-3 rounded-xl font-label-md hover:bg-primary/90 transition-all">
          View My Bookings
        </button>
      </div>
    );
  }

  const totalAmount = booking?.items?.reduce((sum, item) => sum + (item.service?.price || 0), 0) || 0;
  const dateStr = booking?.date ? new Date(booking.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '';
  const timeStr = booking?.startTime ? new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

  return (
    <div className="max-w-2xl mx-auto py-12 px-4 animate-fade-in">
      <div className="bg-surface-container/60 backdrop-blur-xl border border-outline-variant/30 rounded-3xl p-8 shadow-[0_8px_30px_rgba(91,58,94,0.12)] text-center">
        
        <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="material-symbols-outlined text-green-500 text-5xl">check_circle</span>
        </div>
        
        <h1 className="font-headline-lg text-on-surface mb-2">Payment Successful!</h1>
        <p className="text-on-surface-variant font-body-md mb-8">Your booking has been confirmed and paid via Cashfree.</p>

        <div className="bg-surface rounded-2xl p-6 mb-8 text-left border border-outline-variant/20 inline-block w-full max-w-md">
          <h3 className="font-label-lg text-on-surface mb-4 border-b border-outline-variant/20 pb-2">Booking Details</h3>
          
          <div className="space-y-3 font-body-md text-on-surface-variant">
            <div className="flex justify-between">
              <span>Booking ID</span>
              <span className="font-medium text-on-surface uppercase text-sm">{booking?.id?.substring(0, 8)}</span>
            </div>
            <div className="flex justify-between">
              <span>Salon</span>
              <span className="font-medium text-on-surface">{booking?.salon?.name}</span>
            </div>
            <div className="flex justify-between">
              <span>Date</span>
              <span className="font-medium text-on-surface">{dateStr}</span>
            </div>
            <div className="flex justify-between">
              <span>Time</span>
              <span className="font-medium text-on-surface">{timeStr}</span>
            </div>
            <div className="flex justify-between mt-4 pt-4 border-t border-outline-variant/20 font-label-lg text-primary">
              <span>Amount Paid</span>
              <span>₹{totalAmount}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Payment Method</span>
              <span className="font-medium text-on-surface">Cashfree</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4 justify-center">
          <button 
            onClick={() => navigate('/dashboard/customer/bookings')}
            className="bg-primary text-on-primary font-label-md px-8 py-3 rounded-xl shadow-[0_4_20px_rgba(150,64,110,0.3)] hover:bg-primary/90 active:scale-[0.98] transition-all"
          >
            View My Bookings
          </button>
          <button 
            onClick={() => navigate('/')}
            className="bg-surface-variant text-on-surface font-label-md px-8 py-3 rounded-xl hover:bg-surface-variant/80 active:scale-[0.98] transition-all"
          >
            Back to Home
          </button>
        </div>

      </div>
    </div>
  );
}
