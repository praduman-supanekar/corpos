"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { properties } from "@/data/properties";
import { useWishlist } from "@/contexts/WishlistContext";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 50, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5 },
  },
};

export default function FeaturedProperties() {
  const [showAll, setShowAll] = useState(false);
  const displayedProperties = showAll ? properties : properties.slice(0, 6);
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { 
      loop: true, 
      align: 'start',
      slidesToScroll: 1,
    },
    [Autoplay({ delay: 3000, stopOnInteraction: false })]
  );

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  return (
    <section id="residences" className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
        className="flex flex-wrap items-center justify-between gap-6"
      >
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-400">
            Featured Residences
          </p>
          <h2 className="mt-2 text-3xl font-semibold text-slate-900">
            On-market & discreet listings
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
            {showAll ? "Show Less" : "View All Markets"}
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
              {displayedProperties.map((home) => (
                <div 
                  key={home.id}
                  className="flex-[0_0_100%] min-w-0 md:flex-[0_0_50%] lg:flex-[0_0_33.333%] pl-4"
                  style={{ paddingRight: '1rem' }}
                >
                  <Link href={`/property/${home.id}`} className="block h-full"
                >
                  <motion.article
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    whileHover={{ y: -10, transition: { duration: 0.3 } }}
                    className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.08)] transition hover:shadow-[0_20px_60px_rgba(15,23,42,0.12)] cursor-pointer h-full"
                  >
                    <div className="relative">
                      <div
                        className="h-64 w-full bg-cover bg-center"
                        style={{ backgroundImage: `url(${home.images[0]})` }}
                        role="img"
                        aria-label={home.title}
                      />
                      <motion.button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleWishlist(home.id);
                        }}
                        whileHover={{ scale: 1.15 }}
                        whileTap={{ scale: 0.9 }}
                        className={`absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full backdrop-blur-md transition-all ${
                          isInWishlist(home.id)
                            ? "bg-red-500 shadow-lg"
                            : "bg-white/90 hover:bg-white"
                        }`}
                      >
                        <svg
                          className={`h-6 w-6 ${
                            isInWishlist(home.id) ? "text-white" : "text-slate-700"
                          }`}
                          fill={isInWishlist(home.id) ? "currentColor" : "none"}
                          stroke="currentColor"
                          strokeWidth={2}
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                          />
                        </svg>
                      </motion.button>
                    </div>
                    <div className="space-y-4 px-7 py-8">
                      <div className="flex flex-wrap gap-2">
                        {home.badges.map((badge) => (
                          <span
                            key={badge}
                            className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
                          >
                            {badge}
                          </span>
                        ))}
                      </div>
                      <div>
                        <h3 className="text-2xl font-semibold text-slate-900">
                          {home.title}
                        </h3>
                        <p className="text-slate-500">{home.location}</p>
                      </div>
                      <p className="text-lg font-medium text-slate-700">{home.price}</p>
                      <p className="text-sm text-slate-500">
                        {home.beds} Beds • {home.baths} Baths • {home.sqft} sqft
                      </p>
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full rounded-2xl border border-slate-900/10 bg-slate-900/5 py-3 text-center text-sm font-semibold text-slate-900 transition hover:bg-slate-900 hover:text-white"
                      >
                        View details
                      </motion.div>
                    </div>
                  </motion.article>
                  </Link>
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
          className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {displayedProperties.map((home, index) => (
              <Link key={home.id} href={`/property/${home.id}`} className="block">
                <motion.article
                  layout
                  variants={cardVariants}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.3 } }}
                  whileHover={{ y: -10, transition: { duration: 0.3 } }}
                  transition={{ delay: index * 0.05 }}
                  className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.08)] transition hover:shadow-[0_20px_60px_rgba(15,23,42,0.12)] cursor-pointer"
                >
                  <div className="relative">
                    <div
                      className="h-64 w-full bg-cover bg-center"
                      style={{ backgroundImage: `url(${home.images[0]})` }}
                      role="img"
                      aria-label={home.title}
                    />
                    <motion.button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleWishlist(home.id);
                      }}
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.9 }}
                      className={`absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full backdrop-blur-md transition-all ${
                        isInWishlist(home.id)
                          ? "bg-red-500 shadow-lg"
                          : "bg-white/90 hover:bg-white"
                      }`}
                    >
                      <svg
                        className={`h-6 w-6 ${
                          isInWishlist(home.id) ? "text-white" : "text-slate-700"
                        }`}
                        fill={isInWishlist(home.id) ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth={2}
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                        />
                      </svg>
                    </motion.button>
                  </div>
                  <div className="space-y-4 px-7 py-8">
                    <div className="flex flex-wrap gap-2">
                      {home.badges.map((badge) => (
                        <span
                          key={badge}
                          className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                    <div>
                      <h3 className="text-2xl font-semibold text-slate-900">
                        {home.title}
                      </h3>
                      <p className="text-slate-500">{home.location}</p>
                    </div>
                    <p className="text-lg font-medium text-slate-700">{home.price}</p>
                    <p className="text-sm text-slate-500">
                      {home.beds} Beds • {home.baths} Baths • {home.sqft} sqft
                    </p>
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full rounded-2xl border border-slate-900/10 bg-slate-900/5 py-3 text-center text-sm font-semibold text-slate-900 transition hover:bg-slate-900 hover:text-white"
                    >
                      View details
                    </motion.div>
                  </div>
                </motion.article>
              </Link>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}

