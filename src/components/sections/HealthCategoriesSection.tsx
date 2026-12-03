import { motion } from 'motion/react';
import {
  HEALTH_CATEGORIES,
  HealthCategoryId,
  getCategoryTargetId,
} from '../../data/catalog';
import { EASE_PRO, RevealBlock, StaggerGrid, StaggerItem } from '../MotionPrimitives';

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
        <RevealBlock className="flex items-center justify-center relative mb-7">
          <h2 className="text-xl sm:text-2xl font-bold text-center text-[#16241B]">
            Shop by Health Category
          </h2>
          {!isStandalone && onOpenSeparatePage && (
            <motion.button
              type="button"
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.15, ease: EASE_PRO }}
              onClick={onOpenSeparatePage}
              className="hidden sm:inline-flex items-center text-xs font-bold text-[#064E2B] hover:underline underline-offset-4 absolute right-0 cursor-pointer"
            >
              Open Page &rarr;
            </motion.button>
          )}
        </RevealBlock>

        <StaggerGrid className="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-5">
          {HEALTH_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const targetId = getCategoryTargetId(cat.id);
            const isSearchHighlighted = highlightedTargetId === targetId;
            return (
              <StaggerItem key={cat.id}>
                <motion.button
                  id={targetId}
                  type="button"
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.18, ease: EASE_PRO }}
                  onClick={() => onSelectCategory(cat.id)}
                  className={`w-full group flex flex-col items-center gap-2.5 focus:outline-none cursor-pointer scroll-mt-44 rounded-xl p-1.5 transition-shadow ${
                    isSearchHighlighted ? 'ring-4 ring-[#E5C143] bg-[#FAF4DF]/60 shadow-lg scale-105' : ''
                  }`}
                >
                  <div
                    className={`w-18 h-18 sm:w-20 sm:h-20 rounded-full overflow-hidden flex items-center justify-center transition-all ${
                      isSelected
                        ? 'ring-2 ring-[#064E2B] scale-105 shadow-md'
                        : 'group-hover:shadow-sm'
                    }`}
                  >
                    <img
                      src={cat.image}
                      alt={cat.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain rounded-full transition-transform duration-200 group-hover:scale-108"
                    />
                  </div>
                  <span
                    className={`text-xs sm:text-[13px] font-semibold text-center leading-tight transition-colors ${
                      isSelected ? 'text-[#064E2B] underline underline-offset-4' : 'text-[#16241B]'
                    }`}
                  >
                    {cat.label}
                  </span>
                </motion.button>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
