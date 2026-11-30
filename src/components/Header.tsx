import React, { useState, useRef, useEffect } from 'react';
import { Search, ShoppingCart, X } from 'lucide-react';
import { NAV_ITEMS, NavCategoryItem, ProductItem } from '../data/catalog';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeNavId: string;
  onSelectNav: (item: NavCategoryItem) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenWhatsApp: () => void;
  onResetHome: () => void;
  products: ProductItem[];
  onSelectProduct: (product: ProductItem) => void;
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
  products,
  onSelectProduct,
}: HeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchMatches = searchQuery.trim()
    ? products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.ingredients.some((ing) => ing.toLowerCase().includes(searchQuery.toLowerCase()))
        )
        .slice(0, 6)
    : [];

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-xs">
      {/* Top Green Announcement Strip matching screenshot */}
      <div className="w-full bg-[#064E2B] text-white text-[11px] sm:text-xs font-medium py-1.5 px-4 text-center">
        Free Delivery Over Rs. 2000 | 100% Pure Unani Herbal Care
      </div>

      {/* Main White Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4 sm:gap-8">
        {/* Brand Wordmark using exact extracted Mr Herbal logo */}
        <button
          type="button"
          onClick={onResetHome}
          className="flex items-center gap-2 shrink-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E2B] rounded-md cursor-pointer"
        >
          <img
            src="/assets/extracted/logo_mark_transparent.png"
            alt="Mr Herbal Logo"
            referrerPolicy="no-referrer"
            className="w-11 h-11 sm:w-12 sm:h-12 object-contain shrink-0"
          />
          <div className="leading-tight">
            <span className="block text-base sm:text-xl font-extrabold text-[#0B4620] tracking-tight whitespace-nowrap">
              Mr Herbal
            </span>
            <span className="block text-[10px] sm:text-[11px] font-medium italic text-[#1B6B32] -mt-0.5 whitespace-nowrap">
              Nature&apos;s Care
            </span>
          </div>
        </button>

        {/* Search Input with Instant Dropdown */}
        <div ref={searchRef} className="relative flex-1 max-w-xl hidden md:block">
          <div className="relative flex items-center">
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Search..."
              aria-label="Search herbal products"
              className="w-full h-10 pl-4 pr-10 rounded-lg border border-stone-300 bg-white text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-[#064E2B] focus:ring-2 focus:ring-[#064E2B]/15 transition-colors"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-3 text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <Search className="w-4 h-4 text-stone-400 absolute right-3.5 pointer-events-none" />
            )}
          </div>

          {searchOpen && searchQuery.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-stone-200 rounded-xl shadow-xl overflow-hidden z-50">
              {searchMatches.length > 0 ? (
                <ul className="divide-y divide-stone-100">
                  {searchMatches.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectProduct(item);
                          setSearchOpen(false);
                        }}
                        className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-[#FAF4DF]/60 text-left transition-colors"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 object-contain rounded bg-white border border-stone-100 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-stone-900 truncate">{item.name}</p>
                          <p className="text-xs text-stone-500">{item.category}</p>
                        </div>
                        <span className="text-sm font-bold text-[#064E2B] tabular-nums shrink-0">
                          Rs. {item.price.toLocaleString()}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="px-4 py-4 text-sm text-stone-500 text-center">
                  No herbal formulations found for &ldquo;{searchQuery}&rdquo;
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Actions: Cart + Order on WhatsApp */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping cart with ${cartCount} items`}
            className="relative p-2 text-stone-700 hover:text-[#064E2B] transition-colors rounded-lg hover:bg-stone-100 focus-visible:ring-2 focus-visible:ring-[#064E2B] cursor-pointer"
          >
            <ShoppingCart className="w-6 h-6" />
            <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 px-1 rounded-full bg-[#064E2B] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenWhatsApp}
            className="inline-flex items-center px-4 sm:px-5 py-2.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Order on WhatsApp
          </button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="px-4 pb-2.5 md:hidden">
        <div className="relative flex items-center">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search..."
            aria-label="Search herbal products"
            className="w-full h-9 pl-3.5 pr-9 rounded-lg border border-stone-300 bg-white text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-[#064E2B]"
          />
          <Search className="w-4 h-4 text-stone-400 absolute right-3 pointer-events-none" />
        </div>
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
                className={`px-3.5 py-2 text-xs sm:text-[13px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#E5C143] text-[#112A1B] font-bold'
                    : 'text-white/95 hover:text-[#E5C143] font-medium'
                }`}
              >
                <span>{item.label}</span>
                {item.tag && (
                  <span
                    className={`ml-1 text-[11px] font-semibold ${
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
