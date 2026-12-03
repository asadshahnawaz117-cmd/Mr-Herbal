import { AnimatePresence, motion } from 'motion/react';
import { Star } from 'lucide-react';
import { ProductItem, HealthCategoryId, HEALTH_CATEGORIES } from '../../data/catalog';
import { EASE_PRO, RevealBlock } from '../MotionPrimitives';

interface BestsellersSectionProps {
  products: ProductItem[];
  selectedCategory: HealthCategoryId;
  highlightedTargetId: string | null;
  onSelectCategory: (cat: HealthCategoryId) => void;
  onSelectProduct: (product: ProductItem) => void;
  onAddToCart: (product: ProductItem, qty?: number) => void;
  onResetFilters: () => void;
  showCategoryFilterBar?: boolean;
}

export function BestsellersSection({
  products,
  selectedCategory,
  highlightedTargetId,
  onSelectCategory,
  onSelectProduct,
  onAddToCart,
  onResetFilters,
  showCategoryFilterBar = false,
}: BestsellersSectionProps) {
  return (
    <section
      id="bestsellers-section"
      className={`bg-white py-9 sm:py-11 scroll-mt-40 transition-all ${
        highlightedTargetId === 'bestsellers-section' ? 'ring-4 ring-[#E5C143] ring-inset' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col items-center mb-6 gap-2">
          <h2 className="text-xl sm:text-2xl font-bold text-center text-[#16241B]">
            Bestselling Herbal Products &amp; Flash Offers
          </h2>

          {showCategoryFilterBar && (
            <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className={`relative px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'text-white'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                {selectedCategory === 'all' && (
                  <motion.span
                    layoutId="bestsellers-category-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#064E2B] z-0"
                  />
                )}
                <span className="relative z-10">All Remedies</span>
              </button>
              {HEALTH_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className={`relative px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'text-white'
                        : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="bestsellers-category-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#064E2B] z-0"
                      />
                    )}
                    <span className="relative z-10">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {selectedCategory !== 'all' && (
            <div className="flex items-center gap-2 text-xs text-stone-600">
              <span>
                Showing <strong className="text-[#064E2B]">{selectedCategory}</strong> ({products.length})
              </span>
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className="px-2.5 py-0.5 rounded bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold cursor-pointer"
              >
                Show All
              </button>
            </div>
          )}
        </RevealBlock>

        {products.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: EASE_PRO }}
            className="py-12 text-center bg-stone-50 rounded-2xl border border-stone-200"
          >
            <p className="text-sm font-semibold text-stone-700">
              No herbal formulations matched your filter.
            </p>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={onResetFilters}
              className="mt-3 px-4 py-2 rounded-lg bg-[#064E2B] text-white text-xs font-semibold cursor-pointer"
            >
              Reset Filters
            </motion.button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
            <AnimatePresence mode="popLayout">
              {products.map((product, index) => {
                const targetId =
                  product.section === 'bestseller'
                    ? `search-target-prod-${product.id}`
                    : `search-target-filtered-${product.id}`;
                const isMatched = highlightedTargetId === targetId;
                return (
                  <motion.div
                    key={product.id}
                    id={targetId}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    viewport={{ once: true, amount: 0.08 }}
                    whileHover={{ y: -3 }}
                    transition={{
                      duration: 0.32,
                      delay: Math.min(index * 0.03, 0.24),
                      ease: EASE_PRO,
                    }}
                    className={`group bg-white rounded-xl border p-2.5 flex flex-col justify-between transition-shadow scroll-mt-44 ${
                      isMatched
                        ? 'border-[#E5C143] ring-4 ring-[#E5C143] shadow-xl scale-[1.03]'
                        : 'border-stone-200/90 hover:shadow-md'
                    }`}
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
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
                          className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-106"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-left w-full cursor-pointer"
                      >
                        <h3 className="text-xs sm:text-[13px] font-bold text-[#16241B] leading-snug line-clamp-2 min-h-[2.3em] hover:text-[#064E2B] transition-colors">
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

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      transition={{ duration: 0.12 }}
                      onClick={() => onAddToCart(product, 1)}
                      className="w-full py-2 rounded-lg bg-[#064E2B] hover:bg-[#054424] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Add to Cart
                    </motion.button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}
