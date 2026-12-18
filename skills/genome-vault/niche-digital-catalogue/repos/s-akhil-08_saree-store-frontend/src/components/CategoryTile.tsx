import { Link } from 'react-router-dom';
import SmoothImage from './SmoothImage';
import { buildCategoryPath } from '../utils/seoUrl';

interface CategoryTileProps {
  id: string;
  name: string;
  image: string;
  priority?: boolean;
}

export default function CategoryTile({ id, name, image, priority = false }: CategoryTileProps) {
  const isVideo = (url: string) => /\.(mp4|webm|ogg)(\?.*)?$/i.test(url);

  return (
    <Link 
      to={buildCategoryPath({ id, name })} 
      aria-label={name} 
      className="group relative block w-full aspect-[3/4] overflow-hidden rounded-[24px] card-hover border border-white/60 dark:border-white/15 transition-all duration-400"
    >
      {isVideo(image) ? (
        <video 
          src={image} 
          className="w-full h-full object-cover brightness-[1.02] contrast-[1.02] saturate-[1.04] transition-transform duration-700 ease-out group-hover:scale-105"
          autoPlay
          muted
          loop
          playsInline
        />
      ) : priority ? (
        <img 
          src={image} 
          alt={name} 
          width={400}
          height={533}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          sizes="(max-width: 640px) 80vw, (max-width: 1024px) 320px, 400px"
          className="w-full h-full object-cover brightness-[1.02] contrast-[1.02] saturate-[1.04] transition-transform duration-700 ease-out group-hover:scale-105"
        />
      ) : (
        <SmoothImage 
          src={image} 
          alt={name} 
          width={400}
          height={533}
          sizes="(max-width: 640px) 80vw, (max-width: 1024px) 320px, 400px"
          decoding="async"
          loading="lazy"
          className="w-full h-full object-cover brightness-[1.02] contrast-[1.02] saturate-[1.04] transition-transform duration-700 ease-out group-hover:scale-105"
        />
      )}
      
      {/* Sheer minimal bottom vignette to anchor the card without dulling saree colors */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />

      {/* Center text container with high-contrast text shadow for 100% legibility while keeping saree colors 100% bright and vibrant */}
      <div className="absolute inset-0 flex items-center justify-center p-4 text-center pointer-events-none">
        <h2 className="text-white text-heading-lg font-sans tracking-heading-lg font-medium drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] [text-shadow:_0_2px_4px_rgba(0,0,0,1),_0_4px_16px_rgba(0,0,0,0.95),_0_0_24px_rgba(0,0,0,0.85)] group-hover:scale-105 transition-transform duration-300">
          {name}
        </h2>
      </div>
    </Link>
  );
}
