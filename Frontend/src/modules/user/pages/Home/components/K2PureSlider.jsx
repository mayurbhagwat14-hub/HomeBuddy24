import React, { useState, useEffect, useRef } from 'react';
import { FiDroplet, FiArrowRight, FiCheckCircle, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const DEFAULT_SLIDES = [
  {
    imageUrl: '/k2-pure-banner.jpg',
    badge: '100% Pure & Safe',
    highlight: 'Order K2 Pure Drinking Water — Doorstep Delivery'
  }
];

const K2PureSlider = ({ config, onClick }) => {
  const slides = config
    ? (Array.isArray(config.banners) ? config.banners.filter((b) => b && b.imageUrl) : [])
    : DEFAULT_SLIDES;
  const [activeSlide, setActiveSlide] = useState(0);
  const touchStartX = useRef(0);

  useEffect(() => {
    if (activeSlide >= slides.length) setActiveSlide(0);
  }, [slides.length, activeSlide]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (config?.isVisible === false || slides.length === 0) return null;

  const current = slides[activeSlide] || slides[0];
  const sectionTitle = config?.sectionTitle || 'K2 Pure Packaged Water';
  const sectionSubtitle = config?.sectionSubtitle || "Nature's Purity • Tap banner to order";

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (slides.length <= 1) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        setActiveSlide((prev) => (prev + 1) % slides.length);
      } else {
        setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
      }
    }
  };

  return (
    <div className="mb-6">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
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
          className="text-xs font-bold text-[#008080] flex items-center gap-1 hover:underline shrink-0"
        >
          Order Now <FiArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Slider Card */}
      <div
        role="button"
        tabIndex={0}
        onClick={onClick}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick();
          }
        }}
        className="relative rounded-2xl overflow-hidden shadow-md border border-sky-100 cursor-pointer group bg-white select-none"
      >
        {/* Sliding Track — shows full image without cropping */}
        <div className="relative overflow-hidden bg-sky-50">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${activeSlide * 100}%)` }}
          >
            {slides.map((slide, idx) => (
              <div
                key={slide._id || idx}
                className="relative w-full h-48 sm:h-56 shrink-0 bg-sky-950 flex items-center justify-center overflow-hidden"
              >
                <img
                  src={slide.imageUrl || '/k2-pure-banner.jpg'}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-75 pointer-events-none"
                />
                <img
                  src={slide.imageUrl || '/k2-pure-banner.jpg'}
                  alt={slide.badge || sectionTitle}
                  className="relative z-10 max-h-full max-w-full object-contain drop-shadow-md"
                />
              </div>
            ))}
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
                className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center shadow"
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
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center shadow"
              >
                <FiChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Clean Bottom CTA Strip */}
        <div className="bg-gradient-to-r from-[#006666] via-[#008080] to-sky-600 px-3 py-2 flex items-center justify-between gap-2 text-white">
          <div className="flex items-center gap-2 min-w-0">
            <FiCheckCircle className="w-4 h-4 shrink-0 text-emerald-300" />
            <div className="min-w-0">
              {current.badge && (
                <span className="inline-block text-[10px] font-bold uppercase tracking-wide bg-white/20 px-2 py-0.5 rounded-full mr-1.5">
                  {current.badge}
                </span>
              )}
              <span className="text-xs sm:text-sm font-semibold leading-snug">
                {current.highlight || 'Order K2 Pure Drinking Water — Doorstep Delivery'}
              </span>
            </div>
          </div>
          <span className="shrink-0 bg-white text-[#008080] text-xs font-extrabold px-3 py-1.5 rounded-xl shadow-sm flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
            Order Now <FiArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>

      {/* External Slider Dots */}
      {slides.length > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-2.5">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => setActiveSlide(idx)}
              className={`h-1.5 rounded-full transition-all ${
                activeSlide === idx ? 'w-6 bg-[#008080]' : 'w-1.5 bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default K2PureSlider;
