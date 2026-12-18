"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import VirtualTour from "@/components/VirtualTour";
import { getPropertyById } from "@/data/properties";
import { useWishlist } from "@/contexts/WishlistContext";

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariant = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.5 } },
};

export default function PropertyDetail() {
  const params = useParams();
  const propertyId = parseInt(params.id as string);
  const property = getPropertyById(propertyId);
  const [showVirtualTour, setShowVirtualTour] = useState(false);
  const [highlightedImage, setHighlightedImage] = useState(0);
  const { toggleWishlist, isInWishlist } = useWishlist();
  const isSaved = isInWishlist(propertyId);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });

  // Auto-highlight images every 2 seconds
  useEffect(() => {
    const totalImages = property ? property.images.length : 0;
    if (totalImages === 0) return;

    const interval = setInterval(() => {
      setHighlightedImage((prev) => (prev + 1) % totalImages);
    }, 2000);

    return () => clearInterval(interval);
  }, [property]);

  // Handle showing form submission
  const handleShowingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!property) return;

    setIsSubmitting(true);
    setSubmitStatus({ type: null, message: "" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          message: `Property Showing Request\n\nProperty: ${property.title}\nLocation: ${property.address}\nPrice: ${property.price}\n\nPhone: ${formData.phone}\n\nMessage:\n${formData.message}`,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSubmitStatus({
          type: "success",
          message: "Thank you! We'll contact you shortly to schedule.",
        });
        setFormData({ name: "", email: "", phone: "", message: "" });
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

  // Create virtual tour rooms from property images
  const virtualTourRooms = property ? [
    { id: 1, name: "Main View", image: property.images[0], description: "Exterior & entrance" },
    { id: 2, name: "Living Area", image: property.images[1], description: "Spacious living room" },
    { id: 3, name: "Interior Detail", image: property.images[2], description: "Premium finishes" },
    { id: 4, name: "Additional Space", image: property.images[3], description: "Extra amenities" },
    { id: 5, name: "Bonus View", image: property.images[4], description: "Property highlights" },
  ] : [];

  if (!property) {
    return (
      <div className="min-h-screen bg-white text-slate-900">
        <Navigation />
        <div className="mt-[76px] flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-slate-900">Property Not Found</h1>
            <p className="mt-4 text-slate-600">The property you&apos;re looking for doesn&apos;t exist.</p>
            <Link
              href="/#residences"
              className="mt-8 inline-block rounded-full bg-emerald-600 px-8 py-3 font-semibold text-white transition hover:bg-emerald-700"
            >
              Back to Properties
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navigation />
      
      {/* Virtual Tour Modal */}
      <AnimatePresence>
        {showVirtualTour && (
          <VirtualTour
            propertyTitle={property.title}
            rooms={virtualTourRooms}
            onClose={() => setShowVirtualTour(false)}
          />
        )}
      </AnimatePresence>
      
      <div className="mt-[76px]">
        {/* Image Gallery */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="relative"
        >
          <div className="grid gap-2 lg:grid-cols-4 lg:grid-rows-2">
            {/* Main Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ 
                opacity: 1, 
                scale: highlightedImage === 0 ? 1.08 : 1,
                zIndex: highlightedImage === 0 ? 20 : 1,
              }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
              className="relative h-[400px] lg:col-span-2 lg:row-span-2 lg:h-[600px] overflow-visible"
              style={{ zIndex: highlightedImage === 0 ? 20 : 1 }}
            >
              <div className="relative h-full w-full overflow-hidden rounded-sm">
                <Image
                  src={property.images[0]}
                  alt="Main property view"
                  fill
                  className="object-cover"
                  priority
                  unoptimized
                />
              </div>
              <div className="absolute bottom-6 left-6 z-30">
                <span className="rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-white">
                  {property.status}
                </span>
              </div>
            </motion.div>
            {/* Secondary Images */}
            {property.images.slice(1).map((image, index) => {
              const imageIndex = index + 1;
              const isHighlighted = highlightedImage === imageIndex;
              
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ 
                    opacity: 1, 
                    scale: isHighlighted ? 1.15 : 1,
                    zIndex: isHighlighted ? 20 : 1,
                  }}
                  transition={{ duration: 0.6, ease: "easeInOut" }}
                  className="relative h-[200px] lg:h-[299px] overflow-visible"
                  style={{ zIndex: isHighlighted ? 20 : 1 }}
                >
                  <div className="relative h-full w-full overflow-hidden rounded-sm shadow-lg">
                    <Image
                      src={image}
                      alt={`Property view ${index + 2}`}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* Main Content */}
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
          {/* Back Button */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <Link
              href="/#residences"
              className="inline-flex items-center gap-2 text-slate-700 transition hover:text-slate-900"
            >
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
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              <span className="text-base font-bold">Back to all properties</span>
            </Link>
          </motion.div>

          <div className="grid gap-12 lg:grid-cols-3">
            {/* Left Column - Details */}
            <div className="lg:col-span-2">
              {/* Header */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeInUp}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h1 className="text-4xl font-bold text-slate-900">
                      {property.title}
                    </h1>
                    <p className="mt-2 flex items-center gap-2 text-lg text-slate-600">
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      {property.address}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-emerald-600">
                      {property.price}
                    </p>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="mt-8 grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:grid-cols-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-slate-900">
                      {property.beds}
                    </p>
                    <p className="text-sm text-slate-600">Bedrooms</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-slate-900">
                      {property.baths}
                    </p>
                    <p className="text-sm text-slate-600">Bathrooms</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-slate-900">
                      {property.sqft}
                    </p>
                    <p className="text-sm text-slate-600">Sq Ft</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-slate-900">
                      {property.yearBuilt}
                    </p>
                    <p className="text-sm text-slate-600">Year Built</p>
                  </div>
                </div>
              </motion.div>

              {/* Description */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeInUp}
                className="mt-12"
              >
                <h2 className="text-2xl font-semibold text-slate-900">
                  About This Property
                </h2>
                <p className="mt-4 leading-relaxed text-slate-600">
                  {property.description}
                </p>
              </motion.div>

              {/* Features */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={staggerContainer}
                className="mt-12"
              >
                <h2 className="text-2xl font-semibold text-slate-900">
                  Interior Features
                </h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {property.features.map((feature, index) => (
                    <motion.div
                      key={index}
                      variants={itemVariant}
                      className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                        <svg
                          className="h-5 w-5"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                      <span className="text-slate-700">{feature}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Building Amenities */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={staggerContainer}
                className="mt-12"
              >
                <h2 className="text-2xl font-semibold text-slate-900">
                  Building Amenities
                </h2>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {property.amenities.map((amenity, index) => (
                    <motion.div
                      key={index}
                      variants={itemVariant}
                      className="flex items-center gap-2 text-slate-600"
                    >
                      <svg
                        className="h-5 w-5 text-emerald-500"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      {amenity}
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Virtual Tour */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeInUp}
                className="mt-12"
              >
                <div className="rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50 p-8 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white">
                    <svg
                      className="h-8 w-8"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                  <h3 className="mt-4 text-xl font-semibold text-slate-900">
                    Virtual Tour Available
                  </h3>
                  <p className="mt-2 text-slate-600">
                    Experience this property from anywhere with our 3D virtual tour
                  </p>
                  <motion.button
                    onClick={() => setShowVirtualTour(true)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="mt-6 rounded-full bg-emerald-600 px-8 py-3 font-semibold text-white transition hover:bg-emerald-700"
                  >
                    Launch Virtual Tour
                  </motion.button>
                </div>
              </motion.div>
            </div>

            {/* Right Column - Contact Form */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="sticky top-24"
              >
                <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
                  <h3 className="text-xl font-semibold text-slate-900">
                    Schedule a Showing
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Contact us to arrange a private tour
                  </p>

                  <form className="mt-6 space-y-4" onSubmit={handleShowingSubmit}>
                    {submitStatus.type && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`rounded-xl px-4 py-3 text-sm ${
                          submitStatus.type === "success"
                            ? "bg-emerald-500/20 text-emerald-700 border border-emerald-400/30"
                            : "bg-red-500/20 text-red-700 border border-red-400/30"
                        }`}
                      >
                        {submitStatus.message}
                      </motion.div>
                    )}

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Full Name
                      </label>
                      <input
                        type="text"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Email
                      </label>
                      <input
                        type="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Phone
                      </label>
                      <input
                        type="tel"
                        placeholder="(555) 123-4567"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        required
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Message
                      </label>
                      <textarea
                        rows={4}
                        placeholder="I&apos;m interested in scheduling a showing..."
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        required
                        className="w-full resize-none rounded-xl border border-slate-300 px-4 py-3 text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? "Sending..." : "Request Showing"}
                    </motion.button>
                  </form>

                  {/* Agent Info */}
                  <div className="mt-8 border-t border-slate-200 pt-6">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-lg font-bold text-white">
                        {property.agent.initials}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">
                          {property.agent.name}
                        </p>
                        <p className="text-sm text-slate-600">
                          Senior Advisor
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 space-y-2 text-sm text-slate-600">
                      <p className="flex items-center gap-2">
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                          />
                        </svg>
                        {property.agent.phone}
                      </p>
                      <p className="flex items-center gap-2">
                        <svg
                          className="h-4 w-4"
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
                        {property.agent.email}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({
                          title: property.title,
                          text: `Check out this property: ${property.title}`,
                          url: window.location.href,
                        });
                      }
                    }}
                    className="flex items-center justify-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-900"
                  >
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                      />
                    </svg>
                    Share
                  </motion.button>
                  <motion.button
                    onClick={() => toggleWishlist(propertyId)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex items-center justify-center gap-2 rounded-xl border-2 px-4 py-3 text-sm font-semibold transition ${
                      isSaved
                        ? "border-red-500 bg-red-50 text-red-600 hover:bg-red-100"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-900"
                    }`}
                  >
                    <svg
                      className="h-5 w-5"
                      fill={isSaved ? "currentColor" : "none"}
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                      />
                    </svg>
                    {isSaved ? "Saved" : "Save"}
                  </motion.button>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

