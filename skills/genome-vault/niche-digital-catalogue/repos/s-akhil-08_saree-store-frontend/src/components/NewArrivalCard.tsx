import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product } from '../data/mockData';
import { buildProductPath } from '../utils/seoUrl';

interface NewArrivalCardProps {
  product: Product;
  showDescription?: boolean;
  priority?: boolean;
}

interface ColorVariantItem {
  id?: string;
  color: string;
  image: string;
}

export default function NewArrivalCard({ product, showDescription = true, priority = false }: NewArrivalCardProps) {
  const [selectedVarIndex, setSelectedVarIndex] = useState(0);

  // Extract unique colors/variants, taking ONLY the first image for each available color
  const colorVariants = useMemo<ColorVariantItem[]>(() => {
    const list: ColorVariantItem[] = [];
    const seenColors = new Set<string>();

    if (Array.isArray(product.variants) && product.variants.length > 0) {
      product.variants.forEach(v => {
        const colorName = (v.color || '').trim();
        const colorKey = colorName.toLowerCase();
        if (colorName && !seenColors.has(colorKey)) {
          const firstImg = v.image || (Array.isArray(v.images) && v.images.length > 0 ? v.images[0] : product.image);
          if (firstImg) {
            seenColors.add(colorKey);
            list.push({
              id: v.id ? String(v.id) : undefined,
              color: colorName,
              image: firstImg
            });
          }
        }
      });
    }

    if (list.length === 0) {
      list.push({
        color: 'Original',
        image: product.image || ''
      });
    }

    return list;
  }, [product]);

  const isVideo = (url: string) => /\.(mp4|webm|ogg)(\?.*)?$/i.test(url);

  // Preload all color variant images immediately so swatch hover/click switching is instant (0ms delay)
  useEffect(() => {
    if (!colorVariants || colorVariants.length <= 1) return;
    colorVariants.forEach((v) => {
      if (v.image && !isVideo(v.image)) {
        const img = new Image();
        img.src = v.image;
      }
    });
  }, [colorVariants]);

  const activeVariant = colorVariants[selectedVarIndex] || colorVariants[0];

  const targetUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (activeVariant?.id) params.set('variant', activeVariant.id);
    if (activeVariant?.color && activeVariant.color !== 'Original') params.set('color', activeVariant.color);
    const queryString = params.toString();
    return buildProductPath(product, queryString);
  }, [product, activeVariant]);

  return (
    <Link 
      to={targetUrl} 
      aria-label={`${product.name} - ${activeVariant.color}`} 
      className="group flex flex-col w-full card-hover p-[18px] sm:p-[20px] relative h-full rounded-[24px] transition-all duration-400 text-left block cursor-pointer"
    >
      {/* Main Variant Display Image Container */}
      <div className="relative w-full aspect-[3/4] bg-stone/40 dark:bg-stone/20 rounded-[16px] overflow-hidden shadow-inner group/cardimg mb-[12px]">
        {colorVariants.map((variant, idx) => {
          const isCurrent = idx === selectedVarIndex;
          return (
            <div 
              key={variant.id || idx}
              className={`absolute inset-0 w-full h-full transition-opacity duration-200 ease-out ${
                isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              {isVideo(variant.image) ? (
                <video 
                  src={variant.image} 
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 pointer-events-none"
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              ) : (
                <img 
                  src={variant.image} 
                  alt={`${product.name} ${variant.color}`} 
                  width={300}
                  height={400}
                  loading={priority && idx === 0 ? "eager" : "lazy"}
                  decoding="async"
                  sizes="(max-width: 640px) 260px, (max-width: 768px) 280px, 300px"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 pointer-events-none"
                />
              )}
            </div>
          );
        })}

        {/* New Arrival Badge */}
        {product.isNewArrival && (
          <div className="absolute top-[8px] left-[8px] bg-carbon/90 dark:bg-white text-white dark:text-black text-[9px] font-extrabold uppercase tracking-wider px-[8px] py-[3px] rounded-[6px] z-20 backdrop-blur-sm shadow-sm border border-transparent dark:border-white/20">
            New
          </div>
        )}

        {/* In-Card Slide Navigation Arrows */}
        {colorVariants.length > 1 && (
          <div className="absolute inset-0 pointer-events-none z-20 flex items-center justify-between px-[6px] opacity-100 md:opacity-0 md:group-hover/cardimg:opacity-100 transition-opacity duration-200">
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setSelectedVarIndex(prev => (prev - 1 + colorVariants.length) % colorVariants.length);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedVarIndex(prev => (prev - 1 + colorVariants.length) % colorVariants.length);
                }
              }}
              className="pointer-events-auto w-[28px] h-[28px] rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center shadow-md transition-all active:scale-95 cursor-pointer"
              aria-label="Previous color variant"
            >
              <ChevronLeft className="w-[16px] h-[16px]" />
            </span>

            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setSelectedVarIndex(prev => (prev + 1) % colorVariants.length);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedVarIndex(prev => (prev + 1) % colorVariants.length);
                }
              }}
              className="pointer-events-auto w-[28px] h-[28px] rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center shadow-md transition-all active:scale-95 cursor-pointer"
              aria-label="Next color variant"
            >
              <ChevronRight className="w-[16px] h-[16px]" />
            </span>
          </div>
        )}
      </div>

      {/* Minimalist Color Swatch Selector Row (Displays 1 image per color) */}
      {colorVariants.length > 1 && (
        <div 
          className="flex items-center justify-between gap-[8px] mb-[8px] py-[6px] px-[2px] min-h-[34px] select-none"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          <div className="flex items-center gap-[8px] py-[2px] px-[2px]">
            {colorVariants.map((variant, idx) => {
              const isSelected = idx === selectedVarIndex;
              return (
                <span
                  key={variant.id || idx}
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedVarIndex(idx);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedVarIndex(idx);
                    }
                  }}
                  onMouseEnter={() => setSelectedVarIndex(idx)}
                  aria-label={`Select ${variant.color} color variant`}
                  title={variant.color}
                  className={`relative w-[22px] h-[22px] rounded-full overflow-hidden border transition-all duration-200 cursor-pointer shrink-0 ${
                    isSelected 
                      ? 'border-2 border-carbon dark:border-white scale-110 shadow-md z-10' 
                      : 'border-smoke hover:border-carbon dark:border-white/30 dark:hover:border-white opacity-70 hover:opacity-100'
                  }`}
                >
                  <img 
                    src={variant.image} 
                    alt={variant.color} 
                    className="w-full h-full object-cover pointer-events-none rounded-full"
                  />
                </span>
              );
            })}
          </div>

          <span className="text-[10px] uppercase font-bold text-graphite/80 dark:text-zinc-400 tracking-wider truncate max-w-[120px] text-right">
            {activeVariant.color}
          </span>
        </div>
      )}

      {/* Title & Brand Info */}
      <div className="flex flex-col flex-1 mt-auto">
        <h3 className="font-serif text-[17px] md:text-[19px] text-carbon dark:text-white leading-tight truncate mb-[4px]">
          {product.name}
        </h3>
        <span className="font-sans font-bold text-[10px] text-graphite dark:text-zinc-400 uppercase tracking-widest mb-[6px]">
          {product.brand}
        </span>
        {showDescription && (
          <span className="font-sans text-[12px] text-graphite dark:text-zinc-300 line-clamp-2 leading-relaxed min-h-[36px]">
            {product.description}
          </span>
        )}
      </div>
    </Link>
  );
}
