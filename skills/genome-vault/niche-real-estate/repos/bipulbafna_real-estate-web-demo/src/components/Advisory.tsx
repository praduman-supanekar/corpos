"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";

type Testimonial = {
  id: number;
  quote: string;
  name: string;
  title: string;
  rating: number;
  image: string;
};

const insights = [
  {
    icon: "🏠",
    label: "Private Market",
    description:
      "62 off-market residences shared quarterly with our advisory clients.",
  },
  {
    icon: "🌍",
    label: "Global Network",
    description: "Partner agents in 14 countries surface buyers before launch.",
  },
  {
    icon: "✨",
    label: "Concierge Team",
    description: "Staging, media, lending, and legal ready within 48 hours.",
  },
];

const testimonials: Testimonial[] = [
  {
    id: 1,
    quote:
      "Harbor Estates anticipated every question, staged our loft beautifully, and negotiated a record price within nine days.",
    name: "Elena Duarte",
    title: "Seller, Tribeca",
    rating: 5,
    image: "ED",
  },
  {
    id: 2,
    quote:
      "We relocated from London and toured virtually first. Their data rooms, inspectors, and closing team were flawless.",
    name: "Rafael Kim",
    title: "Buyer, Pacific Heights",
    rating: 5,
    image: "RK",
  },
];

const stats = [
  { value: "4.9", label: "Average Rating", suffix: "/5" },
  { value: "650+", label: "Happy Clients", suffix: "" },
  { value: "98%", label: "Client Retention", suffix: "" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6 },
  },
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-1">
      {[...Array(5)].map((_, i) => (
        <svg
          key={i}
          className={`h-5 w-5 ${
            i < rating ? "text-amber-400" : "text-slate-300"
          }`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function Advisory() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hasTriggered, setHasTriggered] = useState(false);

  useEffect(() => {
    const currentSection = sectionRef.current;
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasTriggered) {
            setHasTriggered(true);
            
            // Fire confetti from multiple points
            const duration = 3000;
            const animationEnd = Date.now() + duration;
            const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

            const randomInRange = (min: number, max: number) => {
              return Math.random() * (max - min) + min;
            };

            const interval = setInterval(() => {
              const timeLeft = animationEnd - Date.now();

              if (timeLeft <= 0) {
                return clearInterval(interval);
              }

              const particleCount = 50 * (timeLeft / duration);

              // Fire confetti from left
              confetti({
                ...defaults,
                particleCount,
                origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
                colors: ["#10b981", "#34d399", "#6ee7b7", "#a7f3d0"],
              });

              // Fire confetti from right
              confetti({
                ...defaults,
                particleCount,
                origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
                colors: ["#10b981", "#34d399", "#6ee7b7", "#a7f3d0"],
              });
            }, 250);
          }
        });
      },
      { threshold: 0.3 }
    );

    if (currentSection) {
      observer.observe(currentSection);
    }

    return () => {
      if (currentSection) {
        observer.unobserve(currentSection);
      }
    };
  }, [hasTriggered]);

  return (
    <section ref={sectionRef} id="advisory" className="relative mx-auto max-w-7xl px-6 py-24 lg:px-8">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
        className="mb-12 text-center"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-400">
          Why clients stay
        </p>
        <h2 className="mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl">
          Advisory, analytics, and concierge under one roof
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
          Trusted by luxury homebuyers and sellers across major metros
        </p>
      </motion.div>

      {/* Stats Row */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        className="mb-16 grid gap-6 sm:grid-cols-3"
      >
        {stats.map((stat) => (
          <motion.div
            key={stat.label}
            variants={itemVariants}
            whileHover={{ y: -5, scale: 1.02 }}
            className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-8 text-center shadow-lg"
          >
            <div className="text-4xl font-bold text-slate-900">
              {stat.value}
              <span className="text-2xl text-slate-500">{stat.suffix}</span>
            </div>
            <div className="mt-2 text-sm font-medium text-slate-600">
              {stat.label}
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid gap-10 lg:grid-cols-[1.1fr,0.9fr]">
        {/* Left Column - Services */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
          className="rounded-[2rem] border border-slate-200 bg-white p-10 shadow-[0_15px_45px_rgba(15,23,42,0.08)]"
        >
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="space-y-8"
          >
            {insights.map((item) => (
              <motion.div
                key={item.label}
                variants={itemVariants}
                whileHover={{ x: 5 }}
                className="flex items-start gap-5"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white text-3xl shadow-sm">
                  {item.icon}
                </div>
                <div>
                  <dt className="text-xl font-semibold text-slate-900">
                    {item.label}
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </dd>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            whileHover={{ scale: 1.02 }}
            className="mt-10 rounded-2xl border-2 border-dashed border-emerald-300 bg-gradient-to-br from-emerald-50 to-emerald-100/50 p-6 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-emerald-900">
                  Weekly market memo — delivered Sundays
                </p>
                <p className="mt-1 text-sm text-emerald-800">
                  Track inventory, absorption rates, and standout sales from NYC,
                  SF, Miami, and Aspen.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Column - Testimonials */}
        <div className="space-y-6">
          {testimonials.map((item, index) => (
            <motion.figure
              key={item.id}
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.7, delay: index * 0.2 }}
              whileHover={{ y: -8, scale: 1.02 }}
              className="relative rounded-[2rem] border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-8 shadow-lg"
            >
              {/* Quote Icon */}
              <div className="absolute right-8 top-8 text-6xl text-slate-200">
                &ldquo;
              </div>

              {/* Rating */}
              <div className="relative z-10 mb-4">
                <StarRating rating={item.rating} />
              </div>

              {/* Quote */}
              <blockquote className="relative z-10 text-lg leading-relaxed text-slate-700">
                {item.quote}
              </blockquote>

              {/* Author */}
              <figcaption className="relative z-10 mt-6 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-sm font-bold text-white">
                  {item.image}
                </div>
                <div>
                  <div className="font-semibold text-slate-900">
                    {item.name}
                  </div>
                  <div className="text-sm text-slate-500">{item.title}</div>
                </div>
              </figcaption>
            </motion.figure>
          ))}

          {/* Additional Trust Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6 }}
            className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-md"
          >
            <div className="text-3xl font-bold text-slate-900">650+</div>
            <div className="mt-1 text-sm font-medium text-slate-600">
              Five-star reviews
            </div>
            <div className="mx-auto mt-3 flex w-fit gap-1">
              {[...Array(5)].map((_, i) => (
                <svg
                  key={i}
                  className="h-5 w-5 text-amber-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
