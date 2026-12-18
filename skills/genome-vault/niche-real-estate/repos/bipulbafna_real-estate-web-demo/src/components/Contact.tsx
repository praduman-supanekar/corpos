"use client";

import { Suspense } from "react";
import { motion } from "framer-motion";
import ContactForm from "./ContactForm";

const benefits = [
  {
    icon: "⚡",
    title: "24hr response time",
    description: "Direct line to your advisor",
  },
  {
    icon: "🏆",
    title: "Expert matching",
    description: "Paired with market specialist",
  },
  {
    icon: "🔒",
    title: "Discreet service",
    description: "Your privacy guaranteed",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.3,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

export default function Contact() {
  return (
    <section
      id="connect"
      className="relative mx-auto max-w-7xl px-6 py-20 lg:px-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8 }}
        className="relative overflow-hidden rounded-[2.5rem] border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 px-8 py-16 text-white shadow-[0_25px_60px_rgba(15,23,42,0.4)] sm:px-12 lg:px-16"
      >
        {/* Gradient overlay - contained within the card */}
        <div className="pointer-events-none absolute right-0 top-0 h-[400px] w-[400px] rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-[300px] w-[300px] rounded-full bg-blue-400/10 blur-3xl" />

        <div className="relative grid gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Left Column - Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="flex flex-col justify-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-200/30 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-200 backdrop-blur-sm"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400"></span>
              </span>
              Ready when you are
            </motion.div>

            <h2 className="mt-6 text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
              Meet your dedicated{" "}
              <span className="bg-gradient-to-r from-emerald-300 to-blue-300 bg-clip-text text-transparent">
                Harbor Estates
              </span>{" "}
              advisor
            </h2>

            <p className="mt-6 text-lg leading-relaxed text-slate-300">
              Submit your timeline and we&apos;ll pair you with an experienced
              resale, new development, or relocation specialist within your
              timezone.
            </p>

            {/* Benefits */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="mt-10 space-y-5"
            >
              {benefits.map((benefit) => (
                <motion.div
                  key={benefit.title}
                  variants={itemVariants}
                  whileHover={{ x: 5 }}
                  className="flex items-start gap-4"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-2xl backdrop-blur">
                    {benefit.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">
                      {benefit.title}
                    </h3>
                    <p className="text-sm text-slate-300">
                      {benefit.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Trust badges */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.8 }}
              className="mt-10 flex flex-wrap items-center gap-6 text-xs text-slate-400"
            >
              <div className="flex items-center gap-2">
                <svg
                  className="h-4 w-4 text-emerald-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                No spam, ever
              </div>
              <div className="flex items-center gap-2">
                <svg
                  className="h-4 w-4 text-emerald-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                GDPR compliant
              </div>
              <div className="flex items-center gap-2">
                <svg
                  className="h-4 w-4 text-emerald-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                Unsubscribe anytime
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column - Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="flex items-center"
          >
            <div className="w-full rounded-3xl border border-white/20 bg-white/10 p-8 backdrop-blur-xl shadow-2xl">
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-white">
                  Start your journey
                </h3>
                <p className="mt-1 text-sm text-slate-300">
                  We typically respond within an hour during business hours.
                </p>
              </div>

              <Suspense fallback={
                <div className="space-y-5">
                  <div className="h-20 w-full animate-pulse rounded-2xl bg-white/10" />
                  <div className="h-20 w-full animate-pulse rounded-2xl bg-white/10" />
                  <div className="h-32 w-full animate-pulse rounded-2xl bg-white/10" />
                </div>
              }>
                <ContactForm />
              </Suspense>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
