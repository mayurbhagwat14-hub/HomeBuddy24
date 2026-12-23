import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaArrowRight,
  FaCheck,
  FaChevronDown,
  FaChevronLeft,
  FaChevronRight,
  FaDroplet,
  FaGooglePlay,
  FaHammer,
  FaLocationDot,
  FaMagnifyingGlass,
  FaShieldHalved,
  FaStar,
  FaStore,
  FaUser,
} from 'react-icons/fa6';
import { configService } from '../../../services/configService';
import { publicCatalogService } from '../../../services/catalogService';
import { useBranding } from '../../../context/BrandingContext';
import K2PureSlider from '../../user/pages/Home/components/K2PureSlider';
import K2PureOrderModal from '../../user/pages/Home/components/K2PureOrderModal';

const toAssetUrl = (url) => {
  if (!url) return '';
  const clean = url.replace('/api/upload', '/upload');
  if (clean.startsWith('http')) return clean;
  const base = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/api$/, '');
  return `${base}${clean.startsWith('/') ? '' : '/'}${clean}`;
};

const SERVICE_ETAS = ['44 mins', '59 mins', '88 mins', '45 mins', null];

const PROMO_SLIDES = [
  {
    id: 'repair',
    badge: 'Home Services at Doorstep',
    title: 'Get expert technicians in 44 mins at your home',
    cta: 'Book now',
    to: '/user/home',
    bg: 'from-[#E91E78] via-[#D81B60] to-[#AD1457]',
    tag: 'VERIFIED XPERTS',
    accentImg: '/hero-image.png',
  },
  {
    id: 'k2pure',
    badge: 'K2 Pure Packaged Water',
    title: '100% Pure & Safe drinking water delivered fast',
    cta: 'Order water',
    action: 'k2pure',
    bg: 'from-[#0284C7] via-[#0369A1] to-[#0F4C81]',
    tag: 'DOORSTEP DELIVERY',
    accentImg: '/k2pure-logo.png',
  },
  {
    id: 'warranty',
    badge: 'Platform Certified Parts',
    title: 'Up to 6 months warranty on every spare part',
    cta: 'Explore services',
    to: '/user/home',
    bg: 'from-[#4F46E5] via-[#4338CA] to-[#312E81]',
    tag: 'GENUINE PARTS',
    accentImg: '/hero-image.png',
  },
];

const PROMISES = [
  'Trained & experienced professionals',
  'Vetted & background-verified',
  'Transparent & fixed pricing',
  'Unconditional warranty on all repair jobs',
];

const LandingPage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const { branding } = useBranding();

  const [settings, setSettings] = useState(null);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [k2PureConfig, setK2PureConfig] = useState(null);
  const [isK2PureModalOpen, setIsK2PureModalOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [promoIndex, setPromoIndex] = useState(0);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const PLAY_STORE_URL = 'https://play.google.com/store/search?q=K2+Pure&c=apps';
  const brandName = branding?.appName || settings?.companyName || 'HomeBuddy24';

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await configService.getSettings();
        if (data?.success) setSettings(data.settings);
      } catch {
        // Ignore settings error on public landing
      }
    };

    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);
        const response = await publicCatalogService.getCategories();
        if (response?.success) {
          setCategories(response.categories || []);
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchSettings();
    fetchCategories();

    const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
    fetch(`${apiBase}/k2-pure-orders/config`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((json) => {
        if (json?.success && json.data) {
          setK2PureConfig(json.data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setPromoIndex((prev) => (prev + 1) % PROMO_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return categories.slice(0, 6);
    return categories.filter((c) => (c.title || '').toLowerCase().includes(q)).slice(0, 6);
  }, [categories, searchQuery]);

  const heroCategories = useMemo(() => categories.slice(0, 5), [categories]);

  const scrollHorizontal = (direction) => {
    if (!scrollRef.current) return;
    const { scrollLeft, clientWidth } = scrollRef.current;
    const offset = direction === 'left' ? scrollLeft - clientWidth * 0.7 : scrollLeft + clientWidth * 0.7;
    scrollRef.current.scrollTo({ left: offset, behavior: 'smooth' });
  };

  const handlePromoAction = (slide) => {
    if (slide.action === 'k2pure') {
      setIsK2PureModalOpen(true);
      return;
    }
    if (slide.to) navigate(slide.to);
  };

  const activePromo = PROMO_SLIDES[promoIndex];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-gray-900 font-sans pb-24">
      {/* 1. Urban Company Style Sticky Top Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200/80">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-3 sm:gap-6">
          {/* Left: Brand + Location ETA */}
          <div className="flex items-center gap-4 sm:gap-6 min-w-0">
            <Link to="/Home" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-lg bg-gray-900 flex items-center justify-center overflow-hidden p-1">
                <img
                  src={branding?.appLogo || '/k2pure-logo.png'}
                  alt={brandName}
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-bold text-base sm:text-lg tracking-tight text-gray-900 hidden sm:inline">
                {brandName}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => navigate('/user/home')}
              className="hidden md:flex flex-col items-start text-left min-w-0 max-w-[260px] hover:opacity-80 transition-opacity"
            >
              <span className="text-xs font-bold text-[#0F8A5F] leading-tight">In 44 mins</span>
              <span className="flex items-center gap-1 text-xs text-gray-600 truncate w-full mt-0.5">
                <FaLocationDot className="text-[11px] text-gray-400 shrink-0" />
                <span className="truncate">
                  {settings?.companyCity ? `${settings.companyCity}, Madhya Pradesh` : 'Indore - Madhya Pradesh'}
                </span>
                <FaChevronDown className="text-[10px] text-gray-400 shrink-0" />
              </span>
            </button>
          </div>

          {/* Center: Pill Search Bar */}
          <div className="relative flex-1 max-w-xl">
            <div className="flex items-center gap-2.5 bg-gray-50 hover:bg-gray-100/70 focus-within:bg-white border border-gray-200 focus-within:border-gray-400 rounded-full px-4 py-2 sm:py-2.5 transition-all">
              <FaMagnifyingGlass className="text-gray-400 text-sm shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                placeholder="Search for a service (AC, Plumber, Water...)"
                className="w-full bg-transparent text-xs sm:text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none"
              />
            </div>

            {searchFocused && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-gray-200 rounded-2xl shadow-xl p-2 z-50">
                <button
                  type="button"
                  onMouseDown={() => setIsK2PureModalOpen(true)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-sky-50 text-left transition-colors"
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium text-gray-800">
                    <span className="w-7 h-7 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center">
                      <FaDroplet className="text-xs" />
                    </span>
                    K2 Pure Packaged Water
                  </span>
                  <span className="text-[11px] font-semibold text-sky-600">Order Now</span>
                </button>
                {filteredCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onMouseDown={() => navigate('/user/home', { state: { openCategoryId: cat.id } })}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-gray-50 text-left transition-colors"
                  >
                    <span className="flex items-center gap-2.5 text-sm text-gray-800">
                      <span className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden p-1">
                        {cat.icon ? (
                          <img src={toAssetUrl(cat.icon)} alt={cat.title} className="w-full h-full object-contain" />
                        ) : (
                          <FaShieldHalved className="text-xs text-gray-500" />
                        )}
                      </span>
                      {cat.title}
                    </span>
                    <FaArrowRight className="text-xs text-gray-400" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Account / Portal Switcher */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setAccountMenuOpen((v) => !v)}
              aria-label="Account Menu"
              className="w-10 h-10 rounded-full border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center text-gray-700 transition-colors"
            >
              <FaUser className="text-sm" />
            </button>

            {accountMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-52 bg-white border border-gray-200 rounded-2xl shadow-xl p-1.5 z-50">
                <Link
                  to="/user/home"
                  onClick={() => setAccountMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-800 hover:bg-gray-50"
                >
                  <FaUser className="text-xs text-gray-500" /> Customer App
                </Link>
                <Link
                  to="/vendor/login"
                  onClick={() => setAccountMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-800 hover:bg-gray-50"
                >
                  <FaStore className="text-xs text-gray-500" /> Vendor Partner Login
                </Link>
                <Link
                  to="/worker/login"
                  onClick={() => setAccountMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-800 hover:bg-gray-50"
                >
                  <FaHammer className="text-xs text-gray-500" /> Xpert / Worker Login
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 2. Urban Company Style Asymmetric 2-Column Hero */}
      <main className="max-w-[1220px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Card: 3x2 Service Categories + Native/K2 Pure Products */}
          <section className="lg:col-span-5 bg-white rounded-2xl border border-gray-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 sm:p-6">
            <h1 className="text-base sm:text-lg font-bold text-gray-900 mb-4">
              What are you looking for?
            </h1>

            <div className="grid grid-cols-3 gap-3 sm:gap-3.5">
              {categoriesLoading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex flex-col items-center gap-2 animate-pulse">
                      <div className="w-full h-20 rounded-xl bg-gray-100" />
                      <div className="w-16 h-3 rounded bg-gray-100" />
                    </div>
                  ))
                : heroCategories.map((cat, idx) => {
                    const eta = SERVICE_ETAS[idx];
                    return (
                      <Link
                        key={cat.id || idx}
                        to="/user/home"
                        state={{ openCategoryId: cat.id }}
                        className="group flex flex-col items-center text-center"
                      >
                        <div className="relative w-full h-20 rounded-xl bg-[#F5F6F8] group-hover:bg-[#ECEEF2] transition-colors flex items-center justify-center p-3 overflow-hidden">
                          {cat.icon ? (
                            <img
                              src={toAssetUrl(cat.icon)}
                              alt={cat.title}
                              className="w-11 h-11 object-contain group-hover:scale-110 transition-transform duration-300"
                            />
                          ) : (
                            <FaShieldHalved className="text-2xl text-gray-600" />
                          )}
                          {eta && (
                            <span className="absolute bottom-1.5 px-1.5 py-0.5 rounded bg-[#0F8A5F] text-white text-[10px] font-bold leading-none shadow-sm">
                              {eta}
                            </span>
                          )}
                        </div>
                        <span className="mt-2 text-[11px] sm:text-xs font-medium text-gray-800 leading-snug line-clamp-2">
                          {cat.title}
                        </span>
                      </Link>
                    );
                  })}

              {/* 6th Tile: All Services */}
              <Link to="/user/home" className="group flex flex-col items-center text-center">
                <div className="w-full h-20 rounded-xl bg-[#F5F6F8] group-hover:bg-[#ECEEF2] transition-colors flex items-center justify-center">
                  <div className="grid grid-cols-3 gap-1">
                    {Array.from({ length: 9 }).map((_, idx) => (
                      <span key={idx} className="w-1.5 h-1.5 rounded-full bg-gray-800" />
                    ))}
                  </div>
                </div>
                <span className="mt-2 text-[11px] sm:text-xs font-medium text-gray-800 leading-snug">
                  All services
                </span>
              </Link>
            </div>

            {/* Sub-section inside Left Card: K2 Pure & Smart Products */}
            <div className="mt-6 pt-5 border-t border-gray-100">
              <h2 className="text-sm font-bold text-gray-900 mb-3.5">K2 Pure &amp; Smart Products</h2>
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setIsK2PureModalOpen(true)}
                  className="group flex flex-col items-center text-center"
                >
                  <div className="relative w-full h-20 rounded-xl bg-sky-50 group-hover:bg-sky-100/80 transition-colors flex items-center justify-center p-2.5 border border-sky-100">
                    <FaDroplet className="text-3xl text-sky-600 group-hover:scale-110 transition-transform" />
                    <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-sky-600 text-white text-[9px] font-bold">
                      NEW
                    </span>
                  </div>
                  <span className="mt-2 text-[11px] sm:text-xs font-medium text-gray-800 leading-snug">
                    K2 Pure Water
                  </span>
                </button>

                <Link to="/user/store" className="group flex flex-col items-center text-center">
                  <div className="w-full h-20 rounded-xl bg-[#F5F6F8] group-hover:bg-[#ECEEF2] transition-colors flex items-center justify-center p-2.5">
                    <FaStore className="text-2xl text-gray-700 group-hover:scale-110 transition-transform" />
                  </div>
                  <span className="mt-2 text-[11px] sm:text-xs font-medium text-gray-800 leading-snug">
                    Appliance Store
                  </span>
                </Link>
              </div>
            </div>
          </section>

          {/* Right Column: Promo Banner + Our Promises */}
          <section className="lg:col-span-7 flex flex-col gap-6">
            {/* Top: Promo Banner Card */}
            <div
              onClick={() => handlePromoAction(activePromo)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handlePromoAction(activePromo);
              }}
              className={`relative rounded-2xl overflow-hidden bg-gradient-to-r ${activePromo.bg} text-white p-6 sm:p-8 min-h-[210px] sm:min-h-[235px] flex items-center justify-between cursor-pointer shadow-sm group transition-all`}
            >
              <div className="relative z-10 max-w-md pr-4">
                <p className="text-xs sm:text-sm font-medium text-white/90 mb-2">{activePromo.badge}</p>
                <h2 className="text-xl sm:text-3xl font-bold leading-tight mb-5">
                  {activePromo.title}
                </h2>
                <span className="inline-flex items-center gap-2 text-sm sm:text-base font-semibold text-white group-hover:gap-3 transition-all">
                  {activePromo.cta} <FaArrowRight className="text-sm" />
                </span>
              </div>

              {/* Right visual */}
              <div className="hidden sm:flex items-center gap-3 shrink-0">
                <span
                  className="text-xs font-extrabold tracking-[0.22em] text-white/90 uppercase"
                  style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                >
                  {activePromo.tag}
                </span>
                <div className="w-36 h-40 rounded-2xl overflow-hidden border-2 border-white/30 bg-white/10 shadow-lg">
                  <img
                    src={activePromo.accentImg}
                    alt={activePromo.badge}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Carousel Dots */}
              <div
                className="absolute bottom-3.5 right-5 flex items-center gap-1.5 z-20"
                onClick={(e) => e.stopPropagation()}
              >
                {PROMO_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => setPromoIndex(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === promoIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/45 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Bottom: Our Promises */}
            <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-7 h-7 rounded-lg bg-[#6D28D9] text-white flex items-center justify-center">
                  <FaShieldHalved className="text-xs" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-gray-900">Our promises</h2>
              </div>

              <ul className="space-y-3">
                {PROMISES.map((promise) => (
                  <li key={promise} className="flex items-center gap-3 text-sm text-gray-700">
                    <FaCheck className="text-gray-500 text-xs shrink-0" />
                    <span>{promise}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        {/* 3. K2 Pure Packaged Drinking Water Live Slider */}
        <section id="k2-pure-section" className="mt-10 sm:mt-12">
          <K2PureSlider config={k2PureConfig} onClick={() => setIsK2PureModalOpen(true)} />
        </section>

        {/* 4. All Service Categories Carousel */}
        <section className="mt-10 sm:mt-14 bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-7">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">Explore all services</h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Verified technicians across Indore with fixed pricing
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollHorizontal('left')}
                aria-label="Scroll left"
                className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50"
              >
                <FaChevronLeft className="text-xs" />
              </button>
              <button
                type="button"
                onClick={() => scrollHorizontal('right')}
                aria-label="Scroll right"
                className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50"
              >
                <FaChevronRight className="text-xs" />
              </button>
            </div>
          </div>

          <div ref={scrollRef} className="overflow-x-auto scrollbar-hide scroll-smooth">
            <div className="flex gap-4 min-w-max pb-1">
              {categories.map((cat, idx) => (
                <Link
                  key={cat.id || idx}
                  to="/user/home"
                  state={{ openCategoryId: cat.id }}
                  className="w-36 sm:w-40 shrink-0 rounded-xl border border-gray-100 bg-[#FAFAFA] hover:bg-white hover:shadow-md p-4 flex flex-col items-center text-center transition-all"
                >
                  <div className="w-14 h-14 rounded-xl bg-white border border-gray-100 flex items-center justify-center p-2.5 mb-3">
                    {cat.icon ? (
                      <img src={toAssetUrl(cat.icon)} alt={cat.title} className="w-full h-full object-contain" />
                    ) : (
                      <FaShieldHalved className="text-xl text-gray-600" />
                    )}
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-gray-800 line-clamp-2">
                    {cat.title}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Join Platform + Reviews */}
        <section className="mt-10 sm:mt-14 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {[
            {
              to: '/user',
              icon: <FaUser />,
              title: 'Book as a Customer',
              desc: 'Schedule home repairs or order K2 Pure water in seconds.',
              cta: 'Open Customer App',
            },
            {
              to: '/vendor/login',
              icon: <FaStore />,
              title: 'Partner as a Vendor',
              desc: 'Manage bookings, technicians, and grow your local business.',
              cta: 'Vendor Login',
            },
            {
              to: '/worker/login',
              icon: <FaHammer />,
              title: 'Join as an Xpert',
              desc: 'Get steady doorstep repair jobs with transparent payouts.',
              cta: 'Xpert Login',
            },
          ].map((card) => (
            <Link
              key={card.title}
              to={card.to}
              className="group bg-white rounded-2xl border border-gray-200/80 p-6 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="w-11 h-11 rounded-xl bg-gray-900 text-white flex items-center justify-center mb-4 group-hover:bg-[#0F8A5F] transition-colors">
                  {card.icon}
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-1.5">{card.title}</h3>
                <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">{card.desc}</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-gray-900 group-hover:text-[#0F8A5F] group-hover:gap-3 transition-all">
                {card.cta} <FaArrowRight />
              </span>
            </Link>
          ))}
        </section>

        {/* 6. Customer Ratings Strip */}
        <section className="mt-10 sm:mt-14 bg-white rounded-2xl border border-gray-200/80 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">Loved by Indore families</h2>
              <p className="text-xs sm:text-sm text-gray-500">4.8 average rating across 12,000+ completed bookings</p>
            </div>
            <div className="flex items-center gap-1 text-amber-400 text-sm">
              {[1, 2, 3, 4, 5].map((s) => (
                <FaStar key={s} />
              ))}
              <span className="ml-2 text-xs font-bold text-gray-800">4.8 / 5</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { name: 'Aravind Sharma', area: 'Vijay Nagar', text: 'AC repair was completed in under 2 hours with genuine spare parts.' },
              { name: 'Priya Patel', area: 'AB Road', text: 'Fixed transparent pricing and quick K2 Pure water delivery at home.' },
              { name: 'Suresh Kumar', area: 'Rajwada', text: 'Very polite and background-verified electrician. Smooth experience.' },
            ].map((review) => (
              <div key={review.name} className="rounded-xl bg-[#FAFAFA] border border-gray-100 p-4">
                <p className="text-xs sm:text-sm text-gray-700 leading-relaxed mb-3">"{review.text}"</p>
                <div className="text-xs font-bold text-gray-900">{review.name}</div>
                <div className="text-[11px] text-gray-400">{review.area}</div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* 7. Clean Footer */}
      <footer className="mt-14 bg-white border-t border-gray-200">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-gray-100">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center p-1">
                  <img
                    src={branding?.appLogo || '/k2pure-logo.png'}
                    alt={brandName}
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="font-bold text-base text-gray-900">{brandName}</span>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">
                Doorstep home repairs, genuine spare parts, and K2 Pure drinking water across Indore.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">Company</h4>
              <ul className="space-y-2 text-xs text-gray-600">
                <li><Link to="/user/home" className="hover:text-gray-900">All Services</Link></li>
                <li><Link to="/privacy-policy?audience=all" className="hover:text-gray-900">Privacy Policy</Link></li>
                <li><Link to="/vendor/login" className="hover:text-gray-900">Vendor Partner</Link></li>
                <li><Link to="/worker/login" className="hover:text-gray-900">Xpert Partner</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">Support</h4>
              <ul className="space-y-2 text-xs text-gray-600">
                <li>
                  Email:{' '}
                  <a
                    href={`mailto:${settings?.supportEmail || 'homebuddy24hr@gmail.com'}`}
                    className="hover:text-gray-900"
                  >
                    {settings?.supportEmail || 'homebuddy24hr@gmail.com'}
                  </a>
                </li>
                <li>
                  Phone:{' '}
                  <a
                    href={`tel:${(settings?.supportPhone || '+917014641102').replace(/\s+/g, '')}`}
                    className="hover:text-gray-900"
                  >
                    {settings?.supportPhone || '+91 70146 41102'}
                  </a>
                </li>
                <li>{settings?.companyCity || 'Indore'}, Madhya Pradesh</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">Get the App</h4>
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 bg-gray-900 text-white px-4 py-2.5 rounded-xl text-xs font-semibold hover:bg-gray-800 transition-colors"
              >
                <FaGooglePlay className="text-sm" /> Google Play
              </a>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
            <p>© {new Date().getFullYear()} {brandName}. All rights reserved.</p>
            <Link to="/privacy-policy?audience=all" className="hover:text-gray-900 font-medium">
              Privacy Policy
            </Link>
          </div>
        </div>
      </footer>

      {/* 8. Floating Bottom Pill Navigation (UC Style) */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
        <nav className="bg-white/95 backdrop-blur-md border border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.12)] rounded-full px-6 py-2 flex items-center gap-7">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex flex-col items-center gap-0.5 text-gray-900 font-semibold text-[11px]"
          >
            <span className="w-5 h-5 rounded bg-gray-900 text-white flex items-center justify-center text-[9px] font-bold">
              HB
            </span>
            <span>Home</span>
          </button>

          <button
            type="button"
            onClick={() => setIsK2PureModalOpen(true)}
            className="relative flex flex-col items-center gap-0.5 text-gray-600 hover:text-gray-900 font-medium text-[11px]"
          >
            <span className="relative">
              <FaDroplet className="text-base text-sky-600" />
              <span className="absolute -top-0.5 -right-1.5 w-2 h-2 rounded-full bg-rose-500" />
            </span>
            <span>K2 Pure</span>
          </button>

          <Link
            to="/user/home"
            className="flex flex-col items-center gap-0.5 text-gray-600 hover:text-gray-900 font-medium text-[11px]"
          >
            <FaStore className="text-base" />
            <span>Services</span>
          </Link>
        </nav>
      </div>

      <K2PureOrderModal
        isOpen={isK2PureModalOpen}
        onClose={() => setIsK2PureModalOpen(false)}
        packs={k2PureConfig?.packs}
      />
    </div>
  );
};

export default LandingPage;
