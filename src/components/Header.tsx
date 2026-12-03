import { useState, useRef, useEffect, FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { LogIn, LogOut, Search, ShoppingCart, User as UserIcon, X } from 'lucide-react';
import {
  NAV_ITEMS,
  NavCategoryItem,
  ProductItem,
  SearchResultEntry,
  searchSiteItems,
} from '../data/catalog';
import { KararLeafMark } from './Icons';
import { EASE_PRO, ScrollProgressHairline } from './MotionPrimitives';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeNavId: string;
  onSelectNav: (item: NavCategoryItem) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenWhatsApp: () => void;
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
}

export function Header({
  searchQuery,
  onSearchChange,
  activeNavId,
  onSelectNav,
  cartCount,
  onOpenCart,
  onOpenWhatsApp,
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
}: HeaderProps) {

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
        clean === 'admin') &&
      onOpenBackend
    ) {
      setSearchOpen(false);
      onOpenBackend();
    }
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



  const renderDropdown = () => {
    return (
      <AnimatePresence>
        {searchOpen && searchQuery.trim().length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.16, ease: EASE_PRO }}
            className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-stone-200 rounded-xl shadow-xl overflow-hidden z-50"
          >
            {dropdownMatches.length > 0 ? (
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
                  className="w-full px-4 py-2 bg-[#FAF4DF] hover:bg-[#EFE1B4] text-xs font-bold text-[#064E2B] text-center border-t border-stone-200 transition-colors cursor-pointer"
                >
                  Jump to item on page ({allMatches.length} {allMatches.length === 1 ? 'match' : 'matches'}) &rarr;
                </button>
              </>
            ) : (
              <div className="px-4 py-4 text-sm text-stone-500 text-center">
                No items found for &ldquo;{searchQuery}&rdquo;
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
      {/* Top Green Announcement Strip */}
      <div className="w-full bg-[#064E2B] text-white text-[11px] sm:text-xs font-medium py-1.5 px-4 text-center">
        {announcementText || 'Free Delivery Over Rs. 2000 | 100% Pure Unani Herbal Care'}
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

        {/* Search Input with Instant Dropdown (Desktop) */}
        <div ref={desktopSearchRef} className="relative flex-1 max-w-xl hidden md:block">
          <form onSubmit={handleFormSubmit} className="relative flex items-center">
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder="Search herbs, oils, majoon, baskets, or remedies..."
              aria-label="Search herbal products"
              className="w-full h-10 pl-4 pr-16 rounded-lg border border-stone-300 bg-white text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-[#064E2B] focus:ring-2 focus:ring-[#064E2B]/15 transition-colors"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-10 text-stone-400 hover:text-stone-700 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              aria-label="Submit search"
              className="absolute right-1.5 w-7 h-7 rounded-md bg-[#064E2B] hover:bg-[#054424] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </form>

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
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.15, ease: EASE_PRO }}
            aria-label={`Open shopping cart with ${cartCount} items`}
            className="relative p-2 text-stone-700 hover:text-[#064E2B] transition-colors rounded-lg hover:bg-stone-100 focus-visible:ring-2 focus-visible:ring-[#064E2B] cursor-pointer"
          >
            <ShoppingCart className="w-6 h-6" />
            <motion.span
              key={cartCount}
              initial={{ scale: 0.72 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 480, damping: 24 }}
              className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 px-1 rounded-full bg-[#064E2B] text-white text-[11px] font-bold flex items-center justify-center tabular-nums"
            >
              {cartCount}
            </motion.span>
          </motion.button>

          <motion.button
            type="button"
            onClick={onOpenWhatsApp}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15, ease: EASE_PRO }}
            className="inline-flex items-center px-3 sm:px-5 py-2.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Order on WhatsApp
          </motion.button>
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
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectNav(item)}
                className={`relative px-3.5 py-2 text-xs sm:text-[13px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#112A1B] font-bold'
                    : 'text-white/95 hover:text-[#E5C143] font-medium'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="header-active-nav"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 bg-[#E5C143] z-0"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
                {item.tag && (
                  <span
                    className={`relative z-10 ml-1 text-[11px] font-semibold ${
                      isActive
                        ? 'text-[#112A1B]/85'
                        : item.tagColor === 'red'
                        ? 'text-[#F87171]'
                        : 'text-[#E5C143]'
                    }`}
                  >
                    [{item.tag}]
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
