import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';

export default function SalonDetail() {
  const { id } = useParams();
  const [salon, setSalon] = useState(null);
  const [services, setServices] = useState([]);
  const [staff, setStaff] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSalonData = async () => {
      try {
        const [salonRes, servicesRes, staffRes, reviewsRes] = await Promise.all([
          api.get(`/salons/${id}`),
          api.get(`/services/salon/${id}`),
          api.get(`/staff/salon/${id}`),
          api.get(`/reviews/salon/${id}`).catch(() => ({ data: { data: { reviews: [] } } }))
        ]);
        setSalon(salonRes.data.data.salon);
        setServices(servicesRes.data.data.services);
        setStaff(staffRes.data.data.staff);
        setReviews(reviewsRes.data.data.reviews || []);
      } catch (error) {
        console.error("Failed to fetch salon details", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSalonData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!salon) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-background text-on-surface-variant">
        <h2 className="font-headline-md text-2xl text-on-surface mb-2 font-medium">Salon not found</h2>
        <p className="font-body-md text-on-surface-variant">The salon you're looking for doesn't exist.</p>
      </div>
    );
  }

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="bg-background min-h-screen pb-32 lg:pb-12">
      
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-12 pt-8 md:pt-12 relative">
        
        {/* Integrated Salon Header */}
        <div className="mb-10">
          <h1 className="font-headline-lg text-4xl md:text-5xl lg:text-6xl text-on-surface font-semibold tracking-tight mb-5">
            {salon.name}
          </h1>
          
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 font-body-md text-on-surface-variant">
            {averageRating && (
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="font-title-md text-on-surface font-semibold">{averageRating}</span>
                <span className="text-on-surface-variant font-medium">({reviews.length} reviews)</span>
              </div>
            )}
            
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px]">location_on</span>
              <span className="font-medium">{salon.city}, {salon.state}</span>
            </div>
            
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px]">schedule</span>
              <span className="font-medium">{salon.openTime} - {salon.closeTime}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* LEFT COLUMN: About, Services, Staff, Reviews */}
          <div className="w-full lg:w-[65%] flex flex-col gap-14">
            
            {/* ABOUT SECTION */}
            <section>
              <div className="bg-surface-container-lowest rounded-3xl p-8 lg:p-10 shadow-sm border border-outline-variant/30">
                <h2 className="font-headline-md text-xl text-on-surface mb-4 font-semibold tracking-tight">About</h2>
                <p className="font-body-lg text-on-surface-variant leading-relaxed whitespace-pre-wrap mb-8 text-[1.05rem]">
                  {salon.description || 'Welcome to our salon. We are dedicated to providing the best service possible.'}
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-outline-variant/30">
                  <div>
                    <h3 className="font-label-sm text-on-surface-variant uppercase tracking-widest font-semibold mb-2">Location</h3>
                    <p className="font-title-md text-on-surface font-semibold mb-0.5">{salon.address}</p>
                    <p className="font-body-md text-on-surface-variant">{salon.city}, {salon.state} {salon.zipCode}</p>
                  </div>
                  <div>
                    <h3 className="font-label-sm text-on-surface-variant uppercase tracking-widest font-semibold mb-2">Contact</h3>
                    <p className="font-title-md text-on-surface font-semibold">{salon.phone || 'Phone not provided'}</p>
                  </div>
                </div>
              </div>
            </section>

          {/* SERVICES SECTION */}
          <section>
            <h2 className="font-headline-md text-2xl text-on-surface mb-6 font-semibold tracking-tight">Services</h2>
            <div className="grid grid-cols-1 gap-5">
              {services.length === 0 ? (
                <p className="font-body-md text-on-surface-variant bg-surface-container-lowest rounded-3xl p-8 border border-outline-variant/30">No services listed.</p>
              ) : (
                services.map(service => (
                  <div key={service.id} className="bg-surface-container-lowest rounded-3xl p-6 lg:p-8 shadow-sm border border-outline-variant/30 hover:border-outline-variant transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-title-lg text-on-surface font-semibold text-lg">{service.name}</h3>
                        {service.category?.name && (
                          <span className="px-3 py-1 rounded-full bg-surface-variant text-on-surface-variant font-label-sm uppercase tracking-wider font-semibold">
                            {service.category.name}
                          </span>
                        )}
                      </div>
                      {service.description && (
                        <p className="font-body-md text-on-surface-variant max-w-xl leading-relaxed">{service.description}</p>
                      )}
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1 shrink-0">
                      <span className="font-title-lg text-on-surface font-semibold text-xl">₹{service.price}</span>
                      <span className="font-label-md text-on-surface-variant font-medium">{service.duration} mins</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* STAFF SECTION */}
          <section>
            <h2 className="font-headline-md text-2xl text-on-surface mb-6 font-semibold tracking-tight">Our Professionals</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {staff.length === 0 ? (
                <p className="font-body-md text-on-surface-variant bg-surface-container-lowest rounded-3xl p-8 border border-outline-variant/30">No professionals listed.</p>
              ) : (
                staff.map(member => (
                  <div key={member.id} className="bg-surface-container-lowest rounded-3xl p-6 lg:p-8 shadow-sm border border-outline-variant/30 flex flex-col gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 shrink-0 rounded-full bg-primary/10 text-primary flex items-center justify-center font-title-lg text-xl font-semibold border border-primary/20">
                        {member.name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-title-md text-lg text-on-surface font-semibold mb-0.5">{member.name}</h4>
                        <p className="font-label-md text-primary tracking-wide font-semibold uppercase">{member.title}</p>
                      </div>
                    </div>
                    {member.bio && (
                      <p className="font-body-sm text-on-surface-variant leading-relaxed text-[0.95rem]">
                        {member.bio}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>

          {/* REVIEWS SECTION */}
          <section>
            <h2 className="font-headline-md text-2xl text-on-surface mb-6 font-semibold tracking-tight">Customer Reviews</h2>
            
            {reviews.length === 0 ? (
              <div className="bg-surface-container-lowest rounded-3xl p-12 shadow-sm border border-outline-variant/30 text-center flex flex-col items-center justify-center">
                <span className="material-symbols-outlined text-[48px] text-outline-variant mb-4">rate_review</span>
                <h3 className="font-title-lg text-on-surface font-semibold mb-2">No reviews yet</h3>
                <p className="font-body-md text-on-surface-variant">Be the first customer to leave a review.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-8">
                {/* Rating Summary */}
                <div className="flex items-center justify-center sm:justify-start gap-8 p-8 lg:p-10 bg-surface-container-lowest rounded-3xl shadow-sm border border-outline-variant/30">
                  <div className="text-center">
                    <div className="font-headline-lg text-6xl text-on-surface font-bold tracking-tight mb-1">{averageRating}</div>
                    <div className="font-label-md text-on-surface-variant uppercase tracking-widest font-semibold text-xs">out of 5</div>
                  </div>
                  <div className="w-px h-20 bg-outline-variant/50 hidden sm:block"></div>
                  <div className="hidden sm:block">
                    <div className="flex items-center gap-1.5 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <span key={i} className={`material-symbols-outlined text-[28px] ${i < Math.round(averageRating) ? 'text-primary' : 'text-outline-variant'}`} style={{ fontVariationSettings: i < Math.round(averageRating) ? "'FILL' 1" : "'FILL' 0" }}>
                          star
                        </span>
                      ))}
                    </div>
                    <p className="font-body-md text-on-surface-variant font-medium">Based on {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</p>
                  </div>
                </div>

                {/* Review Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {reviews.map(review => (
                    <div key={review.id} className="bg-surface-container-lowest rounded-3xl p-6 lg:p-8 shadow-sm hover:shadow-md transition-shadow duration-300 border border-outline-variant/30 flex flex-col h-full">
                      <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center font-title-md font-semibold border border-primary/20">
                            {review.user?.name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <h4 className="font-title-md text-on-surface font-semibold">{review.user?.name || 'Customer'}</h4>
                            <p className="font-label-sm text-on-surface-variant font-medium mt-0.5">
                              {new Date(review.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 bg-surface-variant/50 px-2.5 py-1 rounded-lg shrink-0 ml-2">
                          <span className="font-label-md text-on-surface font-bold">{review.rating}</span>
                          <span className="material-symbols-outlined text-[16px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                        </div>
                      </div>
                      <p className="font-body-md text-on-surface-variant leading-relaxed flex-grow text-[1rem] break-words">
                        "{review.comment}"
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

        </div>

        {/* RIGHT COLUMN: Sticky Booking Widget */}
        <div className="hidden lg:block w-[35%] relative">
          <div className="sticky top-12 bg-surface-container-lowest rounded-3xl p-8 lg:p-10 shadow-lg border border-outline-variant/50">
            <h3 className="font-headline-md text-2xl text-on-surface mb-3 font-semibold tracking-tight">Book an Appointment</h3>
            <p className="font-body-md text-on-surface-variant mb-8 leading-relaxed">
              Choose your services, select your preferred professional, and pick a time that works for you.
            </p>
            
            <Link to={`/salons/${salon.id}/book`} className="block w-full">
              <button className="w-full bg-primary text-on-primary font-label-lg font-semibold py-4 rounded-xl shadow-[0_4px_14px_rgba(217,119,168,0.25)] hover:shadow-[0_6px_20px_rgba(217,119,168,0.35)] hover:-translate-y-0.5 transition-all duration-300">
                Start Booking
              </button>
            </Link>

            <div className="mt-6 flex items-center justify-center gap-2 text-on-surface-variant font-label-sm font-semibold tracking-wide uppercase">
              <span className="material-symbols-outlined text-[18px]">verified</span>
              Secure & Instant Confirmation
            </div>
          </div>
        </div>
      </div>
    </div>
      <div className="lg:hidden fixed bottom-0 left-0 w-full bg-surface-container-lowest/95 backdrop-blur-md border-t border-outline-variant/30 p-4 z-40 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <Link to={`/salons/${salon.id}/book`} className="block max-w-md mx-auto">
          <button className="w-full bg-primary text-on-primary font-label-lg font-semibold py-4 rounded-xl shadow-md active:scale-[0.98] transition-all">
            Start Booking
          </button>
        </Link>
      </div>

    </div>
  );
}
