"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });

  // Auto-fill message from URL parameters
  useEffect(() => {
    // Check URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const neighborhood = urlParams.get("neighborhood");
    const price = urlParams.get("price");
    
    if (neighborhood && price) {
      const message = `I'm interested in scheduling a preview tour of properties in ${neighborhood}.\n\nAverage List Price: ${price}\n\nPlease let me know available times for a showing.`;
      setFormData((prev) => ({ ...prev, message }));
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus({ type: null, message: "" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setSubmitStatus({
          type: "success",
          message: data.message || "Thank you! We'll be in touch soon.",
        });
        setFormData({ name: "", email: "", message: "" });
      } else {
        setSubmitStatus({
          type: "error",
          message: data.error || "Something went wrong. Please try again.",
        });
      }
    } catch {
      setSubmitStatus({
        type: "error",
        message: "Failed to submit. Please check your connection.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      {submitStatus.type && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-xl px-4 py-3 text-sm ${
            submitStatus.type === "success"
              ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/30"
              : "bg-red-500/20 text-red-200 border border-red-400/30"
          }`}
        >
          {submitStatus.message}
        </motion.div>
      )}

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-200">
          Full name
        </label>
        <motion.input
          whileFocus={{ scale: 1.01, borderColor: "rgb(255 255 255)" }}
          type="text"
          placeholder="John Doe"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
          className="w-full rounded-2xl border border-white/30 bg-white/5 px-4 py-3.5 text-white placeholder:text-slate-400 focus:border-white focus:outline-none focus:ring-2 focus:ring-white/20 transition-all"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-200">
          Email address
        </label>
        <motion.input
          whileFocus={{ scale: 1.01, borderColor: "rgb(255 255 255)" }}
          type="email"
          placeholder="john@example.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
          className="w-full rounded-2xl border border-white/30 bg-white/5 px-4 py-3.5 text-white placeholder:text-slate-400 focus:border-white focus:outline-none focus:ring-2 focus:ring-white/20 transition-all"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-200">
          Your message
        </label>
        <motion.textarea
          whileFocus={{ scale: 1.01, borderColor: "rgb(255 255 255)" }}
          placeholder="Tell us about your move-in goals, preferred neighborhoods, must-haves..."
          rows={4}
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          required
          className="w-full resize-none rounded-2xl border border-white/30 bg-white/5 px-4 py-3.5 text-white placeholder:text-slate-400 focus:border-white focus:outline-none focus:ring-2 focus:ring-white/20 transition-all"
        />
      </div>

      <motion.button
        whileHover={{ scale: isSubmitting ? 1 : 1.02, boxShadow: "0 20px 40px rgba(16, 185, 129, 0.3)" }}
        whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
        type="submit"
        disabled={isSubmitting}
        className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-400 to-emerald-500 py-4 font-semibold text-slate-900 shadow-lg shadow-emerald-500/30 transition-all hover:shadow-emerald-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span className="relative z-10 flex items-center justify-center gap-2">
          {isSubmitting ? "Sending..." : "Introduce me"}
          {!isSubmitting && (
            <svg
              className="h-5 w-5 transition-transform group-hover:translate-x-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          )}
        </span>
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-300 to-emerald-400 opacity-0 transition-opacity group-hover:opacity-100" />
      </motion.button>
    </form>
  );
}

