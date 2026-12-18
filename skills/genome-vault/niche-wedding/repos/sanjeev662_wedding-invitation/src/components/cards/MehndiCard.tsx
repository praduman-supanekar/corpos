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
  MehndiVine,
  FloralCorner,
} from "@/components/Decorations";

export default function MehndiCard() {
  return (
    <div className="parchment-bg parchment-mehndi card-frame card-container relative overflow-hidden min-h-screen flex flex-col items-center justify-center">
      <div className="absolute inset-0 pointer-events-none z-0" />
      {/* Green-tinted glow */}
      <div className="absolute inset-0 pointer-events-none z-[1]"
        style={{ background: "radial-gradient(ellipse at 50% 35%, rgba(45,90,39,0.08) 0%, rgba(45,90,39,0.03) 40%, transparent 70%)" }}
      />
      <OrnamentalBorder color="#1e4018" />
      <SparkleField count={6} />
      <FloatingPetals count={5} color="#6b8f5e" />

      {/* Mehndi vines on sides */}
      <div className="absolute left-0 top-0 bottom-0 w-14 sm:w-20 z-20 pointer-events-none opacity-70">
        <MehndiVine className="w-full h-full" side="left" />
      </div>
      <div className="absolute right-0 top-0 bottom-0 w-14 sm:w-20 z-20 pointer-events-none opacity-70">
        <MehndiVine className="w-full h-full" side="right" />
      </div>

      {/* Floral corner */}
      <div className="absolute top-4 left-4 z-[15] opacity-60 hidden md:block"><FloralCorner color="#1e4018" /></div>

      <div className="relative z-30 text-center px-8 sm:px-14 md:px-20 py-10 sm:py-14 max-w-2xl mx-auto">
        <TopFlourish className="mx-auto mb-4" color="#1e4018" />

        {/* Mehndi cone icon */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, type: "spring" }}
          className="flex justify-center mb-4"
        >
          <svg viewBox="0 0 140 100" className="w-28 h-20 sm:w-36 sm:h-24" fill="none">
            {/* === Left palm === */}
            <g>
              <path d="M50,90 Q38,87 32,78 Q28,68 28,58 L28,42 Q28,39 30.5,39 Q33,39 33,42 L33,48 L33,34 Q33,31 35.5,31 Q38,31 38,34 L38,46 L38,28 Q38,25 40.5,25 Q43,25 43,28 L43,44 L43,28 Q43,25 45.5,25 Q48,25 48,28 L48,46 L48,36 Q48,33 50.5,33 Q53,33 53,36 L53,56 Q53,72 48,82 Q46,87 50,90 Z"
                fill="#c9956a" opacity="0.7" />
              <path d="M50,90 Q38,87 32,78 Q28,68 28,58 L28,42 Q28,39 30.5,39 Q33,39 33,42 L33,48 L33,34 Q33,31 35.5,31 Q38,31 38,34 L38,46 L38,28 Q38,25 40.5,25 Q43,25 43,28 L43,44 L43,28 Q43,25 45.5,25 Q48,25 48,28 L48,46 L48,36 Q48,33 50.5,33 Q53,33 53,36 L53,56 Q53,72 48,82 Q46,87 50,90 Z"
                stroke="#6b4520" strokeWidth="1.2" fill="none" opacity="0.75" />
              {/* Henna - central mandala */}
              <circle cx="41" cy="56" r="7" stroke="#6b3018" strokeWidth="1.2" fill="none" opacity="0.65" />
              <circle cx="41" cy="56" r="4" stroke="#6b3018" strokeWidth="1" fill="none" opacity="0.6" />
              <circle cx="41" cy="56" r="1.8" fill="#6b3018" opacity="0.6" />
              {/* Fingertip dots */}
              <circle cx="30.5" cy="40" r="1.5" fill="#6b3018" opacity="0.65" />
              <circle cx="35.5" cy="32" r="1.5" fill="#6b3018" opacity="0.65" />
              <circle cx="40.5" cy="26.5" r="1.5" fill="#6b3018" opacity="0.65" />
              <circle cx="45.5" cy="26.5" r="1.5" fill="#6b3018" opacity="0.65" />
              <circle cx="50.5" cy="34" r="1.5" fill="#6b3018" opacity="0.65" />
              {/* Wrist band */}
              <path d="M34,74 Q39,70 44,74 Q49,70 52,74" stroke="#6b3018" strokeWidth="1.2" fill="none" opacity="0.6" />
              <path d="M35,78 Q40,74 45,78 Q50,74 53,78" stroke="#6b3018" strokeWidth="1" fill="none" opacity="0.5" />
            </g>

            {/* === Right palm (mirrored) === */}
            <g transform="translate(140,0) scale(-1,1)">
              <path d="M50,90 Q38,87 32,78 Q28,68 28,58 L28,42 Q28,39 30.5,39 Q33,39 33,42 L33,48 L33,34 Q33,31 35.5,31 Q38,31 38,34 L38,46 L38,28 Q38,25 40.5,25 Q43,25 43,28 L43,44 L43,28 Q43,25 45.5,25 Q48,25 48,28 L48,46 L48,36 Q48,33 50.5,33 Q53,33 53,36 L53,56 Q53,72 48,82 Q46,87 50,90 Z"
                fill="#c9956a" opacity="0.7" />
              <path d="M50,90 Q38,87 32,78 Q28,68 28,58 L28,42 Q28,39 30.5,39 Q33,39 33,42 L33,48 L33,34 Q33,31 35.5,31 Q38,31 38,34 L38,46 L38,28 Q38,25 40.5,25 Q43,25 43,28 L43,44 L43,28 Q43,25 45.5,25 Q48,25 48,28 L48,46 L48,36 Q48,33 50.5,33 Q53,33 53,36 L53,56 Q53,72 48,82 Q46,87 50,90 Z"
                stroke="#6b4520" strokeWidth="1.2" fill="none" opacity="0.75" />
              {/* Henna - central mandala */}
              <circle cx="41" cy="56" r="7" stroke="#6b3018" strokeWidth="1.2" fill="none" opacity="0.65" />
              <circle cx="41" cy="56" r="4" stroke="#6b3018" strokeWidth="1" fill="none" opacity="0.6" />
              <circle cx="41" cy="56" r="1.8" fill="#6b3018" opacity="0.6" />
              {/* Fingertip dots */}
              <circle cx="30.5" cy="40" r="1.5" fill="#6b3018" opacity="0.65" />
              <circle cx="35.5" cy="32" r="1.5" fill="#6b3018" opacity="0.65" />
              <circle cx="40.5" cy="26.5" r="1.5" fill="#6b3018" opacity="0.65" />
              <circle cx="45.5" cy="26.5" r="1.5" fill="#6b3018" opacity="0.65" />
              <circle cx="50.5" cy="34" r="1.5" fill="#6b3018" opacity="0.65" />
              {/* Wrist band */}
              <path d="M34,74 Q39,70 44,74 Q49,70 52,74" stroke="#6b3018" strokeWidth="1.2" fill="none" opacity="0.6" />
              <path d="M35,78 Q40,74 45,78 Q50,74 53,78" stroke="#6b3018" strokeWidth="1" fill="none" opacity="0.5" />
            </g>

            {/* === Mehndi cone between the hands === */}
            <g>
              {/* Cone body */}
              <path d="M70,8 L64,65 Q67,72 70,74 Q73,72 76,65 Z" fill="#6b4520" opacity="0.65" />
              <path d="M70,8 L64,65 Q67,72 70,74 Q73,72 76,65 Z" stroke="#4a3018" strokeWidth="1.2" fill="none" opacity="0.7" />
              {/* Decorative bands on cone */}
              <line x1="67" y1="30" x2="73" y2="30" stroke="#d4af37" strokeWidth="0.8" opacity="0.6" />
              <line x1="66" y1="42" x2="74" y2="42" stroke="#d4af37" strokeWidth="0.8" opacity="0.6" />
              <line x1="65" y1="54" x2="75" y2="54" stroke="#d4af37" strokeWidth="0.8" opacity="0.6" />
              {/* Mehndi drops coming out */}
              <circle cx="70" cy="78" r="2" fill="#6b4520" opacity="0.65" />
              <circle cx="68" cy="82" r="1.5" fill="#6b4520" opacity="0.55" />
              <circle cx="72" cy="84" r="1.2" fill="#6b4520" opacity="0.5" />
            </g>
          </svg>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="font-[family-name:var(--font-cinzel-decorative)] text-[#143612] text-sm sm:text-base tracking-[0.25em] uppercase mb-2 text-embossed"
        >
          Mehndi Ceremony
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="font-[family-name:var(--font-great-vibes)] text-[#143612] text-2xl sm:text-3xl md:text-4xl mb-6"
          style={{ textShadow: "0 0 15px rgba(45,90,39,0.2), 0 2px 4px rgba(45,90,39,0.15)" }}
        >
          Shades of Celebration
        </motion.p>

        <SectionDivider />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="mb-6"
        >
          <p className="font-[family-name:var(--font-cormorant)] text-[#1e120a] text-base sm:text-lg md:text-xl leading-relaxed italic mb-4 text-readable">
            With joy in our hearts, we invite you to grace the Mehndi ceremony of our beloved daughter, as her hands are adorned with beautiful henna patterns for her auspicious wedding
          </p>

          {/* Bride&apos;s hands illustration */}
          <div className="flex justify-center gap-4 my-6">
            <svg viewBox="0 0 60 80" className="w-10 h-14 sm:w-12 sm:h-16" fill="none">
              <path d="M30,5 Q15,20 12,40 Q10,55 15,70 Q20,78 30,80 Q40,78 45,70 Q50,55 48,40 Q45,20 30,5 Z"
                fill="none" stroke="#4a3018" strokeWidth="1.2" opacity="0.7" />
              <path d="M30,15 Q22,28 20,40 Q18,52 22,62" stroke="#1e4018" strokeWidth="1" fill="none" opacity="0.6" />
              <path d="M30,15 Q38,28 40,40 Q42,52 38,62" stroke="#1e4018" strokeWidth="1" fill="none" opacity="0.6" />
              <circle cx="30" cy="35" r="6" fill="none" stroke="#4a3018" strokeWidth="0.8" opacity="0.6" />
              <circle cx="30" cy="35" r="3" fill="#4a3018" opacity="0.35" />
              <circle cx="30" cy="50" r="4" fill="none" stroke="#4a3018" strokeWidth="0.8" opacity="0.6" />
              <circle cx="30" cy="50" r="2" fill="#4a3018" opacity="0.35" />
            </svg>
            <svg viewBox="0 0 60 80" className="w-10 h-14 sm:w-12 sm:h-16 -scale-x-100" fill="none">
              <path d="M30,5 Q15,20 12,40 Q10,55 15,70 Q20,78 30,80 Q40,78 45,70 Q50,55 48,40 Q45,20 30,5 Z"
                fill="none" stroke="#4a3018" strokeWidth="1.2" opacity="0.7" />
              <path d="M30,15 Q22,28 20,40 Q18,52 22,62" stroke="#1e4018" strokeWidth="1" fill="none" opacity="0.6" />
              <path d="M30,15 Q38,28 40,40 Q42,52 38,62" stroke="#1e4018" strokeWidth="1" fill="none" opacity="0.6" />
              <circle cx="30" cy="35" r="6" fill="none" stroke="#4a3018" strokeWidth="0.8" opacity="0.6" />
              <circle cx="30" cy="35" r="3" fill="#4a3018" opacity="0.35" />
              <circle cx="30" cy="50" r="4" fill="none" stroke="#4a3018" strokeWidth="0.8" opacity="0.6" />
              <circle cx="30" cy="50" r="2" fill="#4a3018" opacity="0.35" />
            </svg>
          </div>

          <p className="font-[family-name:var(--font-great-vibes)] text-3xl sm:text-4xl text-[#3a2010] mb-1">
            <span className="gold-text">Annu Singh</span>
          </p>
          <p className="font-[family-name:var(--font-cormorant)] text-[#3a2010] text-sm font-medium text-readable">
            awaits your gracious presence and blessings
          </p>
        </motion.div>

        <SectionDivider />

        {/* Date & Venue */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.8 }}
          className="event-info-box border border-[#1e4018]/40"
          style={{
            background: "linear-gradient(135deg, rgba(240,239,226,0.55) 0%, rgba(107,143,94,0.1) 50%, rgba(240,239,226,0.55) 100%)",
            boxShadow: "0 4px 30px rgba(45,90,39,0.06), inset 0 0 30px rgba(240,239,226,0.3)",
          }}
        >
          <div className="absolute inset-2 border border-[#1e4018]/20 rounded-sm pointer-events-none" />
          <div className="relative z-10">
            <p className="font-[family-name:var(--font-playfair-sc)] text-[#143612] section-label mb-2">Date</p>
            <p className="font-[family-name:var(--font-cinzel-decorative)] text-[#143612] text-xl sm:text-2xl mb-4" style={{ textShadow: "0 0 12px rgba(45,90,39,0.15)" }}>29 April 2026</p>
            <div className="ornament-line my-4" />
            <p className="font-[family-name:var(--font-playfair-sc)] text-[#143612] section-label mb-2">Venue</p>
            <p className="font-[family-name:var(--font-cormorant)] text-[#1e120a] text-lg sm:text-xl font-semibold">Mithwar, Phephna</p>
            <p className="font-[family-name:var(--font-cormorant)] text-[#3a2010] text-sm font-medium">Ballia, Uttar Pradesh</p>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1 }}
          className="font-[family-name:var(--font-cormorant)] text-[#3a2010] text-sm sm:text-base italic mt-6 text-readable"
        >
          May the colour of mehndi deepen with love and togetherness!
        </motion.p>

        <LotusMotif className="mx-auto mt-6" color="#1e4018" />
        <TopFlourish className="mx-auto mt-4 rotate-180" color="#1e4018" />
      </div>
    </div>
  );
}
