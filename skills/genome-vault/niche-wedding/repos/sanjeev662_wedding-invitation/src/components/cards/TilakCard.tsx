"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  TopFlourish,
  SectionDivider,
  LotusMotif,
  OrnamentalBorder,
  SparkleField,
  FloatingPetals,
  Kalash,
  FloralCorner,
} from "@/components/Decorations";

export default function TilakCard() {
  return (
    <div className="parchment-bg floral-bg-pattern card-frame card-container relative overflow-hidden min-h-screen flex flex-col items-center justify-center">
      <div className="absolute inset-0 pointer-events-none z-0" />
      <div className="golden-glow absolute inset-0 pointer-events-none z-[1]" />
      <OrnamentalBorder color="#a07718" />
      <SparkleField count={8} />
      <FloatingPetals count={6} color="#d4af37" />

      {/* Floral corners */}
      <div className="absolute top-4 right-4 z-[15] opacity-65 -scale-x-100 hidden sm:block"><FloralCorner /></div>
      <div className="absolute bottom-4 left-4 z-[15] opacity-65 -scale-y-100 hidden sm:block"><FloralCorner /></div>

      <div className="relative z-30 text-center px-8 sm:px-14 md:px-20 py-10 sm:py-14 max-w-2xl mx-auto">
        <TopFlourish className="mx-auto mb-6" />

        {/* Kalash motif */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="flex justify-center mb-4"
        >
          <Kalash />
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="font-[family-name:var(--font-cinzel-decorative)] text-[#4a2210] text-sm sm:text-base tracking-[0.25em] uppercase mb-2 text-embossed"
        >
          Tilak Ceremony
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="font-[family-name:var(--font-great-vibes)] text-[#8b6508] text-2xl sm:text-3xl md:text-4xl mb-6 text-shadow-gold"
        >
          The Auspicious Beginning
        </motion.p>

        <SectionDivider />

        {/* Invitation text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="mb-8"
        >
          <p className="font-[family-name:var(--font-cormorant)] text-[#1e120a] text-base sm:text-lg md:text-xl leading-relaxed italic mb-6 text-readable">
            &ldquo;With the blessings of the Almighty and our revered elders, we joyfully invite you to the Tilak ceremony on the occasion of the wedding of our beloved daughter&rdquo;
          </p>

          <p className="font-[family-name:var(--font-great-vibes)] text-3xl sm:text-4xl gold-text mb-2">
            Annu Singh
          </p>
          <p className="font-[family-name:var(--font-cormorant)] text-[#3a2010] text-sm sm:text-base mb-1 font-medium text-readable">
            D/o Mr. Sanjay Singh &amp; Mrs. Reeta Singh
          </p>

          <div className="flex items-center justify-center gap-3 my-3">
            <div className="ornament-line w-10" />
            <span className="font-[family-name:var(--font-great-vibes)] text-[#8b6508] text-lg">with</span>
            <div className="ornament-line w-10" />
          </div>

          <p className="font-[family-name:var(--font-great-vibes)] text-3xl sm:text-4xl gold-text mb-2">
            Aman Singh
          </p>
          <p className="font-[family-name:var(--font-cormorant)] text-[#3a2010] text-sm sm:text-base mb-1 font-medium text-readable">
            S/o Mr. Munna Singh &amp; Mrs. Saroj Singh
          </p>
        </motion.div>

        <SectionDivider />

        {/* Date & Venue */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.8 }}
          className="event-info-box border border-[#a07718]/40"
          style={{
            background: "linear-gradient(135deg, rgba(245,230,200,0.5) 0%, rgba(234,210,162,0.35) 50%, rgba(245,230,200,0.5) 100%)",
            boxShadow: "0 4px 30px rgba(139,90,43,0.08), inset 0 0 30px rgba(245,230,200,0.3)",
          }}
        >
          <div className="absolute inset-2 border border-[#a07718]/20 rounded-sm pointer-events-none" />
          <div className="relative z-10">
            <p className="font-[family-name:var(--font-playfair-sc)] text-[#4a2210] section-label mb-2">
              Date
            </p>
            <p className="font-[family-name:var(--font-cinzel-decorative)] text-[#8b6508] text-xl sm:text-2xl mb-4 text-shadow-gold">
              26 April 2026
            </p>

            <div className="ornament-line my-4" />

            <p className="font-[family-name:var(--font-playfair-sc)] text-[#4a2210] section-label mb-2">
              Venue
            </p>
            <p className="font-[family-name:var(--font-cormorant)] text-[#1e120a] text-lg sm:text-xl font-semibold">
              Ratsar, Garwar
            </p>
            <p className="font-[family-name:var(--font-cormorant)] text-[#3a2010] text-sm font-medium">
              Ballia, Uttar Pradesh
            </p>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1 }}
          className="font-[family-name:var(--font-cormorant)] text-[#3a2010] text-sm sm:text-base italic mt-6 text-readable"
        >
          Your presence and blessings are humbly requested
        </motion.p>

        <LotusMotif className="mx-auto mt-6" />
        <TopFlourish className="mx-auto mt-6 rotate-180" />
      </div>
    </div>
  );
}
