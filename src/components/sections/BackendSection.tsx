import { useState, useMemo, FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { EASE_PRO } from '../MotionPrimitives';
import {
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  Package,
  Settings,
  ShoppingBag,
  Mail,
  Calendar,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  LogOut,
  Store,
  Search,
} from 'lucide-react';

import {
  ProductItem,
  StoreSettings,
  HEALTH_CATEGORIES,
  HealthCategoryId,
} from '../../data/catalog';
import { sendOrderAcceptedEmailToCustomer } from '../../lib/email';

export interface AdminOrderEntry {
  orderId: string;
  userId?: string;
  customerName: string;
  customerEmail?: string;
  phone: string;
  city: string;
  address: string;
  itemsSummary: string;
  itemsCount: number;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'dispatched';
  createdAt: string;
}

export interface AdminContactEntry {
  id: string;
  email: string;
  message: string;
  status: 'new' | 'resolved';
  createdAt: string;
}

export interface AdminConsultEntry {
  consultId: string;
  userId?: string;
  patientName: string;
  phone: string;
  concern: string;
  slot: string;
  notes?: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  createdAt: string;
}

interface BackendSectionProps {
  products: ProductItem[];
  storeSettings: StoreSettings;
  onUpdateProducts: (updated: ProductItem[]) => void;
  onUpdateStoreSettings: (updated: StoreSettings) => void;
  onResetFactoryProducts: () => void;
  onGoToStorefront: () => void;
  isModal?: boolean;
  onClose?: () => void;
}

const ADMIN_PASSWORD = 'asadshahnawaz12345';

export function BackendSection({
  products,
  storeSettings,
  onUpdateProducts,
  onUpdateStoreSettings,
  onResetFactoryProducts,
  onGoToStorefront,
  isModal = false,
  onClose,
}: BackendSectionProps) {

  // Authentication gate state
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    return localStorage.getItem('mrherbal_admin_authenticated') === 'true' || sessionStorage.getItem('mrherbal_admin_authenticated') === 'true';
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [shakeCount, setShakeCount] = useState(0);

  // Active dashboard tab
  const [activeTab, setActiveTab] = useState<
    'products' | 'settings' | 'orders' | 'messages' | 'consultations'
  >('products');

  // Product editing local draft
  const [localProducts, setLocalProducts] = useState<ProductItem[]>(products);
  const [productSearch, setProductSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<HealthCategoryId>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Store settings local draft
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(storeSettings);

  // Loaded data for orders, messages, consults from localStorage cache
  const [ordersList, setOrdersList] = useState<AdminOrderEntry[]>(() => {
    try {
      const raw = localStorage.getItem('mrherbal_admin_all_orders');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [messagesList, setMessagesList] = useState<AdminContactEntry[]>(() => {
    try {
      const raw = localStorage.getItem('mrherbal_admin_messages');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [consultsList, setConsultsList] = useState<AdminConsultEntry[]>(() => {
    try {
      const raw = localStorage.getItem('mrherbal_admin_consults');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // New product form state
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Piles & Gut Care' as Exclude<HealthCategoryId, 'all'>,
    section: 'bestseller' as ProductItem['section'],
    price: 950,
    originalPrice: 1250,
    discountBadge: '-24% OFF',
    weight: '50 Tablets / 100g',
    description: 'Traditional classical Unani botanical formulation.',
  });

  // Handle password submission
  const handlePasswordSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (passwordInput.trim() === ADMIN_PASSWORD) {
      setIsUnlocked(true);
      localStorage.setItem('mrherbal_admin_authenticated', 'true');
      sessionStorage.setItem('mrherbal_admin_authenticated', 'true');
      setAuthError(null);
      setPasswordInput('');
    } else {
      setAuthError('Ghalat Password! Sirf authorized admin hi backend open kar sakta hai.');
      setShakeCount((c) => c + 1);
    }
  };

  const handleLock = () => {
    setIsUnlocked(false);
    localStorage.removeItem('mrherbal_admin_authenticated');
    sessionStorage.removeItem('mrherbal_admin_authenticated');
    setPasswordInput('');
  };

  // Product tab handlers
  const handleProductChange = (
    id: string,
    field: keyof ProductItem,
    value: string | number
  ) => {
    setLocalProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const handleSaveAllProducts = () => {
    onUpdateProducts(localProducts);
    setSaveSuccessMsg('Products aur prices mein tabdali kamyabi se save ho gayi!');
    setTimeout(() => setSaveSuccessMsg(null), 3000);
  };

  const handleDeleteProduct = (id: string, name: string) => {
    if (window.confirm(`Kya aap waqai "${name}" ko catalog se hatana chahte hain?`)) {
      const updated = localProducts.filter((p) => p.id !== id);
      setLocalProducts(updated);
      onUpdateProducts(updated);
      setSaveSuccessMsg(`Product "${name}" deleted.`);
      setTimeout(() => setSaveSuccessMsg(null), 3000);
    }
  };

  const handleAddProduct = (e: FormEvent) => {
    e.preventDefault();
    if (!newProduct.name.trim()) return;

    const id = `custom-prod-${Date.now()}`;
    const created: ProductItem = {
      id,
      name: newProduct.name.trim(),
      category: newProduct.category,
      section: newProduct.section,
      price: Number(newProduct.price) || 500,
      originalPrice: Number(newProduct.originalPrice) || Number(newProduct.price),
      discountBadge: newProduct.discountBadge.trim() || undefined,
      weight: newProduct.weight.trim() || 'Standard Pack',
      description: newProduct.description.trim() || 'Karar Matab pure formulation',
      image: '/assets/extracted/best_1.png',
      rating: 4.9,
      reviewsCount: 1,
      ingredients: ['Natural Raw Herbs', 'Botanical Distillate'],
      dosage: '1 dose twice daily after meals.',
    };

    const updated = [created, ...localProducts];
    setLocalProducts(updated);
    onUpdateProducts(updated);
    setShowAddModal(false);
    setNewProduct({
      name: '',
      category: 'Piles & Gut Care',
      section: 'bestseller',
      price: 950,
      originalPrice: 1250,
      discountBadge: '-24% OFF',
      weight: '50 Tablets / 100g',
      description: 'Traditional classical Unani botanical formulation.',
    });
    setSaveSuccessMsg(`Naya product "${created.name}" kamyabi se shamil ho gaya!`);
    setTimeout(() => setSaveSuccessMsg(null), 3000);
  };

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    onUpdateStoreSettings(settingsDraft);
    setSaveSuccessMsg('Storefront settings kamyabi se update ho gayin!');
    setTimeout(() => setSaveSuccessMsg(null), 3000);
  };

  const handleUpdateOrderStatus = (
    orderId: string,
    status: AdminOrderEntry['status']
  ) => {
    const targetOrder = ordersList.find((o) => o.orderId === orderId);
    const updated = ordersList.map((o) =>
      o.orderId === orderId ? { ...o, status } : o
    );
    setOrdersList(updated);
    try {
      localStorage.setItem('mrherbal_admin_all_orders', JSON.stringify(updated));
    } catch {
      // ignore
    }

    if (status === 'confirmed' && targetOrder) {
      if (targetOrder.customerEmail) {
        void sendOrderAcceptedEmailToCustomer(targetOrder).then((res) => {
          setSaveSuccessMsg(
            res.status === 'sent'
              ? `Order #${orderId} accepted & confirmation email dispatched to ${targetOrder.customerEmail}!`
              : `Order #${orderId} confirmed! Acceptance notification queued for ${targetOrder.customerEmail}.`
          );
          setTimeout(() => setSaveSuccessMsg(null), 4000);
        });
      } else {
        setSaveSuccessMsg(`Order #${orderId} confirmed!`);
        setTimeout(() => setSaveSuccessMsg(null), 3000);
      }
    }
  };

  const handleDeleteOrder = (orderId: string) => {
    const updated = ordersList.filter((o) => o.orderId !== orderId);
    setOrdersList(updated);
    try {
      localStorage.setItem('mrherbal_admin_all_orders', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleUpdateMessageStatus = (id: string, status: 'new' | 'resolved') => {
    const updated = messagesList.map((m) =>
      m.id === id ? { ...m, status } : m
    );
    setMessagesList(updated);
    try {
      localStorage.setItem('mrherbal_admin_messages', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleDeleteMessage = (id: string) => {
    const updated = messagesList.filter((m) => m.id !== id);
    setMessagesList(updated);
    try {
      localStorage.setItem('mrherbal_admin_messages', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleUpdateConsultStatus = (
    consultId: string,
    status: AdminConsultEntry['status']
  ) => {
    const updated = consultsList.map((c) =>
      c.consultId === consultId ? { ...c, status } : c
    );
    setConsultsList(updated);
    try {
      localStorage.setItem('mrherbal_admin_consults', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const filteredProducts = useMemo(() => {
    return localProducts.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
        p.category.toLowerCase().includes(productSearch.toLowerCase());
      const matchCategory =
        filterCategory === 'all' || p.category === filterCategory;
      return matchSearch && matchCategory;
    });
  }, [localProducts, productSearch, filterCategory]);

  /* ---------------- 1. PASSWORD LOCK SCREEN ---------------- */
  if (!isUnlocked) {
    const lockCard = (
      <motion.div
        key={`lock-card-${shakeCount}`}
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={
          shakeCount > 0
            ? { opacity: 1, scale: 1, y: 0, x: [-7, 7, -5, 5, -2, 2, 0] }
            : { opacity: 1, scale: 1, y: 0 }
        }
        transition={{ duration: shakeCount > 0 ? 0.36 : 0.28, ease: EASE_PRO }}
        className="w-full max-w-md bg-white rounded-2xl border border-stone-200 shadow-2xl overflow-hidden relative"
      >
        {isModal && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3.5 top-3.5 z-20 text-white/80 hover:text-white p-1 rounded-lg cursor-pointer"
          >
            ✕
          </button>
        )}
        {/* Header */}
        <div className="bg-[#064E2B] px-6 py-6 text-white text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#E5C143] text-[#064E2B] flex items-center justify-center mb-3 shadow-md">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Admin Backend Portal</h1>
          <p className="text-xs text-emerald-100/90 mt-1">
            Karar Matab Management &amp; Data Control
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
          <p className="text-xs text-stone-600 text-center leading-relaxed">
            Yahan apna admin password darj karein taake aap products, prices aur store data mein tabdali kar sakein.
          </p>

          {authError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs font-semibold text-red-700">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{authError}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold text-stone-700 mb-1.5"
            >
              Admin Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoFocus
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  if (authError) setAuthError(null);
                }}
                placeholder="Password darj karein..."
                className="w-full h-11 pl-3.5 pr-10 rounded-lg border border-stone-300 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#064E2B] focus:ring-2 focus:ring-[#064E2B]/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 p-1 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-[#064E2B] hover:bg-[#054424] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
          >
            <ShieldCheck className="w-4 h-4 text-[#E5C143]" />
            <span>Unlock Backend</span>
          </button>

          <button
            type="button"
            onClick={isModal && onClose ? onClose : onGoToStorefront}
            className="w-full py-2.5 rounded-lg border border-stone-200 text-stone-600 hover:text-[#064E2B] hover:bg-stone-50 text-xs font-semibold transition-colors cursor-pointer"
          >
            {isModal ? 'Band Karein (Close Box)' : 'Wapas Storefront Par Jayein'}
          </button>
        </form>
      </motion.div>
    );

    if (isModal) {
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
        >
          {lockCard}
        </motion.div>
      );
    }

    return (
      <section className="min-h-screen flex items-center justify-center bg-[#F6F4EF] py-12 px-4 sm:px-6">
        {lockCard}
      </section>
    );
  }

  /* ---------------- 2. UNLOCKED BACKEND DASHBOARD ---------------- */
  const dashboardInner = (
    <div className={isModal ? 'space-y-6' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
      {/* Top Control Bar */}
      <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#064E2B] text-[#E5C143] flex items-center justify-center shadow-xs">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-stone-900 tracking-tight">
                Karar Matab Admin Backend
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#DCEEE1] text-[#064E2B]">
                Authenticated
              </span>
            </div>
            <p className="text-xs text-stone-500">
              Logged in as <span className="font-semibold text-stone-700">Asad Shahnawaz</span> · Tamam tabdali live storefront par muntiqal hoti hain.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {isModal && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg bg-[#064E2B] hover:bg-[#054424] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Close Box
            </button>
          )}

          <button
            type="button"
            onClick={isModal && onClose ? onClose : onGoToStorefront}
            className="px-3.5 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Store className="w-4 h-4 text-[#064E2B]" />
            <span>View Storefront</span>
          </button>

          <button
            type="button"
            onClick={handleLock}
            className="px-3.5 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Lock Backend</span>
          </button>
        </div>
      </div>


        {/* Global Feedback Banner */}
        <AnimatePresence>
          {saveSuccessMsg && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_PRO }}
              className="p-3.5 rounded-xl bg-[#064E2B] text-white flex items-center justify-between text-xs sm:text-sm font-semibold shadow-md"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#E5C143]" />
                <span>{saveSuccessMsg}</span>
              </div>
              <button
                type="button"
                onClick={() => setSaveSuccessMsg(null)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                Dismiss
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {(
            [
              {
                id: 'products' as const,
                icon: Package,
                label: `Products & Prices (${localProducts.length})`,
              },
              {
                id: 'settings' as const,
                icon: Settings,
                label: 'Storefront Settings',
              },
              {
                id: 'orders' as const,
                icon: ShoppingBag,
                label: `Customer Orders (${ordersList.length})`,
              },
              {
                id: 'messages' as const,
                icon: Mail,
                label: `Contact Messages (${messagesList.length})`,
              },
              {
                id: 'consultations' as const,
                icon: Calendar,
                label: `Hakeem Consults (${consultsList.length})`,
              },
            ]
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'text-white shadow-xs'
                    : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="backend-active-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[#064E2B] z-0"
                  />
                )}
                <Icon className="w-4 h-4 text-[#E5C143] relative z-10" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: PRODUCTS & PRICES MANAGEMENT */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            {/* Toolbar */}
            <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 flex-1">
                <div className="relative min-w-[200px] flex-1">
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search product name..."
                    className="w-full h-10 pl-9 pr-3 rounded-lg border border-stone-300 text-xs text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-[#064E2B]"
                  />
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>

                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value as HealthCategoryId)}
                  className="h-10 px-3 rounded-lg border border-stone-300 text-xs text-stone-800 bg-white focus:outline-none focus:border-[#064E2B]"
                >
                  <option value="all">All Categories</option>
                  {HEALTH_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="px-3.5 py-2.5 rounded-lg bg-[#064E2B] hover:bg-[#054424] text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Naya Product Shamil Karein</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveAllProducts}
                  className="px-4 py-2.5 rounded-lg bg-[#E5C143] hover:bg-[#D4AF31] text-[#112A1B] text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save Tabdali</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Kya aap factory catalog reset karna chahte hain?')) {
                      onResetFactoryProducts();
                      setLocalProducts(products);
                      setSaveSuccessMsg('Catalog factory defaults par reset ho gaya.');
                    }
                  }}
                  title="Reset to factory catalog"
                  className="p-2.5 rounded-lg border border-stone-300 hover:bg-stone-100 text-stone-600 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Products List Table */}
            <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-stone-50 border-b border-stone-200 text-stone-600 uppercase font-bold text-[11px]">
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Price (Rs.)</th>
                      <th className="py-3 px-4">Original (Rs.)</th>
                      <th className="py-3 px-4">Badge</th>
                      <th className="py-3 px-4">Pack Size</th>
                      <th className="py-3 px-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-stone-50/60 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5 min-w-[220px]">
                            <img
                              src={p.image}
                              alt={p.name}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-lg object-contain bg-[#F6F6F6] p-0.5 border border-stone-200 shrink-0"
                            />
                            <input
                              type="text"
                              value={p.name}
                              onChange={(e) =>
                                handleProductChange(p.id, 'name', e.target.value)
                              }
                              className="w-full font-bold text-stone-900 border border-transparent hover:border-stone-300 focus:border-[#064E2B] rounded px-1.5 py-1 text-xs"
                            />
                          </div>
                        </td>

                        <td className="py-3 px-4 min-w-[150px]">
                          <select
                            value={p.category}
                            onChange={(e) =>
                              handleProductChange(
                                p.id,
                                'category',
                                e.target.value as Exclude<HealthCategoryId, 'all'>
                              )
                            }
                            className="w-full px-2 py-1 rounded border border-stone-200 bg-white text-xs text-stone-700"
                          >
                            {HEALTH_CATEGORIES.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="py-3 px-4 w-28">
                          <input
                            type="number"
                            min="0"
                            step="10"
                            value={p.price}
                            onChange={(e) =>
                              handleProductChange(
                                p.id,
                                'price',
                                Math.max(0, Number(e.target.value) || 0)
                              )
                            }
                            className="w-full font-extrabold text-[#064E2B] border border-stone-300 focus:border-[#064E2B] rounded px-2 py-1 text-xs tabular-nums"
                          />
                        </td>

                        <td className="py-3 px-4 w-28">
                          <input
                            type="number"
                            min="0"
                            step="10"
                            value={p.originalPrice ?? p.price}
                            onChange={(e) =>
                              handleProductChange(
                                p.id,
                                'originalPrice',
                                Math.max(0, Number(e.target.value) || 0)
                              )
                            }
                            className="w-full text-stone-500 border border-stone-200 focus:border-[#064E2B] rounded px-2 py-1 text-xs tabular-nums"
                          />
                        </td>

                        <td className="py-3 px-4 w-28">
                          <input
                            type="text"
                            value={p.discountBadge || ''}
                            placeholder="-25% OFF"
                            onChange={(e) =>
                              handleProductChange(p.id, 'discountBadge', e.target.value)
                            }
                            className="w-full text-xs border border-stone-200 focus:border-[#064E2B] rounded px-2 py-1 font-semibold text-red-600"
                          />
                        </td>

                        <td className="py-3 px-4 w-32">
                          <input
                            type="text"
                            value={p.weight}
                            onChange={(e) =>
                              handleProductChange(p.id, 'weight', e.target.value)
                            }
                            className="w-full text-xs border border-stone-200 focus:border-[#064E2B] rounded px-2 py-1 text-stone-600"
                          />
                        </td>

                        <td className="py-3 px-4 text-center w-16">
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.id, p.name)}
                            title="Delete Product"
                            className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredProducts.length === 0 && (
                <div className="py-12 text-center text-xs text-stone-500">
                  Koi product nahi mila. Search ya filter tabdeel karein.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: STOREFRONT SETTINGS */}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-xs max-w-2xl space-y-5">
            <div>
              <h2 className="text-base font-bold text-stone-900">Storefront Live Settings</h2>
              <p className="text-xs text-stone-500">
                Top announcement strip aur WhatsApp number yahan se tabdeel karein.
              </p>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Announcement Bar Strip Text (Top Green Bar)
                </label>
                <input
                  type="text"
                  required
                  value={settingsDraft.announcementText}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, announcementText: e.target.value })
                  }
                  className="w-full h-10 px-3.5 rounded-lg border border-stone-300 text-xs text-stone-900 focus:outline-none focus:border-[#064E2B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Official WhatsApp Contact / Order Desk
                </label>
                <input
                  type="text"
                  required
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                  }
                  placeholder="+92 300 4829104"
                  className="w-full h-10 px-3.5 rounded-lg border border-stone-300 text-xs text-stone-900 focus:outline-none focus:border-[#064E2B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Brand Tagline
                </label>
                <input
                  type="text"
                  required
                  value={settingsDraft.brandTagline}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, brandTagline: e.target.value })
                  }
                  className="w-full h-10 px-3.5 rounded-lg border border-stone-300 text-xs text-stone-900 focus:outline-none focus:border-[#064E2B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Free Nationwide Delivery Threshold (Rs.)
                </label>
                <input
                  type="number"
                  min="0"
                  step="100"
                  required
                  value={settingsDraft.freeDeliveryThreshold}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      freeDeliveryThreshold: Number(e.target.value) || 2000,
                    })
                  }
                  className="w-full h-10 px-3.5 rounded-lg border border-stone-300 text-xs text-stone-900 focus:outline-none focus:border-[#064E2B]"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-[#064E2B] hover:bg-[#054424] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Save Settings
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: CUSTOMER ORDERS */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-stone-200 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-stone-900">Cash on Delivery Orders</h2>
                <p className="text-xs text-stone-500">
                  Customers ki janib se place kiye gaye orders ka record.
                </p>
              </div>
            </div>

            {ordersList.length === 0 ? (
              <div className="py-14 text-center space-y-2 text-stone-500 text-xs">
                <ShoppingBag className="w-8 h-8 mx-auto text-stone-300" />
                <p>Abhi tak koi order darj nahi hua.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-stone-50 border-b border-stone-200 font-bold text-stone-600 uppercase text-[11px]">
                      <th className="py-3 px-4">Order ID</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">City / Address</th>
                      <th className="py-3 px-4">Items Summary</th>
                      <th className="py-3 px-4">Total</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {ordersList.map((ord) => (
                      <tr key={ord.orderId} className="hover:bg-stone-50/50">
                        <td className="py-3 px-4 font-mono font-bold text-stone-900 whitespace-nowrap">
                          {ord.orderId}
                        </td>
                        <td className="py-3 px-4 min-w-[160px]">
                          <p className="font-bold text-stone-900">{ord.customerName}</p>
                          <p className="text-stone-500">{ord.phone}</p>
                          {ord.customerEmail && (
                            <p className="text-[11px] text-[#064E2B] truncate max-w-[180px]">
                              {ord.customerEmail}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-4 min-w-[160px]">
                          <p className="font-semibold text-stone-800">{ord.city}</p>
                          <p className="text-stone-500 line-clamp-1">{ord.address}</p>
                        </td>
                        <td className="py-3 px-4 max-w-[240px]">
                          <p className="text-stone-700 line-clamp-2">{ord.itemsSummary}</p>
                        </td>
                        <td className="py-3 px-4 font-bold text-[#064E2B] whitespace-nowrap">
                          Rs. {ord.totalAmount.toLocaleString()}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={ord.status}
                            onChange={(e) =>
                              handleUpdateOrderStatus(
                                ord.orderId,
                                e.target.value as AdminOrderEntry['status']
                              )
                            }
                            className={`px-2 py-1 rounded text-xs font-bold border ${
                              ord.status === 'confirmed'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                                : ord.status === 'dispatched'
                                ? 'bg-blue-50 text-blue-700 border-blue-300'
                                : ord.status === 'cancelled'
                                ? 'bg-red-50 text-red-700 border-red-300'
                                : 'bg-amber-50 text-amber-800 border-amber-300'
                            }`}
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="dispatched">Dispatched</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="inline-flex items-center gap-1.5">
                            {ord.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateOrderStatus(ord.orderId, 'confirmed')}
                                className="px-2 py-1 rounded bg-[#064E2B] hover:bg-[#054424] text-white text-[10px] font-bold cursor-pointer whitespace-nowrap"
                              >
                                Accept Order
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteOrder(ord.orderId)}
                              className="p-1 rounded text-stone-400 hover:text-red-600 cursor-pointer"
                              title="Delete Order"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: CONTACT MESSAGES */}
        {activeTab === 'messages' && (
          <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-stone-200 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-stone-900">Contact Us Messages</h2>
                <p className="text-xs text-stone-500">
                  Customers ki janib se contact form se bheyje gaye messages.
                </p>
              </div>
            </div>

            {messagesList.length === 0 ? (
              <div className="py-14 text-center space-y-2 text-stone-500 text-xs">
                <Mail className="w-8 h-8 mx-auto text-stone-300" />
                <p>Abhi tak koi message receive nahi hua.</p>
              </div>
            ) : (
              <div className="divide-y divide-stone-100">
                {messagesList.map((msg) => (
                  <div key={msg.id} className="p-4 hover:bg-stone-50/50 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#064E2B] bg-[#DCEEE1] px-2 py-0.5 rounded">
                          #{msg.id}
                        </span>
                        <span className="font-bold text-sm text-stone-900">{msg.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-stone-400">
                          {new Date(msg.createdAt).toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateMessageStatus(
                              msg.id,
                              msg.status === 'new' ? 'resolved' : 'new'
                            )
                          }
                          className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                            msg.status === 'resolved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {msg.status === 'resolved' ? 'Resolved' : 'Mark Resolved'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(msg.id)}
                          className="p-1 text-stone-400 hover:text-red-600"
                          title="Delete message"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-stone-700 bg-stone-50 p-3 rounded-lg border border-stone-200 leading-relaxed">
                      {msg.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: HAKEEM CONSULTATIONS */}
        {activeTab === 'consultations' && (
          <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-stone-200">
              <h2 className="text-base font-bold text-stone-900">Hakeem Remedy Sessions</h2>
              <p className="text-xs text-stone-500">
                Mareezon ki book kiye gaye consultation slots.
              </p>
            </div>

            {consultsList.length === 0 ? (
              <div className="py-14 text-center space-y-2 text-stone-500 text-xs">
                <Calendar className="w-8 h-8 mx-auto text-stone-300" />
                <p>Abhi tak koi consultation session book nahi hua.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-stone-50 border-b border-stone-200 font-bold text-stone-600 uppercase text-[11px]">
                      <th className="py-3 px-4">Patient Name</th>
                      <th className="py-3 px-4">Phone / WhatsApp</th>
                      <th className="py-3 px-4">Health Concern</th>
                      <th className="py-3 px-4">Preferred Slot</th>
                      <th className="py-3 px-4">Symptoms / Notes</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {consultsList.map((c) => (
                      <tr key={c.consultId} className="hover:bg-stone-50/50">
                        <td className="py-3 px-4 font-bold text-stone-900">{c.patientName}</td>
                        <td className="py-3 px-4 font-mono text-stone-700">{c.phone}</td>
                        <td className="py-3 px-4 font-semibold text-[#064E2B]">{c.concern}</td>
                        <td className="py-3 px-4 text-stone-600">{c.slot}</td>
                        <td className="py-3 px-4 max-w-[200px] text-stone-600">
                          {c.notes || '-'}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={c.status}
                            onChange={(e) =>
                              handleUpdateConsultStatus(
                                c.consultId,
                                e.target.value as AdminConsultEntry['status']
                              )
                            }
                            className={`px-2 py-1 rounded text-xs font-bold border ${
                              c.status === 'completed'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                                : c.status === 'cancelled'
                                ? 'bg-red-50 text-red-700 border-red-300'
                                : 'bg-amber-50 text-amber-800 border-amber-300'
                            }`}
                          >
                            <option value="scheduled">Scheduled</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* MODAL: ADD NEW PRODUCT */}
        <AnimatePresence>
          {showAddModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 10 }}
                transition={{ duration: 0.2, ease: EASE_PRO }}
                className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden"
              >
              <div className="px-6 py-4 bg-[#064E2B] text-white flex items-center justify-between">
                <h3 className="text-base font-bold">Naya Herbal Product Shamil Karein</h3>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="p-1 hover:bg-white/10 rounded cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleAddProduct} className="p-6 space-y-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Product Ka Naam
                  </label>
                  <input
                    type="text"
                    required
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    placeholder="e.g. Majoon-e-Khas Shahi"
                    className="w-full h-10 px-3 rounded-lg border border-stone-300 text-xs focus:outline-none focus:border-[#064E2B]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">Category</label>
                    <select
                      value={newProduct.category}
                      onChange={(e) =>
                        setNewProduct({
                          ...newProduct,
                          category: e.target.value as Exclude<HealthCategoryId, 'all'>,
                        })
                      }
                      className="w-full h-10 px-2.5 rounded-lg border border-stone-300 bg-white"
                    >
                      {HEALTH_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">Section</label>
                    <select
                      value={newProduct.section}
                      onChange={(e) =>
                        setNewProduct({
                          ...newProduct,
                          section: e.target.value as ProductItem['section'],
                        })
                      }
                      className="w-full h-10 px-2.5 rounded-lg border border-stone-300 bg-white"
                    >
                      <option value="bestseller">Bestseller</option>
                      <option value="bundle">Bundle Deal</option>
                      <option value="superdeal">SuperDeal</option>
                      <option value="bulk">Bulk Saver Herb</option>
                      <option value="refill">Monthly Refill</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">
                      Sale Price (Rs.)
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={newProduct.price}
                      onChange={(e) =>
                        setNewProduct({ ...newProduct, price: Number(e.target.value) || 0 })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-stone-300"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">
                      Original Price (Rs.)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={newProduct.originalPrice}
                      onChange={(e) =>
                        setNewProduct({
                          ...newProduct,
                          originalPrice: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-stone-300"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">Badge</label>
                    <input
                      type="text"
                      value={newProduct.discountBadge}
                      onChange={(e) =>
                        setNewProduct({ ...newProduct, discountBadge: e.target.value })
                      }
                      placeholder="-25% OFF"
                      className="w-full h-10 px-3 rounded-lg border border-stone-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Weight / Pack Size
                  </label>
                  <input
                    type="text"
                    value={newProduct.weight}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, weight: e.target.value })
                    }
                    placeholder="e.g. 50 Tablets or 250g Jar"
                    className="w-full h-10 px-3 rounded-lg border border-stone-300"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={newProduct.description}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, description: e.target.value })
                    }
                    className="w-full p-2.5 rounded-lg border border-stone-300"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 py-2.5 rounded-lg border border-stone-200 text-stone-600 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-lg bg-[#064E2B] text-white font-bold"
                  >
                    Product Save Karein
                  </button>
                </div>
              </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
  );




  if (isModal) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.22, ease: EASE_PRO }}
          className="w-full max-w-6xl max-h-[92vh] overflow-y-auto bg-[#F8F7F4] rounded-2xl border border-stone-200 shadow-2xl p-4 sm:p-6"
        >
          {dashboardInner}
        </motion.div>
      </motion.div>
    );
  }

  return (
    <section className="bg-[#F8F7F4] min-h-screen py-8 border-b border-stone-200">
      {dashboardInner}
    </section>
  );
}


