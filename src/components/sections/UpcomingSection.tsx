import { motion } from 'motion/react';
import { UPCOMING_PRODUCTS, UpcomingProduct } from '../../data/catalog';
import { EASE_PRO, RevealBlock, StaggerGrid, StaggerItem } from '../MotionPrimitives';

interface UpcomingSectionProps {
  highlightedTargetId: string | null;
  onSelectUpcoming: (item: UpcomingProduct) => void;
}

export function UpcomingSection({
  highlightedTargetId,
  onSelectUpcoming,
}: UpcomingSectionProps) {
  return (
    <section
      id="upcoming-section"
      className={`bg-[#EFE1B4] py-9 sm:py-10 scroll-mt-40 transition-all ${
        highlightedTargetId === 'upcoming-section' ? 'ring-4 ring-[#064E2B] ring-inset' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="text-center mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-[#16241B]">
            Upcoming Herbal Formulations
          </h2>
          <p className="text-sm font-medium text-[#3A3525] mt-0.5">(Coming Soon)</p>
        </RevealBlock>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {UPCOMING_PRODUCTS.map((item) => {
            const targetId = `search-target-upcoming-${item.id}`;
            const isMatched = highlightedTargetId === targetId;
            return (
              <StaggerItem key={item.id}>
                <motion.div
                  id={targetId}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.18, ease: EASE_PRO }}
                  className={`group bg-[#E5CE8B] rounded-xl p-3.5 border flex items-center gap-4 shadow-xs scroll-mt-44 transition-shadow ${
                    isMatched
                      ? 'border-[#064E2B] ring-4 ring-[#064E2B] shadow-xl scale-[1.02]'
                      : 'border-[#D8BF76] hover:shadow-md'
                  }`}
                >
                  <div className="w-24 h-24 rounded-lg bg-white p-2 flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-106"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <h3 className="text-sm font-bold text-[#16241B] leading-snug">
                      {item.name}
                    </h3>
                    <motion.button
                      type="button"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ duration: 0.15, ease: EASE_PRO }}
                      onClick={() => onSelectUpcoming(item)}
                      className="w-full sm:w-auto px-6 py-2 rounded-lg bg-[#064E2B] hover:bg-[#054424] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Know More
                    </motion.button>
                  </div>
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
