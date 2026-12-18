import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function CommunityHub() {
  const [salons, setSalons] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([]);
  
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [salonsRes, reviewsRes, catRes] = await Promise.all([
          api.get('/salons'),
          api.get('/reviews'),
          api.get('/categories')
        ]);
        setSalons(salonsRes.data.data.salons || []);
        setReviews(reviewsRes.data.data.reviews || []);
        setCategories(catRes.data.data.categories || []);
      } catch (err) {
        console.error("Failed to load community data", err);
        setError("Unable to load community data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const filteredReviews = activeFilter === 'all' 
    ? reviews 
    : reviews.filter(r => {
        const catIds = r.booking?.items?.map(i => i.service?.categoryId) || [];
        return catIds.includes(activeFilter);
      });

  return (
    <div className="w-full pt-8">
      {/* Hero Section */}
      <section className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop mb-section-padding text-center max-w-3xl space-y-stack-lg mt-8">
        <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-primary">Veloura Reviews & Community</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">Join our thriving community of beauty enthusiasts. Discover top-rated salons, read honest reviews, and share your own journey with high-end salon experiences.</p>
      </section>

      {/* Our Community Salons */}
      <section className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop mb-section-padding">
        <div className="flex justify-between items-end mb-stack-lg">
          <div>
            <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-background mb-2">Our Community Salons</h2>
            <p className="font-body-md text-body-md text-on-surface-variant">Discover the top-rated partners in our network.</p>
          </div>
          <Link to="/salons" className="font-label-md text-label-md text-primary hover:text-primary-container transition-colors hidden md:block">View All Salons</Link>
        </div>
        
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : error ? (
          <p className="text-center text-error font-body-md">{error}</p>
        ) : salons.length === 0 ? (
          <p className="text-center text-on-surface-variant py-8 font-body-md">No salons found in our community yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
            {salons.slice(0, 3).map((salon, idx) => (
              <Link to={`/salons/${salon.id}`} key={salon.id} className={`group relative rounded-[24px] overflow-hidden shadow-[0_4px_20px_rgba(91,58,94,0.05)] aspect-[4/5] bg-surface-container-lowest ${idx === 2 ? 'hidden md:block' : ''}`}>
                <div className="absolute inset-0 bg-surface-variant flex flex-col items-center justify-center transition-transform group-hover:scale-105 duration-500">
                  {salon.coverImage ? (
                    <img src={salon.coverImage} alt={salon.name} className="w-full h-full object-cover" />
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[80px] text-surface-container opacity-50 mb-4">storefront</span>
                      <div className="text-headline-lg text-on-surface-variant opacity-40 uppercase tracking-widest">{salon.name.substring(0, 2)}</div>
                    </>
                  )}
                </div>
                <div className="absolute bottom-0 w-full p-4 bg-gradient-to-t from-black/70 to-transparent">
                  <div className="bg-surface-container-lowest/90 backdrop-blur p-4 rounded-xl flex justify-between items-center">
                    <div>
                      <h3 className="font-headline-md text-headline-md text-on-surface text-lg truncate max-w-[150px]">{salon.name}</h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant truncate max-w-[150px]">{salon.city}, {salon.state}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex shrink-0 items-center justify-center text-primary transition-colors group-hover:bg-primary group-hover:text-on-primary">
                      <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Reviews */}
      <section className="bg-surface-container-low py-section-padding mb-section-padding">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-stack-lg gap-4">
            <div>
              <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-background mb-2">Honest Experiences</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">Read what our community is saying about their bookings.</p>
            </div>
            <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-hide">
              <button 
                onClick={() => setActiveFilter('all')} 
                className={`whitespace-nowrap px-4 py-2 rounded-full font-label-md text-label-md transition-colors ${activeFilter === 'all' ? 'bg-primary-container text-on-primary shadow-sm' : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant hover:border-primary'}`}
              >
                All Reviews
              </button>
              {categories.map((category) => {
                const count = reviews.filter(r => r.booking?.items?.some(i => i.service?.categoryId === category.id)).length;
                if (count === 0) return null; // Hide category if no reviews
                return (
                  <button 
                    key={category.id}
                    onClick={() => setActiveFilter(category.id)} 
                    className={`whitespace-nowrap px-4 py-2 rounded-full font-label-md text-label-md transition-colors ${activeFilter === category.id ? 'bg-primary-container text-on-primary shadow-sm' : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant hover:border-primary'}`}
                  >
                    {category.name}
                  </button>
                );
              })}
            </div>
          </div>
          
          {loading ? (
             <div className="flex justify-center py-12">
               <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
             </div>
          ) : error ? (
             <p className="text-center text-error font-body-md">{error}</p>
          ) : filteredReviews.length === 0 ? (
             <div className="text-center py-16 bg-surface-container-lowest rounded-[24px] shadow-[0_4px_20px_rgba(91,58,94,0.05)] border border-surface-variant flex flex-col items-center justify-center">
               <span className="material-symbols-outlined text-display-md text-surface-variant mb-4">rate_review</span>
               <p className="font-body-lg text-on-surface-variant">No reviews yet.</p>
             </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
              {filteredReviews.map((review) => (
                <div key={review.id} className="bg-surface-container-lowest rounded-[24px] p-6 shadow-[0_4px_20px_rgba(91,58,94,0.05)] border border-surface-variant flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center text-secondary font-headline-md uppercase">
                        {review.customer?.name ? review.customer.name.charAt(0) : 'U'}
                      </div>
                      <div>
                        <h4 className="font-headline-md text-label-md text-on-background">{review.customer?.name || 'Anonymous'}</h4>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">Booked at <Link to={`/salons/${review.salonId}`} className="text-primary hover:underline">{review.salon?.name || 'a salon'}</Link></p>
                      </div>
                    </div>
                    <div className="flex text-primary-container">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span key={star} className={`material-symbols-outlined ${star <= review.rating ? '' : 'text-surface-variant'}`} style={{fontVariationSettings: "'FILL' 1"}}>
                          star
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant mb-4 whitespace-pre-line flex-grow">{review.comment || 'No comment provided.'}</p>
                  {review.booking?.items?.length > 0 && (
                    <div className="flex gap-2 flex-wrap mt-auto pt-4 border-t border-surface-variant/50">
                      {review.booking.items.map((item, idx) => (
                        <span key={idx} className="inline-block px-3 py-1 bg-surface-variant rounded-md font-body-sm text-body-sm text-on-surface-variant text-xs">
                          {item.service?.name || 'Service'}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
