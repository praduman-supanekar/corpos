"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import {
  AnimatedMandala,
  TopFlourish,
  LotusMotif,
  CornerOrnament,
  OrnamentalBorder,
  SparkleField,
  Diya,
  FloralCorner,
} from "@/components/Decorations";

interface IntroCardProps {
  onBegin: () => void;
}

export default function IntroCard({ onBegin }: IntroCardProps) {
  return (
    <div className="parchment-bg floral-bg-pattern card-frame card-container relative overflow-hidden min-h-screen flex flex-col items-center justify-center">
      {/* Texture overlay */}
      <div className="absolute inset-0 pointer-events-none z-0" />
      <div className="golden-glow absolute inset-0 pointer-events-none z-[1]" />

      <OrnamentalBorder color="#a07718" />

      {/* Corner ornaments */}
      <div className="absolute top-2 left-2 z-20"><CornerOrnament /></div>
      <div className="absolute top-2 right-2 z-20 -scale-x-100"><CornerOrnament /></div>
      <div className="absolute bottom-2 left-2 z-20 -scale-y-100"><CornerOrnament /></div>
      <div className="absolute bottom-2 right-2 z-20 -scale-x-100 -scale-y-100"><CornerOrnament /></div>

      {/* Floral corners */}
      <div className="absolute top-4 left-4 z-[15] opacity-70 hidden md:block"><FloralCorner /></div>
      <div className="absolute top-4 right-4 z-[15] opacity-50 -scale-x-100 hidden md:block"><FloralCorner /></div>
      <div className="absolute bottom-4 left-4 z-[15] opacity-50 -scale-y-100 hidden md:block"><FloralCorner /></div>
      <div className="absolute bottom-4 right-4 z-[15] opacity-50 -scale-x-100 -scale-y-100 hidden md:block"><FloralCorner /></div>

      <SparkleField count={10} />

      {/* Diyas on sides */}
      <div className="absolute left-6 sm:left-10 top-1/2 -translate-y-1/2 z-20 hidden sm:block">
        <Diya size={40} />
      </div>
      <div className="absolute right-6 sm:right-10 top-1/2 -translate-y-1/2 z-20 hidden sm:block">
        <Diya size={40} />
      </div>

      {/* Main content */}
      <div className="relative z-30 text-center px-6 sm:px-10 py-8">
        {/* Ganeshaya Namah */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="mb-6"
        >
          <span className="font-[family-name:var(--font-cinzel-decorative)] text-[#6b4520] text-xs sm:text-sm tracking-[0.3em]">
            || Shri Ganeshaya Namah ||
          </span>
        </motion.div>

        <TopFlourish className="mx-auto mb-4" />

        {/* Animated Mandala behind monogram */}
        <motion.div
          initial={{ opacity: 0, scale: 0.3 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2, ease: "easeOut" }}
          className="relative flex items-center justify-center mb-2"
        >
          <div className="absolute mandala-rotate-slow opacity-[0.12]">
            <AnimatedMandala size={350} color="#b8860b" />
          </div>

          {/* Ganesha Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.8 }}
            className="ring-glow relative z-10"
          >
            <Image
              src="/ganesh.png"
              alt="Lord Shri Ganesh"
              width={220}
              height={220}
              className="w-36 sm:w-44 md:w-52 h-auto mix-blend-screen"
              priority
            />
          </motion.div>
        </motion.div>

        {/* Names */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.2 }}
          className="font-[family-name:var(--font-great-vibes)] text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-embossed mb-2"
        >
          <span className="gold-text">Annu</span>
          <span className="text-[#5a3920] mx-2 sm:mx-3 text-2xl sm:text-3xl">&amp;</span>
          <span className="gold-text">Aman</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.6 }}
          className="font-[family-name:var(--font-cormorant)] text-[#3a2010] text-base sm:text-lg italic mb-2 text-readable"
        >
          The Wedding Invitation
        </motion.p>

        {/* Blessing text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 2 }}
          className="font-[family-name:var(--font-cormorant)] text-[#3a2010]/80 text-sm sm:text-base max-w-md mx-auto mb-8 italic text-readable"
        >
          With the divine blessings of Lord Shri Ganesh and our revered elders, we cordially invite you to grace the auspicious wedding celebrations
        </motion.p>

        <LotusMotif className="mx-auto mb-8" />

        {/* Wax Seal Button */}
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 2.4, type: "spring", stiffness: 200 }}
        >
          <button onClick={onBegin} className="wax-seal mx-auto group" aria-label="Open invitation">
            <span className="font-[family-name:var(--font-cinzel-decorative)] text-[#f5d680] text-[10px] tracking-[0.15em] uppercase leading-tight text-center group-hover:text-white transition-colors">
              Open<br />Invite
            </span>
          </button>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 3 }}
            className="font-[family-name:var(--font-cormorant)] text-[#5a3920] text-xs mt-3 italic"
          >
            tap to begin
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
