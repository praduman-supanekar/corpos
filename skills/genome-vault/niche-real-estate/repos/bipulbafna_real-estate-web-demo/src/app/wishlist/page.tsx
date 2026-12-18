"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useWishlist } from "@/contexts/WishlistContext";
import { properties } from "@/data/properties";

export default function WishlistPage() {
  const { wishlistIds, removeFromWishlist } = useWishlist();
  
  const wishlistProperties = properties.filter((property) =>
    wishlistIds.includes(property.id)
  );

  return (
    <div className="min-h-screen bg-transparent text-slate-900">
      <Navigation />
      
      <div className="mt-[76px] min-h-[70vh]">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl font-bold text-slate-900">
              My Wishlist
            </h1>
            <p className="mt-2 text-lg text-slate-600">
              {wishlistProperties.length} {wishlistProperties.length === 1 ? "property" : "properties"} saved
            </p>
          </motion.div>

          {wishlistProperties.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-16 text-center"
            >
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-slate-100">
                <svg
                  className="h-12 w-12 text-slate-400"
                  fill="none"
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
              </div>
              <h2 className="mt-6 text-2xl font-semibold text-slate-900">
                No properties saved yet
              </h2>
              <p className="mt-2 text-slate-600">
                Start exploring and save your favorite properties
              </p>
              <Link href="/#residences">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="mt-8 rounded-full bg-emerald-600 px-8 py-3 font-semibold text-white transition hover:bg-emerald-700"
                >
                  Browse Properties
                </motion.button>
              </Link>
            </motion.div>
          ) : (
            <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {wishlistProperties.map((property, index) => (
                <motion.div
                  key={property.id}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <Link href={`/property/${property.id}`}>
                    <motion.article
                      whileHover={{ y: -10, transition: { duration: 0.3 } }}
                      className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.08)] transition hover:shadow-[0_20px_60px_rgba(15,23,42,0.12)] cursor-pointer"
                    >
                      <div
                        className="h-64 w-full bg-cover bg-center"
                        style={{ backgroundImage: `url(${property.images[0]})` }}
                        role="img"
                        aria-label={property.title}
                      />
                      <motion.button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          removeFromWishlist(property.id);
                        }}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 backdrop-blur transition hover:bg-white"
                      >
                        <svg
                          className="h-5 w-5 text-red-500"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                      </motion.button>
                      <div className="space-y-4 px-7 py-8">
                        <div className="flex flex-wrap gap-2">
                          {property.badges.map((badge) => (
                            <span
                              key={badge}
                              className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
                            >
                              {badge}
                            </span>
                          ))}
                        </div>
                        <div>
                          <h3 className="text-2xl font-semibold text-slate-900">
                            {property.title}
                          </h3>
                          <p className="text-slate-500">{property.location}</p>
                        </div>
                        <p className="text-lg font-medium text-slate-700">
                          {property.price}
                        </p>
                        <p className="text-sm text-slate-500">
                          {property.beds} Beds • {property.baths} Baths • {property.sqft} sqft
                        </p>
                      </div>
                    </motion.article>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}

