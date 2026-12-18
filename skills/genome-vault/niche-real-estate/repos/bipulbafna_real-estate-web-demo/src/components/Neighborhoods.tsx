"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";

type Neighborhood = {
  id: number;
  name: string;
  vibe: string;
  averagePrice: string;
  inventory: string;
  image: string;
};

const neighborhoods: Neighborhood[] = [
  {
    id: 1,
    name: "Soho Creative Quarter",
    vibe: "Artful loft living surrounded by flagship fashion houses.",
    averagePrice: "$2.9M Avg. list",
    inventory: "18 active listings",
    image:
      "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=1100&q=80",
  },
  {
    id: 2,
    name: "Pacific Heights",
    vibe: "Iconic Victorians with skyline-to-bay sightlines.",
    averagePrice: "$3.4M Avg. list",
    inventory: "11 active listings",
    image:
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1100&q=80",
  },
  {
    id: 3,
    name: "River North",
    vibe: "Modern glass towers and Michelin dining steps away.",
    averagePrice: "$1.8M Avg. list",
    inventory: "23 active listings",
    image:
      "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=1100&q=80",
  },
  {
    id: 4,
    name: "Chelsea Arts District",
    vibe: "Gallery-lined streets meet luxury high-rises.",
    averagePrice: "$3.1M Avg. list",
    inventory: "15 active listings",
    image:
      "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=1100&q=80",
  },
  {
    id: 5,
    name: "Nob Hill",
    vibe: "Historic mansions with cable car charm.",
    averagePrice: "$4.2M Avg. list",
    inventory: "8 active listings",
    image:
      "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=1100&q=80",
  },
  {
    id: 6,
    name: "Coral Gables",
    vibe: "Mediterranean revival architecture and tree-lined streets.",
    averagePrice: "$2.4M Avg. list",
    inventory: "27 active listings",
    image:
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1100&q=80",
  },
  {
    id: 7,
    name: "West Village",
    vibe: "Cobblestone streets with brownstone elegance.",
    averagePrice: "$3.8M Avg. list",
    inventory: "12 active listings",
    image:
      "https://images.unsplash.com/photo-1546984575-757f4f7c13cf?auto=format&fit=crop&w=1100&q=80",
  },
  {
    id: 8,
    name: "Marina District",
    vibe: "Waterfront living with bay views and parks.",
    averagePrice: "$2.6M Avg. list",
    inventory: "19 active listings",
    image:
      "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=1100&q=80",
  },
  {
    id: 9,
    name: "South Beach",
    vibe: "Art Deco glamour meets ocean lifestyle.",
    averagePrice: "$1.9M Avg. list",
    inventory: "31 active listings",
    image:
      "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=1100&q=80",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 60, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5 },
  },
};

export default function Neighborhoods() {
  const [showAll, setShowAll] = useState(false);
  const displayedNeighborhoods = showAll ? neighborhoods : neighborhoods.slice(0, 6);
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { 
      loop: true, 
      align: 'start',
      slidesToScroll: 1,
    },
    [Autoplay({ delay: 3500, stopOnInteraction: false })]
  );

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  return (
    <section
      id="neighborhoods"
      className="mx-auto max-w-7xl px-6 py-20 lg:px-8"
    >
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
        className="flex flex-wrap items-center justify-between gap-6"
      >
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-400">
            Explore Neighborhoods
          </p>
          <h2 className="mt-2 text-3xl font-semibold text-slate-900">
            Discover your perfect location
          </h2>
        </div>
        <motion.button
          onClick={() => setShowAll(!showAll)}
          whileHover={{ scale: 1.08, y: -2 }}
          whileTap={{ scale: 0.95 }}
          animate={{ 
            boxShadow: showAll 
              ? "0 4px 20px rgba(5, 150, 105, 0.15)" 
              : "0 10px 30px rgba(5, 150, 105, 0.25)"
          }}
          className="group relative overflow-hidden rounded-full border-2 border-emerald-500 bg-gradient-to-r from-emerald-500 to-emerald-600 px-8 py-3.5 text-base font-bold text-white shadow-lg transition-all hover:from-emerald-600 hover:to-emerald-700"
        >
          <motion.span
            className="absolute inset-0 bg-white"
            initial={{ x: "-100%" }}
            whileHover={{ x: "100%" }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            style={{ opacity: 0.2 }}
          />
          <span className="relative z-10 flex items-center gap-2">
            {showAll ? "Show Less" : "View More Areas"}
            <motion.svg
              animate={{ rotate: showAll ? 180 : 0 }}
              transition={{ duration: 0.3 }}
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </motion.svg>
          </span>
        </motion.button>
      </motion.div>

      {!showAll ? (
        /* Carousel View */
        <div className="relative mt-10">
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex">
              {displayedNeighborhoods.map((area) => (
                <div 
                  key={area.id} 
                  className="flex-[0_0_100%] min-w-0 md:flex-[0_0_50%] lg:flex-[0_0_33.333%] pl-4"
                  style={{ paddingRight: '1rem' }}
                >
                  <motion.article
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.3 } }}
                    className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-[0_10px_35px_rgba(15,23,42,0.08)] h-full"
                  >
                    <div
                      className="h-48 w-full rounded-2xl bg-cover bg-center"
                      style={{ backgroundImage: `url(${area.image})` }}
                      role="img"
                      aria-label={area.name}
                    />
                    <h3 className="mt-6 text-2xl font-semibold text-slate-900">
                      {area.name}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600">{area.vibe}</p>
                    <div className="mt-6 space-y-2 text-sm">
                      <p className="font-semibold text-slate-900">
                        {area.averagePrice}
                      </p>
                      <p className="text-slate-500">{area.inventory}</p>
                    </div>
                    <Link 
                      href={`/#connect?neighborhood=${encodeURIComponent(area.name)}&price=${encodeURIComponent(area.averagePrice)}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        // Scroll to connect section
                        setTimeout(() => {
                          const connectSection = document.getElementById('connect');
                          if (connectSection) {
                            connectSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }
                        }, 100);
                      }}
                    >
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="mt-6 w-full rounded-2xl border border-slate-200 py-3 text-sm font-semibold text-slate-800 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white"
                      >
                        Schedule preview tour
                      </motion.button>
                    </Link>
                  </motion.article>
                </div>
              ))}
            </div>
          </div>

          {/* Carousel Navigation Buttons */}
          <motion.button
            onClick={scrollPrev}
            whileHover={{ scale: 1.15, x: -4 }}
            whileTap={{ scale: 0.9 }}
            className="absolute -left-6 top-1/2 -translate-y-1/2 z-10 flex h-14 w-14 items-center justify-center rounded-full border-2 border-emerald-500 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-[0_8px_30px_rgba(16,185,129,0.4)] backdrop-blur transition-all hover:shadow-[0_12px_40px_rgba(16,185,129,0.6)]"
            aria-label="Previous"
          >
            <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </motion.button>
          <motion.button
            onClick={scrollNext}
            whileHover={{ scale: 1.15, x: 4 }}
            whileTap={{ scale: 0.9 }}
            className="absolute -right-6 top-1/2 -translate-y-1/2 z-10 flex h-14 w-14 items-center justify-center rounded-full border-2 border-emerald-500 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-[0_8px_30px_rgba(16,185,129,0.4)] backdrop-blur transition-all hover:shadow-[0_12px_40px_rgba(16,185,129,0.6)]"
            aria-label="Next"
          >
            <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </motion.button>
        </div>
      ) : (
        /* Grid View */
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="mt-10 grid gap-8 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {displayedNeighborhoods.map((area, index) => (
              <motion.article
                key={area.id}
                layout
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.3 } }}
                whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.3 } }}
                transition={{ delay: index * 0.05 }}
                className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-[0_10px_35px_rgba(15,23,42,0.08)]"
              >
                <div
                  className="h-48 w-full rounded-2xl bg-cover bg-center"
                  style={{ backgroundImage: `url(${area.image})` }}
                  role="img"
                  aria-label={area.name}
                />
                <h3 className="mt-6 text-2xl font-semibold text-slate-900">
                  {area.name}
                </h3>
                <p className="mt-2 text-sm text-slate-600">{area.vibe}</p>
                <div className="mt-6 space-y-2 text-sm">
                  <p className="font-semibold text-slate-900">
                    {area.averagePrice}
                  </p>
                  <p className="text-slate-500">{area.inventory}</p>
                </div>
                <Link 
                  href={`/#connect?neighborhood=${encodeURIComponent(area.name)}&price=${encodeURIComponent(area.averagePrice)}`}
                  onClick={() => {
                    // Scroll to connect section
                    setTimeout(() => {
                      const connectSection = document.getElementById('connect');
                      if (connectSection) {
                        connectSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }
                    }, 100);
                  }}
                >
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="mt-6 w-full rounded-2xl border border-slate-200 py-3 text-sm font-semibold text-slate-800 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white"
                  >
                    Schedule preview tour
                  </motion.button>
                </Link>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}

