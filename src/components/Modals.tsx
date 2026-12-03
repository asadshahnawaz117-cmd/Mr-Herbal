import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  ShoppingBag,
  Calendar,
  Clock,
  MessageCircle,
  Copy,
  Check,
  Leaf,
  Bell,
  BookOpen,
  Star,
} from 'lucide-react';
import {
  ProductItem,
  BasketPreset,
  UpcomingProduct,
  BLOG_ARTICLES,
} from '../data/catalog';
import { OrderRecord } from '../lib/db';

export interface CartEntry {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  meta?: string;
}

/* ---------------- 1. CART & COD CHECKOUT DRAWER ---------------- */
interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartEntry[];
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onOpenWhatsApp: () => void;
  isSignedIn?: boolean;
  savedOrders?: OrderRecord[];
  onSignIn?: () => void;
  onPlaceOrder?: (payload: {
    customerName: string;
    phone: string;
    city: string;
    address: string;
    itemsSummary: string;
    itemsCount: number;
    totalAmount: number;
  }) => Promise<string | null>;
}

export function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOpenWhatsApp,
  isSignedIn = false,
  savedOrders = [],
  onSignIn,
  onPlaceOrder,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    city: '',
    address: '',
  });
  const [orderId, setOrderId] = useState('');
  const [confirmedTotal, setConfirmedTotal] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = subtotal >= 2000 || subtotal === 0 ? 0 : 200;
  const total = subtotal + deliveryFee;

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const itemsSummary = items.map((i) => `${i.name} x${i.quantity}`).join(', ');
      const itemsCount = items.reduce((s, i) => s + i.quantity, 0);
      let finalOrderId = `KM-${Math.floor(1000 + Math.random() * 9000)}`;
      if (onPlaceOrder) {
        const persistedId = await onPlaceOrder({
          customerName: customer.name,
          phone: customer.phone,
          city: customer.city,
          address: customer.address,
          itemsSummary,
          itemsCount,
          totalAmount: total,
        });
        if (persistedId) {
          finalOrderId = persistedId;
        }
      }
      setOrderId(finalOrderId);
      setConfirmedTotal(total);
      setStep('confirmed');
      onClearCart();
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setStep('cart');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart"
        className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
      >
        <div className="px-5 py-4 bg-[#064E2B] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#E5C143]" />
            <h2 className="text-base font-bold">
              {step === 'cart' && `Your Herbal Cart (${items.reduce((s, i) => s + i.quantity, 0)})`}
              {step === 'checkout' && 'Cash on Delivery Checkout'}
              {step === 'confirmed' && 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close cart"
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {step === 'confirmed' ? (
            <div className="py-6 text-center space-y-4 animate-in fade-in zoom-in-95 duration-300">
              <div className="relative w-20 h-20 mx-auto">
                <div className="absolute inset-0 rounded-full bg-[#E5C143]/20 animate-ping" />
                <div className="relative w-20 h-20 rounded-full bg-[#064E2B] text-[#E5C143] flex items-center justify-center shadow-lg">
                  <CheckCircle2 className="w-10 h-10 animate-bounce" />
                </div>
              </div>

              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-[#DCEEE1] text-[#064E2B] text-xs font-extrabold uppercase tracking-wider mb-2">
                  Receipt &amp; Email Confirmation Sent
                </span>
                <p className="text-xs font-bold text-[#064E2B]">
                  Order #{orderId} Confirmed
                </p>
                <h3 className="text-xl font-bold text-stone-900 mt-0.5">
                  JazakAllah Khair, {customer.name || 'Valued Patient'}
                </h3>
                <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
                  A digital receipt and confirmation summary have been dispatched to your email (<span className="font-semibold text-[#064E2B]">asadshahnawaz117@gmail.com</span>).
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-left text-xs text-emerald-900 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-[#064E2B]">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                  <span>Karar Matab Order Acceptance Notice</span>
                </div>
                <p className="text-stone-700 leading-normal">
                  &ldquo;Aap ka order accept kar liya gaya hai! Qarare arq aur majoon tayyar ho rahe hain. Agar koi mazeed cheez ya hakeem ki guidance ki zaroorat ho toh batayega.&rdquo;
                </p>
              </div>

              <div className="bg-[#FAF4DF] border border-[#E5CE8B] rounded-xl p-4 text-left text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-stone-600">Payable on Delivery</span>
                  <span className="font-bold text-[#064E2B] tabular-nums">
                    Rs. {confirmedTotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-600">Contact / WhatsApp</span>
                  <span className="font-medium text-stone-800">{customer.phone}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-stone-600 shrink-0">Destination</span>
                  <span className="font-medium text-stone-800 text-right">
                    {customer.address}, {customer.city}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={resetAndClose}
                className="w-full py-3 rounded-xl bg-[#064E2B] hover:bg-[#054424] text-white font-bold text-sm shadow-md transition-all cursor-pointer"
              >
                Continue Browsing Remedies
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-14 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#FAF4DF] text-[#064E2B] flex items-center justify-center">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-stone-900">Your herbal basket is empty</h3>
              <p className="text-sm text-stone-500 max-w-xs mx-auto">
                Add bestselling formulations, Today&apos;s Deals, or build a custom 3-item herbal basket to save 30%.
              </p>
              <button
                type="button"
                onClick={resetAndClose}
                className="inline-flex px-5 py-2.5 rounded-lg bg-[#064E2B] text-white text-sm font-semibold hover:bg-[#054424] transition-colors"
              >
                Browse Herbal Store
              </button>

              {isSignedIn && savedOrders.length > 0 && (
                <div className="pt-6 text-left border-t border-stone-200 space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wide text-[#064E2B]">
                    Your Recent Orders
                  </p>
                  {savedOrders.slice(0, 3).map((ord) => (
                    <div
                      key={ord.orderId}
                      className="p-3 rounded-xl border border-stone-200 bg-stone-50 text-xs space-y-1"
                    >
                      <div className="flex justify-between font-bold text-stone-900">
                        <span>#{ord.orderId}</span>
                        <span className="text-[#064E2B] tabular-nums">
                          Rs. {ord.totalAmount.toLocaleString()}
                        </span>
                      </div>
                      <p className="text-stone-600 line-clamp-2">{ord.itemsSummary}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-3.5">
              {subtotal < 2000 && (
                <div className="px-3.5 py-2.5 rounded-lg bg-[#FAF4DF] border border-[#E5CE8B] text-xs text-stone-800">
                  Add <span className="font-bold text-[#064E2B] tabular-nums">Rs. {(2000 - subtotal).toLocaleString()}</span> more for{' '}
                  <span className="font-semibold">Free Nationwide Delivery</span>.
                </div>
              )}
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 p-3 rounded-xl border border-stone-200 bg-white items-center"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 object-contain rounded-lg bg-stone-50 border border-stone-100 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-bold text-stone-900 truncate">{item.name}</h4>
                    {item.meta && <p className="text-xs text-stone-500 truncate mt-0.5">{item.meta}</p>}
                    <p className="text-sm font-bold text-[#064E2B] mt-1 tabular-nums">
                      Rs. {(item.price * item.quantity).toLocaleString()}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="inline-flex items-center border border-stone-300 rounded-md">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="p-1 text-stone-600 hover:bg-stone-100"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-bold tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="p-1 text-stone-600 hover:bg-stone-100"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="p-1.5 text-stone-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <form id="cod-checkout-form" onSubmit={handleConfirmOrder} className="space-y-4">
              <div className="p-3.5 rounded-xl bg-[#DCEEE1]/50 border border-[#C5DFCD] text-xs text-[#064E2B] font-medium space-y-2">
                <p>Cash on Delivery (COD) — Pay only when your sealed herbal parcel arrives.</p>
                {!isSignedIn && onSignIn && (
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="text-xs font-bold underline underline-offset-2 text-[#064E2B] cursor-pointer"
                  >
                    Sign in with Google to save order history
                  </button>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Full Name</label>
                <input
                  required
                  type="text"
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                  placeholder="e.g. Tariq Mahmood"
                  className="w-full h-10 px-3 rounded-lg border border-stone-300 text-sm focus:outline-none focus:border-[#064E2B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Mobile / WhatsApp Number</label>
                <input
                  required
                  type="tel"
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  placeholder="03XX-XXXXXXX"
                  className="w-full h-10 px-3 rounded-lg border border-stone-300 text-sm focus:outline-none focus:border-[#064E2B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">City</label>
                <input
                  required
                  type="text"
                  value={customer.city}
                  onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                  placeholder="Lahore, Karachi, Islamabad..."
                  className="w-full h-10 px-3 rounded-lg border border-stone-300 text-sm focus:outline-none focus:border-[#064E2B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Complete Delivery Address</label>
                <textarea
                  required
                  rows={3}
                  value={customer.address}
                  onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                  placeholder="House, street, sector/block, landmark..."
                  className="w-full p-3 rounded-lg border border-stone-300 text-sm focus:outline-none focus:border-[#064E2B]"
                />
              </div>
            </form>
          )}
        </div>

        {items.length > 0 && step !== 'confirmed' && (
          <div className="p-5 border-t border-stone-200 bg-stone-50 space-y-3">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium">Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Delivery</span>
                <span className="tabular-nums font-medium">
                  {deliveryFee === 0 ? 'FREE' : `Rs. ${deliveryFee}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-stone-900 pt-1.5 border-t border-stone-200">
                <span>Total (COD)</span>
                <span className="text-[#064E2B] tabular-nums">Rs. {total.toLocaleString()}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <div className="grid grid-cols-1 gap-2.5">
                <div className="p-3 rounded-xl bg-[#FAF4DF] border border-[#E5CE8B] text-xs text-stone-800 space-y-1">
                  <p className="font-bold text-[#064E2B]">Aap order kis zariye karna chahte hain?</p>
                  <p className="text-stone-600">Aap direct WhatsApp par order bhej sakte hain ya Email / Cash on Delivery checkout chun sakte hain.</p>
                </div>
                <button
                  type="button"
                  onClick={onOpenWhatsApp}
                  className="w-full py-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Order via WhatsApp Desk</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full py-3 rounded-xl bg-[#064E2B] hover:bg-[#054424] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
                >
                  <span>Email &amp; Cash on Delivery (COD)</span>
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3 rounded-lg border border-stone-300 text-stone-700 font-semibold text-sm hover:bg-stone-100"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="cod-checkout-form"
                  className="flex-1 py-3 rounded-lg bg-[#064E2B] hover:bg-[#054424] text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  Confirm COD Order (Rs. {total.toLocaleString()})
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- 2. CUSTOM HERBAL BASKET BUILDER MODAL ---------------- */
interface CustomBasketModalProps {
  preset: BasketPreset | null;
  allProducts: ProductItem[];
  onClose: () => void;
  onAddBasketToCart: (basketName: string, selectedItems: ProductItem[], price: number, image: string) => void;
}

export function CustomBasketModal({
  preset,
  allProducts,
  onClose,
  onAddBasketToCart,
}: CustomBasketModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(
    preset ? preset.defaultProductIds : []
  );

  React.useEffect(() => {
    if (preset) {
      setSelectedIds(preset.defaultProductIds);
    }
  }, [preset]);

  if (!preset) return null;

  const requiredCount = preset.itemCount ?? 3;

  const toggleProduct = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else if (selectedIds.length < requiredCount) {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const selectedProducts = selectedIds
    .map((id) => allProducts.find((p) => p.id === id))
    .filter((p): p is ProductItem => Boolean(p));

  const retailSum = selectedProducts.reduce((sum, p) => sum + (p.originalPrice || p.price), 0);
  const discountedPrice =
    selectedProducts.length === requiredCount ? preset.price : Math.round(retailSum * 0.7);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Customize Herbal Basket"
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
      >
        <div className="px-6 py-4 bg-[#064E2B] text-white flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">{preset.title}</h3>
            <p className="text-xs text-[#E5C143]">
              Pick any {requiredCount} herbal formulations &amp; save 30%
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close basket customizer"
            className="p-1.5 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAF4DF] border border-[#E5CE8B]">
            <div>
              <p className="text-xs font-semibold text-stone-600">
                Selected:{' '}
                <span className="text-[#064E2B] font-bold tabular-nums">
                  {selectedIds.length} / {requiredCount} items
                </span>
              </p>
              <p className="text-xs text-stone-500 mt-0.5">
                {selectedIds.length < requiredCount
                  ? `Select ${requiredCount - selectedIds.length} more item(s) to unlock the Rs. ${preset.price.toLocaleString()} bundle price`
                  : '30% Basket Savings Unlocked!'}
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-stone-400 line-through mr-2 tabular-nums">
                Rs. {retailSum.toLocaleString()}
              </span>
              <span className="text-lg font-extrabold text-[#064E2B] tabular-nums">
                Rs. {discountedPrice.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {allProducts
              .filter((p) => p.section === 'bestseller' || p.section === 'superdeal' || p.section === 'refill')
              .map((product) => {
                const isSelected = selectedIds.includes(product.id);
                const disabled = !isSelected && selectedIds.length >= requiredCount;
                return (
                  <button
                    key={product.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => toggleProduct(product.id)}
                    className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                      isSelected
                        ? 'border-[#064E2B] bg-[#DCEEE1]/50 ring-1 ring-[#064E2B]'
                        : disabled
                        ? 'border-stone-200 bg-stone-50 opacity-50 cursor-not-allowed'
                        : 'border-stone-200 hover:border-[#064E2B]/50 bg-white cursor-pointer'
                    }`}
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 object-contain rounded bg-white border border-stone-100 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-stone-900 truncate">{product.name}</p>
                      <p className="text-[11px] text-stone-500">{product.category}</p>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-[#064E2B] text-white' : 'border border-stone-300 text-stone-400'
                      }`}
                    >
                      {isSelected ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                );
              })}
          </div>
        </div>

        <div className="px-6 py-4 bg-stone-50 border-t border-stone-200 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg border border-stone-300 text-sm font-semibold text-stone-700 hover:bg-stone-100"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={selectedIds.length !== requiredCount}
            onClick={() => {
              onAddBasketToCart(preset.title, selectedProducts, preset.price, preset.image);
              onClose();
            }}
            className="px-5 py-2.5 rounded-lg bg-[#064E2B] hover:bg-[#054424] disabled:bg-stone-300 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Add Custom Basket — Rs. {preset.price.toLocaleString()}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 3. PRODUCT DETAIL MODAL ---------------- */
interface ProductDetailModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onAddToCart: (product: ProductItem, qty: number) => void;
}

export function ProductDetailModal({ product, onClose, onAddToCart }: ProductDetailModalProps) {
  const [qty, setQty] = useState(1);

  React.useEffect(() => {
    setQty(1);
  }, [product]);

  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        className="w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="p-6 grid grid-cols-1 sm:grid-cols-5 gap-6 items-start">
          <div className="sm:col-span-2 bg-stone-50 rounded-xl border border-stone-200 p-4 flex items-center justify-center relative">
            {product.discountBadge && (
              <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-[#E02424] text-white text-[11px] font-bold">
                {product.discountBadge}
              </span>
            )}
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-36 h-36 object-contain"
            />
          </div>

          <div className="sm:col-span-3 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#064E2B] uppercase tracking-wide">
                  {product.category} · {product.weight}
                </p>
                <h3 className="text-lg font-bold text-stone-900 mt-0.5">{product.name}</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product details"
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-stone-600">
              <div className="flex items-center text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <span className="font-semibold text-stone-800 tabular-nums">{product.rating}</span>
              <span>({product.reviewsCount} verified reviews)</span>
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl font-extrabold text-[#064E2B] tabular-nums">
                Rs. {product.price.toLocaleString()}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-stone-400 line-through tabular-nums">
                  Rs. {product.originalPrice.toLocaleString()}
                </span>
              )}
            </div>

            <p className="text-sm text-stone-600 leading-relaxed">{product.description}</p>

            <div className="p-3 rounded-xl bg-[#FAF4DF]/70 border border-[#E5CE8B] space-y-1.5 text-xs">
              <p className="font-bold text-stone-800">Key Botanicals:</p>
              <p className="text-stone-700">{product.ingredients.join(' · ')}</p>
              <p className="font-bold text-stone-800 pt-1">Recommended Dosage:</p>
              <p className="text-stone-700">{product.dosage}</p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <div className="inline-flex items-center border border-stone-300 rounded-lg h-10">
                <button
                  type="button"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="px-3 h-full text-stone-600 hover:bg-stone-100"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-3 text-sm font-bold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty(qty + 1)}
                  className="px-3 h-full text-stone-600 hover:bg-stone-100"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, qty);
                  onClose();
                }}
                className="flex-1 h-10 rounded-lg bg-[#064E2B] hover:bg-[#054424] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 4. BOOK YOUR REMEDY SESSION MODAL ---------------- */
interface RemedySessionModalProps {
  open: boolean;
  onClose: () => void;
}

export function RemedySessionModal({ open, onClose }: RemedySessionModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    concern: 'Piles & Gut Care',
    slot: 'Evening (5:00 PM - 8:00 PM)',
    notes: '',
  });

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Book Your Remedy Session"
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-4 bg-[#064E2B] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Leaf className="w-5 h-5 text-[#E5C143]" />
            <h3 className="text-base font-bold">Book Your Remedy Session</h3>
          </div>
          <button type="button" onClick={handleClose} aria-label="Close consultation modal" className="p-1 hover:bg-white/10 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#DCEEE1] text-[#064E2B] flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h4 className="text-lg font-bold text-stone-900">Remedy Session Scheduled</h4>
            <p className="text-sm text-stone-600">
              Our senior Hakeem will call <span className="font-semibold text-stone-900">{form.phone}</span> during{' '}
              <span className="font-semibold text-stone-900">{form.slot}</span> regarding{' '}
              <span className="font-semibold text-[#064E2B]">{form.concern}</span>.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="w-full py-2.5 rounded-lg bg-[#064E2B] text-white text-sm font-semibold hover:bg-[#054424]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <p className="text-xs text-stone-600">
              Speak directly with a certified Unani Hakeem for a personalized Mizaj &amp; formulation plan.
            </p>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Patient Name</label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Enter full name"
                className="w-full h-10 px-3 rounded-lg border border-stone-300 text-sm focus:outline-none focus:border-[#064E2B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Phone / WhatsApp</label>
              <input
                required
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="03XX-XXXXXXX"
                className="w-full h-10 px-3 rounded-lg border border-stone-300 text-sm focus:outline-none focus:border-[#064E2B]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Health Concern
                </label>
                <select
                  value={form.concern}
                  onChange={(e) => setForm({ ...form, concern: e.target.value })}
                  className="w-full h-10 px-2.5 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:border-[#064E2B]"
                >
                  <option>Piles &amp; Gut Care</option>
                  <option>Joint &amp; Pain Relief</option>
                  <option>Men&apos;s Vitality</option>
                  <option>Immunity &amp; Stamina</option>
                  <option>Skin &amp; Blood Purification</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Preferred Slot
                </label>
                <select
                  value={form.slot}
                  onChange={(e) => setForm({ ...form, slot: e.target.value })}
                  className="w-full h-10 px-2.5 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:border-[#064E2B]"
                >
                  <option>Morning (10:00 AM - 1:00 PM)</option>
                  <option>Afternoon (2:00 PM - 5:00 PM)</option>
                  <option>Evening (5:00 PM - 8:00 PM)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Symptoms or Notes (Optional)</label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Briefly describe your symptoms..."
                className="w-full p-2.5 rounded-lg border border-stone-300 text-sm focus:outline-none focus:border-[#064E2B]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#064E2B] hover:bg-[#054424] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Confirm Remedy Session
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

/* ---------------- 5. WHATSAPP ORDER MODAL ---------------- */
interface WhatsAppOrderModalProps {
  open: boolean;
  onClose: () => void;
  items: CartEntry[];
}

export function WhatsAppOrderModal({ open, onClose, items }: WhatsAppOrderModalProps) {
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);

  if (!open) return null;

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const orderText =
    items.length > 0
      ? `Assalam-o-Alaikum Karar Matab,\nI would like to order:\n${items
          .map((i) => `- ${i.name} x${i.quantity} (Rs. ${(i.price * i.quantity).toLocaleString()})`)
          .join('\n')}\nTotal: Rs. ${subtotal.toLocaleString()} (Cash on Delivery)`
      : `Assalam-o-Alaikum Karar Matab,\nI would like to place a herbal remedy order and get guidance from your Hakeem.`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(orderText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Order on WhatsApp"
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-4 bg-[#16A34A] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            <h3 className="text-base font-bold">Order on WhatsApp</h3>
          </div>
          <button type="button" onClick={() => { setSent(false); onClose(); }} className="p-1 hover:bg-white/10 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {sent ? (
            <div className="text-center py-4 space-y-3">
              <CheckCircle2 className="w-11 h-11 text-[#16A34A] mx-auto" />
              <h4 className="text-base font-bold text-stone-900">WhatsApp Order Dispatched</h4>
              <p className="text-sm text-stone-600">
                Our Karar Matab Patient Desk (+92 300 4829104) has received your herbal order request and will confirm shortly.
              </p>
              <button
                type="button"
                onClick={() => { setSent(false); onClose(); }}
                className="w-full py-2.5 rounded-lg bg-[#064E2B] text-white text-sm font-semibold"
              >
                Close
              </button>
            </div>
          ) : (
            <>
              <div className="text-xs text-stone-600">
                Official Karar Matab WhatsApp Desk: <span className="font-bold text-stone-900">+92 300 4829104</span>
              </div>
              <pre className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-800 whitespace-pre-wrap font-sans leading-relaxed">
                {orderText}
              </pre>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-4 py-2.5 rounded-lg border border-stone-300 text-stone-700 text-xs font-semibold flex items-center gap-1.5 hover:bg-stone-100 cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied' : 'Copy Text'}
                </button>
                <button
                  type="button"
                  onClick={() => setSent(true)}
                  className="flex-1 py-2.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  Send Order Request
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- 6. UPCOMING FORMULATION MODAL ---------------- */
interface UpcomingModalProps {
  item: UpcomingProduct | null;
  onClose: () => void;
}

export function UpcomingModal({ item, onClose }: UpcomingModalProps) {
  const [contact, setContact] = useState('');
  const [notified, setNotified] = useState(false);

  React.useEffect(() => {
    setNotified(false);
    setContact('');
  }, [item]);

  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={item.name}
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 bg-[#064E2B] text-white flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-[#E5C143] uppercase tracking-wide">
              {item.expectedRelease}
            </span>
            <h3 className="text-base font-bold">{item.name}</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1 hover:bg-white/10 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex gap-4 items-center">
            <img
              src={item.image}
              alt={item.name}
              referrerPolicy="no-referrer"
              className="w-24 h-24 object-contain rounded-xl bg-stone-50 border border-stone-200 p-2 shrink-0"
            />
            <div>
              <p className="text-xs font-semibold text-[#064E2B]">{item.subtitle}</p>
              <p className="text-sm text-stone-600 mt-1 leading-relaxed">{item.benefits}</p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#FAF4DF] border border-[#E5CE8B] text-xs">
            <span className="font-bold text-stone-800">Core Ingredients: </span>
            <span className="text-stone-700">{item.ingredients.join(' · ')}</span>
          </div>

          {notified ? (
            <div className="p-3.5 rounded-xl bg-[#DCEEE1] text-[#064E2B] text-sm font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>You&apos;re on the early-access list! We will notify {contact}.</span>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setNotified(true);
              }}
              className="flex gap-2"
            >
              <input
                required
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Email or WhatsApp number..."
                className="flex-1 h-10 px-3 rounded-lg border border-stone-300 text-sm focus:outline-none focus:border-[#064E2B]"
              />
              <button
                type="submit"
                className="px-4 h-10 rounded-lg bg-[#064E2B] hover:bg-[#054424] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                Notify Me
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- 7. HIKMAT BLOG MODAL ---------------- */
export function BlogModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Karar Matab Hikmat Journal"
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
      >
        <div className="px-6 py-4 bg-[#064E2B] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#E5C143]" />
            <h3 className="text-base font-bold">Karar Matab Hikmat Journal</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1 hover:bg-white/10 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {BLOG_ARTICLES.map((article) => (
            <article key={article.id} className="p-4 rounded-xl border border-stone-200 bg-[#FAF4DF]/40 space-y-2">
              <div className="flex items-center gap-2 text-xs text-stone-500">
                <span className="font-semibold text-[#064E2B]">{article.category}</span>
                <span>·</span>
                <span>{article.readTime}</span>
              </div>
              <h4 className="text-base font-bold text-stone-900">{article.title}</h4>
              <p className="text-sm text-stone-600">{article.excerpt}</p>
              <ul className="space-y-1 pt-1">
                {article.points.map((pt, idx) => (
                  <li key={idx} className="text-xs text-stone-700 flex items-start gap-2">
                    <span className="text-[#064E2B] font-bold">•</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
