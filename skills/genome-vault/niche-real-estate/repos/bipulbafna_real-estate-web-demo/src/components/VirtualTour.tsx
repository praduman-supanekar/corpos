"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

type Room = {
  id: number;
  name: string;
  image: string;
  description: string;
};

type VirtualTourProps = {
  propertyTitle: string;
  rooms: Room[];
  onClose: () => void;
};

export default function VirtualTour({ propertyTitle, rooms, onClose }: VirtualTourProps) {
  const [currentRoomIndex, setCurrentRoomIndex] = useState(0);
  const currentRoom = rooms[currentRoomIndex];

  const nextRoom = useCallback(() => {
    setCurrentRoomIndex((prev) => (prev + 1) % rooms.length);
  }, [rooms.length]);

  const prevRoom = useCallback(() => {
    setCurrentRoomIndex((prev) => (prev - 1 + rooms.length) % rooms.length);
  }, [rooms.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prevRoom();
      if (e.key === "ArrowRight") nextRoom();
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [nextRoom, prevRoom, onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm"
    >
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <h2 className="text-xl font-semibold text-white">{propertyTitle}</h2>
            <p className="text-sm text-slate-400">Virtual Tour</p>
          </div>
          <motion.button
            onClick={onClose}
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </motion.button>
        </div>

        {/* Main Image */}
        <div className="relative flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentRoomIndex}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5 }}
              className="relative h-full w-full"
            >
              <Image
                src={currentRoom.image}
                alt={currentRoom.name}
                fill
                className="object-contain"
                priority
              />
              
              {/* Room Info Overlay */}
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="rounded-2xl border border-white/20 bg-black/60 px-6 py-4 backdrop-blur-xl"
                >
                  <h3 className="text-center text-2xl font-semibold text-white">
                    {currentRoom.name}
                  </h3>
                  <p className="mt-1 text-center text-sm text-slate-300">
                    {currentRoom.description}
                  </p>
                </motion.div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Arrows */}
          <motion.button
            onClick={prevRoom}
            whileHover={{ scale: 1.1, x: -4 }}
            whileTap={{ scale: 0.9 }}
            className="absolute left-8 top-1/2 -translate-y-1/2 flex h-16 w-16 items-center justify-center rounded-full border-2 border-emerald-500 bg-emerald-500 text-white shadow-[0_8px_30px_rgba(16,185,129,0.5)] transition hover:bg-emerald-600"
          >
            <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </motion.button>
          <motion.button
            onClick={nextRoom}
            whileHover={{ scale: 1.1, x: 4 }}
            whileTap={{ scale: 0.9 }}
            className="absolute right-8 top-1/2 -translate-y-1/2 flex h-16 w-16 items-center justify-center rounded-full border-2 border-emerald-500 bg-emerald-500 text-white shadow-[0_8px_30px_rgba(16,185,129,0.5)] transition hover:bg-emerald-600"
          >
            <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </motion.button>
        </div>

        {/* Room Thumbnails */}
        <div className="border-t border-white/10 bg-black/40 px-6 py-4">
          <div className="mx-auto flex max-w-4xl justify-center gap-4 overflow-x-auto">
            {rooms.map((room, index) => (
              <motion.button
                key={room.id}
                onClick={() => setCurrentRoomIndex(index)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`group relative h-20 w-32 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                  index === currentRoomIndex
                    ? "border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.5)]"
                    : "border-white/20 hover:border-white/40"
                }`}
              >
                <Image
                  src={room.image}
                  alt={room.name}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute bottom-1 left-2 right-2">
                  <p className="truncate text-xs font-semibold text-white">
                    {room.name}
                  </p>
                </div>
                {index === currentRoomIndex && (
                  <motion.div
                    layoutId="activeRoom"
                    className="absolute inset-0 border-2 border-emerald-400 rounded-xl"
                  />
                )}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Bottom Info */}
        <div className="border-t border-white/10 bg-black/40 px-6 py-3">
          <div className="mx-auto flex max-w-4xl items-center justify-between text-sm text-slate-400">
            <div className="flex items-center gap-6">
              <span>Room {currentRoomIndex + 1} of {rooms.length}</span>
              <span className="hidden sm:inline">Use arrow keys to navigate</span>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              className="text-emerald-400 hover:text-emerald-300"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

