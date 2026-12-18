"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import {
  TopFlourish,
  SectionDivider,
  LotusMotif,
  OrnamentalBorder,
  SparkleField,
  FloatingPetals,
  Diya,
  Bell,
  FloralCorner,
} from "@/components/Decorations";

export default function WeddingCard() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const weddingDate = new Date("2026-04-30T00:00:00+05:30").getTime();

    const update = () => {
      const diff = weddingDate - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="parchment-bg parchment-wedding card-frame card-container relative overflow-hidden min-h-full flex flex-col items-center">
      <div className="absolute inset-0 pointer-events-none z-0" />
      {/* Deep maroon glow */}
      <div className="absolute inset-0 pointer-events-none z-[1]"
        style={{ background: "radial-gradient(ellipse at 50% 35%, rgba(139,26,26,0.08) 0%, rgba(139,26,26,0.03) 40%, transparent 70%)" }}
      />
      <OrnamentalBorder color="#6b1010" />
      <SparkleField count={8} />
      <FloatingPetals count={6} color="#c07070" />

      {/* Bells at top corners */}
      <div className="absolute top-8 left-8 sm:left-14 z-20 pointer-events-none">
        <Bell />
      </div>
      <div className="absolute top-8 right-8 sm:right-14 z-20 pointer-events-none -scale-x-100">
        <Bell />
      </div>

      {/* Diyas at bottom */}
      <div className="absolute bottom-16 left-10 sm:left-20 z-20 pointer-events-none">
        <Diya size={36} />
      </div>
      <div className="absolute bottom-16 right-10 sm:right-20 z-20 pointer-events-none">
        <Diya size={36} />
      </div>

      {/* Floral corners */}
      <div className="absolute bottom-4 left-4 z-[15] opacity-60 -scale-y-100 hidden md:block"><FloralCorner color="#6b1010" /></div>
      <div className="absolute bottom-4 right-4 z-[15] opacity-60 -scale-x-100 -scale-y-100 hidden md:block"><FloralCorner color="#6b1010" /></div>

      <div className="relative z-30 text-center px-8 sm:px-14 md:px-20 py-10 sm:py-14 max-w-2xl mx-auto w-full">
        <TopFlourish className="mx-auto mb-4" color="#6b1010" />

        {/* Bride & Groom illustration */}
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, type: "spring" }}
          className="flex justify-center mb-4"
        >
          <Image
            src="/wedding.png"
            alt="Bride & Groom"
            width={300}
            height={450}
            className="w-24 sm:w-28 md:w-32 h-auto drop-shadow-md"
            priority
          />
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="font-[family-name:var(--font-cinzel-decorative)] text-[#520e0e] text-sm sm:text-base tracking-[0.25em] uppercase mb-2 text-embossed"
        >
          Wedding Ceremony
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="font-[family-name:var(--font-great-vibes)] text-[#520e0e] text-2xl sm:text-3xl md:text-4xl mb-6"
          style={{ textShadow: "0 0 15px rgba(139,26,26,0.2), 0 2px 4px rgba(139,26,26,0.15)" }}
        >
          The Sacred Union
        </motion.p>

        <SectionDivider />

        {/* Main invitation text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.7 }}
          className="mb-6"
        >
          <p className="font-[family-name:var(--font-cormorant)] text-[#1e120a] text-base sm:text-lg md:text-xl leading-relaxed italic mb-6 text-readable">
            &ldquo;With the divine blessings of Lord Shri Ganesh and our revered elders, we are overjoyed to invite you to the auspicious wedding ceremony of our beloved daughter&rdquo;
          </p>

          <div className="mb-4">
            <p className="font-[family-name:var(--font-great-vibes)] text-3xl sm:text-4xl gold-text mb-1">
              Annu Singh
            </p>
            <p className="font-[family-name:var(--font-cormorant)] text-[#3a2010] text-sm sm:text-base font-medium text-readable">
              D/o Mr. Sanjay Singh &amp; Mrs. Reeta Singh
            </p>
            <p className="font-[family-name:var(--font-cormorant)] text-[#3a2010]/70 text-xs sm:text-sm text-readable">
              Village &mdash; Mithwar, Phephna, Ballia
            </p>
            <div className="flex items-center justify-center gap-3 my-3">
              <div className="ornament-line w-10" />
              <span className="font-[family-name:var(--font-great-vibes)] text-[#8b6508] text-lg">weds</span>
              <div className="ornament-line w-10" />
            </div>
            <p className="font-[family-name:var(--font-great-vibes)] text-3xl sm:text-4xl gold-text mb-1 mt-3">
              Aman Singh
            </p>
            <p className="font-[family-name:var(--font-cormorant)] text-[#3a2010] text-sm sm:text-base font-medium text-readable">
              S/o Mr. Munna Singh &amp; Mrs. Saroj Singh
            </p>
            <p className="font-[family-name:var(--font-cormorant)] text-[#3a2010]/70 text-xs sm:text-sm text-readable">
              Village &mdash; Ratsar, Garwar, Ballia
            </p>
          </div>
        </motion.div>

        <SectionDivider />

        {/* Countdown Timer */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.9 }}
          className="mb-6"
        >
          <p className="font-[family-name:var(--font-playfair-sc)] text-[#520e0e] section-label mb-3">
            Counting Down To Our Special Day
          </p>
          <div className="flex justify-center gap-3 sm:gap-4">
            {([
              { value: timeLeft.days, label: "Days" },
              { value: timeLeft.hours, label: "Hours" },
              { value: timeLeft.minutes, label: "Min" },
              { value: timeLeft.seconds, label: "Sec" },
            ] as const).map(({ value, label }) => (
              <div key={label} className="flex flex-col items-center">
                <div className="countdown-box">
                  <span className="font-[family-name:var(--font-cinzel-decorative)] text-[#d4af37] text-xl sm:text-2xl font-bold text-shadow-gold">
                    {String(value).padStart(2, "0")}
                  </span>
                </div>
                <span className="font-[family-name:var(--font-cormorant)] text-[#520e0e] text-xs uppercase tracking-wider mt-1 font-semibold">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Date & Venue */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 1.0 }}
          className="event-info-box border border-[#6b1010]/35 mb-6"
          style={{
            background: "linear-gradient(135deg, rgba(250,240,230,0.55) 0%, rgba(139,26,26,0.05) 50%, rgba(250,240,230,0.55) 100%)",
            boxShadow: "0 4px 30px rgba(139,26,26,0.06), inset 0 0 30px rgba(250,240,230,0.3)",
          }}
        >
          <div className="absolute inset-2 border border-[#6b1010]/20 rounded-sm pointer-events-none" />
          <div className="relative z-10">
            <p className="font-[family-name:var(--font-playfair-sc)] text-[#520e0e] section-label mb-2">
              Wedding Date
            </p>
            <p className="font-[family-name:var(--font-cinzel-decorative)] text-[#8b6508] text-xl sm:text-2xl md:text-3xl mb-4 text-shadow-gold">
              30 April 2026
            </p>
            <div className="ornament-line my-4" />
            <p className="font-[family-name:var(--font-playfair-sc)] text-[#520e0e] section-label mb-2">
              Venue
            </p>
            <p className="font-[family-name:var(--font-cormorant)] text-[#1e120a] text-lg sm:text-xl md:text-2xl font-semibold">
              Singhasan Marriage Hall
            </p>
            <p className="font-[family-name:var(--font-cormorant)] text-[#3a2010] text-sm font-medium">
              Ballia, Uttar Pradesh
            </p>
          </div>
        </motion.div>

        <SectionDivider />

        {/* Venue Map */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 1.2 }}
          className="relative border border-[#a07718]/40 rounded-sm overflow-hidden mb-6"
          style={{ boxShadow: "0 4px 20px rgba(139,90,43,0.1)" }}
        >
          <div className="relative w-full h-44 sm:h-52 bg-[#ead2a2]/20">
            <iframe
              src="https://maps.google.com/maps?q=Singhasan+Marriage+Hall+Ballia+UP+India&t=&z=14&ie=UTF8&iwloc=&output=embed"
              className="absolute inset-0 w-full h-full border-0 opacity-75 sepia-[0.3]"
              allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"
              title="Wedding Venue - Singhasan Marriage Hall, Ballia"
            />
          </div>
          <div className="p-4 text-center bg-gradient-to-br from-[#faf0e6]/60 to-[#ead2a2]/35">
            <a
              href="https://www.google.com/maps/search/Singhasan+Marriage+Hall+Ballia+UP"
              target="_blank" rel="noopener noreferrer"
              className="maroon-pill-btn font-[family-name:var(--font-playfair-sc)] text-xs tracking-[0.15em] uppercase"
            >
              Get Directions
            </a>
          </div>
        </motion.div>

        {/* How to reach */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 1.4 }}
          className="mb-6"
        >
          <p className="font-[family-name:var(--font-playfair-sc)] text-[#520e0e] section-label mb-3">
            Getting There
          </p>
          <div className="font-[family-name:var(--font-cormorant)] text-[#1e120a] text-sm sm:text-base leading-relaxed space-y-1 text-readable">
            <p>Nearest Railway &mdash; Ballia Junction (~5 km)</p>
            <p>Nearest Airport &mdash; Varanasi / VNS (~120 km)</p>
            <p>Shuttle from Ballia station &middot; Free parking at venue</p>
          </div>
        </motion.div>

        <SectionDivider />

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.6 }}
          className="font-[family-name:var(--font-cormorant)] text-[#3a2010] text-sm sm:text-base italic text-readable mb-4"
        >
          Your gracious presence and heartfelt blessings will make this occasion truly auspicious
        </motion.p>

        <LotusMotif className="mx-auto mt-6" color="#6b1010" />
        <TopFlourish className="mx-auto mt-4 rotate-180" color="#6b1010" />
      </div>
    </div>
  );
}
