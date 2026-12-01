import {
  HEALTH_CATEGORIES,
  HealthCategoryId,
  getCategoryTargetId,
} from '../../data/catalog';

interface HealthCategoriesSectionProps {
  selectedCategory: HealthCategoryId;
  highlightedTargetId: string | null;
  onSelectCategory: (catId: Exclude<HealthCategoryId, 'all'>) => void;
  onOpenSeparatePage?: () => void;
  isStandalone?: boolean;
}

export function HealthCategoriesSection({
  selectedCategory,
  highlightedTargetId,
  onSelectCategory,
  onOpenSeparatePage,
  isStandalone = false,
}: HealthCategoriesSectionProps) {
  return (
    <section
      id="categories-section"
      className={`bg-white py-8 sm:py-10 scroll-mt-40 transition-all ${
        highlightedTargetId === 'categories-section' ? 'ring-4 ring-[#E5C143] ring-inset' : ''
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center relative mb-7">
          <h2 className="text-xl sm:text-2xl font-bold text-center text-[#16241B]">
            Shop by Health Category
          </h2>
          {!isStandalone && onOpenSeparatePage && (
            <button
              type="button"
              onClick={onOpenSeparatePage}
              className="hidden sm:inline-flex items-center text-xs font-bold text-[#064E2B] hover:underline underline-offset-4 absolute right-0 cursor-pointer"
            >
              Open Page &rarr;
            </button>
          )}
        </div>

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
                onClick={() => onSelectCategory(cat.id)}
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
  );
}
