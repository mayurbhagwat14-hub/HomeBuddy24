import React, { useEffect, useState } from 'react';

// The logo loader only appears if loading takes longer than this.
// Fast navigations / data loads finish before it and show no splash at all.
const SHOW_DELAY_MS = 400;
import { motion } from 'framer-motion';
import { useBranding } from '../../context/BrandingContext';
import { BRAND_NAME, resolveLogoUrl } from '../../config/brand';

/**
 * LogoLoader Component
 * @param {boolean} fullScreen - If true, shows a full-screen overlay (for initial app load). 
 *                               If false, shows an inline loader (for route transitions).
 * @param {boolean} overlay - If true with fullScreen, uses solid white background. 
 *                            If false, uses transparent background (doesn't hide BottomNav).
 * @param {string} size - Size classes for the logo
 */
const LogoLoader = ({ fullScreen = false, overlay = false, inline = false, size = "w-28 h-28" }) => {
  // For route transitions (default), use a non-blocking loader
  // For initial app load, use fullScreen with overlay
  // For inline loading (e.g. buttons), use inline
  const containerClasses = fullScreen
    ? overlay
      ? "fixed inset-0 flex items-center justify-center bg-white z-[9999]"
      : "fixed inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-[100]"
    : inline
      ? "flex items-center justify-center"
      : "flex items-center justify-center w-full min-h-[60vh] pb-20"; // Leave space for bottom nav

  const { branding } = useBranding();
  const appName = branding?.appName || BRAND_NAME;
  const finalLogoSrc = resolveLogoUrl(branding?.appLogo);

  // Inline loaders (inside buttons) show immediately; page loaders wait SHOW_DELAY_MS
  const [visible, setVisible] = useState(inline);
  useEffect(() => {
    if (inline) return;
    const t = setTimeout(() => setVisible(true), SHOW_DELAY_MS);
    return () => clearTimeout(t);
  }, [inline]);

  // Inside buttons: a small plain spinner only (no logo / app name)
  if (inline) {
    return (
      <span className="relative z-10 flex items-center justify-center" role="status" aria-label="Loading">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
      </span>
    );
  }

  if (!visible) {
    // Keep the layout space (no jump), but render nothing visible
    return fullScreen ? null : <div className={containerClasses} aria-busy="true" />;
  }

  return (
    <div className={containerClasses} style={{ animation: 'fadeIn 200ms ease-out' }}>
      <motion.div
        initial={{ scale: 0.9, opacity: 0.7 }}
        animate={{
          scale: [0.9, 1.05, 0.9],
          opacity: [0.7, 1, 0.7],
        }}
        transition={{
          duration: 1.2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className={`relative ${size} flex items-center justify-center`}
      >
        {/* The K2 Pure logo already contains the brand name */}
        <img
          src={finalLogoSrc}
          alt={`${appName} logo`}
          className="h-full w-full object-contain"
          onError={(e) => {
            if (!e.currentTarget.dataset.fallback) {
              e.currentTarget.dataset.fallback = '1';
              e.currentTarget.src = resolveLogoUrl();
            }
          }}
        />
        {/* Subtle ripple effect */}
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-blue-200"
          animate={{
            scale: [1, 1.4],
            opacity: [0.6, 0]
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
            ease: "easeOut"
          }}
        />
      </motion.div>
    </div>
  );
};

export default LogoLoader;
