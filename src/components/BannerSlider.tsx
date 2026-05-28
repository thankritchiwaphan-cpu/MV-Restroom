/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Banner } from '../types.js';
import { ChevronLeft, ChevronRight, Award, Calendar, CheckCircle2 } from 'lucide-react';

interface BannerSliderProps {
  banners: Banner[];
  onActionClick: (actionType: 'evaluate' | 'report' | 'external') => void;
}

export default function BannerSlider({ banners, onActionClick }: BannerSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 6000); // Rotate every 6 seconds
    return () => clearInterval(timer);
  }, [banners]);

  if (!banners || banners.length === 0) return null;

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  const activeBanner = banners[currentIndex];

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-gold-500/30 bg-navy-900 shadow-2xl h-[280px] md:h-[340px]" id="banner_slider_container">
      {/* Background Image Carousel with AnimatePresence */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeBanner.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0 w-full h-full"
          id={`banner_slide_${activeBanner.id}`}
        >
          {/* Cover image with fallback dark overlay */}
          <div 
            className="absolute inset-0 bg-cover bg-center transition-all duration-700" 
            style={{ backgroundImage: `url(${activeBanner.imageUrl})` }}
          />
          {/* Luxury Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-900/85 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Floating Sparkle Elements */}
      <div className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1 bg-gold-500/20 backdrop-blur-md rounded-full border border-gold-500/30 text-[11px] font-medium text-gold-200 uppercase tracking-widest animate-pulse" id="luxury_tag">
        <Award className="w-3.5 h-3.5 text-gold-400" />
        Maha Vajiravudh School
      </div>

      {/* Banner Content */}
      <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8 z-10 max-w-2xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeBanner.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="space-y-3"
            id={`content_${activeBanner.id}`}
          >
            {/* Start/End dates indicator if provided */}
            {(activeBanner.startDate || activeBanner.endDate) && (
              <div className="flex items-center gap-1.5 text-xs text-gold-300 bg-gold-950/40 px-2.5 py-0.5 rounded-md border border-gold-400/25 w-max">
                <Calendar className="w-3 h-3" />
                <span>
                  {activeBanner.startDate || "วันนี้"} - {activeBanner.endDate || "ถัดไป"}
                </span>
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              </div>
            )}

            <h2 className="text-xl md:text-3xl font-extrabold text-white tracking-tight leading-snug drop-shadow-md">
              {activeBanner.title}
            </h2>
            
            <p className="text-sm md:text-base text-gray-200 line-clamp-2 font-light drop-shadow-sm leading-relaxed">
              {activeBanner.description}
            </p>

            <div className="pt-2 flex items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onActionClick(activeBanner.actionType)}
                className="cursor-pointer flex items-center gap-2 px-6 py-2.5 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-navy-950 text-sm font-semibold shadow-lg hover:shadow-gold-500/20 border border-gold-400 transition-all"
                id="banner_action_button"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{activeBanner.buttonText}</span>
              </motion.button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Arrows for Banners */}
      {banners.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="cursor-pointer absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full border border-gold-500/20 bg-navy-950/60 hover:bg-gold-500/20 text-gold-300 hover:text-white transition-all z-20"
            aria-label="Previous Slide"
            id="prev_banner_button"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <button
            onClick={handleNext}
            className="cursor-pointer absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full border border-gold-500/20 bg-navy-950/60 hover:bg-gold-500/20 text-gold-300 hover:text-white transition-all z-20"
            aria-label="Next Slide"
            id="next_banner_button"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Slide Indicators Pagination */}
      {banners.length > 1 && (
        <div className="absolute bottom-5 right-6 flex items-center gap-2 z-20" id="banner_dots">
          {banners.map((banner, index) => (
            <button
              key={banner.id}
              onClick={() => setCurrentIndex(index)}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentIndex ? "w-6 bg-gold-400" : "w-2 bg-gray-500/50 hover:bg-gold-500/30"
              }`}
              aria-label={`Go to slide ${index + 1}`}
              id={`banner_dot_${index}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
