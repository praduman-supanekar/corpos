import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { load } from '@cashfreepayments/cashfree-js';
import api from '../api/axios';

export default function PaymentPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [paying, setPaying] = useState(false);
  const [cashfree, setCashfree] = useState(null);

  useEffect(() => {
    // Initialize Cashfree SDK
    const initCashfree = async () => {
      // In a real app, mode should be 'sandbox' or 'production' based on env
      const cf = await load({ mode: 'sandbox' });
      setCashfree(cf);
    };
    initCashfree();
  }, []);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        // Find the booking details from the customer's list
        // Alternatively, you can create a specific GET /bookings/:id endpoint
        const bookingsRes = await api.get('/bookings/my-bookings');
        const foundBooking = bookingsRes.data.data.bookings.find(b => b.id === bookingId);
        
        if (foundBooking) {
          setBooking(foundBooking);
        } else {
          setError('Booking not found or unauthorized');
        }
      } catch (err) {
        console.error(err);
        setError('Failed to fetch booking details');
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [bookingId]);

  const handlePayNow = async () => {
    if (!cashfree) {
      setError('Cashfree SDK is still loading. Please try again.');
      return;
    }
    
    setPaying(true);
    setError(null);
    try {
      const res = await api.post('/payments/create-order', { bookingId });
      const { payment_session_id } = res.data.data;

      const checkoutOptions = {
        paymentSessionId: payment_session_id,
        redirectTarget: "_self" // redirect in same window to the return_url
      };
      
      cashfree.checkout(checkoutOptions);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Payment initiation failed. Please try again.');
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="max-w-md mx-auto mt-20 p-8 bg-surface-container rounded-3xl text-center">
        <span className="material-symbols-outlined text-error text-5xl mb-4">error</span>
        <h2 className="font-headline-md mb-2">Oops!</h2>
        <p className="text-on-surface-variant font-body-md mb-6">{error}</p>
        <button onClick={() => navigate('/')} className="bg-primary text-on-primary px-6 py-3 rounded-xl font-label-md hover:bg-primary/90 transition-all">
          Go Back Home
        </button>
      </div>
    );
  }

  const totalAmount = booking.items?.reduce((sum, item) => sum + (item.service?.price || 0), 0) || 0;
  const dateStr = new Date(booking.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="max-w-2xl mx-auto py-12 px-4 animate-fade-in">
      <div className="bg-surface-container/60 backdrop-blur-xl border border-outline-variant/30 rounded-3xl p-8 shadow-[0_8px_30px_rgba(91,58,94,0.12)]">
        
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-primary text-3xl">credit_card</span>
          </div>
          <h1 className="font-headline-lg text-primary mb-2">Complete Your Payment</h1>
          <p className="text-on-surface-variant font-body-md">Securely pay via Cashfree to confirm your booking.</p>
        </div>

        <div className="bg-surface rounded-2xl p-6 mb-8 border border-outline-variant/20">
          <h3 className="font-label-lg text-on-surface mb-4 border-b border-outline-variant/20 pb-2">Booking Summary</h3>
          
          <div className="space-y-3 font-body-md text-on-surface-variant">
            <div className="flex justify-between">
              <span>Salon</span>
              <span className="font-medium text-on-surface">{booking.salon?.name}</span>
            </div>
            <div className="flex justify-between">
              <span>Date</span>
              <span className="font-medium text-on-surface">{dateStr}</span>
            </div>
            
            <div className="mt-4 pt-4 border-t border-outline-variant/20">
              <span className="block text-sm mb-2">Services:</span>
              {booking.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm pl-2 mb-1">
                  <span>{item.service?.name} <span className="text-xs opacity-70">({item.staff?.name || 'Anyone'})</span></span>
                  <span>₹{item.service?.price}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between mt-4 pt-4 border-t border-outline-variant/20 font-label-lg text-primary text-lg">
              <span>Total Amount</span>
              <span>₹{totalAmount}</span>
            </div>
          </div>
        </div>

        <button 
          onClick={handlePayNow} 
          disabled={paying}
          className="w-full bg-primary text-on-primary font-label-lg py-4 rounded-xl shadow-[0_4_20px_rgba(150,64,110,0.3)] hover:bg-primary/90 active:scale-[0.98] transition-all flex justify-center items-center disabled:opacity-70"
        >
          {paying ? (
            <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></span>
          ) : (
            <span className="material-symbols-outlined mr-2">lock</span>
          )}
          {paying ? 'Initiating Payment...' : `Pay ₹${totalAmount}`}
        </button>

        <p className="text-center text-xs text-on-surface-variant mt-4 flex items-center justify-center gap-1">
          <span className="material-symbols-outlined text-[16px]">verified_user</span>
          Secured by Cashfree Payments
        </p>
      </div>
    </div>
  );
}
