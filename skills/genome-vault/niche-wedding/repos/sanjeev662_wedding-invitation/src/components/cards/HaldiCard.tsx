"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  TopFlourish,
  SectionDivider,
  LotusMotif,
  OrnamentalBorder,
  TurmericDust,
  FloatingPetals,
  MarigoldGarland,
  FloralCorner,
} from "@/components/Decorations";

export default function HaldiCard() {
  return (
    <div className="parchment-bg parchment-haldi card-frame card-container relative overflow-hidden min-h-screen flex flex-col items-center justify-center">
      <div className="absolute inset-0 pointer-events-none z-0" />
      {/* Warm yellow glow */}
      <div className="absolute inset-0 pointer-events-none z-[1]"
        style={{ background: "radial-gradient(ellipse at 50% 35%, rgba(230,180,34,0.14) 0%, rgba(230,180,34,0.05) 40%, transparent 70%)" }}
      />
      <OrnamentalBorder color="#b8920e" />
      <TurmericDust count={12} />
      <FloatingPetals count={5} color="#e6b422" />

      {/* Marigold garlands draping from top */}
      <div className="absolute top-0 left-0 right-0 z-20 pointer-events-none">
        <MarigoldGarland />
      </div>

      {/* Floral corners */}
      <div className="absolute bottom-4 right-4 z-[15] opacity-65 -scale-x-100 -scale-y-100 hidden sm:block"><FloralCorner color="#9a7a1e" /></div>

      <div className="relative z-30 text-center px-8 sm:px-14 md:px-20 py-10 sm:py-14 max-w-2xl mx-auto">
        <TopFlourish className="mx-auto mb-4" color="#9a7a1e" />

        {/* Haldi pot icon */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, type: "spring" }}
          className="flex justify-center mb-4"
        >
          <svg viewBox="0 0 80 80" className="w-16 h-16 sm:w-20 sm:h-20" fill="none">
            {/* Two open palms with turmeric */}
            {/* Left palm */}
            <path d="M8,50 Q6,42 10,36 L12,28 Q13,25 15,28 L15,36 L17,24 Q18,21 20,24 L19,36 L21,22 Q22,19 24,22 L23,36 L25,26 Q26,23 28,26 L26,40 Q26,48 22,54 Q18,58 12,56 Q8,54 8,50 Z"
              fill="#e6b422" opacity="0.8" />
            <path d="M8,50 Q6,42 10,36 L12,28 Q13,25 15,28 L15,36 L17,24 Q18,21 20,24 L19,36 L21,22 Q22,19 24,22 L23,36 L25,26 Q26,23 28,26 L26,40 Q26,48 22,54 Q18,58 12,56 Q8,54 8,50 Z"
              stroke="#9a7a1e" strokeWidth="1" fill="none" opacity="0.7" />
            {/* Right palm */}
            <path d="M72,50 Q74,42 70,36 L68,28 Q67,25 65,28 L65,36 L63,24 Q62,21 60,24 L61,36 L59,22 Q58,19 56,22 L57,36 L55,26 Q54,23 52,26 L54,40 Q54,48 58,54 Q62,58 68,56 Q72,54 72,50 Z"
              fill="#e6b422" opacity="0.8" />
            <path d="M72,50 Q74,42 70,36 L68,28 Q67,25 65,28 L65,36 L63,24 Q62,21 60,24 L61,36 L59,22 Q58,19 56,22 L57,36 L55,26 Q54,23 52,26 L54,40 Q54,48 58,54 Q62,58 68,56 Q72,54 72,50 Z"
              stroke="#9a7a1e" strokeWidth="1" fill="none" opacity="0.7" />
            {/* Turmeric paste blob between hands */}
            <ellipse cx="40" cy="48" rx="10" ry="8" fill="#f0c940" opacity="0.8" />
            <ellipse cx="40" cy="46" rx="7" ry="5" fill="#ffe066" opacity="0.6" />
            {/* Yellow splashes */}
            <circle cx="32" cy="38" r="3" fill="#e6b422" opacity="0.6" />
            <circle cx="48" cy="36" r="2.5" fill="#f0c940" opacity="0.55" />
            <circle cx="40" cy="32" r="2" fill="#e6b422" opacity="0.5" />
            <circle cx="35" cy="60" r="2" fill="#f0c940" opacity="0.45" />
            <circle cx="46" cy="58" r="1.5" fill="#e6b422" opacity="0.4" />
            {/* Turmeric drops */}
            <circle cx="40" cy="62" r="1.5" fill="#e6b422" opacity="0.6" />
            <circle cx="38" cy="66" r="1" fill="#f0c940" opacity="0.5" />
            <circle cx="42" cy="68" r="1" fill="#e6b422" opacity="0.45" />
          </svg>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="font-[family-name:var(--font-cinzel-decorative)] text-[#4a2210] text-sm sm:text-base tracking-[0.25em] uppercase mb-2 text-embossed"
        >
          Haldi Ceremony
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="font-[family-name:var(--font-great-vibes)] text-[#7a5e10] text-2xl sm:text-3xl md:text-4xl mb-6 text-shadow-gold"
        >
          The Colors of Joy
        </motion.p>

        <SectionDivider />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="mb-6"
        >
          <p className="font-[family-name:var(--font-cormorant)] text-[#1e120a] text-base sm:text-lg md:text-xl leading-relaxed italic mb-4 text-readable">
            With immense joy and the blessings of our elders, we invite you to the auspicious Haldi ceremony of our beloved daughter
          </p>
          <p className="font-[family-name:var(--font-great-vibes)] text-3xl sm:text-4xl gold-text mb-1">
            Annu Singh
          </p>
          <p className="font-[family-name:var(--font-cormorant)] text-[#3a2010] text-sm font-medium text-readable">
            as we anoint her with the sacred turmeric before her wedding
          </p>
        </motion.div>

        <SectionDivider />

        {/* Date & Venue card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.8 }}
          className="event-info-box border border-[#b8920e]/45"
          style={{
            background: "linear-gradient(135deg, rgba(253,246,227,0.55) 0%, rgba(245,214,128,0.22) 50%, rgba(253,246,227,0.55) 100%)",
            boxShadow: "0 4px 30px rgba(230,180,34,0.08), inset 0 0 30px rgba(253,246,227,0.3)",
          }}
        >
          <div className="absolute inset-2 border border-[#b8920e]/25 rounded-sm pointer-events-none" />
          <div className="relative z-10">
            <p className="font-[family-name:var(--font-playfair-sc)] text-[#4a2210] section-label mb-2">
              Date
            </p>
            <p className="font-[family-name:var(--font-cinzel-decorative)] text-[#7a5e10] text-xl sm:text-2xl mb-4 text-shadow-gold">
              29 April 2026
            </p>
            <div className="ornament-line my-4" />
            <p className="font-[family-name:var(--font-playfair-sc)] text-[#4a2210] section-label mb-2">
              Venue
            </p>
            <p className="font-[family-name:var(--font-cormorant)] text-[#1e120a] text-lg sm:text-xl font-semibold">
              Mithwar, Phephna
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
          May the golden hues of turmeric bring prosperity and happiness!
        </motion.p>

        <LotusMotif className="mx-auto mt-6" color="#9a7a1e" />
        <TopFlourish className="mx-auto mt-4 rotate-180" color="#9a7a1e" />
      </div>
    </div>
  );
}
