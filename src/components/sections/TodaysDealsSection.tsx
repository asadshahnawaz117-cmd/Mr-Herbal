import { motion } from 'motion/react';
import { ChevronRight, Star } from 'lucide-react';
import { ProductItem } from '../../data/catalog';
import { EASE_PRO, RevealBlock, VIEWPORT_ONCE } from '../MotionPrimitives';

interface TodaysDealsSectionProps {
  bundleProducts: ProductItem[];
  superDealProducts: ProductItem[];
  highlightedTargetId: string | null;
  onSelectProduct: (product: ProductItem) => void;
  onAddToCart: (product: ProductItem, qty?: number) => void;
  onGoToBaskets: () => void;
  onGoToBestsellers: () => void;
  viewMode?: 'both' | 'bundle-only' | 'super-only';
  onOpenBundlePage?: () => void;
  onOpenSuperPage?: () => void;
}

export function TodaysDealsSection({
  bundleProducts,
  superDealProducts,
  highlightedTargetId,
  onSelectProduct,
  onAddToCart,
  onGoToBaskets,
  onGoToBestsellers,
  viewMode = 'both',
  onOpenBundlePage,
  onOpenSuperPage,
}: TodaysDealsSectionProps) {
  const showBundles = viewMode === 'both' || viewMode === 'bundle-only';
  const showSupers = viewMode === 'both' || viewMode === 'super-only';

  return (
    <section
      id="todays-deals"
      className={`bg-[#FAF4DF] py-8 sm:py-10 scroll-mt-40 transition-all ${
        highlightedTargetId === 'todays-deals' ? 'ring-4 ring-[#064E2B] ring-inset' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex items-center justify-center gap-4 mb-6">
          <motion.span
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.5, ease: EASE_PRO }}
            className="hidden sm:block h-[1.5px] w-36 bg-[#E5C143] origin-right"
          />
          <h2 className="text-xl sm:text-2xl font-bold text-center text-[#16241B] whitespace-nowrap">
            {viewMode === 'bundle-only'
              ? 'Bundle Deals'
              : viewMode === 'super-only'
              ? 'SuperDeals'
              : "Today's Deals"}
          </h2>
          <motion.span
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.5, ease: EASE_PRO }}
            className="hidden sm:block h-[1.5px] w-36 bg-[#E5C143] origin-left"
          />
        </RevealBlock>

        <div
          className={`grid grid-cols-1 gap-5 sm:gap-6 ${
            viewMode === 'both' ? 'lg:grid-cols-2' : 'max-w-3xl mx-auto'
          }`}
        >
          {showBundles && (
            <RevealBlock
              delay={0.04}
              className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-3 mb-4">
                <button
                  type="button"
                  onClick={onOpenBundlePage}
                  className="text-lg sm:text-xl font-bold text-[#16241B] hover:text-[#064E2B] text-left transition-colors cursor-pointer"
                >
                  Bundle Deals
                </button>
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.15, ease: EASE_PRO }}
                  onClick={onGoToBaskets}
                  className="px-3.5 py-1 rounded-full bg-[#F6CA3D] hover:bg-[#E5C143] text-[#16241B] text-xs font-bold whitespace-nowrap inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <span>Pick Any 3 from Rs. 1,499</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </motion.button>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {bundleProducts.map((bundle) => {
                  const targetId = `search-target-prod-${bundle.id}`;
                  const isMatched = highlightedTargetId === targetId;
                  return (
                    <motion.div
                      key={bundle.id}
                      id={targetId}
                      whileHover={{ y: -3 }}
                      transition={{ duration: 0.18, ease: EASE_PRO }}
                      className={`group flex flex-col items-start text-left scroll-mt-44 rounded-xl p-1 transition-shadow ${
                        isMatched ? 'ring-4 ring-[#E5C143] bg-[#FAF4DF]/60 shadow-lg scale-[1.02]' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectProduct(bundle)}
                        className="w-full aspect-[16/10] rounded-xl bg-[#F5F5F5] overflow-hidden flex items-center justify-center hover:ring-1 hover:ring-[#064E2B]/40 transition-all cursor-pointer"
                      >
                        <img
                          src={bundle.image}
                          alt={bundle.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-200"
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
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onAddToCart(bundle, 1)}
                        className="mt-0.5 text-sm sm:text-base font-extrabold text-[#16241B] hover:text-[#064E2B] tabular-nums cursor-pointer"
                        title="Click to add bundle to cart"
                      >
                        PKR {bundle.price.toLocaleString()}
                      </motion.button>
                    </motion.div>
                  );
                })}
              </div>
            </RevealBlock>
          )}

          {showSupers && (
            <RevealBlock
              delay={0.09}
              className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-3 mb-4">
                <button
                  type="button"
                  onClick={onOpenSuperPage}
                  className="text-lg sm:text-xl font-bold text-[#16241B] hover:text-[#064E2B] text-left transition-colors cursor-pointer"
                >
                  SuperDeals
                </button>
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.15, ease: EASE_PRO }}
                  onClick={onGoToBestsellers}
                  className="px-3.5 py-1 rounded-full bg-[#E02424] hover:bg-[#C81E1E] text-white text-xs font-bold whitespace-nowrap inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <span>Up to 50% off</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </motion.button>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {superDealProducts.map((deal) => {
                  const targetId = `search-target-prod-${deal.id}`;
                  const isMatched = highlightedTargetId === targetId;
                  return (
                    <motion.div
                      key={deal.id}
                      id={targetId}
                      whileHover={{ y: -3 }}
                      transition={{ duration: 0.18, ease: EASE_PRO }}
                      className={`group flex flex-col items-start text-left scroll-mt-44 rounded-xl p-1 transition-shadow ${
                        isMatched ? 'ring-4 ring-[#E5C143] bg-[#FAF4DF]/60 shadow-lg scale-[1.02]' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectProduct(deal)}
                        className="w-full aspect-[16/10] rounded-xl bg-[#F5F5F5] overflow-hidden flex items-center justify-center hover:ring-1 hover:ring-[#064E2B]/40 transition-all cursor-pointer"
                      >
                        <img
                          src={deal.image}
                          alt={deal.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-200"
                        />
                      </button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onAddToCart(deal, 1)}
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
                      </motion.button>
                    </motion.div>
                  );
                })}
              </div>
            </RevealBlock>
          )}
        </div>
      </div>
    </section>
  );
}
