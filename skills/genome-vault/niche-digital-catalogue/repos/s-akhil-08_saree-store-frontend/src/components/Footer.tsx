import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, ArrowRight } from 'lucide-react';
import { InstagramIcon, YouTubeIcon } from './SocialIcons';
import { fetchApi } from '../api';
import { useTheme } from '../context/ThemeContext';
import { buildCategoryPath } from '../utils/seoUrl';

export default function Footer() {
  const { isDark } = useTheme();
  const [categories, setCategories] = useState<any[]>([]);
  const [loadingCats, setLoadingCats] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoadingCats(true);
    fetchApi('/api/categories/')
      .then((data) => {
        if (!isMounted) return;
        const catList = Array.isArray(data) ? data : (data?.results || []);
        setCategories(catList);
      })
      .catch(() => {
        // Fallback gracefully on error
      })
      .finally(() => {
        if (isMounted) setLoadingCats(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Display top 6 categories in footer for clean vertical balance
  const displayedCategories = categories.slice(0, 6);
  const hasMoreCategories = categories.length > 6;

  return (
    <footer className="bg-stone/85 dark:bg-[#121217]/90 backdrop-blur-xl text-carbon dark:text-white pt-[72px] pb-[48px] w-full mt-[72px] border-t border-smoke/70 dark:border-white/10 shadow-2xl relative z-10">
      <div className="container-custom max-w-[1200px] grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] lg:grid-cols-[1.1fr_1fr_1.3fr] gap-[32px] md:gap-[40px] lg:gap-[64px]">

        <div>
          <h3 className="font-sans text-[13px] font-bold mb-[24px] uppercase tracking-wider text-carbon dark:text-white">SURYA TEJA HANDLOOM</h3>
          <p className="font-sans text-[13px] text-graphite dark:text-zinc-200 mb-[16px] leading-relaxed pr-[16px]">
            Handlooms in your pocket. Shop easily and quickly on our website.
          </p>
        </div>

        <div>
          <h3 className="font-sans text-[13px] font-bold mb-[24px] uppercase tracking-wider text-carbon dark:text-white">CATEGORIES</h3>
          <div className="flex flex-col gap-[16px] font-sans text-[13px]">
            {loadingCats && categories.length === 0 ? (
              <span className="text-graphite dark:text-zinc-400 animate-pulse">Loading categories...</span>
            ) : categories.length === 0 ? (
              <span className="text-graphite dark:text-zinc-300">No categories available</span>
            ) : (
              <>
                <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-[12px] md:gap-[16px]">
                  {displayedCategories.map((cat) => (
                    <li key={cat.id}>
                      <Link 
                        to={buildCategoryPath(cat)} 
                        className="text-graphite dark:text-zinc-200 hover:text-carbon dark:hover:text-white hover:translate-x-1 transition-all duration-300 inline-block font-medium truncate max-w-full"
                        title={cat.name}
                      >
                        {cat.name}
                      </Link>
                    </li>
                  ))}
                </ul>
                
                <Link 
                  to="/products" 
                  className="mt-[4px] inline-flex items-center gap-[6px] text-[11px] font-bold uppercase tracking-wider text-carbon dark:text-zinc-100 hover:text-carbon/70 dark:hover:text-white transition-colors group"
                >
                  <span>{hasMoreCategories ? `View All Categories (${categories.length})` : 'Browse All Products'}</span>
                  <ArrowRight className="w-[12px] h-[12px] group-hover:translate-x-1 transition-transform" />
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="min-w-0">
          <h3 className="font-sans text-[13px] font-bold mb-[24px] uppercase tracking-wider text-carbon dark:text-white">CUSTOMER SERVICE</h3>
          <div className="flex flex-col gap-[16px] font-sans text-[13px]">
            <div className="flex flex-col gap-[8px]">
              <span className="text-[15px] font-bold text-carbon dark:text-white">C. Santhosh Kumar</span>
              <a href="tel:+919885878551" className="flex items-center gap-[8px] text-graphite dark:text-zinc-200 hover:text-carbon dark:hover:text-white transition-colors group">
                <Phone className="w-[14px] h-[14px] text-graphite dark:text-zinc-400 group-hover:text-carbon dark:group-hover:text-white transition-colors shrink-0" />
                <span>+91 98858 78551</span>
              </a>
              <a href="tel:+919381513921" className="flex items-center gap-[8px] text-graphite dark:text-zinc-200 hover:text-carbon dark:hover:text-white transition-colors group">
                <Phone className="w-[14px] h-[14px] text-graphite dark:text-zinc-400 group-hover:text-carbon dark:group-hover:text-white transition-colors shrink-0" />
                <span>+91 93815 13921</span>
              </a>
            </div>
            <a 
              href="https://mail.google.com/mail/?view=cm&fs=1&to=suryatejagadwalsareehouse@gmail.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-[8px] text-graphite dark:text-zinc-200 hover:text-carbon dark:hover:text-white transition-colors group max-w-full"
            >
              <Mail className="h-[14px] w-[14px] shrink-0 text-graphite dark:text-zinc-400 group-hover:text-carbon dark:group-hover:text-white transition-colors" />
              <span className="whitespace-nowrap text-[11.5px] sm:text-[12.5px] md:text-[12px] lg:text-[13px]">
                suryatejagadwalsareehouse@gmail.com
              </span>
            </a>
          </div>
        </div>

      </div>

      {/* Bottom Row: Community & Social Hub */}
      <div className="container-custom mt-[48px] md:mt-[72px] pt-[32px] border-t border-smoke/70 dark:border-white/10 flex flex-col items-start gap-[16px]">
        <div className="flex flex-col gap-[4px]">
          <span className="text-[12px] font-bold uppercase tracking-widest text-carbon dark:text-white">
            Join Our Community
          </span>
          <p className="text-[13px] text-graphite dark:text-zinc-200 leading-relaxed">
            Connect with us on WhatsApp, Instagram, YouTube & more
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-[12px]">
          <a
            href="https://www.instagram.com/suryatejagadwalsarees/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow us on Instagram"
            className="inline-flex items-center gap-[8px] px-[18px] py-[9px] rounded-full bg-gradient-to-r from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white text-[12px] font-bold tracking-wide shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 group"
          >
            <InstagramIcon size={16} className="text-white group-hover:scale-110 transition-transform" />
            <span>Instagram</span>
          </a>

          <a
            href="https://www.youtube.com/@suryatejagadwalsarees"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Subscribe on YouTube"
            className="inline-flex items-center gap-[8px] px-[18px] py-[9px] rounded-full bg-[#FF0000] text-white text-[12px] font-bold tracking-wide shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 group"
          >
            <YouTubeIcon size={16} className="text-white group-hover:scale-110 transition-transform" />
            <span>YouTube</span>
          </a>

          <a
            href={`https://surya-teja-socials.vercel.app/?theme=${isDark ? 'dark' : 'light'}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-[6px] px-[14px] py-[8px] rounded-full border border-carbon/20 dark:border-white/20 text-[11px] font-semibold text-graphite dark:text-zinc-300 hover:text-carbon dark:hover:text-white hover:border-carbon/50 dark:hover:border-white/50 bg-transparent hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-300 group"
          >
            <span>All Channels (Social Hub)</span>
            <ArrowRight className="w-[11px] h-[11px] group-hover:translate-x-1 transition-transform" />
          </a>
        </div>
      </div>
    </footer>
  );
}
