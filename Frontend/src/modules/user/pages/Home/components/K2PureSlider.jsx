import React, { useState, useEffect } from 'react';
import { FiDroplet, FiArrowRight, FiShield, FiCheckCircle, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const DEFAULT_SLIDES = [
  {
    imageUrl: '/k2-pure-banner.jpg',
    badge: '100% Pure & Safe',
    highlight: 'Order K2 Pure Drinking Water — Doorstep Delivery'
  }
];

const K2PureSlider = ({ config, onClick }) => {
  const slides = Array.isArray(config?.banners) && config.banners.length > 0
    ? config.banners
    : DEFAULT_SLIDES;
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (activeSlide >= slides.length) setActiveSlide(0);
  }, [slides.length, activeSlide]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (config?.isVisible === false) return null;

  const current = slides[activeSlide] || slides[0];
  const sectionTitle = config?.sectionTitle || 'K2 Pure Packaged Water';
  const sectionSubtitle = config?.sectionSubtitle || "Nature's Purity • Tap banner to order";

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center">
            <FiDroplet className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-gray-900 leading-tight">
              {sectionTitle}
            </h2>
            <p className="text-[11px] text-gray-500">{sectionSubtitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClick}
          className="text-xs font-bold text-[#008080] flex items-center gap-1 hover:underline"
        >
          Order Now <FiArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick();
          }
        }}
        className="relative rounded-2xl overflow-hidden shadow-md border border-sky-100 cursor-pointer group bg-sky-950 select-none"
      >
        <img
          src={current.imageUrl || '/k2-pure-banner.jpg'}
          alt={sectionTitle}
          className="w-full h-48 sm:h-64 md:h-72 object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
        />

        {/* Top-left badge */}
        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-sky-700 text-[11px] font-bold px-2.5 py-1 rounded-full shadow flex items-center gap-1">
          <FiShield className="w-3.5 h-3.5 text-emerald-600" />
          <span>{current.badge || '100% Pure & Safe'}</span>
        </div>

        {/* Prev / Next arrows when multiple slides */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={(e) => {
                e.stopPropagation();
                setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
              }}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center"
            >
              <FiChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={(e) => {
                e.stopPropagation();
                setActiveSlide((prev) => (prev + 1) % slides.length);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center"
            >
              <FiChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Bottom CTA strip */}
        <div className="bg-gradient-to-r from-[#006666] via-[#008080] to-sky-600 px-4 py-2.5 flex items-center justify-between gap-2 text-white">
          <div className="flex items-center gap-2 min-w-0">
            <FiCheckCircle className="w-4 h-4 shrink-0 text-emerald-300" />
            <span className="text-xs sm:text-sm font-semibold truncate">
              {current.highlight || 'Order K2 Pure Drinking Water — Doorstep Delivery'}
            </span>
          </div>
          <span className="shrink-0 bg-white text-[#008080] text-xs font-extrabold px-3 py-1.5 rounded-xl shadow-sm flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
            Order Now <FiArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>

        {/* Slider dots */}
        {slides.length > 1 && (
          <div className="absolute bottom-12 right-3 flex items-center gap-1.5">
            {slides.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all ${
                  activeSlide === idx ? 'w-5 bg-white' : 'w-1.5 bg-white/60'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default K2PureSlider;
