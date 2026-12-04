import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ChevronLeft, ChevronRight, Leaf } from 'lucide-react';
import { HERO_SLIDES } from '../../data/catalog';
import { SunburstBadge } from '../Icons';
import {
  EASE_PRO,
  KineticHeading,
  SPRING_BOUNCY,
} from '../MotionPrimitives';

interface HeroSectionProps {
  heroIndex: number;
  onChangeHeroIndex: (idx: number) => void;
  onShopDeals: () => void;
  onBookRemedy: () => void;
}

const SLIDE_VARIANTS = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? 56 : -56,
    scale: 0.96,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? -56 : 56,
    scale: 0.96,
  }),
};

export function HeroSection({
  heroIndex,
  onChangeHeroIndex,
  onShopDeals,
  onBookRemedy,
}: HeroSectionProps) {
  const currentHero = HERO_SLIDES[heroIndex];
  const prefersReduced = useReducedMotion();
  const [direction, setDirection] = useState(1);
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const imageParallaxY = useTransform(scrollYProgress, [0, 1], [0, 38]);
  const textParallaxY = useTransform(scrollYProgress, [0, 1], [0, 18]);

  const handlePrev = () => {
    setDirection(-1);
    onChangeHeroIndex((heroIndex - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNext = () => {
    setDirection(1);
    onChangeHeroIndex((heroIndex + 1) % HERO_SLIDES.length);
  };

  const handleSelectIdx = (idx: number) => {
    setDirection(idx >= heroIndex ? 1 : -1);
    onChangeHeroIndex(idx);
  };

  const headlineParts = currentHero.headline.includes(',')
    ? currentHero.headline.split(',')
    : null;
  const heroWordStagger = 0.34;
  const heroLineOneDelay = 0.22;
  const heroLineOneWordCount = headlineParts
    ? `${headlineParts[0].trim()},`.split(/\s+/).length
    : 0;
  const heroLineTwoDelay = heroLineOneDelay + heroLineOneWordCount * heroWordStagger;

  return (
    <section
      ref={heroRef}
      id="hero-section"
      aria-label="Featured herbal promotion"
      className="relative bg-gradient-to-r from-[#03361B] via-[#064E2B] to-[#075331] text-white overflow-hidden scroll-mt-40"
    >
      {/* Ambient botanical radial depth glow */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          animate={{ scale: [1, 1.1, 1], opacity: [0.35, 0.58, 0.35] }}
          transition={{ repeat: Infinity, duration: 7, ease: 'easeInOut' }}
          className="pointer-events-none absolute -right-12 top-1/2 -translate-y-1/2 w-[460px] h-[460px] rounded-full bg-[radial-gradient(circle,rgba(229,193,67,0.24)_0%,transparent_70%)] blur-2xl"
        />
      )}

      <div className="max-w-7xl mx-auto px-10 sm:px-14 lg:px-16 pt-6 pb-4 sm:pt-8 sm:pb-5 relative">
        <motion.button
          type="button"
          whileHover={{ scale: 1.14, x: -2 }}
          whileTap={{ scale: 0.9 }}
          transition={SPRING_BOUNCY}
          onClick={handlePrev}
          aria-label="Previous hero slide"
          className="anim-button-cycle absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full border flex items-center justify-center transition-colors shadow-md cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.14, x: 2 }}
          whileTap={{ scale: 0.9 }}
          transition={SPRING_BOUNCY}
          onClick={handleNext}
          aria-label="Next hero slide"
          className="anim-button-cycle absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full border flex items-center justify-center transition-colors shadow-md cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </motion.button>

        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentHero.id}
            custom={direction}
            variants={SLIDE_VARIANTS}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.38, ease: EASE_PRO }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center"
          >
            <motion.div
              style={prefersReduced ? undefined : { y: textParallaxY }}
              className="lg:col-span-6 space-y-4 text-center lg:text-left"
            >
              {/* 1. First the Signature Script Animates ("pala sine ata ha") */}
              <motion.div
                key={`sig-${currentHero.id}`}
                initial={{ opacity: 0, scale: 0.72, x: -24, rotate: -4 }}
                animate={{ opacity: 1, scale: 1, x: 0, rotate: 0 }}
                transition={{ duration: 0.52, ease: EASE_PRO }}
                className="flex items-center justify-center lg:justify-start gap-2.5 select-none"
              >
                <span className="font-serif italic font-normal text-3xl sm:text-4xl lg:text-[40px] text-[#F5CE3A] tracking-wide drop-shadow-[0_2px_10px_rgba(245,206,58,0.4)]">
                  {currentHero.signature || 'Herbs'}
                </span>
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.6, delay: 0.18, ease: EASE_PRO }}
                  className="h-[2px] w-14 bg-gradient-to-r from-[#F5CE3A] via-[#E5C143]/70 to-transparent origin-left inline-block"
                />
              </motion.div>

              {/* 2. Then the Name / Headline Style Reveals word-by-word */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 sm:gap-4">
                {/* Floating animated herbal leaf badge matching video */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.15, ...SPRING_BOUNCY }}
                  className="shrink-0"
                >
                  <motion.div
                    animate={{ y: [0, -7, 0], rotate: [0, 4, 0, -4, 0] }}
                    transition={{ repeat: Infinity, duration: 4.8, ease: 'easeInOut' }}
                    className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#E5C143]/20 border-2 border-[#E5C143] backdrop-blur-xs flex items-center justify-center shadow-[0_0_20px_rgba(229,193,67,0.35)]"
                  >
                    <Leaf className="w-5 h-5 sm:w-6 sm:h-6 text-[#E5C143] fill-[#E5C143]/30" />
                  </motion.div>
                </motion.div>

                {headlineParts ? (
                  <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold leading-[1.15] tracking-tight max-w-[440px]">
                    <KineticHeading
                      text={`${headlineParts[0].trim()},`}
                      as="span"
                      immediate
                      delay={heroLineOneDelay}
                      wordStagger={heroWordStagger}
                      wordDuration={0.44}
                      className="block text-white text-3xl sm:text-4xl lg:text-[44px] font-bold leading-[1.15] tracking-tight font-serif"
                    />
                    <KineticHeading
                      text={headlineParts[1].trim()}
                      as="span"
                      immediate
                      delay={heroLineTwoDelay}
                      wordStagger={heroWordStagger}
                      wordDuration={0.44}
                      className="block text-[#F5CE3A] text-3xl sm:text-4xl lg:text-[44px] font-bold leading-[1.15] tracking-tight font-serif drop-shadow-[0_2px_12px_rgba(245,206,58,0.3)]"
                    />
                  </h1>
                ) : (
                  <KineticHeading
                    text={currentHero.headline}
                    as="h1"
                    immediate
                    delay={heroLineOneDelay}
                    wordStagger={heroWordStagger}
                    wordDuration={0.44}
                    className="text-3xl sm:text-4xl lg:text-[44px] font-bold leading-[1.15] tracking-tight max-w-[440px] font-serif"
                  />
                )}

                <motion.div
                  initial={{ opacity: 0, scale: 0.5, rotate: -22 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ ...SPRING_BOUNCY, delay: 0.2 }}
                >
                  <SunburstBadge
                    top={currentHero.badgeTop}
                    value={currentHero.badgeValue}
                    bottom={currentHero.badgeBottom}
                  />
                </motion.div>
              </div>

              {/* 3. Interactive Buttons with Color Transition ("button ma rang tabdal hota ha") */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.26, ease: EASE_PRO }}
                className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-1"
              >
                {/* Primary Button: Gold to Emerald color transition */}
                <motion.button
                  type="button"
                  onClick={onShopDeals}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  transition={SPRING_BOUNCY}
                  className="anim-sheen-btn group relative px-6 py-2.5 rounded-full bg-[#F5CE3A] hover:bg-[#064E2B] text-[#112A1B] hover:text-white border-2 border-transparent hover:border-[#F5CE3A] font-bold text-sm shadow-[0_6px_20px_rgba(245,206,58,0.35)] hover:shadow-[0_8px_24px_rgba(6,78,43,0.5)] transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span>{currentHero.primaryCta}</span>
                  <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                    &rarr;
                  </span>
                </motion.button>

                {/* Secondary Button: Glass to Solid Gold transition */}
                <motion.button
                  type="button"
                  onClick={onBookRemedy}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  transition={SPRING_BOUNCY}
                  className="anim-sheen-btn group relative px-6 py-2.5 rounded-full border-2 border-white/70 bg-white/5 hover:bg-[#F5CE3A] text-white hover:text-[#112A1B] hover:border-[#F5CE3A] font-bold text-sm shadow-xs hover:shadow-[0_6px_22px_rgba(245,206,58,0.45)] transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span>{currentHero.secondaryCta}</span>
                  <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                    &rarr;
                  </span>
                </motion.button>
              </motion.div>
            </motion.div>

            {/* 4. Hero Bottles & Mortar Pestle Image Style Entrance ("img style sa ate ha") */}
            <motion.div
              style={prefersReduced ? undefined : { y: imageParallaxY }}
              initial={{ opacity: 0, scale: 0.86, y: 34 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.12, ease: EASE_PRO }}
              className="lg:col-span-6 flex items-center justify-center relative"
            >
              <motion.img
                src={currentHero.image}
                alt="Karar Matab herbal formulation bottles, drops, and brass mortar"
                referrerPolicy="no-referrer"
                animate={
                  prefersReduced
                    ? undefined
                    : {
                        y: [0, -10, 0],
                        rotate: [0, 0.6, 0, -0.6, 0],
                      }
                }
                transition={
                  prefersReduced
                    ? undefined
                    : {
                        repeat: Infinity,
                        duration: 6,
                        ease: 'easeInOut',
                      }
                }
                whileHover={prefersReduced ? undefined : { scale: 1.04 }}
                className="w-full max-w-[580px] h-auto object-contain mx-auto select-none drop-shadow-[0_20px_32px_rgba(0,0,0,0.42)] [mask-image:radial-gradient(ellipse_90%_90%_at_center,black_70%,transparent_100%)] cursor-pointer"
              />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-center gap-2 mt-3 relative z-10">
          {HERO_SLIDES.map((slide, idx) => (
            <motion.button
              key={slide.id}
              type="button"
              layout
              onClick={() => handleSelectIdx(idx)}
              whileHover={{ scale: 1.25 }}
              whileTap={{ scale: 0.88 }}
              transition={SPRING_BOUNCY}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-colors cursor-pointer ${
                heroIndex === idx ? 'w-7 bg-[#E5C143]' : 'w-2 bg-white/80 hover:bg-white'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
