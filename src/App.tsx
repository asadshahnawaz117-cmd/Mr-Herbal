import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Star,
  ShieldCheck,
  Sprout,
  Truck,
  Headset,
  ArrowRight,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  HERO_SLIDES,
  HEALTH_CATEGORIES,
  CATALOG_PRODUCTS,
  BASKET_PRESETS,
  UPCOMING_PRODUCTS,
  NavCategoryItem,
  ProductItem,
  BasketPreset,
  UpcomingProduct,
  HealthCategoryId,
  PageAction,
  SearchResultEntry,
  searchSiteItems,
  getCategoryTargetId,
} from './data/catalog';
import { SunburstBadge } from './components/Icons';
import { Header } from './components/Header';
import {
  CartEntry,
  CartDrawer,
  CustomBasketModal,
  ProductDetailModal,
  RemedySessionModal,
  WhatsAppOrderModal,
  UpcomingModal,
  BlogModal,
} from './components/Modals';

export default function App() {
  const [heroIndex, setHeroIndex] = useState(0);
  const [activeNavId, setActiveNavId] = useState('custom-baskets');
  const [selectedCategory, setSelectedCategory] = useState<HealthCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearchMatchIdx, setActiveSearchMatchIdx] = useState(0);
  const [highlightedTargetId, setHighlightedTargetId] = useState<string | null>(null);

  // Cart & Modals State
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [whatsappOpen, setWhatsappOpen] = useState(false);
  const [remedyOpen, setRemedyOpen] = useState(false);
  const [blogOpen, setBlogOpen] = useState(false);
  const [activeBasketPreset, setActiveBasketPreset] = useState<BasketPreset | null>(null);
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);
  const [activeUpcoming, setActiveUpcoming] = useState<UpcomingProduct | null>(null);

  // Newsletter & Toast State
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [infoModal, setInfoModal] = useState<{ title: string; body: string } | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const addProductToCart = (product: ProductItem, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity: qty,
          meta: product.weight,
        },
      ];
    });
    showToast(`Added "${product.name}" to cart`);
  };

  const addCustomBasketToCart = (
    basketName: string,
    selectedItems: ProductItem[],
    price: number,
    image: string
  ) => {
    const uniqueId = `custom-${Date.now()}`;
    setCart((prev) => [
      ...prev,
      {
        id: uniqueId,
        name: basketName,
        price,
        image,
        quantity: 1,
        meta: selectedItems.map((i) => i.name.split(' (')[0]).join(' + '),
      },
    ]);
    showToast(`Added "${basketName}" (30% Saved) to cart`);
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeCartItem = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectNav = (item: NavCategoryItem) => {
    if (item.action === 'blog') {
      setBlogOpen(true);
      return;
    }
    if (item.action === 'consult') {
      setRemedyOpen(true);
      return;
    }
    setActiveNavId(item.id);
    if (item.categoryFilter) {
      setSelectedCategory(item.categoryFilter);
    }
    if (item.sectionId) {
      scrollToSection(item.sectionId);
    }
  };

  const handleSelectCategory = (catId: Exclude<HealthCategoryId, 'all'>) => {
    setSelectedCategory((prev) => (prev === catId ? 'all' : catId));
    scrollToSection('bestsellers-section');
  };

  const bundleProducts = useMemo(
    () => CATALOG_PRODUCTS.filter((p) => p.section === 'bundle'),
    []
  );
  const superDealProducts = useMemo(
    () => CATALOG_PRODUCTS.filter((p) => p.section === 'superdeal'),
    []
  );
  const bulkProducts = useMemo(
    () => CATALOG_PRODUCTS.filter((p) => p.section === 'bulk'),
    []
  );
  const refillProducts = useMemo(
    () => CATALOG_PRODUCTS.filter((p) => p.section === 'refill'),
    []
  );

  const globalSearchResults = useMemo(
    () => searchSiteItems(searchQuery),
    [searchQuery]
  );

  const openPageAction = useCallback((action: PageAction) => {
    if (action.type === 'scroll') {
      setHighlightedTargetId(action.sectionId);
      setTimeout(() => {
        const el = document.getElementById(action.sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
      return;
    }
    switch (action.modal) {
      case 'blog':
        setBlogOpen(true);
        break;
      case 'consult':
        setRemedyOpen(true);
        break;
      case 'cart':
        setCartOpen(true);
        break;
      case 'whatsapp':
        setWhatsappOpen(true);
        break;
      case 'about':
        setInfoModal({
          title: 'About MrHerbal',
          body: 'MrHerbal is a traditional Unani dispensary offering 500+ classical herbal formulations prepared from clean, raw botanicals, wildflower honey, and traditional copper-still distillates.',
        });
        break;
      case 'policies':
        setInfoModal({
          title: 'Our Policies',
          body: '100% authentic herbal sourcing, sealed hygienic packaging, transparent Cash on Delivery terms, and strict patient confidentiality during Hakeem consultations.',
        });
        break;
      case 'faqs':
        setInfoModal({
          title: 'Frequently Asked Questions',
          body: 'All MrHerbal remedies are 100% herbal. Orders above Rs. 2,000 qualify for free nationwide Cash on Delivery within 2–4 working days.',
        });
        break;
      case 'shipping':
        setInfoModal({
          title: 'Shipping & Returns',
          body: 'Parcels are sealed and dispatched within 24 hours. Cash on Delivery is available nationwide, with easy 7-day replacement for any transit damage.',
        });
        break;
    }
  }, []);

  const jumpToSearchResult = useCallback(
    (entry: SearchResultEntry, index: number, triggerPageOpen = false) => {
      setSelectedCategory('all');
      setActiveSearchMatchIdx(index);
      if (entry.kind === 'page') {
        if (entry.pageAction.type === 'scroll') {
          openPageAction(entry.pageAction);
        } else if (triggerPageOpen) {
          setHighlightedTargetId(null);
          openPageAction(entry.pageAction);
        } else {
          setHighlightedTargetId(null);
        }
        return;
      }
      setHighlightedTargetId(entry.targetId);
      setTimeout(() => {
        const el = document.getElementById(entry.targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 60);
    },
    [openPageAction]
  );

  useEffect(() => {
    if (!searchQuery.trim()) {
      setHighlightedTargetId(null);
      setActiveSearchMatchIdx(0);
      return;
    }
    if (globalSearchResults.length === 0) {
      setHighlightedTargetId(null);
      setActiveSearchMatchIdx(0);
      return;
    }
    const timer = setTimeout(() => {
      jumpToSearchResult(globalSearchResults[0], 0, false);
    }, 320);
    return () => clearTimeout(timer);
  }, [searchQuery, globalSearchResults, jumpToSearchResult]);

  const openSearchEntryModal = (entry: SearchResultEntry) => {
    if (entry.kind === 'page') {
      openPageAction(entry.pageAction);
    } else if (entry.kind === 'product') {
      setActiveProduct(entry.product);
    } else if (entry.kind === 'basket') {
      setActiveBasketPreset(entry.basket);
    } else if (entry.kind === 'upcoming') {
      setActiveUpcoming(entry.upcoming);
    } else {
      handleSelectCategory(entry.categoryId);
    }
  };

  const displayedBestsellers = useMemo(() => {
    if (selectedCategory === 'all') {
      return CATALOG_PRODUCTS.filter((p) => p.section === 'bestseller');
    }
    return CATALOG_PRODUCTS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const currentHero = HERO_SLIDES[heroIndex];
  const currentMatch =
    globalSearchResults[activeSearchMatchIdx] ?? globalSearchResults[0] ?? null;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#16241B]">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeNavId={activeNavId}
        onSelectNav={handleSelectNav}
        cartCount={totalCartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenWhatsApp={() => setWhatsappOpen(true)}
        onResetHome={() => {
          setSelectedCategory('all');
          setSearchQuery('');
          setHighlightedTargetId(null);
          setActiveNavId('custom-baskets');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onJumpToResult={(entry, idx) => jumpToSearchResult(entry, idx, true)}
        onSubmitSearch={() => {
          if (globalSearchResults.length > 0) {
            const safeIdx =
              activeSearchMatchIdx < globalSearchResults.length ? activeSearchMatchIdx : 0;
            jumpToSearchResult(globalSearchResults[safeIdx], safeIdx, true);
          }
        }}
      />

      {/* STICKY SEARCH MATCH NAVIGATOR — Shows current matched item & lets user step through matches on the page */}
      {searchQuery.trim().length > 0 && (
        <div className="sticky top-[132px] sm:top-[116px] z-30 bg-[#FAF4DF]/95 backdrop-blur-xs border-b-2 border-[#E5C143] shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
            {currentMatch ? (
              <>
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={currentMatch.image}
                    alt={currentMatch.title}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-md object-contain bg-white border border-stone-200 p-0.5 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-[#16241B] truncate">
                      Showing {activeSearchMatchIdx + 1} of {globalSearchResults.length}:{' '}
                      <span className="text-[#064E2B]">{currentMatch.title}</span>
                    </p>
                    <p className="text-[11px] text-stone-600 truncate">
                      Section: {currentMatch.displaySection}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  {globalSearchResults.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const prevIdx =
                            (activeSearchMatchIdx - 1 + globalSearchResults.length) %
                            globalSearchResults.length;
                          jumpToSearchResult(globalSearchResults[prevIdx], prevIdx, true);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-stone-100 border border-stone-300 text-xs font-bold text-stone-800 cursor-pointer"
                      >
                        &larr; Prev
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const nextIdx =
                            (activeSearchMatchIdx + 1) % globalSearchResults.length;
                          jumpToSearchResult(globalSearchResults[nextIdx], nextIdx, true);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#064E2B] hover:bg-[#054424] text-white text-xs font-bold cursor-pointer"
                      >
                        Next Match &rarr;
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => openSearchEntryModal(currentMatch)}
                    className="px-3 py-1.5 rounded-lg bg-[#E5C143] hover:bg-[#D8B135] text-[#112A1B] text-xs font-bold cursor-pointer"
                  >
                    {currentMatch.kind === 'page'
                      ? 'Open Page'
                      : currentMatch.kind === 'basket'
                      ? 'Customize'
                      : currentMatch.kind === 'category'
                      ? 'Filter Category'
                      : 'Open Details'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="p-1.5 rounded-lg bg-white hover:bg-stone-100 border border-stone-300 text-stone-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="w-full flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs sm:text-sm font-semibold text-stone-800">
                    &ldquo;{searchQuery.trim()}&rdquo; nahi mila — try:
                  </span>
                  {['Ispaghol', 'Majoon', 'Pain Oil', 'Kalonji', 'Basket'].map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setSearchQuery(term)}
                      className="px-2.5 py-0.5 rounded-full bg-white border border-[#064E2B]/30 hover:bg-[#DCEEE1] text-[#064E2B] text-xs font-bold cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-stone-300 text-xs font-bold text-stone-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <main className="flex-1">
        {/* 1. HERO BANNER CAROUSEL — Ultra-HD emerald green hero matched to screenshot */}
        <section
          id="hero-section"
          aria-label="Featured herbal promotion"
          className="relative bg-gradient-to-r from-[#04541B] via-[#086E24] to-[#055A1E] text-white overflow-hidden scroll-mt-40"
        >
          <div className="max-w-7xl mx-auto px-10 sm:px-14 lg:px-16 pt-6 pb-4 sm:pt-8 sm:pb-5 relative">
            {/* Left Carousel Arrow */}
            <button
              type="button"
              onClick={() =>
                setHeroIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
              }
              aria-label="Previous hero slide"
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Right Carousel Arrow */}
            <button
              type="button"
              onClick={() => setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
              aria-label="Next hero slide"
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center">
              {/* Left Headline + Sunburst Badge + CTAs */}
              <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 sm:gap-5">
                  <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold leading-[1.12] tracking-tight text-balance max-w-[340px]">
                    {currentHero.headline.includes(',') ? (
                      <>
                        <span className="block text-white">
                          {currentHero.headline.split(',')[0]},
                        </span>
                        <span className="block text-[#F5CE3A]">
                          {currentHero.headline.split(',')[1]}
                        </span>
                      </>
                    ) : (
                      currentHero.headline
                    )}
                  </h1>
                  <SunburstBadge
                    top={currentHero.badgeTop}
                    value={currentHero.badgeValue}
                    bottom={currentHero.badgeBottom}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection('todays-deals')}
                    className="px-6 py-2.5 rounded-full bg-[#F5CE3A] hover:bg-[#E7BD25] text-[#112A1B] font-bold text-sm shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {currentHero.primaryCta}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRemedyOpen(true)}
                    className="px-6 py-2.5 rounded-full border border-white/60 bg-transparent hover:bg-white/10 text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {currentHero.secondaryCta}
                  </button>
                </div>
              </div>

              {/* Right Hero Product Arrangement — Ultra-HD cropped photo seamlessly blended */}
              <div className="lg:col-span-6 flex items-center justify-center">
                <img
                  src={currentHero.image}
                  alt="MrHerbal classical herbal jars, arq bottles, and pure raw herbs"
                  referrerPolicy="no-referrer"
                  className="w-full max-w-[580px] h-auto object-contain mx-auto select-none [mask-image:radial-gradient(ellipse_88%_88%_at_center,black_68%,transparent_100%)]"
                />
              </div>
            </div>

            {/* Bottom Carousel Indicator Dots */}
            <div className="flex items-center justify-center gap-2 mt-3">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setHeroIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    heroIndex === idx ? 'w-6 bg-[#E5C143]' : 'w-2 bg-white/85 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 2. SHOP BY HEALTH CATEGORY */}
        <section
          id="categories-section"
          className={`bg-white py-8 sm:py-10 scroll-mt-40 transition-all ${
            highlightedTargetId === 'categories-section' ? 'ring-4 ring-[#E5C143] ring-inset' : ''
          }`}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl sm:text-2xl font-bold text-center text-[#16241B] mb-7">
              Shop by Health Category
            </h2>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-5">
              {HEALTH_CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                const targetId = getCategoryTargetId(cat.id);
                const isSearchHighlighted = highlightedTargetId === targetId;
                return (
                  <button
                    key={cat.id}
                    id={targetId}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id)}
                    className={`group flex flex-col items-center gap-2.5 focus:outline-none cursor-pointer scroll-mt-44 rounded-xl p-1.5 transition-all ${
                      isSearchHighlighted ? 'ring-4 ring-[#E5C143] bg-[#FAF4DF]/60 shadow-lg scale-105' : ''
                    }`}
                  >
                    <div
                      className={`w-18 h-18 sm:w-20 sm:h-20 rounded-full overflow-hidden flex items-center justify-center transition-all ${
                        isSelected
                          ? 'ring-2 ring-[#064E2B] scale-105'
                          : 'group-hover:-translate-y-0.5'
                      }`}
                    >
                      <img
                        src={cat.image}
                        alt={cat.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain rounded-full"
                      />
                    </div>
                    <span
                      className={`text-xs sm:text-[13px] font-semibold text-center leading-tight ${
                        isSelected ? 'text-[#064E2B] underline underline-offset-4' : 'text-[#16241B]'
                      }`}
                    >
                      {cat.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. TODAY'S DEALS (Bundle Deals + SuperDeals) */}
        <section
          id="todays-deals"
          className={`bg-[#FAF4DF] py-8 sm:py-10 scroll-mt-40 transition-all ${
            highlightedTargetId === 'todays-deals' ? 'ring-4 ring-[#064E2B] ring-inset' : ''
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-center gap-4 mb-6">
              <span className="hidden sm:block h-[1.5px] w-36 bg-[#E5C143]" />
              <h2 className="text-xl sm:text-2xl font-bold text-center text-[#16241B] whitespace-nowrap">
                Today&apos;s Deals
              </h2>
              <span className="hidden sm:block h-[1.5px] w-36 bg-[#E5C143]" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
              {/* Left Card: Bundle Deals */}
              <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <h3 className="text-lg sm:text-xl font-bold text-[#16241B]">Bundle Deals</h3>
                  <button
                    type="button"
                    onClick={() => scrollToSection('custom-baskets')}
                    className="px-3.5 py-1 rounded-full bg-[#F6CA3D] hover:bg-[#E5C143] text-[#16241B] text-xs font-bold whitespace-nowrap inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span>Pick Any 3 from Rs. 1,499</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {bundleProducts.map((bundle) => {
                    const targetId = `search-target-prod-${bundle.id}`;
                    const isMatched = highlightedTargetId === targetId;
                    return (
                      <div
                        key={bundle.id}
                        id={targetId}
                        className={`group flex flex-col items-start text-left scroll-mt-44 rounded-xl p-1 transition-all ${
                          isMatched ? 'ring-4 ring-[#E5C143] bg-[#FAF4DF]/60 shadow-lg scale-[1.02]' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveProduct(bundle)}
                          className="w-full aspect-[16/10] rounded-xl bg-[#F5F5F5] overflow-hidden flex items-center justify-center hover:ring-1 hover:ring-[#064E2B]/40 transition-all cursor-pointer"
                        >
                          <img
                            src={bundle.image}
                            alt={bundle.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </button>
                        <div className="flex items-center gap-0.5 mt-2 text-amber-400">
                          {[...Array(5)].map((_, idx) => (
                            <Star key={idx} className="w-3 h-3 fill-current" />
                          ))}
                          <span className="text-[11px] text-stone-600 ml-1 tabular-nums">
                            {bundle.subtitle}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => addProductToCart(bundle, 1)}
                          className="mt-0.5 text-sm sm:text-base font-extrabold text-[#16241B] hover:text-[#064E2B] tabular-nums cursor-pointer"
                          title="Click to add bundle to cart"
                        >
                          PKR {bundle.price.toLocaleString()}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Card: SuperDeals */}
              <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <h3 className="text-lg sm:text-xl font-bold text-[#16241B]">SuperDeals</h3>
                  <button
                    type="button"
                    onClick={() => scrollToSection('bestsellers-section')}
                    className="px-3.5 py-1 rounded-full bg-[#E02424] hover:bg-[#C81E1E] text-white text-xs font-bold whitespace-nowrap inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span>Up to 50% off</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {superDealProducts.map((deal) => {
                    const targetId = `search-target-prod-${deal.id}`;
                    const isMatched = highlightedTargetId === targetId;
                    return (
                      <div
                        key={deal.id}
                        id={targetId}
                        className={`group flex flex-col items-start text-left scroll-mt-44 rounded-xl p-1 transition-all ${
                          isMatched ? 'ring-4 ring-[#E5C143] bg-[#FAF4DF]/60 shadow-lg scale-[1.02]' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveProduct(deal)}
                          className="w-full aspect-[16/10] rounded-xl bg-[#F5F5F5] overflow-hidden flex items-center justify-center hover:ring-1 hover:ring-[#064E2B]/40 transition-all cursor-pointer"
                        >
                          <img
                            src={deal.image}
                            alt={deal.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => addProductToCart(deal, 1)}
                          className="mt-2.5 flex flex-wrap items-baseline gap-1.5 cursor-pointer"
                          title="Click to add SuperDeal to cart"
                        >
                          <span className="text-sm sm:text-base font-extrabold text-[#16241B] hover:text-[#064E2B] tabular-nums">
                            Rs. {deal.price.toLocaleString()}
                          </span>
                          {deal.originalPrice && (
                            <span className="text-xs text-stone-500 line-through tabular-nums">
                              PKR {deal.originalPrice.toLocaleString()}
                            </span>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. BUILD YOUR CUSTOM HERBAL BASKET — PICK ANY 3 & SAVE 30% */}
        <section
          id="custom-baskets"
          className={`bg-[#C3E7D0] py-8 sm:py-10 scroll-mt-40 transition-all ${
            highlightedTargetId === 'custom-baskets' ? 'ring-4 ring-[#064E2B] ring-inset' : ''
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl sm:text-2xl font-bold text-center text-[#0F3822] mb-6 text-balance">
              Build Your Custom Herbal Basket — Pick Any 3 &amp; Save 30%
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
              {BASKET_PRESETS.map((basket) => {
                const targetId = `search-target-basket-${basket.id}`;
                const isMatched = highlightedTargetId === targetId;
                return (
                  <div
                    key={basket.id}
                    id={targetId}
                    className={`bg-white rounded-2xl p-1 shadow-md hover:shadow-lg transition-all flex flex-col scroll-mt-44 ${
                      isMatched ? 'ring-4 ring-[#E5C143] shadow-xl scale-[1.02]' : ''
                    }`}
                  >
                    <div className="rounded-xl overflow-hidden bg-[#FAF7F0] flex flex-col flex-1">
                      <div className="w-full aspect-[678/320] overflow-hidden bg-[#FAF3E3]">
                        <img
                          src={basket.image}
                          alt={basket.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="px-4 pt-3 pb-4 text-center flex flex-col items-center justify-between flex-1">
                        <h3 className="text-sm sm:text-[15px] font-bold text-[#143D28] leading-snug">
                          {basket.title}
                        </h3>
                        <p className="text-lg sm:text-xl font-extrabold text-[#064E2B] mt-1 mb-2.5 tabular-nums">
                          Rs. {basket.price.toLocaleString()}
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveBasketPreset(basket)}
                          className="px-8 py-2.5 rounded-xl bg-[#04522E] hover:bg-[#034224] text-white text-sm font-bold shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Customize Basket
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. TRUST STRIP + BULK SAVER HERBS HUB & BUY AGAIN / MONTHLY REFILLS */}
        <section className="bg-[#0C3B23] py-7 sm:py-9 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            {/* 4 Trust Pillars */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-4 lg:gap-0 max-w-5xl mx-auto lg:divide-x lg:divide-white/25">
              <div className="flex items-center justify-center gap-3 px-4">
                <ShieldCheck className="w-8 h-8 text-[#F2B729] shrink-0" strokeWidth={2} />
                <div className="leading-tight">
                  <p className="text-sm sm:text-base font-extrabold">100%</p>
                  <p className="text-xs text-emerald-50">Pure Jari Bootiyan</p>
                </div>
              </div>
              <div className="flex items-center justify-center gap-3 px-4">
                <Sprout className="w-8 h-8 text-[#F2B729] shrink-0" strokeWidth={2} />
                <div className="leading-tight">
                  <p className="text-sm sm:text-base font-extrabold tabular-nums">500+</p>
                  <p className="text-xs text-emerald-50">Herbal Formulations</p>
                </div>
              </div>
              <div className="flex items-center justify-center gap-3 px-4">
                <Truck className="w-8 h-8 text-[#F2B729] shrink-0" strokeWidth={2} />
                <div className="leading-tight">
                  <p className="text-sm sm:text-base font-extrabold">Cash</p>
                  <p className="text-xs text-emerald-50">on Delivery</p>
                </div>
              </div>
              <div className="flex items-center justify-center gap-3 px-4">
                <Headset className="w-8 h-8 text-[#F2B729] shrink-0" strokeWidth={2} />
                <div className="leading-tight">
                  <p className="text-sm sm:text-base font-extrabold tabular-nums">24H</p>
                  <p className="text-xs text-emerald-50">Hakeem Support</p>
                </div>
              </div>
            </div>

            {/* Bulk Saver Herbs Hub + Buy Again / Monthly Refills */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 text-[#16241B]">
              {/* Left White Card: Bulk Saver Herbs Hub */}
              <div
                id="bulk-herbs-hub"
                className={`bg-white rounded-2xl p-4 sm:p-5 shadow-md scroll-mt-40 transition-all ${
                  highlightedTargetId === 'bulk-herbs-hub' ? 'ring-4 ring-[#E5C143]' : ''
                }`}
              >
                <div className="mb-3.5">
                  <h3 className="text-base sm:text-lg font-extrabold text-[#0C3B23]">
                    Bulk Saver Herbs Hub
                  </h3>
                  <div className="w-14 h-1 rounded-full bg-[#68B030] mt-1" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {bulkProducts.map((pack) => {
                    const targetId = `search-target-prod-${pack.id}`;
                    const isMatched = highlightedTargetId === targetId;
                    return (
                      <button
                        key={pack.id}
                        id={targetId}
                        type="button"
                        onClick={() => setActiveProduct(pack)}
                        className={`group flex flex-col items-center text-center cursor-pointer scroll-mt-44 rounded-xl p-1 transition-all ${
                          isMatched ? 'ring-4 ring-[#E5C143] bg-[#FAF4DF] shadow-lg scale-105' : ''
                        }`}
                      >
                        <div className="w-full aspect-square rounded-xl border border-stone-100 bg-[#F3F3F3] overflow-hidden flex items-center justify-center group-hover:border-[#064E2B]/40 transition-colors">
                          <img
                            src={pack.image}
                            alt={pack.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <span className="mt-2 text-xs font-extrabold text-[#16241B] tabular-nums">
                          PKR {pack.price.toLocaleString()}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right White Card: Buy Again / Monthly Refills */}
              <div
                id="monthly-refills"
                className={`bg-white rounded-2xl p-4 sm:p-5 shadow-md scroll-mt-40 transition-all ${
                  highlightedTargetId === 'monthly-refills' ? 'ring-4 ring-[#E5C143]' : ''
                }`}
              >
                <div className="mb-3.5">
                  <h3 className="text-base sm:text-lg font-extrabold text-[#0C3B23]">
                    Buy Again / Monthly Refills
                  </h3>
                  <div className="w-14 h-1 rounded-full bg-[#68B030] mt-1" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {refillProducts.map((item) => {
                    const targetId = `search-target-prod-${item.id}`;
                    const isMatched = highlightedTargetId === targetId;
                    return (
                      <button
                        key={item.id}
                        id={targetId}
                        type="button"
                        onClick={() => setActiveProduct(item)}
                        className={`group flex flex-col items-center text-center cursor-pointer scroll-mt-44 rounded-xl p-1 transition-all ${
                          isMatched ? 'ring-4 ring-[#E5C143] bg-[#FAF4DF] shadow-lg scale-105' : ''
                        }`}
                      >
                        <div className="w-full aspect-square rounded-xl border border-stone-100 bg-[#F3F3F3] overflow-hidden flex items-center justify-center group-hover:border-[#064E2B]/40 transition-colors">
                          <img
                            src={item.image}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <span className="mt-2 text-[11px] font-bold text-[#16241B] leading-tight line-clamp-1 tabular-nums">
                          {item.badgeLabel || item.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. BESTSELLING HERBAL PRODUCTS & FLASH OFFERS */}
        <section
          id="bestsellers-section"
          className={`bg-white py-9 sm:py-11 scroll-mt-40 transition-all ${
            highlightedTargetId === 'bestsellers-section' ? 'ring-4 ring-[#E5C143] ring-inset' : ''
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-center mb-6 gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-center text-[#16241B]">
                Bestselling Herbal Products &amp; Flash Offers
              </h2>
              {selectedCategory !== 'all' && (
                <div className="flex items-center gap-2 text-xs text-stone-600">
                  <span>
                    Showing <strong className="text-[#064E2B]">{selectedCategory}</strong> ({displayedBestsellers.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('all')}
                    className="px-2.5 py-0.5 rounded bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold cursor-pointer"
                  >
                    Show All
                  </button>
                </div>
              )}
            </div>

            {displayedBestsellers.length === 0 ? (
              <div className="py-12 text-center bg-stone-50 rounded-2xl border border-stone-200">
                <p className="text-sm font-semibold text-stone-700">
                  No herbal formulations matched your filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all');
                    setSearchQuery('');
                  }}
                  className="mt-3 px-4 py-2 rounded-lg bg-[#064E2B] text-white text-xs font-semibold cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
                {displayedBestsellers.map((product) => {
                  const targetId =
                    product.section === 'bestseller'
                      ? `search-target-prod-${product.id}`
                      : `search-target-filtered-${product.id}`;
                  const isMatched = highlightedTargetId === targetId;
                  return (
                    <div
                      key={product.id}
                      id={targetId}
                      className={`bg-white rounded-xl border p-2.5 flex flex-col justify-between transition-all scroll-mt-44 ${
                        isMatched
                          ? 'border-[#E5C143] ring-4 ring-[#E5C143] shadow-xl scale-[1.03]'
                          : 'border-stone-200/90 hover:shadow-md hover:-translate-y-0.5'
                      }`}
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => setActiveProduct(product)}
                          className="relative w-full h-28 flex items-center justify-center rounded-lg bg-[#F6F6F6] overflow-hidden mb-2.5 cursor-pointer"
                        >
                          {product.discountBadge && (
                            <span className="absolute top-1.5 left-1.5 z-10 px-2 py-0.5 rounded-full bg-[#E45753] text-white text-[10px] font-bold tracking-tight shadow-xs">
                              {product.discountBadge}
                            </span>
                          )}
                          <img
                            src={product.image}
                            alt={product.name}
                            referrerPolicy="no-referrer"
                            className="max-h-full max-w-full object-contain"
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveProduct(product)}
                          className="text-left w-full cursor-pointer"
                        >
                          <h3 className="text-xs sm:text-[13px] font-bold text-[#16241B] leading-snug line-clamp-2 min-h-[2.3em] hover:text-[#064E2B]">
                            {product.name}
                          </h3>
                        </button>

                        <div className="flex items-center gap-0.5 text-amber-400 my-1.5">
                          {[...Array(5)].map((_, idx) => (
                            <Star key={idx} className="w-3 h-3 fill-current" />
                          ))}
                        </div>

                        <div className="flex flex-wrap items-baseline gap-1.5 mb-2.5">
                          <span className="text-sm font-extrabold text-[#16241B] tabular-nums">
                            Rs. {product.price.toLocaleString()}
                          </span>
                          {product.originalPrice && (
                            <span className="text-[11px] text-stone-400 line-through tabular-nums">
                              PKR {product.originalPrice.toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => addProductToCart(product, 1)}
                        className="w-full py-2 rounded-lg bg-[#064E2B] hover:bg-[#054424] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Add to Cart
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* 7. UPCOMING HERBAL FORMULATIONS (COMING SOON) */}
        <section
          id="upcoming-section"
          className={`bg-[#EFE1B4] py-9 sm:py-10 scroll-mt-40 transition-all ${
            highlightedTargetId === 'upcoming-section' ? 'ring-4 ring-[#064E2B] ring-inset' : ''
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-[#16241B]">
                Upcoming Herbal Formulations
              </h2>
              <p className="text-sm font-medium text-[#3A3525] mt-0.5">(Coming Soon)</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {UPCOMING_PRODUCTS.map((item) => {
                const targetId = `search-target-upcoming-${item.id}`;
                const isMatched = highlightedTargetId === targetId;
                return (
                  <div
                    key={item.id}
                    id={targetId}
                    className={`bg-[#E5CE8B] rounded-xl p-3.5 border flex items-center gap-4 shadow-xs scroll-mt-44 transition-all ${
                      isMatched
                        ? 'border-[#064E2B] ring-4 ring-[#064E2B] shadow-xl scale-[1.02]'
                        : 'border-[#D8BF76]'
                    }`}
                  >
                    <div className="w-24 h-24 rounded-lg bg-white p-2 flex items-center justify-center shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <h3 className="text-sm font-bold text-[#16241B] leading-snug">
                        {item.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveUpcoming(item)}
                        className="w-full sm:w-auto px-6 py-2 rounded-lg bg-[#064E2B] hover:bg-[#054424] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Know More
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* 8. FOOTER — exact columns and extracted MrHerbal logo */}
      <footer
        id="footer-section"
        className={`bg-[#064E2B] text-white py-9 scroll-mt-40 transition-all ${
          highlightedTargetId === 'footer-section' ? 'ring-4 ring-[#E5C143] ring-inset' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 items-start">
            {/* Brand Column */}
            <div className="lg:col-span-3 flex items-center gap-2.5">
              <img
                src="/assets/extracted/logo_mark_transparent.png"
                alt="MrHerbal Logo"
                referrerPolicy="no-referrer"
                className="w-12 h-12 object-contain shrink-0"
              />
              <div className="leading-tight">
                <span className="block text-xl font-extrabold text-white whitespace-nowrap">
                  MrHerbal
                </span>
                <span className="block text-xs italic text-[#D2F0DA] whitespace-nowrap">
                  Nature&apos;s Care
                </span>
              </div>
            </div>

            {/* Quick Links */}
            <div className="lg:col-span-2 space-y-2">
              <h3 className="text-sm font-bold text-white">Quick Links</h3>
              <ul className="space-y-1.5 text-xs text-emerald-100/90">
                <li>
                  <button
                    type="button"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="hover:text-[#E5C143] transition-colors cursor-pointer"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      setInfoModal({
                        title: 'About MrHerbal',
                        body: 'MrHerbal is a traditional Unani dispensary offering 500+ classical herbal formulations prepared from clean, raw botanicals, wildflower honey, and traditional copper-still distillates.',
                      })
                    }
                    className="hover:text-[#E5C143] transition-colors cursor-pointer"
                  >
                    About Us
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setWhatsappOpen(true)}
                    className="hover:text-[#E5C143] transition-colors cursor-pointer"
                  >
                    Contact Us
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      setInfoModal({
                        title: 'Our Policies',
                        body: '100% authentic herbal sourcing, sealed hygienic packaging, transparent Cash on Delivery terms, and strict patient confidentiality during Hakeem consultations.',
                      })
                    }
                    className="hover:text-[#E5C143] transition-colors cursor-pointer"
                  >
                    Our Policies
                  </button>
                </li>
              </ul>
            </div>

            {/* Health Categories */}
            <div className="lg:col-span-2 space-y-2">
              <h3 className="text-sm font-bold text-white">Health Categories</h3>
              <ul className="space-y-1.5 text-xs text-emerald-100/90">
                {HEALTH_CATEGORIES.slice(0, 4).map((cat) => (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectCategory(cat.id)}
                      className="hover:text-[#E5C143] transition-colors cursor-pointer text-left"
                    >
                      {cat.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Customer Support + Payment Badges */}
            <div className="lg:col-span-2 space-y-2.5">
              <h3 className="text-sm font-bold text-white">Customer Support</h3>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-emerald-100/90">
                <button
                  type="button"
                  onClick={() =>
                    setInfoModal({
                      title: 'Frequently Asked Questions',
                      body: 'All MrHerbal remedies are 100% herbal. Orders above Rs. 2,000 qualify for free nationwide Cash on Delivery within 2–4 working days.',
                    })
                  }
                  className="hover:text-[#E5C143] transition-colors cursor-pointer"
                >
                  FAQs
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setInfoModal({
                      title: 'Shipping & Returns',
                      body: 'Parcels are sealed and dispatched within 24 hours. Cash on Delivery is available nationwide, with easy 7-day replacement for any transit damage.',
                    })
                  }
                  className="hover:text-[#E5C143] transition-colors cursor-pointer"
                >
                  Shipping &amp; Returns
                </button>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <span className="px-2 py-1 rounded bg-white text-[#1A1F71] text-[10px] font-extrabold tracking-tight">
                  VISA
                </span>
                <span className="px-2 py-1 rounded bg-white text-[#EB001B] text-[10px] font-extrabold tracking-tight flex items-center gap-0.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#EB001B] inline-block" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F79E1B] -ml-1 inline-block" />
                </span>
                <span className="px-2 py-1 rounded bg-[#006FCF] text-white text-[9px] font-extrabold tracking-tight">
                  AMEX
                </span>
              </div>
            </div>

            {/* Newsletter */}
            <div className="lg:col-span-3 space-y-2.5">
              <h3 className="text-sm font-bold text-white">Newsletter</h3>
              {newsletterDone ? (
                <div className="p-2.5 rounded-lg bg-white/10 text-xs text-[#E5C143] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Subscribed to MrHerbal updates!</span>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newsletterEmail.trim()) {
                      setNewsletterDone(true);
                      setNewsletterEmail('');
                    }
                  }}
                  className="flex items-stretch h-10 rounded-lg overflow-hidden bg-white"
                >
                  <input
                    required
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Sign up newsletter"
                    aria-label="Email address for newsletter"
                    className="flex-1 min-w-0 px-3 text-xs text-stone-800 placeholder:text-stone-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe to newsletter"
                    className="w-10 bg-[#E5C143] hover:bg-[#D8B135] text-[#112A1B] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </footer>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-40 bg-[#064E2B] text-white px-4 py-3 rounded-xl shadow-xl border border-[#E5C143]/40 flex items-center gap-3 text-xs sm:text-sm">
          <CheckCircle2 className="w-4 h-4 text-[#E5C143] shrink-0" />
          <span className="font-medium">{toastMsg}</span>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="text-[#E5C143] font-bold underline underline-offset-2 ml-1 cursor-pointer whitespace-nowrap"
          >
            View Cart
          </button>
        </div>
      )}

      {/* Info Modal for About / FAQs / Shipping / Policies */}
      {infoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]">
          <div role="dialog" aria-modal="true" className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#064E2B] text-white flex items-center justify-between">
              <h3 className="text-base font-bold">{infoModal.title}</h3>
              <button type="button" onClick={() => setInfoModal(null)} className="p-1 hover:bg-white/10 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-stone-700 leading-relaxed">{infoModal.body}</p>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="w-full py-2.5 rounded-lg bg-[#064E2B] text-white text-sm font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Modals & Drawers */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onClearCart={() => setCart([])}
        onOpenWhatsApp={() => {
          setCartOpen(false);
          setWhatsappOpen(true);
        }}
      />

      <CustomBasketModal
        preset={activeBasketPreset}
        allProducts={CATALOG_PRODUCTS}
        onClose={() => setActiveBasketPreset(null)}
        onAddBasketToCart={addCustomBasketToCart}
      />

      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={addProductToCart}
      />

      <RemedySessionModal
        open={remedyOpen}
        onClose={() => setRemedyOpen(false)}
      />

      <WhatsAppOrderModal
        open={whatsappOpen}
        onClose={() => setWhatsappOpen(false)}
        items={cart}
      />

      <UpcomingModal
        item={activeUpcoming}
        onClose={() => setActiveUpcoming(null)}
      />

      <BlogModal
        open={blogOpen}
        onClose={() => setBlogOpen(false)}
      />
    </div>
  );
}
