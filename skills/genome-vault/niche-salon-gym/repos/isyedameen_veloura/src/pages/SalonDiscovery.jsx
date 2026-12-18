import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axios';

export default function SalonDiscovery() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [salons, setSalons] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [sortBy, setSortBy] = useState('recommended');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setError(null);
        const [salonRes, catRes] = await Promise.all([
          api.get('/salons'),
          api.get('/categories')
        ]);
        setSalons(salonRes.data.data.salons || []);
        setCategories(catRes.data.data.categories || []);
      } catch (error) {
      console.error(error);
        console.error("Failed to fetch discovery data", err);
        setError("Failed to load salons. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleCategoryChange = (categoryId) => {
    setSelectedCategories(prev => 
      prev.includes(categoryId) ? prev.filter(id => id !== categoryId) : [...prev, categoryId]
    );
  };

  const filteredAndSortedSalons = useMemo(() => {
    let result = [...salons];

    // Auto-detect categories from search query implicitly
    let autoCategoryIds = [];
    let q = (searchQuery || '').toLowerCase().trim();
    
    if (q && categories.length > 0) {
      categories.forEach(c => {
        const catName = c.name.toLowerCase();
        if (catName.includes(q) || q.includes(catName)) {
          autoCategoryIds.push(c.id);
        } else {
          const isHairSearch = q.includes('hair') || q.includes('cut') || q.includes('blowout') || q.includes('styling');
          const isSkinSearch = q.includes('skin') || q.includes('facial');
          const isNailSearch = q.includes('nail') || q.includes('manicure') || q.includes('pedicure');
          const isMassageSearch = q.includes('massage') || q.includes('spa');
          const isMakeupSearch = q.includes('makeup') || q.includes('lash') || q.includes('brow');
          
          if (isHairSearch && catName.includes('hair')) autoCategoryIds.push(c.id);
          if (isSkinSearch && catName.includes('skin')) autoCategoryIds.push(c.id);
          if (isNailSearch && catName.includes('nail')) autoCategoryIds.push(c.id);
          if (isMassageSearch && (catName.includes('massage') || catName.includes('spa'))) autoCategoryIds.push(c.id);
          if (isMakeupSearch && catName.includes('makeup')) autoCategoryIds.push(c.id);
        }
      });
    }

    const effectiveCategories = [...new Set([...selectedCategories, ...autoCategoryIds])];

    // Category filter
    if (effectiveCategories.length > 0) {
      result = result.filter(salon => {
        if (!salon.services) return false;
        return salon.services.some(service => effectiveCategories.includes(service.categoryId));
      });
    }

    // Search filter
    if (q) {
      // Remove generic category keywords from text search 
      // so we don't accidentally hide matching salons that just don't have the keyword in their name
      if (effectiveCategories.length > 0) {
        const activeCatNames = categories.filter(c => effectiveCategories.includes(c.id)).map(c => c.name.toLowerCase());
        activeCatNames.forEach(cn => {
          q = q.replace(new RegExp(cn, 'gi'), '').trim();
        });
        q = q.replace(/haircut|hair styling|hair|styling|skincare|skin|facial|massage|nails|nail|makeup/gi, '').trim();
      }

      if (q) {
        result = result.filter(s => 
          s.name.toLowerCase().includes(q) || 
          s.city.toLowerCase().includes(q) || 
          s.address.toLowerCase().includes(q)
        );
      }
    }

    // Sort
    if (sortBy === 'name-asc') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'name-desc') {
      result.sort((a, b) => b.name.localeCompare(a.name));
    }

    return result;
  }, [salons, searchQuery, selectedCategories, sortBy, categories]);

  return (
    <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop w-full flex flex-col md:flex-row gap-gutter pb-section-padding pt-8">
      {/* Mobile Filter Toggle */}
      <button 
        className="md:hidden flex items-center justify-between w-full p-4 bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant font-label-md text-on-surface"
        onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
      >
        <span className="flex items-center gap-2"><span className="material-symbols-outlined">filter_list</span> Filters</span>
        <span className="material-symbols-outlined">{mobileFiltersOpen ? 'expand_less' : 'expand_more'}</span>
      </button>

      {/* Left Sidebar: Filters */}
      <aside className={`w-full md:w-[280px] shrink-0 space-y-stack-lg md:sticky md:top-[120px] h-fit ${mobileFiltersOpen ? 'block' : 'hidden md:block'}`}>
        <div className="flex items-center justify-between border-b border-outline-variant pb-stack-sm">
          <h2 className="font-headline-md text-headline-md text-on-surface">Filters</h2>
          <button 
            onClick={() => { setSelectedCategories([]); setSearchQuery(''); setSearchParams({}); }}
            className="font-label-md text-label-md text-secondary hover:text-primary transition-colors"
          >
            Clear All
          </button>
        </div>
        
        {/* Service Types (Categories) */}
        <div className="space-y-stack-sm">
          <h3 className="font-label-md text-label-md text-on-surface uppercase tracking-wider text-xs">Categories</h3>
          <div className="space-y-3 pt-2">
            {categories.map((category) => {
              const isSelected = selectedCategories.includes(category.id);
              return (
                <label key={category.id} className="flex items-center gap-3 cursor-pointer group">
                  <input 
                    type="checkbox" 
                    className="hidden" 
                    checked={isSelected}
                    onChange={() => handleCategoryChange(category.id)}
                  />
                  <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${isSelected ? 'bg-primary border-primary' : 'border-outline group-hover:border-primary'}`}>
                    {isSelected && <span className="material-symbols-outlined text-[14px] text-on-primary font-bold">check</span>}
                  </div>
                  <span className={`font-body-md text-body-md transition-colors ${isSelected ? 'text-primary font-medium' : 'text-on-surface-variant group-hover:text-primary'}`}>
                    {category.name}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Right Side: Discovery Content */}
      <section className="flex-grow flex flex-col gap-stack-lg">
        {/* Top Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-stack-md bg-surface-container-lowest p-4 rounded-xl shadow-[0_4_20px_rgba(91,58,94,0.05)]">
          <div className="relative w-full md:max-w-md">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">search</span>
            <input 
              className="veloura-input w-full pl-12 pr-4 py-3 text-body-md" 
              placeholder="Search by salon name, city, or address..." 
              type="text" 
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchParams(e.target.value ? { search: e.target.value } : {});
              }}
            />
          </div>
          <div className="flex items-center gap-2 bg-surface-container rounded-lg p-1 shrink-0">
            <button className="flex items-center justify-center gap-2 px-4 py-2 w-full bg-surface-container-lowest rounded shadow-sm font-label-md text-label-md text-primary transition-all">
              <span className="material-symbols-outlined text-[20px]">grid_view</span> Grid
            </button>
          </div>
        </div>

        {/* Results Count & Sort */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">Premium Salons</h1>
            <p className="font-body-md text-body-md text-on-surface-variant mt-1">Showing {filteredAndSortedSalons.length} results.</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-body-sm text-body-sm text-outline">Sort by:</span>
            <select 
              className="veloura-input bg-transparent font-label-md text-label-md text-primary cursor-pointer pr-8 py-1"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="recommended">Recommended</option>
              <option value="name-asc">Name (A-Z)</option>
              <option value="name-desc">Name (Z-A)</option>
            </select>
          </div>
        </div>

        {/* Grid Layout for Results */}
        {loading ? (
          <div className="flex justify-center p-12"><div className="animate-pulse w-8 h-8 rounded-full bg-primary/20"></div></div>
        ) : error ? (
          <div className="bg-error/10 text-error p-6 rounded-xl text-center font-body-md">{error}</div>
        ) : filteredAndSortedSalons.length === 0 ? (
          <div className="text-center p-12 bg-surface-container-lowest rounded-xl border border-surface-variant shadow-sm">
            <h3 className="font-headline-md text-on-surface mb-2">No salons found</h3>
            <p className="font-body-md text-on-surface-variant">Try adjusting your search or category filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
            {filteredAndSortedSalons.map((salon) => (
              <article key={salon.id} className="bg-surface-container-lowest rounded-xl overflow-hidden shadow-[0_4_20px_rgba(91,58,94,0.05)] hover:shadow-[0_10px_40px_rgba(91,58,94,0.1)] transition-shadow duration-300 group flex flex-col">
                <div className="relative w-full aspect-[4/3] overflow-hidden bg-surface-variant flex flex-col items-center justify-center">
                  {(salon.discoveryImage || salon.coverImage) ? (
                    <img src={salon.discoveryImage || salon.coverImage} alt={salon.name} className="w-full h-full object-cover" />
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[80px] text-surface-container opacity-50 mb-4">storefront</span>
                      <div className="text-headline-lg text-on-surface-variant opacity-40 uppercase tracking-widest">{salon.name.substring(0, 2)}</div>
                    </>
                  )}
                </div>
                <div className="p-5 flex flex-col flex-grow">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-headline-md text-headline-md text-on-surface leading-tight">{salon.name}</h3>
                    <div className="flex items-center gap-1 bg-surface-variant px-2 py-1 rounded text-on-surface font-label-md text-[12px]">
                      {salon._count?.reviews > 0 ? (
                        <>
                          <span className="material-symbols-outlined text-[14px] text-[#F59E0B]" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
                          {salon._count.reviews} Reviews
                        </>
                      ) : (
                        <span className="text-on-surface-variant">New</span>
                      )}
                    </div>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant flex items-start gap-1 mb-4">
                    <span className="material-symbols-outlined text-[16px]">location_on</span>
                    <span>{salon.address}<br/>{salon.city}, {salon.state}</span>
                  </p>
                  
                  <div className="flex flex-wrap gap-2 mb-4 mt-auto">
                    <span className="bg-surface-variant text-on-surface-variant font-body-sm text-[12px] px-2.5 py-1 rounded-full flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">content_cut</span>
                      {salon._count?.services || 0} Services
                    </span>
                    <span className="bg-surface-variant text-on-surface-variant font-body-sm text-[12px] px-2.5 py-1 rounded-full flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">people</span>
                      {salon._count?.staff || 0} Staff
                    </span>
                  </div>

                  <div className="mt-auto flex items-center justify-between pt-4 border-t border-outline-variant/30">
                    <Link to={`/salons/${salon.id}`} className="w-full">
                      <button className="w-full font-label-md text-label-md text-primary hover:bg-primary-container hover:text-on-primary-container px-4 py-2 rounded-lg transition-colors border border-primary/20">
                        View Details
                      </button>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

      </section>
    </div>
  );
}
