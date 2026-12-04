import { useState, useMemo, useEffect, useCallback } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { CheckCircle2, X, ArrowLeft } from 'lucide-react';
import { EASE_PRO, SPRING_BOUNCY } from './components/MotionPrimitives';
import {
  CATALOG_PRODUCTS,
  DEFAULT_STORE_SETTINGS,
  StoreSettings,
  NavCategoryItem,
  ProductItem,
  BasketPreset,
  UpcomingProduct,
  HealthCategoryId,
  SectionPageId,
  PageAction,
  SearchResultEntry,
  searchSiteItems,
} from './data/catalog';
import { auth, googleAuthProvider } from './lib/firebase';
import {
  clearStoredCart,
  ConsultationRecord,
  createConsultationRecord,
  createContactMessageRecord,
  createOrderRecord,
  OrderRecord,
  removeStoredCartItem,
  saveGuestOrderRecord,
  subscribeCartItems,
  subscribeUserConsultations,
  subscribeUserOrders,
  syncUserProfile,
  upsertCartItem,
} from './lib/db';
import { isSupabaseConfigured, saveContactMessageToSupabase } from './lib/supabase';
import { Header } from './components/Header';
import {
  CartEntry,
  CartDrawer,
  CustomBasketModal,
  ProductDetailModal,
  WhatsAppOrderModal,
  UpcomingModal,
} from './components/Modals';
import { HangingLampModal } from './components/HangingLampModal';
import { VoiceSearchModal } from './components/VoiceSearchModal';
import { FloatingAIAssistant } from './components/FloatingAIAssistant';
import { HeroSection } from './components/sections/HeroSection';
import { HealthCategoriesSection } from './components/sections/HealthCategoriesSection';
import { CategoryDetailPage } from './components/sections/CategoryDetailPage';
import { TodaysDealsSection } from './components/sections/TodaysDealsSection';
import { CustomBasketsSection } from './components/sections/CustomBasketsSection';
import { BulkAndRefillsSection } from './components/sections/BulkAndRefillsSection';
import { BestsellersSection } from './components/sections/BestsellersSection';
import { UpcomingSection } from './components/sections/UpcomingSection';
import { HakeemConsultSection } from './components/sections/HakeemConsultSection';
import { BlogSection } from './components/sections/BlogSection';
import { ContactSection } from './components/sections/ContactSection';
import { AboutSection } from './components/sections/AboutSection';
import { PoliciesSection } from './components/sections/PoliciesSection';
import { TrackOrderSection } from './components/sections/TrackOrderSection';
import { BackendSection } from './components/sections/BackendSection';
import { FooterSection } from './components/sections/FooterSection';

const PAGE_TITLES: Record<SectionPageId, string> = {
  home: 'Home Storefront',
  categories: 'Shop by Health Category',
  'todays-deals': "Today's Deals",
  'bundle-deals': 'Bundle Deals',
  'super-deals': 'SuperDeals',
  'custom-baskets': 'Custom Herbal Baskets',
  'bulk-herbs': 'Bulk Saver Herbs Hub',
  'monthly-refills': 'Buy Again / Monthly Refills',
  bestsellers: 'Bestselling Herbal Products & Flash Offers',
  upcoming: 'Upcoming Herbal Formulations',
  'hakeem-consult': 'Book Your Remedy Session',
  blog: 'Karar Matab Hikmat Journal',
  contact: 'Contact Us',
  about: 'About Us',
  policies: 'Our Policies & Terms',
  track: 'Track Your Order',
  backend: 'Admin Backend Portal',
};


function isBackendLocation(): boolean {
  if (typeof window === 'undefined') return false;
  let hash = '';
  let path = '';
  try {
    hash = decodeURIComponent(window.location.hash || '').toLowerCase();
    path = decodeURIComponent(window.location.pathname || '').toLowerCase();
  } catch {
    hash = (window.location.hash || '').toLowerCase();
    path = (window.location.pathname || '').toLowerCase();
  }
  const combined = `${path} ${hash}`;
  return (
    combined.includes('backand') ||
    combined.includes('backend') ||
    combined.includes('back-and') ||
    combined.includes('back-end') ||
    combined.includes('back and') ||
    combined.includes('admin')
  );
}

export default function App() {
  const [heroIndex, setHeroIndex] = useState(0);
  const [activePage, setActivePage] = useState<SectionPageId>(() =>
    isBackendLocation() ? 'backend' : 'home'
  );
  const [activeNavId, setActiveNavId] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState<HealthCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearchMatchIdx, setActiveSearchMatchIdx] = useState(0);
  const [highlightedTargetId, setHighlightedTargetId] = useState<string | null>(null);

  // Auth & Firestore State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [savedOrders, setSavedOrders] = useState<OrderRecord[]>([]);
  const [savedConsultations, setSavedConsultations] = useState<ConsultationRecord[]>([]);

  // Cart & Modals State
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [whatsappOpen, setWhatsappOpen] = useState(false);
  const [activeBasketPreset, setActiveBasketPreset] = useState<BasketPreset | null>(null);
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);
  const [activeUpcoming, setActiveUpcoming] = useState<UpcomingProduct | null>(null);

  // Dynamic Catalog & Store Settings State
  const [products, setProducts] = useState<ProductItem[]>(() => {
    try {
      const stored = localStorage.getItem('mrherbal_custom_catalog');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Failed to load custom catalog from localStorage:', e);
    }
    return CATALOG_PRODUCTS;
  });

  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() => {
    try {
      const stored = localStorage.getItem('mrherbal_store_settings');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to load store settings:', e);
    }
    return DEFAULT_STORE_SETTINGS;
  });

  // Newsletter & Toast State
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; showCart?: boolean } | null>(null);
  const [infoModal, setInfoModal] = useState<{ title: string; body: string } | null>(null);
  const [adminBoxOpen, setAdminBoxOpen] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);

  // Hanging Lamp / Lights Theme State (Lights On / Lights Off)
  const [isLightsOn, setIsLightsOn] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('karar_theme_lights');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });
  const [isLampModalOpen, setIsLampModalOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('karar_theme_lights', String(isLightsOn));
    } catch {
      // ignore
    }
    if (isLightsOn) {
      document.documentElement.classList.remove('dark-mode');
      document.body.classList.remove('dark-mode');
    } else {
      document.documentElement.classList.add('dark-mode');
      document.body.classList.add('dark-mode');
    }
  }, [isLightsOn]);

  const showToast = useCallback((text: string, showCart = true) => {
    setToastMsg({ text, showCart });
    setTimeout(() => {
      setToastMsg((prev) => (prev?.text === text ? null : prev));
    }, 2800);
  }, []);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    const clean = query.trim().toLowerCase();
    if (
      clean === 'backand' ||
      clean === 'back and' ||
      clean === 'back-and' ||
      clean === 'backend' ||
      clean === 'back-end' ||
      clean === 'admin'
    ) {
      setAdminBoxOpen(true);
      setSearchQuery('');
    }
  }, []);


  useEffect(() => {
    const checkPathOrHash = () => {
      if (isBackendLocation()) {
        setActivePage('backend');
        setAdminBoxOpen(false);
      } else {
        setActivePage((prev) => (prev === 'backend' ? 'home' : prev));
      }
    };
    checkPathOrHash();
    window.addEventListener('hashchange', checkPathOrHash);
    window.addEventListener('popstate', checkPathOrHash);
    return () => {
      window.removeEventListener('hashchange', checkPathOrHash);
      window.removeEventListener('popstate', checkPathOrHash);
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!authReady || !currentUser || !currentUser.emailVerified) {
      setSavedOrders([]);
      setSavedConsultations([]);
      return;
    }

    void syncUserProfile(currentUser).catch((err) => {
      console.error('Failed to sync profile:', err);
    });

    const unsubCart = subscribeCartItems(currentUser.uid, (items) => {
      setCart(items);
    });
    const unsubOrders = subscribeUserOrders(currentUser.uid, (orders) => {
      setSavedOrders(orders);
    });
    const unsubConsults = subscribeUserConsultations(currentUser.uid, (list) => {
      setSavedConsultations(list);
    });

    return () => {
      unsubCart();
      unsubOrders();
      unsubConsults();
    };
  }, [authReady, currentUser]);

  const handleSignIn = useCallback(async () => {
    if (signingIn) return;
    setSigningIn(true);
    setSignInError(null);
    const localCartSnapshot = [...cart];
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);
      if (result.user) {
        if (result.user.emailVerified && localCartSnapshot.length > 0) {
          await Promise.allSettled(
            localCartSnapshot.map((item) => upsertCartItem(result.user.uid, item))
          );
        }
        showToast(
          `Signed in as ${result.user.displayName || result.user.email || 'Patient'}`,
          false
        );
      }
    } catch (error: unknown) {
      const authCode =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code || '')
          : '';
      console.error('Google sign-in error:', error);
      if (authCode === 'auth/popup-closed-by-user' || authCode === 'auth/cancelled-popup-request') {
        showToast('Sign-in cancelled', false);
      } else if (authCode === 'auth/popup-blocked') {
        setSignInError(
          'Browser ne Google Sign-In popup block kar diya hai. Neeche "Try Google Sign-In Again" button dabayein ya browser mein popup allow karein.'
        );
      } else if (authCode === 'auth/unauthorized-domain') {
        setSignInError(
          `Yeh domain (${window.location.hostname}) Firebase Authentication mein authorized nahi hai. Firebase Console > Authentication > Settings > Authorized domains mein is domain ko add karein.`
        );
      } else if (authCode === 'auth/network-request-failed') {
        setSignInError('Internet connection issue — please check your network and try again.');
      } else {
        const msg = error instanceof Error ? error.message : 'Unable to sign in right now.';
        setSignInError(`Sign-in failed (${authCode || 'error'}): ${msg}`);
      }
    } finally {
      setSigningIn(false);
    }
  }, [signingIn, cart, showToast]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut(auth);
      setCart([]);
      setSavedOrders([]);
      setSavedConsultations([]);
      showToast('Signed out cleanly', false);
    } catch (error) {
      console.error('Sign-out error:', error);
    }
  }, [showToast]);

  const addProductToCart = (product: ProductItem, qty = 1) => {
    const existing = cart.find((i) => i.id === product.id);
    const updatedItem: CartEntry = existing
      ? { ...existing, quantity: Math.min(99, existing.quantity + qty) }
      : {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity: qty,
          meta: product.weight,
        };

    setCart((prev) =>
      existing
        ? prev.map((i) => (i.id === product.id ? updatedItem : i))
        : [...prev, updatedItem]
    );
    if (currentUser && currentUser.emailVerified) {
      void upsertCartItem(currentUser.uid, updatedItem).catch((err) =>
        console.error('Failed to sync cart item:', err)
      );
    }
    showToast(`Added "${product.name}" to cart`);
  };

  const addCustomBasketToCart = (
    basketName: string,
    selectedItems: ProductItem[],
    price: number,
    image: string
  ) => {
    const uniqueId = `custom-${Date.now()}`;
    const newEntry: CartEntry = {
      id: uniqueId,
      name: basketName,
      price,
      image,
      quantity: 1,
      meta: selectedItems.map((i) => i.name.split(' (')[0]).join(' + '),
    };
    setCart((prev) => [...prev, newEntry]);
    if (currentUser && currentUser.emailVerified) {
      void upsertCartItem(currentUser.uid, newEntry).catch((err) =>
        console.error('Failed to sync custom basket:', err)
      );
    }
    showToast(`Added "${basketName}" (30% Saved) to cart`);
  };

  const updateCartQty = (id: string, delta: number) => {
    const target = cart.find((item) => item.id === id);
    if (!target) return;
    const nextQty = target.quantity + delta;
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: nextQty } : item))
        .filter((item) => item.quantity > 0)
    );
    if (currentUser && currentUser.emailVerified) {
      if (nextQty <= 0) {
        void removeStoredCartItem(currentUser.uid, id).catch((err) =>
          console.error('Failed to delete cart item:', err)
        );
      } else {
        void upsertCartItem(currentUser.uid, { ...target, quantity: nextQty }).catch((err) =>
          console.error('Failed to update cart qty:', err)
        );
      }
    }
  };

  const removeCartItem = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
    if (currentUser && currentUser.emailVerified) {
      void removeStoredCartItem(currentUser.uid, id).catch((err) =>
        console.error('Failed to remove cart item:', err)
      );
    }
  };

  const clearCartItems = () => {
    const idsToDelete = cart.map((i) => i.id);
    setCart([]);
    if (currentUser && currentUser.emailVerified && idsToDelete.length > 0) {
      void clearStoredCart(currentUser.uid, idsToDelete).catch((err) =>
        console.error('Failed to clear cart:', err)
      );
    }
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navigateToSectionPage = useCallback((pageId: SectionPageId) => {
    if (pageId === 'backend') {
      setAdminBoxOpen(true);
      return;
    }
    if (isBackendLocation()) {
      window.history.replaceState(null, '', '/');
    }
    setActivePage(pageId);
    setHighlightedTargetId(null);
    if (pageId === 'home') setActiveNavId('home');
    else if (pageId === 'bestsellers') setActiveNavId('herbal-remedies');
    else if (pageId === 'bulk-herbs') setActiveNavId('jari-bootiyan');
    else if (pageId === 'custom-baskets') setActiveNavId('custom-baskets');
    else if (pageId === 'todays-deals' || pageId === 'bundle-deals' || pageId === 'super-deals') {
      setActiveNavId('combo-deals');
    } else if (pageId === 'hakeem-consult') setActiveNavId('hakeem-consult');
    else if (pageId === 'blog') setActiveNavId('blog');
    else if (pageId === 'contact') setActiveNavId('contact');
    else if (pageId === 'about' || pageId === 'policies' || pageId === 'track') setActiveNavId('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);


  const handleSelectNav = (item: NavCategoryItem) => {
    if (item.action === 'blog') {
      navigateToSectionPage('blog');
      return;
    }
    if (item.action === 'consult') {
      navigateToSectionPage('hakeem-consult');
      return;
    }
    setActiveNavId(item.id);
    if (item.categoryFilter) {
      setSelectedCategory(item.categoryFilter);
    } else if (item.pageId === 'home') {
      setSelectedCategory('all');
    }
    if (item.pageId) {
      navigateToSectionPage(item.pageId);
    }
  };

  const handleSelectCategory = (catId: Exclude<HealthCategoryId, 'all'>) => {
    setSelectedCategory(catId);
    setActivePage('categories');
    setActiveNavId('herbal-remedies');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const bundleProducts = useMemo(
    () => products.filter((p) => p.section === 'bundle'),
    [products]
  );
  const superDealProducts = useMemo(
    () => products.filter((p) => p.section === 'superdeal'),
    [products]
  );
  const bulkProducts = useMemo(
    () => products.filter((p) => p.section === 'bulk'),
    [products]
  );
  const refillProducts = useMemo(
    () => products.filter((p) => p.section === 'refill'),
    [products]
  );

  const globalSearchResults = useMemo(
    () => searchSiteItems(searchQuery, products),
    [searchQuery, products]
  );


  const openPageAction = useCallback(
    (action: PageAction) => {
      if (action.type === 'view') {
        if (action.pageId === 'backend') {
          setAdminBoxOpen(true);
          return;
        }
        navigateToSectionPage(action.pageId);
        return;
      }
      if (action.type === 'scroll') {
        setActivePage('home');
        setActiveNavId('home');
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
          navigateToSectionPage('blog');
          break;
        case 'consult':
          navigateToSectionPage('hakeem-consult');
          break;
        case 'cart':
          setCartOpen(true);
          break;
        case 'whatsapp':
          setWhatsappOpen(true);
          break;
        case 'about':
          navigateToSectionPage('about');
          break;
        case 'policies':
          navigateToSectionPage('policies');
          break;
        case 'faqs':
          setInfoModal({
            title: 'Frequently Asked Questions',
            body: 'All Karar Matab remedies are 100% herbal. Orders above Rs. 2,000 qualify for free nationwide Cash on Delivery within 2–4 working days.',
          });
          break;
        case 'shipping':
          setInfoModal({
            title: 'Shipping & Returns',
            body: 'Parcels are sealed and dispatched within 24 hours. Cash on Delivery is available nationwide, with easy 7-day replacement for any transit damage.',
          });
          break;
      }
    },
    [navigateToSectionPage]
  );

  const jumpToSearchResult = useCallback(
    (entry: SearchResultEntry, index: number, triggerPageOpen = false) => {
      setSelectedCategory('all');
      setActiveSearchMatchIdx(index);

      if (entry.id === 'page-backend') {
        setAdminBoxOpen(true);
        return;
      }

      if (entry.kind === 'page') {
        if (triggerPageOpen) {
          openPageAction(entry.pageAction);

        } else if (entry.pageAction.type === 'scroll') {
          const targetSectionId = entry.pageAction.sectionId;
          setActivePage('home');
          setActiveNavId('home');
          setHighlightedTargetId(targetSectionId);
          setTimeout(() => {
            const el = document.getElementById(targetSectionId);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 60);
        } else {
          setHighlightedTargetId(null);
        }
        return;
      }

      // Ensure item's target exists on screen by switching to its page (or Home)
      if (entry.kind === 'product') {
        const targetPage: SectionPageId =
          entry.product.section === 'bundle'
            ? 'bundle-deals'
            : entry.product.section === 'superdeal'
            ? 'super-deals'
            : entry.product.section === 'bulk'
            ? 'bulk-herbs'
            : entry.product.section === 'refill'
            ? 'monthly-refills'
            : 'bestsellers';
        if (activePage !== 'home' && activePage !== targetPage) {
          setActivePage(targetPage);
        }
      } else if (entry.kind === 'basket') {
        if (activePage !== 'home' && activePage !== 'custom-baskets') {
          setActivePage('custom-baskets');
        }
      } else if (entry.kind === 'upcoming') {
        if (activePage !== 'home' && activePage !== 'upcoming') {
          setActivePage('upcoming');
        }
      } else if (entry.kind === 'category') {
        if (activePage !== 'home' && activePage !== 'categories') {
          setActivePage('categories');
        }
      }

      setHighlightedTargetId(entry.targetId);
      setTimeout(() => {
        const el = document.getElementById(entry.targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 70);
    },
    [activePage, openPageAction]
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
      return products.filter((p) => p.section === 'bestseller');
    }
    return products.filter((p) => p.category === selectedCategory);
  }, [selectedCategory, products]);

  const currentMatch =
    globalSearchResults[activeSearchMatchIdx] ?? globalSearchResults[0] ?? null;

  if (activePage === 'backend') {
    return (
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen flex flex-col bg-[#F6F4EF] text-[#16241B]">
          <BackendSection
            products={products}
            storeSettings={storeSettings}
            onUpdateProducts={(updated) => {
              setProducts(updated);
              try {
                localStorage.setItem('mrherbal_custom_catalog', JSON.stringify(updated));
              } catch (err) {
                console.error('Storage error:', err);
              }
              showToast('Products aur prices mein tabdali update ho gayi!', false);
            }}
            onUpdateStoreSettings={(updated) => {
              setStoreSettings(updated);
              try {
                localStorage.setItem('mrherbal_store_settings', JSON.stringify(updated));
              } catch (err) {
                console.error('Storage error:', err);
              }
              showToast('Storefront settings update ho gayin!', false);
            }}
            onResetFactoryProducts={() => {
              setProducts(CATALOG_PRODUCTS);
              try {
                localStorage.removeItem('mrherbal_custom_catalog');
              } catch (err) {
                console.error('Storage error:', err);
              }
              showToast('Catalog factory defaults par reset ho gaya.', false);
            }}
            onGoToStorefront={() => navigateToSectionPage('home')}
          />
          <AnimatePresence>
            {toastMsg && (
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.88 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.92 }}
                transition={SPRING_BOUNCY}
                className="fixed bottom-5 right-5 z-40 bg-[#064E2B] text-white px-4 py-3 rounded-xl shadow-xl border border-[#E5C143]/40 flex items-center gap-3 text-xs sm:text-sm"
              >
                <CheckCircle2 className="w-4 h-4 text-[#E5C143] shrink-0" />
                <span className="font-medium">{toastMsg.text}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-white text-[#16241B]">
      <Header
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        activeNavId={activeNavId}

        onSelectNav={handleSelectNav}
        cartCount={totalCartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenWhatsApp={() => setWhatsappOpen(true)}
        onOpenTrack={() => navigateToSectionPage('track')}
        onResetHome={() => {
          setSelectedCategory('all');
          setSearchQuery('');
          navigateToSectionPage('home');
        }}
        onJumpToResult={(entry, idx) => jumpToSearchResult(entry, idx, true)}
        onSubmitSearch={() => {
          if (globalSearchResults.length > 0) {
            const safeIdx =
              activeSearchMatchIdx < globalSearchResults.length ? activeSearchMatchIdx : 0;
            jumpToSearchResult(globalSearchResults[safeIdx], safeIdx, true);
          }
        }}
        onOpenBackend={() => navigateToSectionPage('backend')}
        announcementText={storeSettings.announcementText}
        products={products}
        userEmail={currentUser?.email ?? null}
        userName={currentUser?.displayName ?? null}
        signingIn={signingIn}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        isLightsOn={isLightsOn}
        onOpenLampModal={() => setIsLampModalOpen(true)}
        onOpenVoiceSearch={() => setIsVoiceModalOpen(true)}
      />


      {/* STICKY SEARCH MATCH NAVIGATOR */}
      <AnimatePresence>
        {searchQuery.trim().length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: EASE_PRO }}
            className="sticky top-[132px] sm:top-[116px] z-30 bg-[#FAF4DF]/95 backdrop-blur-xs border-b-2 border-[#E5C143] shadow-sm"
          >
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
                  {['Ispaghol', 'Majoon', 'Pain Oil', 'Kalonji', 'Basket', 'Blog'].map((term) => (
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
          </motion.div>
        )}
      </AnimatePresence>

      {/* SEPARATE SECTION PAGE BAR — Visible whenever a single section page is opened */}
      <AnimatePresence>
        {activePage !== 'home' && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: EASE_PRO }}
            className="bg-[#F4F8F5] border-b border-stone-200"
          >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  navigateToSectionPage('home');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#064E2B] hover:bg-[#054424] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Sections (Home)</span>
              </button>
              <div className="text-xs sm:text-sm font-semibold text-stone-600">
                <span>Home</span>
                <span className="mx-1.5">/</span>
                {activePage === 'categories' ? (
                  <>
                    <span
                      onClick={() => {
                        setSelectedCategory('all');
                      }}
                      className="cursor-pointer hover:underline text-stone-700"
                    >
                      Categories
                    </span>
                    {selectedCategory !== 'all' && (
                      <>
                        <span className="mx-1.5">/</span>
                        <span className="font-bold text-[#064E2B]">{selectedCategory}</span>
                      </>
                    )}
                  </>
                ) : (
                  <span className="font-bold text-[#064E2B]">{PAGE_TITLES[activePage]}</span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'categories', label: 'Categories' },
                  { id: 'bundle-deals', label: 'Bundle Deals' },
                  { id: 'super-deals', label: 'SuperDeals' },
                  { id: 'custom-baskets', label: 'Custom Baskets' },
                  { id: 'bulk-herbs', label: 'Bulk Herbs' },
                  { id: 'monthly-refills', label: 'Monthly Refills' },
                  { id: 'bestsellers', label: 'Bestsellers' },
                  { id: 'upcoming', label: 'Upcoming' },
                  { id: 'hakeem-consult', label: 'Hakeem Consult' },
                  { id: 'blog', label: 'Hikmat Journal' },
                  { id: 'contact', label: 'Contact' },
                  { id: 'track', label: 'Track Order' },
                  { id: 'about', label: 'About Us' },
                  { id: 'policies', label: 'Our Policies' },
                ] as { id: SectionPageId; label: string }[]
              ).map((tab) => {
                const active = activePage === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => navigateToSectionPage(tab.id)}
                    className={`relative px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                      active
                        ? 'text-[#112A1B]'
                        : 'bg-white border border-stone-200 text-stone-700 hover:bg-[#DCEEE1]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="section-page-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#E5C143] z-0"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: 14, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.99 }}
            transition={{ duration: 0.26, ease: EASE_PRO }}
          >
        {activePage === 'home' && (
          <>
            <HeroSection
              heroIndex={heroIndex}
              onChangeHeroIndex={setHeroIndex}
              onShopDeals={() => navigateToSectionPage('todays-deals')}
              onBookRemedy={() => navigateToSectionPage('hakeem-consult')}
            />

            <HealthCategoriesSection
              selectedCategory={selectedCategory}
              highlightedTargetId={highlightedTargetId}
              onSelectCategory={handleSelectCategory}
              onOpenSeparatePage={() => navigateToSectionPage('categories')}
            />

            <TodaysDealsSection
              bundleProducts={bundleProducts}
              superDealProducts={superDealProducts}
              highlightedTargetId={highlightedTargetId}
              onSelectProduct={(p) => setActiveProduct(p)}
              onAddToCart={addProductToCart}
              onGoToBaskets={() => navigateToSectionPage('custom-baskets')}
              onGoToBestsellers={() => navigateToSectionPage('bestsellers')}
              onOpenBundlePage={() => navigateToSectionPage('bundle-deals')}
              onOpenSuperPage={() => navigateToSectionPage('super-deals')}
            />

            <CustomBasketsSection
              highlightedTargetId={highlightedTargetId}
              onSelectBasket={(b) => setActiveBasketPreset(b)}
            />

            <BulkAndRefillsSection
              bulkProducts={bulkProducts}
              refillProducts={refillProducts}
              highlightedTargetId={highlightedTargetId}
              onSelectProduct={(p) => setActiveProduct(p)}
              onOpenBulkPage={() => navigateToSectionPage('bulk-herbs')}
              onOpenRefillPage={() => navigateToSectionPage('monthly-refills')}
            />

            <BestsellersSection
              products={displayedBestsellers}
              selectedCategory={selectedCategory}
              highlightedTargetId={highlightedTargetId}
              onSelectCategory={setSelectedCategory}
              onSelectProduct={(p) => setActiveProduct(p)}
              onAddToCart={addProductToCart}
              onResetFilters={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
            />

            <UpcomingSection
              highlightedTargetId={highlightedTargetId}
              onSelectUpcoming={(u) => setActiveUpcoming(u)}
            />
          </>
        )}

        {activePage === 'categories' && (
          <CategoryDetailPage
            selectedCategory={selectedCategory}
            products={products}
            highlightedTargetId={highlightedTargetId}
            onSelectCategory={(catId) => {
              setSelectedCategory(catId);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectProduct={(p) => setActiveProduct(p)}
            onAddToCart={addProductToCart}
            onConsultHakeem={(prompt) => {
              const num = storeSettings.whatsappNumber.replace(/[^0-9]/g, '');
              const url = `https://wa.me/${num}?text=${encodeURIComponent(
                prompt ||
                  `Assalam-o-Alaikum Hakeem Sahab, I want advice regarding ${selectedCategory} remedies.`
              )}`;
              window.open(url, '_blank');
            }}
          />
        )}

        {(activePage === 'todays-deals' ||
          activePage === 'bundle-deals' ||
          activePage === 'super-deals') && (
          <TodaysDealsSection
            bundleProducts={bundleProducts}
            superDealProducts={superDealProducts}
            highlightedTargetId={highlightedTargetId}
            onSelectProduct={(p) => setActiveProduct(p)}
            onAddToCart={addProductToCart}
            onGoToBaskets={() => navigateToSectionPage('custom-baskets')}
            onGoToBestsellers={() => navigateToSectionPage('bestsellers')}
            viewMode={
              activePage === 'bundle-deals'
                ? 'bundle-only'
                : activePage === 'super-deals'
                ? 'super-only'
                : 'both'
            }
            onOpenBundlePage={() => navigateToSectionPage('bundle-deals')}
            onOpenSuperPage={() => navigateToSectionPage('super-deals')}
          />
        )}

        {activePage === 'custom-baskets' && (
          <CustomBasketsSection
            highlightedTargetId={highlightedTargetId}
            onSelectBasket={(b) => setActiveBasketPreset(b)}
          />
        )}

        {(activePage === 'bulk-herbs' || activePage === 'monthly-refills') && (
          <BulkAndRefillsSection
            bulkProducts={bulkProducts}
            refillProducts={refillProducts}
            highlightedTargetId={highlightedTargetId}
            onSelectProduct={(p) => setActiveProduct(p)}
            viewMode={activePage === 'bulk-herbs' ? 'bulk-only' : 'refill-only'}
          />
        )}

        {activePage === 'bestsellers' && (
          <BestsellersSection
            products={displayedBestsellers}
            selectedCategory={selectedCategory}
            highlightedTargetId={highlightedTargetId}
            onSelectCategory={setSelectedCategory}
            onSelectProduct={(p) => setActiveProduct(p)}
            onAddToCart={addProductToCart}
            onResetFilters={() => {
              setSelectedCategory('all');
              setSearchQuery('');
            }}
            showCategoryFilterBar
          />
        )}

        {activePage === 'upcoming' && (
          <UpcomingSection
            highlightedTargetId={highlightedTargetId}
            onSelectUpcoming={(u) => setActiveUpcoming(u)}
          />
        )}

        {activePage === 'hakeem-consult' && (
          <HakeemConsultSection
            highlightedTargetId={highlightedTargetId}
            onBrowseRemedies={() => navigateToSectionPage('bestsellers')}
            onOpenBlog={() => navigateToSectionPage('blog')}
            isSignedIn={Boolean(currentUser && currentUser.emailVerified)}
            savedConsultations={savedConsultations}
            onSignIn={handleSignIn}
            onBookConsultation={async (payload) => {
              if (!currentUser || !currentUser.emailVerified) return null;
              return createConsultationRecord(currentUser.uid, payload);
            }}
          />
        )}

        {activePage === 'blog' && (
          <BlogSection
            highlightedTargetId={highlightedTargetId}
            onBookConsult={() => navigateToSectionPage('hakeem-consult')}
            onBrowseRemedies={() => navigateToSectionPage('bestsellers')}
          />
        )}

        {activePage === 'contact' && (
          <ContactSection
            highlightedTargetId={highlightedTargetId}
            onSendMessage={async (payload) => {
              const [firestoreOutcome, supabaseOutcome] = await Promise.allSettled([
                createContactMessageRecord(payload),
                isSupabaseConfigured
                  ? saveContactMessageToSupabase(payload)
                  : Promise.resolve({ ok: false, error: 'Not configured' }),
              ]);

              const firestoreId =
                firestoreOutcome.status === 'fulfilled' ? firestoreOutcome.value : null;
              const supabaseSaved =
                supabaseOutcome.status === 'fulfilled' && supabaseOutcome.value.ok;

              if (supabaseOutcome.status === 'fulfilled' && isSupabaseConfigured && !supabaseOutcome.value.ok) {
                console.warn('Supabase contact_messages insert warning:', supabaseOutcome.value.error);
              }

              const referenceId =
                firestoreId || `MSG-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

              if (!firestoreId) {
                try {
                  const existingRaw = localStorage.getItem('mrherbal_admin_messages');
                  const list = existingRaw ? JSON.parse(existingRaw) : [];
                  list.unshift({
                    id: referenceId,
                    email: payload.email,
                    message: payload.message,
                    status: 'new',
                    createdAt: new Date().toISOString(),
                  });
                  localStorage.setItem('mrherbal_admin_messages', JSON.stringify(list.slice(0, 100)));
                } catch {
                  // ignore storage errors
                }
              }

              if (!firestoreId && !supabaseSaved && firestoreOutcome.status === 'rejected') {
                console.warn('Firestore contact message fallback saved locally:', firestoreOutcome.reason);
              }

              showToast('Message sent successfully!', false);
              return referenceId;
            }}
            onOpenWhatsApp={() => setWhatsappOpen(true)}
          />
        )}

        {activePage === 'about' && (
          <AboutSection
            highlightedTargetId={highlightedTargetId}
            onBrowseRemedies={() => navigateToSectionPage('bestsellers')}
            onBookConsult={() => navigateToSectionPage('hakeem-consult')}
          />
        )}

        {activePage === 'policies' && (
          <PoliciesSection
            highlightedTargetId={highlightedTargetId}
            onBrowseRemedies={() => navigateToSectionPage('bestsellers')}
            onOpenContact={() => navigateToSectionPage('contact')}
          />
        )}

        {activePage === 'track' && (
          <TrackOrderSection
            onGoHome={() => navigateToSectionPage('home')}
            onContinueShopping={() => navigateToSectionPage('bestsellers')}
          />
        )}
          </motion.div>
        </AnimatePresence>
      </main>

      <FooterSection
        highlightedTargetId={highlightedTargetId}
        newsletterEmail={newsletterEmail}
        newsletterDone={newsletterDone}
        onChangeNewsletterEmail={setNewsletterEmail}
        onSubmitNewsletter={() => {
          setNewsletterDone(true);
          setNewsletterEmail('');
        }}
        onGoHome={() => navigateToSectionPage('home')}
        onOpenAbout={() => navigateToSectionPage('about')}
        onOpenContact={() => navigateToSectionPage('contact')}
        onOpenTrack={() => navigateToSectionPage('track')}
        onOpenBackend={() => navigateToSectionPage('backend')}
        onOpenPolicies={() => navigateToSectionPage('policies')}
        onOpenFaqs={() =>
          setInfoModal({
            title: 'Frequently Asked Questions',
            body: 'All Karar Matab remedies are 100% herbal. Orders above Rs. 2,000 qualify for free nationwide Cash on Delivery within 2–4 working days.',
          })
        }
        onOpenShipping={() =>
          setInfoModal({
            title: 'Shipping & Returns',
            body: 'Parcels are sealed and dispatched within 24 hours. Cash on Delivery is available nationwide, with easy 7-day replacement for any transit damage.',
          })
        }
        onSelectCategory={handleSelectCategory}
      />

      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.92 }}
            transition={SPRING_BOUNCY}
            className="fixed bottom-5 right-5 z-40 bg-[#064E2B] text-white px-4 py-3 rounded-xl shadow-2xl border border-[#E5C143]/50 flex items-center gap-3 text-xs sm:text-sm"
          >
            <CheckCircle2 className="w-4 h-4 text-[#E5C143] shrink-0" />
            <span className="font-medium">{toastMsg.text}</span>
            {toastMsg.showCart && (
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="text-[#E5C143] font-bold underline underline-offset-2 ml-1 cursor-pointer whitespace-nowrap"
              >
                View Cart
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {signInError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: EASE_PRO }}
              className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="px-5 py-4 bg-[#064E2B] text-white flex items-center justify-between">
                <h3 className="text-base font-bold">Google Sign-In</h3>
                <button
                  type="button"
                  onClick={() => setSignInError(null)}
                  className="p-1 hover:bg-white/10 rounded cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-5 space-y-4">
                <p className="text-sm text-stone-700 leading-relaxed">{signInError}</p>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={() => {
                      setSignInError(null);
                      void handleSignIn();
                    }}
                    className="flex-1 py-2.5 rounded-lg bg-[#064E2B] hover:bg-[#054424] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                  >
                    {signingIn ? 'Signing in...' : 'Try Google Sign-In Again'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSignInError(null)}
                    className="px-4 py-2.5 rounded-lg border border-stone-300 text-stone-700 text-sm font-semibold cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {infoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: EASE_PRO }}
              className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="px-5 py-4 bg-[#064E2B] text-white flex items-center justify-between">
                <h3 className="text-base font-bold">{infoModal.title}</h3>
                <button type="button" onClick={() => setInfoModal(null)} className="p-1 hover:bg-white/10 rounded cursor-pointer">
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onClearCart={clearCartItems}
        onOpenWhatsApp={() => {
          setCartOpen(false);
          setWhatsappOpen(true);
        }}
        isSignedIn={Boolean(currentUser && currentUser.emailVerified)}
        userEmail={currentUser?.email || null}
        savedOrders={savedOrders}
        onSignIn={handleSignIn}
        onPlaceOrder={async (payload) => {
          if (currentUser && currentUser.emailVerified) {
            return createOrderRecord(currentUser.uid, payload);
          }
          return saveGuestOrderRecord(payload);
        }}
      />

      <CustomBasketModal
        preset={activeBasketPreset}
        allProducts={products}
        onClose={() => setActiveBasketPreset(null)}
        onAddBasketToCart={addCustomBasketToCart}
      />


      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={addProductToCart}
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

      <HangingLampModal
        isOpen={isLampModalOpen}
        isLightsOn={isLightsOn}
        onToggleLights={() => setIsLightsOn((prev) => !prev)}
        onClose={() => setIsLampModalOpen(false)}
      />

      <VoiceSearchModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onSearchQuerySelect={(query) => {
          setSearchQuery(query);
          setActivePage('bestsellers');
          setActiveNavId('herbal-remedies');
        }}
      />

      <FloatingAIAssistant
        onOpenVoiceSearch={() => setIsVoiceModalOpen(true)}
      />

      <AnimatePresence>
        {adminBoxOpen && (
          <BackendSection
            isModal={true}
            onClose={() => setAdminBoxOpen(false)}
            products={products}
            storeSettings={storeSettings}
            onUpdateProducts={(updated) => {
              setProducts(updated);
              try {
                localStorage.setItem('mrherbal_custom_catalog', JSON.stringify(updated));
              } catch (err) {
                console.error('Storage error:', err);
              }
              showToast('Products aur prices mein tabdali update ho gayi!');
            }}
            onUpdateStoreSettings={(updated) => {
              setStoreSettings(updated);
              try {
                localStorage.setItem('mrherbal_store_settings', JSON.stringify(updated));
              } catch (err) {
                console.error('Storage error:', err);
              }
              showToast('Storefront settings update ho gayin!');
            }}
            onResetFactoryProducts={() => {
              setProducts(CATALOG_PRODUCTS);
              try {
                localStorage.removeItem('mrherbal_custom_catalog');
              } catch (err) {
                console.error('Storage error:', err);
              }
              showToast('Catalog factory defaults par reset ho gaya.');
            }}
            onGoToStorefront={() => setAdminBoxOpen(false)}
          />
        )}
      </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

