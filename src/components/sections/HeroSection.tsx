import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_SLIDES } from '../../data/catalog';
import { SunburstBadge } from '../Icons';

interface HeroSectionProps {
  heroIndex: number;
  onChangeHeroIndex: (idx: number) => void;
  onShopDeals: () => void;
  onBookRemedy: () => void;
}

export function HeroSection({
  heroIndex,
  onChangeHeroIndex,
  onShopDeals,
  onBookRemedy,
}: HeroSectionProps) {
  const currentHero = HERO_SLIDES[heroIndex];

  return (
    <section
      id="hero-section"
      aria-label="Featured herbal promotion"
      className="relative bg-gradient-to-r from-[#054424] via-[#064E2B] to-[#08492C] text-white overflow-hidden scroll-mt-40"
    >
      <div className="max-w-7xl mx-auto px-10 sm:px-14 lg:px-16 pt-6 pb-4 sm:pt-8 sm:pb-5 relative">
        <button
          type="button"
          onClick={() =>
            onChangeHeroIndex((heroIndex - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
          }
          aria-label="Previous hero slide"
          className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => onChangeHeroIndex((heroIndex + 1) % HERO_SLIDES.length)}
          aria-label="Next hero slide"
          className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center">
          <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 sm:gap-5">
              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold leading-[1.12] tracking-tight text-balance max-w-[340px]">
                {currentHero.headline.includes(',') ? (
                  <>
                    <span className="block text-white">
                      {currentHero.headline.split(',')[0]},
                    </span>
                    <span className="block text-[#F5CE3A]">
                      {currentHero.headline.split(',')[1]}
                    </span>
                  </>
                ) : (
                  currentHero.headline
                )}
              </h1>
              <SunburstBadge
                top={currentHero.badgeTop}
                value={currentHero.badgeValue}
                bottom={currentHero.badgeBottom}
              />
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <button
                type="button"
                onClick={onShopDeals}
                className="px-6 py-2.5 rounded-full bg-[#F5CE3A] hover:bg-[#E7BD25] text-[#112A1B] font-bold text-sm shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {currentHero.primaryCta}
              </button>
              <button
                type="button"
                onClick={onBookRemedy}
                className="px-6 py-2.5 rounded-full border border-white/60 bg-transparent hover:bg-white/10 text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {currentHero.secondaryCta}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex items-center justify-center">
            <img
              src={currentHero.image}
              alt="Karar Matab classical herbal jars, oil bottles, and pure raw herbs"
              referrerPolicy="no-referrer"
              className="w-full max-w-[580px] h-auto object-contain mx-auto select-none [mask-image:radial-gradient(ellipse_88%_88%_at_center,black_68%,transparent_100%)]"
            />
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 mt-3">
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => onChangeHeroIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                heroIndex === idx ? 'w-6 bg-[#E5C143]' : 'w-2 bg-white/85 hover:bg-white'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
