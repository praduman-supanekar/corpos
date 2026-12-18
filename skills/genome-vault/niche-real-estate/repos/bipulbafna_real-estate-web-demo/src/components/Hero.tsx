"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";

const heroStats = [
  { value: "650+", label: "Luxury closings", detail: "2024 across NY & SF" },
  { value: "2.1%", label: "Avg. above ask", detail: "Negotiated for sellers" },
  { value: "14", label: "Day search", detail: "Median buyer timeline" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.3,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6 },
  },
};

export default function Hero() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    market: "",
    budget: "$2M - $4M",
    style: "Penthouse",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Scroll to residences section with search parameters
    const params = new URLSearchParams({
      market: formData.market,
      budget: formData.budget,
      style: formData.style,
    });
    router.push(`/#residences?${params.toString()}`);
    
    // Smooth scroll to residences
    setTimeout(() => {
      const residencesSection = document.getElementById('residences');
      if (residencesSection) {
        residencesSection.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  return (
    <section className="relative overflow-hidden bg-slate-950 px-8 pt-24 pb-32 text-white sm:px-12 lg:px-16 mt-[76px]">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.3 }}
        transition={{ duration: 1.5 }}
        className="absolute inset-0 opacity-30"
        aria-hidden="true"
      >
        <div className="h-full w-full bg-[radial-gradient(circle_at_top,#5eead4,transparent_55%)]" />
      </motion.div>
      <div className="relative mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-[1.15fr,0.85fr]">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.p
              variants={itemVariants}
              className="text-sm uppercase tracking-[0.3em] text-emerald-200"
            >
              Harbor Estates
            </motion.p>
            <motion.h1
              variants={itemVariants}
              className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl"
            >
              Curated homes, data-backed strategy, bespoke representation.
            </motion.h1>
            <motion.p
              variants={itemVariants}
              className="mt-6 max-w-2xl text-lg text-slate-200"
            >
              We combine private market intelligence with concierge service so
              you can move seamlessly between global cities, vacation enclaves,
              and investment opportunities.
            </motion.p>
            <motion.div
              variants={itemVariants}
              className="mt-8 flex flex-wrap gap-4"
            >
              <Link href="#residences">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="rounded-full bg-emerald-300 px-6 py-3 font-medium tracking-tight text-slate-900 transition hover:bg-white"
                >
                  Browse residences
                </motion.button>
              </Link>
              <Link href="#connect">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="rounded-full border border-white/30 px-6 py-3 font-medium text-white transition hover:border-white hover:bg-white/10"
                >
                  Talk to an advisor
                </motion.button>
              </Link>
            </motion.div>
            <motion.div
              variants={itemVariants}
              className="mt-12 grid gap-6 sm:grid-cols-3"
            >
              {heroStats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.8 + index * 0.15 }}
                  whileHover={{ y: -5, scale: 1.02 }}
                  className="rounded-3xl border border-white/15 bg-white/5 p-5 backdrop-blur"
                >
                  <p className="text-3xl font-semibold text-white">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-sm text-slate-200">{stat.label}</p>
                  <p className="text-xs text-slate-300">{stat.detail}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="rounded-[1.75rem] border border-white/15 bg-white/10 p-6 backdrop-blur"
          >
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-sm uppercase tracking-[0.3em] text-emerald-200"
            >
              Start the search
            </motion.p>
            <motion.h2
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="mt-3 text-2xl font-semibold"
            >
              Hand off your wishlist
            </motion.h2>
            <motion.form
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="mt-8 space-y-5"
              onSubmit={handleSubmit}
            >
              <label className="block text-sm text-slate-100">
                Desired market
                <input
                  type="text"
                  placeholder="e.g. Tribeca, Miami Beach"
                  value={formData.market}
                  onChange={(e) => setFormData({ ...formData, market: e.target.value })}
                  className="mt-2 w-full rounded-2xl border border-white/20 bg-white/5 px-4 py-3 text-base text-white placeholder:text-slate-300 focus:border-white focus:outline-none"
                />
              </label>
              <label className="block text-sm text-slate-100">
                Budget
                <select 
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                  className="mt-2 w-full rounded-2xl border border-white/20 bg-white/5 px-4 py-3 text-base text-white focus:border-white focus:outline-none"
                >
                  <option className="text-slate-900">$1M - $2M</option>
                  <option className="text-slate-900">$2M - $4M</option>
                  <option className="text-slate-900">$4M - $8M</option>
                  <option className="text-slate-900">$8M+</option>
                </select>
              </label>
              <label className="block text-sm text-slate-100">
                Property style
                <select 
                  value={formData.style}
                  onChange={(e) => setFormData({ ...formData, style: e.target.value })}
                  className="mt-2 w-full rounded-2xl border border-white/20 bg-white/5 px-4 py-3 text-base text-white focus:border-white focus:outline-none"
                >
                  <option className="text-slate-900">Penthouse</option>
                  <option className="text-slate-900">Townhome</option>
                  <option className="text-slate-900">Waterfront Estate</option>
                  <option className="text-slate-900">Investment</option>
                </select>
              </label>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full rounded-2xl bg-white py-3 font-semibold text-slate-900 transition hover:bg-emerald-200"
                type="submit"
              >
                Show curated matches
              </motion.button>
              <p className="text-xs text-slate-200">
                Expect a personalized dossier from a senior advisor within 24
                hours.
              </p>
            </motion.form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

