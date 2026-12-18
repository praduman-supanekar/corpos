import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function LandingPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [featuredSalons, setFeaturedSalons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    const fetchLandingData = async () => {
      try {
        const [catRes, salonRes] = await Promise.all([
          api.get('/categories'),
          api.get('/salons')
        ]);
        setCategories(catRes.data.data.categories || []);
        // Take the first 3 salons as featured
        setFeaturedSalons((salonRes.data.data.salons || []).slice(0, 3));
      } catch (error) {
        console.error('Failed to fetch landing data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchLandingData();

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10`);
          const data = await res.json();
          const city = data.address?.city || data.address?.town || data.address?.village || data.address?.county;
          if (city) {
            setLocation(`Current location: ${city}`);
          }
        } catch (err) {
          console.error("Failed to reverse geocode location", err);
        }
      }, (err) => {
        console.warn("Geolocation permission denied or failed", err);
      }, { timeout: 5000 });
    }
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    let query = searchTerm.trim();
    
    let cleanLocation = location.trim();
    const prefix = 'Current location:';
    if (cleanLocation.toLowerCase().startsWith(prefix.toLowerCase())) {
      cleanLocation = cleanLocation.substring(prefix.length).trim();
    }

    if (cleanLocation) {
      query = query ? `${query} ${cleanLocation}` : cleanLocation;
    }
    if (query) {
      navigate(`/salons?search=${encodeURIComponent(query)}`);
    } else {
      navigate('/salons');
    }
  };
  return (
    <>
      <section className="relative min-h-[100svh] md:min-h-[921px] flex items-center justify-center pt-24 pb-section-padding px-margin-mobile md:px-margin-desktop">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div 
            className="absolute inset-0 bg-cover bg-center object-cover scale-105" 
            style={{backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDgamyQYLGkTKB5vSs0OxVNC7WtLjHz01JlXlWBLIUOozqpFfhvs7q8HMFvXRxdEvuu1Pe3428hO0VOhnuQ9KN6lccjXQOu4TQ2sGRkcC0JctumAamOUbQpGruItKNQYzoYEbhcqZ9mCGc6pEitMgdBo8OClA9o_PGOMQdFf_Cc7HxWUXHXBKPgbkZT6Ng42UBoYlUuOmX0wks2-r1CfFd4fXN_WH2ppe9Pc_UaC3HQt50hnEeZPQzAGufDqgrRdzU7IElevxKyElT7')"}}>
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-surface/40 via-surface/60 to-background backdrop-blur-[2px]"></div>
        </div>
        <div className="relative z-10 max-w-4xl mx-auto text-center animate-fade-in space-y-stack-lg">
          <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-primary tracking-tight">
            Your Beauty, Reimagined.
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto">
            Discover and book premium beauty services, top-tier salons, and exclusive spa treatments tailored to your elegant lifestyle.
          </p>
          <form onSubmit={handleSearch} className="mt-8 bg-surface-container-lowest/80 backdrop-blur-md rounded-full p-2 flex flex-col md:flex-row items-center shadow-[0_10px_40px_rgba(91,58,94,0.1)] border border-white/50 focus-within:border-primary/50 focus-within:shadow-[0_10px_40px_rgba(91,58,94,0.2)] focus-within:bg-surface-container-lowest transition-all duration-300 max-w-3xl mx-auto space-y-2 md:space-y-0">
            <div className="flex-1 flex items-center px-4 py-2 w-full border-b md:border-b-0 md:border-r border-surface-variant">
              <span className="material-symbols-outlined text-secondary mr-3">search</span>
              <input 
                className="w-full bg-transparent border-none focus:outline-none focus:ring-0 text-on-surface font-body-md placeholder-outline p-0" 
                placeholder="Services or Salons..." 
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex-1 flex items-center px-4 py-2 w-full">
              <span className="material-symbols-outlined text-secondary mr-3">location_on</span>
              <input 
                className="w-full bg-transparent border-none focus:outline-none focus:ring-0 text-on-surface font-body-md placeholder-outline p-0" 
                placeholder="Location..." 
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <button type="submit" className="w-full md:w-auto bg-primary text-on-primary font-label-md text-label-md px-8 py-4 rounded-full hover:bg-primary/90 active:scale-[0.98] transition-all duration-200 flex items-center justify-center shadow-[0_4_20px_rgba(150,64,110,0.3)]">
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="py-section-padding px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
        <div className="mb-stack-lg flex justify-between items-end">
          <div>
            <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface mb-2">Popular Categories</h2>
            <p className="font-body-md text-body-md text-on-surface-variant">Curated services for your every need.</p>
          </div>
          <Link to="/salons" className="hidden md:flex items-center text-primary font-label-md text-label-md hover:underline">
            View All <span className="material-symbols-outlined ml-1 text-[20px]">arrow_forward</span>
          </Link>
        </div>
        {loading ? (
          <div className="flex justify-center p-12"><div className="animate-pulse w-8 h-8 rounded-full bg-primary/20"></div></div>
        ) : categories.length === 0 ? (
          <div className="text-center py-12 text-on-surface-variant font-body-md">No categories available.</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter auto-rows-[200px] md:auto-rows-[250px]">
            {categories.map((category, index) => {
              // Apply dynamic spans for a masonry-like feel based on index
              const span = index === 0 ? 'md:col-span-2 md:row-span-2 col-span-2' : index === 3 ? 'md:col-span-2' : '';
              
              // Map realistic premium images for each category
              let image = 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=800&q=80';
              const nameLower = category.name.toLowerCase();
              if (nameLower.includes('hair')) {
                image = 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=800&q=80';
              } else if (nameLower.includes('makeup')) {
                image = 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=800&q=80';
              } else if (nameLower.includes('spa') || nameLower.includes('massage')) {
                image = 'https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?auto=format&fit=crop&w=800&q=80';
              } else if (nameLower.includes('nail')) {
                image = 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=800&q=80';
              } else if (nameLower.includes('skin') || nameLower.includes('facial') || nameLower.includes('beauty')) {
                image = 'https://images.unsplash.com/photo-1552693673-1bf958298935?auto=format&fit=crop&w=800&q=80';
              }

              return (
                <Link key={category.id} to={`/salons?category=${encodeURIComponent(category.name)}`} className={`group relative ${span} rounded-xl overflow-hidden shadow-[0_4_20px_rgba(91,58,94,0.05)] block bg-surface-container-high`}>
                  <img className="absolute inset-0 w-full h-full object-cover transition-all duration-700 group-hover:scale-105 grayscale group-hover:grayscale-0" src={image} alt={category.name} />
                  <div className="absolute inset-0 bg-gradient-to-t from-on-surface/80 via-on-surface/20 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 p-4 md:p-6 w-full flex justify-between items-end">
                    <h3 className="font-headline-md text-headline-md text-surface-container-lowest text-lg md:text-2xl">{category.name}</h3>
                    <div className="hidden md:flex bg-surface-container-lowest/20 backdrop-blur-md rounded-full p-2 text-surface-container-lowest opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="material-symbols-outlined">arrow_forward</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section className="py-section-padding bg-surface-container px-margin-mobile md:px-margin-desktop">
        <div className="max-w-container-max mx-auto">
          <div className="text-center mb-stack-lg max-w-2xl mx-auto">
            <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface mb-2">Featured Destinations</h2>
            <p className="font-body-md text-body-md text-on-surface-variant">Experience unparalleled service at our top-rated partner salons.</p>
          </div>
          {loading ? (
            <div className="flex justify-center p-12"><div className="animate-pulse w-8 h-8 rounded-full bg-primary/20"></div></div>
          ) : featuredSalons.length === 0 ? (
            <div className="text-center py-12 text-on-surface-variant font-body-md">No salons currently featured.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
              {featuredSalons.map((salon, index) => {
                const images = [
                  'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=800&q=80',
                  'https://images.unsplash.com/photo-1580618890861-079237433290?auto=format&fit=crop&w=800&q=80',
                  'https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&w=800&q=80'
                ];
                let image = images[index % images.length];
                if (salon.name.toLowerCase().includes('urban glow')) {
                  image = 'https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?auto=format&fit=crop&w=800&q=80';
                }
                return (
                  <div key={salon.id} className={`bg-surface-container-lowest rounded-xl overflow-hidden shadow-[0_4_20px_rgba(91,58,94,0.05)] hover:shadow-[0_10px_40px_rgba(91,58,94,0.1)] transition-shadow duration-300 group ${index === 2 ? 'hidden md:block' : ''}`}>
                    <div className="relative h-64 overflow-hidden bg-surface-container">
                      <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" src={image} alt={salon.name} />
                      <div className="absolute top-4 right-4 bg-surface-container-lowest/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center space-x-1 shadow-sm">
                        <span className="material-symbols-outlined icon-fill text-[#fbbf24] text-[16px]" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
                        <span className="font-label-md text-label-md text-on-surface">5.0</span>
                      </div>
                    </div>
                    <div className="p-6 flex flex-col h-[220px]">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-headline-md text-headline-md text-on-surface text-xl line-clamp-1">{salon.name}</h3>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant flex items-center mb-4">
                        <span className="material-symbols-outlined text-[16px] mr-1">location_on</span>
                        {salon.city}, {salon.state}
                      </p>
                      <div className="flex space-x-2 mb-6">
                        <span className="bg-surface py-1 px-3 rounded-full font-body-sm text-body-sm text-on-surface-variant text-xs border border-surface-variant">Premium</span>
                      </div>
                      <Link to={`/salons/${salon.id}`} className="mt-auto">
                        <button className="w-full py-3 rounded-xl border-2 border-primary-container text-primary font-label-md text-label-md hover:bg-primary-container hover:text-on-primary transition-colors duration-300">
                          View Profile
                        </button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="py-section-padding px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface mb-4">Effortless Beauty, Steps Away</h2>
          <div className="h-1 w-20 bg-primary-container mx-auto rounded-full"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
          <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-[2px] bg-surface-variant z-0"></div>
          
          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="w-24 h-24 bg-surface-container-lowest rounded-full flex items-center justify-center shadow-[0_4_20px_rgba(91,58,94,0.05)] mb-6 border-4 border-background">
              <span className="material-symbols-outlined text-4xl text-primary">search</span>
            </div>
            <h3 className="font-headline-md text-headline-md text-on-surface mb-2">1. Discover</h3>
            <p className="font-body-md text-body-md text-on-surface-variant">Browse through our highly curated list of premium salons and independent specialists.</p>
          </div>
          
          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="w-24 h-24 bg-primary-container rounded-full flex items-center justify-center shadow-[0_10px_40px_rgba(217,119,168,0.3)] mb-6 border-4 border-background text-on-primary">
              <span className="material-symbols-outlined text-4xl">event_available</span>
            </div>
            <h3 className="font-headline-md text-headline-md text-on-surface mb-2">2. Book</h3>
            <p className="font-body-md text-body-md text-on-surface-variant">Select your preferred date, time, and professional instantly. No phone calls required.</p>
          </div>
          
          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="w-24 h-24 bg-surface-container-lowest rounded-full flex items-center justify-center shadow-[0_4_20px_rgba(91,58,94,0.05)] mb-6 border-4 border-background">
              <span className="material-symbols-outlined text-4xl text-primary">self_improvement</span>
            </div>
            <h3 className="font-headline-md text-headline-md text-on-surface mb-2">3. Experience</h3>
            <p className="font-body-md text-body-md text-on-surface-variant">Arrive, relax, and let the experts elevate your natural beauty in a serene environment.</p>
          </div>
        </div>
      </section>
    </>
  );
}
