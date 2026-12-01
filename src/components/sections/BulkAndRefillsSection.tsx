import { ShieldCheck, Sprout, Truck, Headset } from 'lucide-react';
import { ProductItem } from '../../data/catalog';

interface BulkAndRefillsSectionProps {
  bulkProducts: ProductItem[];
  refillProducts: ProductItem[];
  highlightedTargetId: string | null;
  onSelectProduct: (product: ProductItem) => void;
  viewMode?: 'both' | 'bulk-only' | 'refill-only';
  onOpenBulkPage?: () => void;
  onOpenRefillPage?: () => void;
}

export function BulkAndRefillsSection({
  bulkProducts,
  refillProducts,
  highlightedTargetId,
  onSelectProduct,
  viewMode = 'both',
  onOpenBulkPage,
  onOpenRefillPage,
}: BulkAndRefillsSectionProps) {
  const showBulk = viewMode === 'both' || viewMode === 'bulk-only';
  const showRefills = viewMode === 'both' || viewMode === 'refill-only';

  return (
    <section className="bg-[#0C3B23] py-7 sm:py-9 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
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

        <div
          className={`grid grid-cols-1 gap-5 sm:gap-6 text-[#16241B] ${
            viewMode === 'both' ? 'lg:grid-cols-2' : 'max-w-3xl mx-auto'
          }`}
        >
          {showBulk && (
            <div
              id="bulk-herbs-hub"
              className={`bg-white rounded-2xl p-4 sm:p-5 shadow-md scroll-mt-40 transition-all ${
                highlightedTargetId === 'bulk-herbs-hub' ? 'ring-4 ring-[#E5C143]' : ''
              }`}
            >
              <div className="mb-3.5 flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-[#0C3B23]">
                    Bulk Saver Herbs Hub
                  </h3>
                  <div className="w-14 h-1 rounded-full bg-[#68B030] mt-1" />
                </div>
                {viewMode === 'both' && onOpenBulkPage && (
                  <button
                    type="button"
                    onClick={onOpenBulkPage}
                    className="text-xs font-bold text-[#064E2B] hover:underline underline-offset-4 cursor-pointer shrink-0"
                  >
                    Open Page &rarr;
                  </button>
                )}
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
                      onClick={() => onSelectProduct(pack)}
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
          )}

          {showRefills && (
            <div
              id="monthly-refills"
              className={`bg-white rounded-2xl p-4 sm:p-5 shadow-md scroll-mt-40 transition-all ${
                highlightedTargetId === 'monthly-refills' ? 'ring-4 ring-[#E5C143]' : ''
              }`}
            >
              <div className="mb-3.5 flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-[#0C3B23]">
                    Buy Again / Monthly Refills
                  </h3>
                  <div className="w-14 h-1 rounded-full bg-[#68B030] mt-1" />
                </div>
                {viewMode === 'both' && onOpenRefillPage && (
                  <button
                    type="button"
                    onClick={onOpenRefillPage}
                    className="text-xs font-bold text-[#064E2B] hover:underline underline-offset-4 cursor-pointer shrink-0"
                  >
                    Open Page &rarr;
                  </button>
                )}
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
                      onClick={() => onSelectProduct(item)}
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
          )}
        </div>
      </div>
    </section>
  );
}
