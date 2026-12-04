import { useState, useRef, useEffect, FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { LogIn, LogOut, Package, Search, ShoppingCart, User as UserIcon, X, Sun, Moon, Mic } from 'lucide-react';
import {
  NAV_ITEMS,
  NavCategoryItem,
  ProductItem,
  SearchResultEntry,
  searchSiteItems,
} from '../data/catalog';
import { KararLeafMark } from './Icons';
import { EASE_PRO, MagneticButton, ScrollProgressHairline, SPRING_BOUNCY } from './MotionPrimitives';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeNavId: string;
  onSelectNav: (item: NavCategoryItem) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenWhatsApp: () => void;
  onOpenTrack?: () => void;
  onResetHome: () => void;
  onJumpToResult: (entry: SearchResultEntry, index: number) => void;
  onSubmitSearch: () => void;
  onOpenBackend?: () => void;
  announcementText?: string;
  products?: ProductItem[];
  userEmail?: string | null;
  userName?: string | null;
  signingIn?: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  isLightsOn?: boolean;
  onOpenLampModal?: () => void;
  onOpenVoiceSearch?: () => void;
}

export function Header({
  searchQuery,
  onSearchChange,
  activeNavId,
  onSelectNav,
  cartCount,
  onOpenCart,
  onOpenWhatsApp,
  onOpenTrack,
  onResetHome,
  onJumpToResult,
  onSubmitSearch,
  onOpenBackend,
  announcementText,
  products,
  userEmail,
  userName,
  signingIn = false,
  onSignIn,
  onSignOut,
  isLightsOn = true,
  onOpenLampModal,
  onOpenVoiceSearch,
}: HeaderProps) {
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inDesktop = desktopSearchRef.current?.contains(target);
      const inMobile = mobileSearchRef.current?.contains(target);
      if (!inDesktop && !inMobile) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const allMatches = searchSiteItems(searchQuery, products);
  const dropdownMatches = allMatches.slice(0, 8);

  const handleSelectEntry = (entry: SearchResultEntry, index: number) => {
    setSearchOpen(false);
    if (entry.id === 'page-backend' && onOpenBackend) {
      onOpenBackend();
      return;
    }
    onJumpToResult(entry, index);
  };

  const handleInputChange = (val: string) => {
    onSearchChange(val);
    setSearchOpen(true);
    const clean = val.trim().toLowerCase();
    if (
      (clean === 'backand' ||
        clean === 'back and' ||
        clean === 'back-and' ||
        clean === 'backend' ||
        clean === 'back-end' ||
        clean === 'admin' ||
        clean === 'dashboard') &&
      onOpenBackend
    ) {
      onOpenBackend();
      return;
    }

    onSubmitSearch();
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = searchQuery.trim().toLowerCase();
    if (!clean) return;
    setSearchOpen(false);

    if (
      (clean === 'backand' ||
        clean === 'backend' ||
        clean === 'back and' ||
        clean === 'back-and' ||
        clean === 'back-end' ||
        clean === 'admin' ||
        clean === 'dashboard') &&
      onOpenBackend
    ) {
      onOpenBackend();
      return;
    }

    onSubmitSearch();
  };

  const handleSearchButtonClick = () => {
    if (!searchExpanded) {
      setSearchExpanded(true);
      setSearchOpen(true);
      try {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance('Hello sir, I can help you');
          utterance.rate = 1.0;
          utterance.pitch = 1.05;
          window.speechSynthesis.speak(utterance);
        }
      } catch {
        // ignore
      }
    }
  };

  const renderDropdown = () => {
    const popularSearches = [
      'Herbal Capsules',
      'Pure Shilajit',
      'Amla Powder',
      'Neem Powder',
      'Moringa Powder',
      'Majoon e Ajeeb',
      'Piles Care',
      'Pain Relief Oil',
    ];

    const quickPages = [
      { label: 'Home Storefront', id: 'home' },
      { label: 'Herbal Remedies & Bestsellers', id: 'bestsellers' },
      { label: 'Jari Bootiyan (Bulk Herbs)', id: 'bulk-herbs' },
      { label: 'Custom Herbal Baskets', id: 'custom-baskets' },
      { label: 'Combo Deals (Save 30%)', id: 'todays-deals' },
      { label: 'Book Hakeem Consultation', id: 'hakeem-consult' },
      { label: 'Hikmat Journal (Blog)', id: 'blog' },
      { label: 'Track Order Status', id: 'track' },
      { label: 'Contact Us', id: 'contact' },
    ];

    return (
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.16, ease: EASE_PRO }}
            className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-stone-200 rounded-2xl shadow-2xl overflow-hidden z-50 p-4"
          >
            {searchQuery.trim().length > 0 ? (
              dropdownMatches.length > 0 ? (
                <>
                  <ul className="divide-y divide-stone-100 max-h-80 overflow-y-auto">
                    {dropdownMatches.map((entry, idx) => (
                      <li key={entry.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectEntry(entry, idx)}
                          className="w-full px-3.5 py-2.5 flex items-center gap-3 hover:bg-[#FAF4DF]/75 text-left transition-colors cursor-pointer"
                        >
                          <img
                            src={entry.image}
                            alt={entry.title}
                            referrerPolicy="no-referrer"
                            className="w-12 h-12 object-contain rounded-lg bg-[#F6F6F6] border border-stone-100 p-0.5 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-stone-900 truncate">{entry.title}</p>
                            <p className="text-xs text-[#064E2B] font-medium truncate">
                              {entry.displaySection}
                            </p>
                          </div>
                          {'price' in entry && entry.price !== undefined ? (
                            <span className="text-sm font-bold text-[#064E2B] tabular-nums shrink-0">
                              Rs. {entry.price.toLocaleString()}
                            </span>
                          ) : (
                            <span className="text-[11px] font-bold text-[#064E2B] bg-[#DCEEE1] px-2 py-0.5 rounded shrink-0">
                              Go &rarr;
                            </span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      onSubmitSearch();
                    }}
                    className="w-full mt-2 px-4 py-2 bg-[#FAF4DF] hover:bg-[#EFE1B4] text-xs font-bold text-[#064E2B] text-center rounded-xl border border-stone-200 transition-colors cursor-pointer"
                  >
                    Jump to item on page ({allMatches.length} {allMatches.length === 1 ? 'match' : 'matches'}) &rarr;
                  </button>
                </>
              ) : (
                <div className="px-4 py-4 text-sm text-stone-500 text-center">
                  No items found for &ldquo;{searchQuery}&rdquo;
                </div>
              )
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="text-[11px] font-bold text-stone-400 uppercase tracking-wider mb-2.5">
                    Popular Searches
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {popularSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => {
                          onSearchChange(term);
                        }}
                        className="px-3 py-1.5 rounded-full bg-[#F2F8F4] hover:bg-[#E5EEF0] border border-emerald-900/10 text-xs font-bold text-[#064E2B] transition-colors cursor-pointer shadow-2xs"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-stone-100">
                  <div className="text-[11px] font-bold text-stone-400 uppercase tracking-wider mb-2">
                    Quick Storefront Pages
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-52 overflow-y-auto no-scrollbar">
                    {quickPages.map((page) => (
                      <button
                        key={page.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          onSearchChange('');
                          const matchedNav = NAV_ITEMS.find((n) => n.pageId === page.id || n.id === page.id);
                          if (matchedNav) {
                            onSelectNav(matchedNav);
                          } else {
                            onSelectNav({
                              id: page.id,
                              label: page.label,
                              pageId: page.id as any,
                            });
                          }
                        }}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-stone-50 text-xs font-semibold text-stone-700 hover:text-[#064E2B] text-left transition-colors cursor-pointer group"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#064E2B] group-hover:scale-125 transition-transform" />
                        <span className="truncate">{page.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    );
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-xs">
      <ScrollProgressHairline />
      {/* Top Green Announcement Strip with Shimmer */}
      <div className="relative w-full bg-[#064E2B] text-white text-[11px] sm:text-xs font-medium py-1.5 px-4 text-center overflow-hidden">
        <span
          aria-hidden="true"
          className="anim-ribbon-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#E5C143]/22 to-transparent"
        />
        <span className="relative z-10">
          {announcementText || 'Free Delivery Over Rs. 2000 | 100% Pure Unani Herbal Care'}
        </span>
      </div>

      {/* Main White Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4 sm:gap-8">
        {/* Brand Wordmark matching Karar Matab logo */}
        <motion.button
          type="button"
          onClick={onResetHome}
          whileHover={{ scale: 1.025 }}
          whileTap={{ scale: 0.975 }}
          transition={{ duration: 0.16, ease: EASE_PRO }}
          className="flex items-center gap-2 shrink-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E2B] rounded-md cursor-pointer"
        >
          <KararLeafMark className="w-11 h-11 sm:w-12 sm:h-12 shrink-0" />
          <div className="leading-[1.02]">
            <span className="block text-base sm:text-xl font-extrabold text-[#0B4620] tracking-tight whitespace-nowrap">
              Karar
            </span>
            <span className="block text-base sm:text-xl font-extrabold text-[#0B4620] tracking-tight whitespace-nowrap">
              Matab
            </span>
          </div>
        </motion.button>

        {/* Collapsible Search Button matching video reference (Click to expand into search bar) */}
        <div ref={desktopSearchRef} className="relative flex-1 max-w-xl hidden md:flex items-center justify-center">
          {!searchExpanded ? (
            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              transition={SPRING_BOUNCY}
              onClick={handleSearchButtonClick}
              aria-label="Open search"
              className="w-11 h-11 rounded-full bg-[#064E2B] hover:bg-[#054424] text-white flex items-center justify-center shadow-md cursor-pointer border-2 border-[#E5C143]"
            >
              <Search className="w-5 h-5 text-white" />
            </motion.button>
          ) : (
            <motion.form
              initial={{ width: 44, opacity: 0 }}
              animate={{ width: '100%', opacity: 1 }}
              transition={{ duration: 0.32, ease: EASE_PRO }}
              onSubmit={handleFormSubmit}
              className="relative flex items-center w-full"
            >
              <div className="absolute left-3 w-7 h-7 rounded-full bg-[#064E2B]/10 flex items-center justify-center pointer-events-none shrink-0">
                <KararLeafMark className="w-5 h-5 text-[#064E2B]" />
              </div>
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="Search remedies, SKU, herbs (e.g. Pure Shilajit)..."
                aria-label="Search herbal products"
                className="w-full h-11 pl-12 pr-20 rounded-full border border-[#064E2B]/40 bg-white text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-[#064E2B] focus:ring-2 focus:ring-[#064E2B]/20 transition-all shadow-md"
              />

              <div className="absolute right-2 flex items-center gap-1">
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                    className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenVoiceSearch) {
                      onOpenVoiceSearch();
                    } else {
                      onSearchChange('Pure Shilajit');
                      setSearchOpen(true);
                    }
                  }}
                  title="Search by voice"
                  aria-label="Voice search"
                  className="w-8 h-8 rounded-full bg-[#EBF5EE] hover:bg-[#DCEEE1] text-[#064E2B] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Mic className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSearchExpanded(false)}
                  title="Close search"
                  className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.form>
          )}

          {renderDropdown()}
        </div>

        {/* Right Actions: Account + Cart + Order on WhatsApp */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {userEmail ? (
            <div className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg bg-[#F4F8F5] border border-stone-200 text-xs">
              <UserIcon className="w-3.5 h-3.5 text-[#064E2B]" />
              <span className="hidden sm:inline font-semibold text-stone-800 max-w-[96px] truncate">
                {userName || userEmail.split('@')[0]}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Sign out"
                title="Sign out"
                className="p-1 rounded hover:bg-stone-200/80 text-stone-600 hover:text-[#064E2B] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <motion.button
              type="button"
              disabled={signingIn}
              onClick={onSignIn}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.15, ease: EASE_PRO }}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border border-stone-300 hover:border-[#064E2B] disabled:opacity-60 text-stone-700 hover:text-[#064E2B] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{signingIn ? 'Signing in...' : 'Sign In'}</span>
            </motion.button>
          )}

          <motion.button
            type="button"
            onClick={onOpenCart}
            whileHover={{ scale: 1.09, y: -1 }}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_BOUNCY}
            aria-label={`Open shopping cart with ${cartCount} items`}
            className="relative p-2 text-stone-700 hover:text-[#064E2B] transition-colors rounded-lg hover:bg-[#FAF4DF] focus-visible:ring-2 focus-visible:ring-[#064E2B] cursor-pointer"
          >
            <motion.span
              key={`cart-icon-${cartCount}`}
              initial={cartCount > 0 ? { rotate: -14, scale: 1.18 } : false}
              animate={{ rotate: 0, scale: 1 }}
              transition={SPRING_BOUNCY}
              className="inline-flex"
            >
              <ShoppingCart className="w-6 h-6" />
            </motion.span>
            <motion.span
              key={cartCount}
              initial={{ scale: 0.55, y: -4 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 520, damping: 18 }}
              className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 px-1 rounded-full bg-[#064E2B] text-white text-[11px] font-bold flex items-center justify-center tabular-nums shadow-xs"
            >
              {cartCount}
            </motion.span>
          </motion.button>

          {onOpenTrack && (
            <motion.button
              type="button"
              onClick={onOpenTrack}
              whileHover={{ scale: 1.05, y: -1 }}
              whileTap={{ scale: 0.95 }}
              transition={SPRING_BOUNCY}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg bg-[#EBF5EE] hover:bg-[#DCEEE1] border border-[#064E2B]/25 text-[#064E2B] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
            >
              <Package className="w-4 h-4 text-[#064E2B]" />
              <span className="hidden sm:inline">Track Package</span>
              <span className="sm:hidden">Track</span>
            </motion.button>
          )}

          {/* Hanging Lamp / Theme Toggle Button with Sun and Moon */}
          {onOpenLampModal && (
            <motion.button
              type="button"
              onClick={onOpenLampModal}
              whileHover={{ scale: 1.05, y: -1 }}
              whileTap={{ scale: 0.94 }}
              transition={SPRING_BOUNCY}
              title={
                isLightsOn
                  ? 'Lights on (Day Mode) - Click to open hanging lamp'
                  : 'Lights off (Night Mode) - Click to open hanging lamp'
              }
              aria-label="Toggle hanging lamp theme"
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-xs ${
                isLightsOn
                  ? 'bg-[#FAF4DF] hover:bg-[#F3E7C4] text-[#16241B] border border-[#E5C143]/60'
                  : 'bg-[#182C20] hover:bg-[#20392A] text-[#FAF4DF] border border-[#E5C143]/40'
              }`}
            >
              <span className="relative flex items-center justify-center">
                {isLightsOn ? (
                  <Sun className="w-4 h-4 text-[#E5C143] animate-spin-slow" />
                ) : (
                  <Moon className="w-4 h-4 text-[#F5CE3A] fill-current" />
                )}
              </span>
              <span className="hidden sm:inline">
                {isLightsOn ? 'Lights on' : 'Lights off'}
              </span>
              <span className="sm:hidden">
                {isLightsOn ? 'Lights on' : 'Lights off'}
              </span>
            </motion.button>
          )}

          <MagneticButton
            onClick={onOpenWhatsApp}
            strength={4}
            className="inline-flex items-center px-3 sm:px-5 py-2.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Order on WhatsApp
          </MagneticButton>
        </div>
      </div>

      {/* Mobile Search Bar with Live Dropdown */}
      <div ref={mobileSearchRef} className="relative px-4 pb-2.5 md:hidden">
        <form onSubmit={handleFormSubmit} className="relative flex items-center">
          <input
            type="search"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder="Search herbs, oils, baskets..."
            aria-label="Search herbal products"
            className="w-full h-9 pl-3.5 pr-16 rounded-lg border border-stone-300 bg-white text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-[#064E2B]"
          />

          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-9 text-stone-400 hover:text-stone-700 p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="submit"
            aria-label="Submit search"
            className="absolute right-1 w-7 h-7 rounded-md bg-[#064E2B] text-white flex items-center justify-center"
          >
            <Search className="w-3.5 h-3.5" />
          </button>
        </form>

        {renderDropdown()}
      </div>

      {/* Sub-navigation Green Strip */}
      <nav
        aria-label="Herbal formulations navigation"
        className="w-full bg-[#064E2B] border-b-2 border-[#D6B038]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-start lg:justify-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const isActive = activeNavId === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.14 }}
                onClick={() => onSelectNav(item)}
                className={`group relative px-3.5 py-2 text-xs sm:text-[13px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#112A1B] font-bold'
                    : 'text-white/95 hover:text-[#E5C143] font-medium'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="header-active-nav"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-[#E5C143] z-0"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </motion.button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
