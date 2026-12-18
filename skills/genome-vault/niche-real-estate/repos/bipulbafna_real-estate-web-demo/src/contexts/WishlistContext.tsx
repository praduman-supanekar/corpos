"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

const WISHLIST_KEY = "harbor_estates_wishlist";

type WishlistContextType = {
  wishlistIds: number[];
  addToWishlist: (propertyId: number) => void;
  removeFromWishlist: (propertyId: number) => void;
  toggleWishlist: (propertyId: number) => void;
  isInWishlist: (propertyId: number) => boolean;
};

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlistIds, setWishlistIds] = useState<number[]>(() => {
    // Initialize from localStorage
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(WISHLIST_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch (error) {
          console.error("Error loading wishlist:", error);
        }
      }
    }
    return [];
  });

  // Save to localStorage whenever wishlist changes
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlistIds));
    }
  }, [wishlistIds]);

  const addToWishlist = (propertyId: number) => {
    setWishlistIds((prev) => {
      if (prev.includes(propertyId)) return prev;
      return [...prev, propertyId];
    });
  };

  const removeFromWishlist = (propertyId: number) => {
    setWishlistIds((prev) => prev.filter((id) => id !== propertyId));
  };

  const toggleWishlist = (propertyId: number) => {
    if (wishlistIds.includes(propertyId)) {
      removeFromWishlist(propertyId);
    } else {
      addToWishlist(propertyId);
    }
  };

  const isInWishlist = (propertyId: number) => {
    return wishlistIds.includes(propertyId);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistIds,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        isInWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}

