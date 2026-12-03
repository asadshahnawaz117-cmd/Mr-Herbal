import { motion } from 'motion/react';
import { BASKET_PRESETS, BasketPreset } from '../../data/catalog';
import { EASE_PRO, RevealBlock, StaggerGrid, StaggerItem } from '../MotionPrimitives';

interface CustomBasketsSectionProps {
  highlightedTargetId: string | null;
  onSelectBasket: (basket: BasketPreset) => void;
}

export function CustomBasketsSection({
  highlightedTargetId,
  onSelectBasket,
}: CustomBasketsSectionProps) {
  return (
    <section
      id="custom-baskets"
      className={`bg-[#C3E7D0] py-8 sm:py-10 scroll-mt-40 transition-all ${
        highlightedTargetId === 'custom-baskets' ? 'ring-4 ring-[#064E2B] ring-inset' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock>
          <h2 className="text-xl sm:text-2xl font-bold text-center text-[#0F3822] mb-6 text-balance">
            Build Your Custom Herbal Basket — Pick Any 3 &amp; Save 30%
          </h2>
        </RevealBlock>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {BASKET_PRESETS.map((basket) => {
            const targetId = `search-target-basket-${basket.id}`;
            const isMatched = highlightedTargetId === targetId;
            return (
              <StaggerItem key={basket.id}>
                <motion.div
                  id={targetId}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.18, ease: EASE_PRO }}
                  className={`group h-full bg-white rounded-2xl p-1 shadow-md hover:shadow-lg transition-shadow flex flex-col scroll-mt-44 ${
                    isMatched ? 'ring-4 ring-[#E5C143] shadow-xl scale-[1.02]' : ''
                  }`}
                >
                  <div className="rounded-xl overflow-hidden bg-[#FAF7F0] flex flex-col flex-1">
                    <div className="w-full aspect-[678/320] overflow-hidden bg-[#FAF3E3]">
                      <img
                        src={basket.image}
                        alt={basket.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="px-4 pt-3 pb-4 text-center flex flex-col items-center justify-between flex-1">
                      <h3 className="text-sm sm:text-[15px] font-bold text-[#143D28] leading-snug">
                        {basket.title}
                      </h3>
                      <p className="text-lg sm:text-xl font-extrabold text-[#064E2B] mt-1 mb-2.5 tabular-nums">
                        Rs. {basket.price.toLocaleString()}
                      </p>
                      <motion.button
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.96 }}
                        transition={{ duration: 0.15, ease: EASE_PRO }}
                        onClick={() => onSelectBasket(basket)}
                        className="px-8 py-2.5 rounded-xl bg-[#04522E] hover:bg-[#034224] text-white text-sm font-bold shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Customize Basket
                      </motion.button>
                    </div>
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
