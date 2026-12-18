import { useRef, useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import SEO from '../components/SEO';
import CategoryTile from '../components/CategoryTile';
import NewArrivalCard from '../components/NewArrivalCard';
import { MoveRight, ArrowRight } from 'lucide-react';
import { ProductCardSkeleton } from '../components/Skeletons';
import { fetchApi, getCachedApiSync } from '../api';
import { useToast } from '../context/ToastContext';
import type { Product, Category } from '../data/mockData';
import { useHorizontalMouseScroll } from '../hooks/useHorizontalMouseScroll';
import NotFoundPage from './NotFoundPage';

import GadwalWeavingShowcaseSection from '../components/GadwalWeavingShowcaseSection';

export default function Home() {
  const cachedNewArrivals = getCachedApiSync('/api/new-arrivals/');
  const cachedCategories = getCachedApiSync('/api/categories/');

  const initialShowOnHome = cachedNewArrivals ? cachedNewArrivals?.show_on_home !== false : true;
  const initialLimit =
    typeof cachedNewArrivals?.home_cards_limit === 'number' && cachedNewArrivals.home_cards_limit > 0
      ? cachedNewArrivals.home_cards_limit
      : 5;
  const initialNewArrivalsList: Product[] = Array.isArray(cachedNewArrivals?.results)
    ? cachedNewArrivals.results
    : Array.isArray(cachedNewArrivals)
      ? cachedNewArrivals
      : [];
  const initialCategoriesList: Category[] = Array.isArray(cachedCategories)
    ? cachedCategories
    : Array.isArray(cachedCategories?.results)
      ? cachedCategories.results
      : [];

  const [newArrivals, setNewArrivals] = useState<Product[]>(
    initialShowOnHome ? initialNewArrivalsList.slice(0, initialLimit) : []
  );
  const [totalNewArrivals, setTotalNewArrivals] = useState<number>(
    typeof cachedNewArrivals?.count === 'number' ? cachedNewArrivals.count : initialNewArrivalsList.length
  );
  const [showNewArrivalsOnHome, setShowNewArrivalsOnHome] = useState<boolean>(initialShowOnHome);
  const [homeCardsLimit, setHomeCardsLimit] = useState<number>(initialLimit);
  const [categories, setCategories] = useState<Category[]>(initialCategoriesList);
  const [loadingCategories, setLoadingCategories] = useState(!cachedCategories);
  const [loadingNewArrivals, setLoadingNewArrivals] = useState(!cachedNewArrivals);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showErrorPage, setShowErrorPage] = useState(false);
  const [errorStatusCode, setErrorStatusCode] = useState<number | string>(500);
  const { addToast } = useToast();
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const newArrivalsRef = useRef<HTMLDivElement>(null);
  const firstErrorTimeRef = useRef<number | null>(null);
  const retryTimerRef = useRef<any>(null);
  const hasToastedRef = useRef<boolean>(false);

  // Enable mouse wheel (without Shift/Ctrl) and mouse drag scrolling for Categories and New Arrivals rails
  useHorizontalMouseScroll(scrollRef, [categories]);
  useHorizontalMouseScroll(newArrivalsRef, [newArrivals]);

  const handleScroll = () => {
    if (scrollRef.current) {
      requestAnimationFrame(() => {
        if (scrollRef.current) {
          const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
          const maxScroll = scrollWidth - clientWidth;
          setScrollProgress(maxScroll > 0 ? scrollLeft / maxScroll : 0);
        }
      });
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      handleScroll();
    }
  }, [categories]);

  const hasLoadedRef = useRef(Boolean(cachedNewArrivals && cachedCategories));

  const loadData = useCallback(async (isSilent = false) => {
    if (!isSilent) {
      setLoadingNewArrivals(true);
      setLoadingCategories(true);
    }

    try {
      const fetchNewArrivalsHome = async () => {
        try {
          return await fetchApi('/api/new-arrivals/');
        } catch (err: any) {
          const msg = String(err?.message || '');
          if (msg.includes('404')) {
            const fallback = await fetchApi('/api/products/?isNewArrival=true');
            const fallbackList = Array.isArray(fallback?.results)
              ? fallback.results
              : Array.isArray(fallback)
                ? fallback
                : [];
            return {
              show_on_home: true,
              home_cards_limit: 5,
              count: typeof fallback?.count === 'number' ? fallback.count : fallbackList.length,
              results: fallbackList,
            };
          }
          throw err;
        }
      };

      const [productsData, categoriesData] = await Promise.all([
        fetchNewArrivalsHome(),
        fetchApi('/api/categories/')
      ]);

      const showOnHome = productsData?.show_on_home !== false;
      const cardsLimit =
        typeof productsData?.home_cards_limit === 'number' && productsData.home_cards_limit > 0
          ? productsData.home_cards_limit
          : 5;

      let fetchedNewArrivals = productsData?.results || productsData || [];
      if (!Array.isArray(fetchedNewArrivals)) fetchedNewArrivals = [];
      const totalCount = typeof productsData === 'object' && productsData !== null && 'count' in productsData && typeof productsData.count === 'number'
        ? productsData.count 
        : fetchedNewArrivals.length;

      setShowNewArrivalsOnHome(showOnHome);
      setHomeCardsLimit(cardsLimit);
      setTotalNewArrivals(totalCount);
      
      let list = Array.isArray(categoriesData) ? categoriesData : (categoriesData?.results || []);
      if (!Array.isArray(list)) list = [];

      setNewArrivals(showOnHome ? fetchedNewArrivals.slice(0, cardsLimit) : []);
      setCategories(list);
      hasLoadedRef.current = true;
      
      setShowErrorPage(false);
      firstErrorTimeRef.current = null;
      hasToastedRef.current = false;
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
    } catch (error: any) {
      // If data is already loaded and this is a background refresh, fail silently and keep current data
      if (isSilent || hasLoadedRef.current) {
        return;
      }

      const message = error?.message || 'Failed to fetch home page data.';
      
      let statusCode: number | string = 500;
      const statusMatch = String(message).match(/API error:\s*(\d+)/i);
      if (statusMatch) {
        statusCode = parseInt(statusMatch[1], 10);
      } else if (String(message).toLowerCase().includes('failed to fetch')) {
        statusCode = 503;
      }

      setErrorStatusCode(statusCode);

      if (!firstErrorTimeRef.current) {
        firstErrorTimeRef.current = Date.now();
      }

      if (!hasToastedRef.current) {
        addToast(`${message}. Retrying silently in background...`, 'error');
        hasToastedRef.current = true;
      }

      const elapsed = Date.now() - firstErrorTimeRef.current;
      if (elapsed >= 15000) {
        setShowErrorPage(true);
        if (retryTimerRef.current) {
          clearTimeout(retryTimerRef.current);
          retryTimerRef.current = null;
        }
      } else {
        if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
        retryTimerRef.current = setTimeout(() => {
          loadData(false);
        }, 3000);
      }
    } finally {
      if (!isSilent) {
        setLoadingNewArrivals(false);
        setLoadingCategories(false);
      }
    }
  }, [addToast]);

  useEffect(() => {
    let isMounted = true;
    loadData(Boolean(cachedNewArrivals && cachedCategories));

    // Gentle background refresh every 60 seconds
    const pollInterval = setInterval(() => {
      if (isMounted) {
        loadData(true);
      }
    }, 60000);

    return () => {
      isMounted = false;
      clearInterval(pollInterval);
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
      }
    };
  }, [loadData]);

  if (showErrorPage && !hasLoadedRef.current) {
    return (
      <NotFoundPage
        statusCode={errorStatusCode}
        onRetry={() => {
          firstErrorTimeRef.current = null;
          hasToastedRef.current = false;
          setShowErrorPage(false);
          loadData(false);
        }}
        title="Server Connection Error"
        description="Unable to load home page content from the backend server. Please check your connection and try again."
      />
    );
  }

  return (
    <PageTransition>
      <SEO
        title="Surya Teja Handlooms | Authentic Handloom Sarees"
        description="Surya Teja Handlooms offers authentic, handcrafted handloom sarees including Cotton Silk, Gajji Silk, Modal Silk, and Semi-Gadwal sarees crafted by traditional artisans."
        path="/"
      />
      <main className="w-full">
        {/* New Arrivals Rail */}
        {(loadingNewArrivals || showNewArrivalsOnHome) && (
          <section className="container-custom py-[32px] md:py-[40px] min-h-[380px] overflow-hidden">
            <div className="flex justify-between items-end mb-[16px] md:mb-[20px]">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-graphite">Fresh from the Looms</span>
                <h2 className="text-display mt-0.5">
                  New Arrivals
                </h2>
              </div>
              {totalNewArrivals > 0 && (
                <Link 
                  to="/products?isNewArrival=true"
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-carbon dark:text-white hover:text-carbon/70 dark:hover:text-white/70 transition-colors group py-1"
                >
                  <span>VIEW ALL ({totalNewArrivals})</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              )}
            </div>
            {loadingNewArrivals ? (
              <div className="flex overflow-x-auto gap-[20px] md:gap-[24px] scrollbar-hide pb-[16px] -mx-[16px] px-[16px] md:-mx-0 md:px-0">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="w-[260px] sm:w-[280px] md:w-[300px] shrink-0">
                    <ProductCardSkeleton />
                  </div>
                ))}
              </div>
            ) : newArrivals.length === 0 ? (
              <div className="py-12 text-center text-[13px] text-graphite">
                No new arrivals available at the moment.
              </div>
            ) : (
              <>
                <div 
                  ref={newArrivalsRef}
                  className="flex overflow-x-auto gap-[20px] md:gap-[24px] scroll-smooth scrollbar-hide pb-[16px] -mx-[16px] px-[16px] md:-mx-0 md:px-0 cursor-grab active:cursor-grabbing select-none items-stretch"
                >
                  {newArrivals.slice(0, homeCardsLimit).map((product, i) => (
                    <div key={product.id} className="w-[260px] sm:w-[280px] md:w-[300px] shrink-0">
                      <NewArrivalCard product={product} showDescription={true} priority={i === 0} />
                    </div>
                  ))}

                  {/* Ultra-Minimalist Button right at the side of the card */}
                  {(newArrivals.length > 2 || totalNewArrivals > newArrivals.length) && (
                    <div className="shrink-0 flex items-center justify-center pl-2 pr-6">
                      <Link 
                        to="/products?isNewArrival=true"
                        className="flex flex-col items-center justify-center gap-1.5 group cursor-pointer py-2 px-1 text-center"
                        title="View all new arrivals"
                      >
                        <div className="w-12 h-12 rounded-full border border-carbon/25 dark:border-white/30 group-hover:border-carbon dark:group-hover:border-white flex items-center justify-center bg-transparent group-hover:bg-carbon group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-black transition-all duration-300 group-hover:scale-105 shadow-2xs">
                          <ArrowRight className="w-4 h-4 text-carbon dark:text-white group-hover:text-white dark:group-hover:text-black group-hover:translate-x-0.5 transition-transform" />
                        </div>
                        <span className="text-[10px] font-sans font-bold uppercase tracking-widest text-carbon dark:text-white whitespace-nowrap mt-1">
                          VIEW ALL
                        </span>
                        <span className="text-[10px] font-mono font-medium text-graphite dark:text-zinc-400">
                          ({totalNewArrivals})
                        </span>
                      </Link>
                    </div>
                  )}
                </div>

                {/* Minimalist Centered Action Link matching top right style */}
                {(totalNewArrivals > newArrivals.length || totalNewArrivals > 4) && (
                  <div className="mt-8 flex justify-center">
                    <Link
                      to="/products?isNewArrival=true"
                      className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-widest text-carbon dark:text-white hover:text-carbon/70 dark:hover:text-white/70 transition-colors group py-2.5 px-4"
                    >
                      <span>Explore All New Arrivals ({totalNewArrivals})</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-300" />
                    </Link>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* Categories Horizontal Scroll */}
        <section className={`container-custom py-[32px] md:py-[40px] min-h-[420px] ${(loadingNewArrivals || showNewArrivalsOnHome) ? 'border-t border-smoke' : ''} overflow-hidden`}>
          <div className="flex justify-between items-end mb-[16px] md:mb-[20px]">
            <h2 className="text-[12px] font-bold uppercase tracking-widest text-carbon">Shop by Category</h2>
            {categories.length > 3 && (
              <div className="hidden md:flex items-center gap-[8px] text-[10px] uppercase tracking-widest text-graphite font-bold">
                <span>Scroll to explore</span>
                <MoveRight className="w-[12px] h-[12px]" />
              </div>
            )}
          </div>
          
          {loadingCategories ? (
            <div className="flex overflow-x-auto gap-[24px] scrollbar-hide pb-[16px] -mx-[16px] px-[16px] md:-mx-0 md:px-0">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="w-[80vw] md:w-[320px] lg:w-[400px] shrink-0">
                  <div className="w-full aspect-[3/4] bg-stone/40 animate-pulse rounded-lg border border-smoke" />
                </div>
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="py-12 text-center text-[13px] text-graphite">
              No categories available.
            </div>
          ) : (
            <>
              <div 
                ref={scrollRef}
                onScroll={handleScroll}
                className="flex overflow-x-auto gap-[24px] scroll-smooth scrollbar-hide pb-[16px] -mx-[16px] px-[16px] md:-mx-0 md:px-0 cursor-grab active:cursor-grabbing select-none"
              >
                {categories.map((category, i) => (
                  <div key={category.id} className="w-[80vw] md:w-[320px] lg:w-[400px] shrink-0">
                    <CategoryTile 
                      id={category.id}
                      name={category.name}
                      image={category.image}
                      priority={i < 2}
                    />
                  </div>
                ))}
              </div>

              {/* Minimalist Scroll Progress Bar */}
              {categories.length > 1 && (
                <div className="w-full h-[1.1px] bg-smoke mt-[8px] relative overflow-hidden">
                  <div 
                    className="h-full bg-carbon origin-left transition-transform duration-75 ease-out"
                    style={{ transform: `scaleX(${scrollProgress})`, transformOrigin: 'left' }}
                  />
                </div>
              )}
            </>
          )}
        </section>
        
        {/* Dynamic Gadwal Weaving Showcase Section */}
        <GadwalWeavingShowcaseSection />
      </main>
    </PageTransition>
  );
}
