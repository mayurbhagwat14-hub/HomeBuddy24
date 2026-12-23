import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaArrowRight,
  FaBolt,
  FaBroom,
  FaCheck,
  FaChevronDown,
  FaChevronLeft,
  FaChevronRight,
  FaDroplet,
  FaGooglePlay,
  FaHammer,
  FaLocationDot,
  FaMagnifyingGlass,
  FaPaintRoller,
  FaShieldHalved,
  FaSnowflake,
  FaStar,
  FaStore,
  FaToolbox,
  FaUser,
  FaWrench,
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

const getCategoryVisual = (title = '') => {
  const t = title.toLowerCase();
  if (t.includes('ac') || t.includes('cool') || t.includes('fridge') || t.includes('refrig')) {
    return { Icon: FaSnowflake, color: 'text-sky-600', bg: 'bg-sky-50' };
  }
  if (t.includes('electr')) {
    return { Icon: FaBolt, color: 'text-amber-600', bg: 'bg-amber-50' };
  }
  if (t.includes('plumb')) {
    return { Icon: FaWrench, color: 'text-blue-600', bg: 'bg-blue-50' };
  }
  if (t.includes('clean') || t.includes('pest')) {
    return { Icon: FaBroom, color: 'text-emerald-600', bg: 'bg-emerald-50' };
  }
  if (t.includes('paint')) {
    return { Icon: FaPaintRoller, color: 'text-rose-600', bg: 'bg-rose-50' };
  }
  if (t.includes('ro') || t.includes('water') || t.includes('purif')) {
    return { Icon: FaDroplet, color: 'text-cyan-600', bg: 'bg-cyan-50' };
  }
  return { Icon: FaToolbox, color: 'text-indigo-600', bg: 'bg-indigo-50' };
};

const PROMO_SLIDES = [
  {
    id: 'k2pure',
    badge: 'K2 Pure • Wholesale & Bulk',
    title: 'Pure packaged drinking water delivered to your doorstep',
    subtitle: '200ml ₹115 • 500ml ₹90 • 1 Ltr ₹70 per peti',
    cta: 'Order Water Now',
    action: 'k2pure',
    bg: 'from-[#0284C7] via-[#0369A1] to-[#0C4A6E]',
    pill: 'BULK & RETAIL',
  },
  {
    id: 'repair',
    badge: 'Home Services at Doorstep',
    title: 'Verified AC, Electrical & Appliance Xperts in 44 mins',
    subtitle: 'Transparent pricing with 6-month spare parts warranty',
    cta: 'Book a Service',
    to: '/user/home',
    bg: 'from-[#DB2777] via-[#BE185D] to-[#831843]',
    pill: 'IN 44 MINS',
  },
  {
    id: 'warranty',
    badge: 'Platform Certified Parts',
    title: 'Genuine parts & doorstep digital billing on every job',
    subtitle: 'Trusted by 12,000+ families across Indore',
    cta: 'Explore Services',
    to: '/user/home',
    bg: 'from-[#4F46E5] via-[#4338CA] to-[#312E81]',
    pill: '6M WARRANTY',
  },
];

const PROMISES = [
  'Trained & experienced professionals',
  'Vetted & background-verified Xperts',
  'Transparent & fixed upfront pricing',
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
  const brandName = branding?.appName || settings?.companyName || 'K2 Pure';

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
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const prioritizedCategories = useMemo(() => {
    const priorityKeywords = ['ac', 'electr', 'plumb', 'clean', 'appliance', 'ro', 'microwave', 'paint'];
    const score = (title = '') => {
      const t = title.toLowerCase();
      const idx = priorityKeywords.findIndex((k) => t.includes(k));
      return idx === -1 ? 99 : idx;
    };
    return [...categories].sort((a, b) => score(a.title) - score(b.title));
  }, [categories]);

  const heroCategories = useMemo(() => prioritizedCategories.slice(0, 5), [prioritizedCategories]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return prioritizedCategories.slice(0, 6);
    return prioritizedCategories.filter((c) => (c.title || '').toLowerCase().includes(q)).slice(0, 6);
  }, [prioritizedCategories, searchQuery]);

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
    <div className="min-h-screen bg-[#F7F8FA] text-gray-900 font-sans pb-20 md:pb-0">
      {/* 1. Sticky Top Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200/80">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-3 sm:gap-6">
          {/* Left: Brand + Location ETA */}
          <div className="flex items-center gap-4 sm:gap-6 min-w-0">
            <Link to="/Home" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gray-900 flex items-center justify-center overflow-hidden p-1 shadow-sm">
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
              className="hidden md:flex flex-col items-start text-left min-w-0 max-w-[240px] hover:opacity-80 transition-opacity"
            >
              <span className="text-[11px] font-bold text-[#0F8A5F] leading-tight">In 44 mins</span>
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
          <div className="relative flex-1 max-w-lg">
            <div className="flex items-center gap-2.5 bg-[#F4F5F7] hover:bg-gray-100 focus-within:bg-white border border-gray-200 focus-within:border-gray-400 rounded-full px-4 py-2 sm:py-2.5 transition-all">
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
                {filteredCategories.map((cat) => {
                  const visual = getCategoryVisual(cat.title);
                  const FallbackIcon = visual.Icon;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onMouseDown={() => navigate('/user/home', { state: { openCategoryId: cat.id } })}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-gray-50 text-left transition-colors"
                    >
                      <span className="flex items-center gap-2.5 text-sm text-gray-800">
                        <span className={`w-7 h-7 rounded-lg ${visual.bg} flex items-center justify-center overflow-hidden p-1`}>
                          {cat.icon ? (
                            <img src={toAssetUrl(cat.icon)} alt={cat.title} className="w-full h-full object-contain" />
                          ) : (
                            <FallbackIcon className={`text-xs ${visual.color}`} />
                          )}
                        </span>
                        {cat.title}
                      </span>
                      <FaArrowRight className="text-xs text-gray-400" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Quick Links + Account Switcher */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsK2PureModalOpen(true)}
              className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-sky-50 text-sky-700 hover:bg-sky-100 text-xs font-semibold transition-colors"
            >
              <FaDroplet className="text-xs" /> Order Water
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((v) => !v)}
                aria-label="Account Menu"
                className="h-10 px-3 sm:px-3.5 rounded-full border border-gray-200 bg-white hover:bg-gray-50 flex items-center gap-2 text-gray-700 text-xs font-semibold transition-colors"
              >
                <FaUser className="text-xs" />
                <span className="hidden sm:inline">Login</span>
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
        </div>
      </header>

      {/* 2. Urban Company Style Asymmetric 2-Column Hero */}
      <main className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Card: 3x2 Service Categories + K2 Pure & Smart Products */}
          <section className="lg:col-span-5 bg-white rounded-2xl border border-gray-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <h1 className="text-lg font-bold text-gray-900 mb-4">
                What are you looking for?
              </h1>

              <div className="grid grid-cols-3 gap-3">
                {categoriesLoading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="flex flex-col items-center gap-2 animate-pulse">
                        <div className="w-full h-[78px] rounded-xl bg-gray-100" />
                        <div className="w-16 h-3 rounded bg-gray-100" />
                      </div>
                    ))
                  : heroCategories.map((cat, idx) => {
                      const visual = getCategoryVisual(cat.title);
                      const FallbackIcon = visual.Icon;
                      const showEta = idx === 0 ? '44 mins' : idx === 2 ? '59 mins' : null;
                      return (
                        <Link
                          key={cat.id || idx}
                          to="/user/home"
                          state={{ openCategoryId: cat.id }}
                          className="group flex flex-col items-center text-center"
                        >
                          <div className="relative w-full h-[78px] rounded-xl bg-[#F4F6F9] group-hover:bg-[#EBF0F5] transition-colors flex items-center justify-center p-3">
                            {cat.icon ? (
                              <img
                                src={toAssetUrl(cat.icon)}
                                alt={cat.title}
                                className={`w-10 h-10 object-contain group-hover:scale-110 transition-transform duration-300 ${showEta ? '-translate-y-1.5' : ''}`}
                              />
                            ) : (
                              <FallbackIcon
                                className={`text-2xl ${visual.color} group-hover:scale-110 transition-transform duration-300 ${showEta ? '-translate-y-1.5' : ''}`}
                              />
                            )}
                            {showEta && (
                              <span className="absolute -bottom-1.5 px-2 py-0.5 rounded-full bg-[#0F8A5F] text-white text-[9px] font-bold leading-none shadow-sm">
                                {showEta}
                              </span>
                            )}
                          </div>
                          <span className="mt-2.5 text-[11px] sm:text-xs font-medium text-gray-800 leading-snug line-clamp-2">
                            {cat.title}
                          </span>
                        </Link>
                      );
                    })}

                {/* 6th Tile: All Services */}
                <Link to="/user/home" className="group flex flex-col items-center text-center">
                  <div className="w-full h-[78px] rounded-xl bg-[#F4F6F9] group-hover:bg-[#EBF0F5] transition-colors flex items-center justify-center">
                    <div className="grid grid-cols-3 gap-1.5">
                      {Array.from({ length: 9 }).map((_, idx) => (
                        <span key={idx} className="w-1.5 h-1.5 rounded-full bg-gray-800" />
                      ))}
                    </div>
                  </div>
                  <span className="mt-2.5 text-[11px] sm:text-xs font-medium text-gray-800 leading-snug">
                    All services
                  </span>
                </Link>
              </div>
            </div>

            {/* Sub-section inside Left Card: K2 Pure & Smart Products */}
            <div className="mt-6 pt-5 border-t border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-gray-900">K2 Pure &amp; Smart Products</h2>
                <button
                  type="button"
                  onClick={() => setIsK2PureModalOpen(true)}
                  className="text-[11px] font-semibold text-sky-600 hover:underline"
                >
                  View Rate Card
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setIsK2PureModalOpen(true)}
                  className="group flex flex-col items-center text-center"
                >
                  <div className="relative w-full h-[74px] rounded-xl bg-gradient-to-br from-sky-50 to-blue-50 group-hover:from-sky-100 group-hover:to-blue-100 transition-colors flex items-center justify-center p-2.5 border border-sky-100">
                    <FaDroplet className="text-2xl text-sky-600 group-hover:scale-110 transition-transform" />
                    <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-sky-600 text-white text-[9px] font-bold leading-none">
                      NEW
                    </span>
                  </div>
                  <span className="mt-2 text-[11px] sm:text-xs font-medium text-gray-800 leading-snug">
                    K2 Pure Water
                  </span>
                </button>

                <Link to="/user/store" className="group flex flex-col items-center text-center">
                  <div className="w-full h-[74px] rounded-xl bg-[#F4F6F9] group-hover:bg-[#EBF0F5] transition-colors flex items-center justify-center p-2.5">
                    <FaStore className="text-2xl text-gray-700 group-hover:scale-110 transition-transform" />
                  </div>
                  <span className="mt-2 text-[11px] sm:text-xs font-medium text-gray-800 leading-snug">
                    Appliance Store
                  </span>
                </Link>
              </div>
            </div>
          </section>

          {/* Right Column: Promo Banner + Our Promises + Quick Stats */}
          <section className="lg:col-span-7 flex flex-col gap-5 justify-between">
            {/* Top: Sleek Gradient Promo Banner */}
            <div
              onClick={() => handlePromoAction(activePromo)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handlePromoAction(activePromo);
              }}
              className={`relative rounded-2xl overflow-hidden bg-gradient-to-r ${activePromo.bg} text-white p-6 sm:p-8 min-h-[215px] flex items-center justify-between cursor-pointer shadow-sm group transition-all`}
            >
              {/* Decorative Soft Circles */}
              <div className="absolute -right-10 -top-10 w-52 h-52 rounded-full bg-white/10 pointer-events-none" />
              <div className="absolute right-16 -bottom-16 w-44 h-44 rounded-full bg-white/10 pointer-events-none" />

              <div className="relative z-10 max-w-lg">
                <span className="inline-block px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-sm text-[10px] font-bold tracking-wider uppercase mb-3">
                  {activePromo.pill}
                </span>
                <p className="text-xs sm:text-sm font-medium text-white/90 mb-1">{activePromo.badge}</p>
                <h2 className="text-xl sm:text-3xl font-bold leading-tight mb-2">
                  {activePromo.title}
                </h2>
                <p className="text-xs sm:text-sm text-white/85 mb-5">{activePromo.subtitle}</p>
                <span className="inline-flex items-center gap-2 bg-white text-gray-900 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-sm group-hover:gap-3 transition-all">
                  {activePromo.cta} <FaArrowRight className="text-xs" />
                </span>
              </div>

              {/* Carousel Dots */}
              <div
                className="absolute bottom-4 right-5 flex items-center gap-1.5 z-20"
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

            {/* Bottom: Our Promises + Trust Metrics */}
            <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-7 h-7 rounded-lg bg-[#6D28D9] text-white flex items-center justify-center">
                    <FaShieldHalved className="text-xs" />
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-gray-900">Our promises</h2>
                </div>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PROMISES.map((promise) => (
                    <li key={promise} className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700">
                      <span className="w-5 h-5 rounded-full bg-emerald-50 text-[#0F8A5F] flex items-center justify-center shrink-0 mt-0.5">
                        <FaCheck className="text-[10px]" />
                      </span>
                      <span>{promise}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 pt-4 border-t border-gray-100 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-[#F7F8FA] py-2.5 px-2">
                  <div className="text-base sm:text-lg font-bold text-gray-900">4.8 ★</div>
                  <div className="text-[11px] text-gray-500">Customer Rating</div>
                </div>
                <div className="rounded-xl bg-[#F7F8FA] py-2.5 px-2">
                  <div className="text-base sm:text-lg font-bold text-gray-900">12,000+</div>
                  <div className="text-[11px] text-gray-500">Indore Bookings</div>
                </div>
                <div className="rounded-xl bg-[#F7F8FA] py-2.5 px-2">
                  <div className="text-base sm:text-lg font-bold text-gray-900">6 Months</div>
                  <div className="text-[11px] text-gray-500">Parts Warranty</div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* 3. K2 Pure Rate Card + Live Banner Showcase (2-Column Balanced Layout) */}
        <section id="k2-pure-section" className="mt-10 bg-white rounded-2xl border border-gray-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-5 sm:p-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left: Wholesale & Bulk Rate Card */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-[11px] font-bold mb-3">
                <FaDroplet className="text-xs" /> K2 PURE — NATURE&apos;S PURITY
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1.5">
                Packaged Drinking Water — Rate Card
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mb-4">
                Wholesale &amp; bulk order pricing (Min. 1,000 Peti combined). Contact{' '}
                <a href="tel:+917014641102" className="font-semibold text-sky-700 hover:underline">
                  +91 70146 41102
                </a>
              </p>

              <div className="overflow-hidden rounded-xl border border-gray-200">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-gray-900 text-white">
                    <tr>
                      <th className="py-2.5 px-3.5 font-semibold">Pack Size</th>
                      <th className="py-2.5 px-3.5 font-semibold">Packing</th>
                      <th className="py-2.5 px-3.5 font-semibold">Wholesale</th>
                      <th className="py-2.5 px-3.5 font-semibold">Bulk Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    <tr>
                      <td className="py-2.5 px-3.5 font-bold text-gray-900">200 ML</td>
                      <td className="py-2.5 px-3.5 text-gray-600">48 Bottles / Peti</td>
                      <td className="py-2.5 px-3.5 font-bold text-[#0F8A5F]">₹115</td>
                      <td className="py-2.5 px-3.5 text-gray-700">₹119</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3.5 font-bold text-gray-900">500 ML</td>
                      <td className="py-2.5 px-3.5 text-gray-600">24 Bottles / Peti</td>
                      <td className="py-2.5 px-3.5 font-bold text-[#0F8A5F]">₹90</td>
                      <td className="py-2.5 px-3.5 text-gray-700">₹94</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3.5 font-bold text-gray-900">1 Litre</td>
                      <td className="py-2.5 px-3.5 text-gray-600">12 Bottles / Peti</td>
                      <td className="py-2.5 px-3.5 font-bold text-[#0F8A5F]">₹70</td>
                      <td className="py-2.5 px-3.5 text-gray-700">₹73</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsK2PureModalOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
                >
                  Order Water Online <FaArrowRight className="text-xs" />
                </button>
                <span className="text-[11px] text-gray-500">
                  3,000 Peti Mix Packing: <strong className="text-gray-800">₹3,57,000</strong> (+18% GST)
                </span>
              </div>
            </div>

            {/* Right: Compact Live K2 Pure Slider */}
            <div className="lg:col-span-6">
              <K2PureSlider config={k2PureConfig} onClick={() => setIsK2PureModalOpen(true)} />
            </div>
          </div>
        </section>

        {/* 4. Explore All Service Categories Carousel */}
        <section className="mt-10 bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-7">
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
              {prioritizedCategories.map((cat, idx) => {
                const visual = getCategoryVisual(cat.title);
                const FallbackIcon = visual.Icon;
                return (
                  <Link
                    key={cat.id || idx}
                    to="/user/home"
                    state={{ openCategoryId: cat.id }}
                    className="w-36 sm:w-40 shrink-0 rounded-xl border border-gray-100 bg-[#FAFAFA] hover:bg-white hover:shadow-md p-4 flex flex-col items-center text-center transition-all"
                  >
                    <div className={`w-14 h-14 rounded-xl ${cat.icon ? 'bg-white border border-gray-100' : visual.bg} flex items-center justify-center p-2.5 mb-3`}>
                      {cat.icon ? (
                        <img src={toAssetUrl(cat.icon)} alt={cat.title} className="w-full h-full object-contain" />
                      ) : (
                        <FallbackIcon className={`text-xl ${visual.color}`} />
                      )}
                    </div>
                    <span className="text-xs sm:text-sm font-semibold text-gray-800 line-clamp-2">
                      {cat.title}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. Join Platform Portals */}
        <section className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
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
        <section className="mt-10 bg-white rounded-2xl border border-gray-200/80 p-6 sm:p-8">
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
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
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

      {/* 8. Mobile-Only Floating Bottom Pill Navigation */}
      <div className="md:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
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
