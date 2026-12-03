import { motion } from 'motion/react';
import { Leaf, Award, ShieldCheck, HeartHandshake, ArrowRight } from 'lucide-react';
import { EASE_PRO, RevealBlock, StaggerGrid, StaggerItem } from '../MotionPrimitives';

interface AboutSectionProps {
  highlightedTargetId?: string | null;
  onBrowseRemedies: () => void;
  onBookConsult: () => void;
}

export function AboutSection({
  highlightedTargetId,
  onBrowseRemedies,
  onBookConsult,
}: AboutSectionProps) {
  return (
    <section
      id="about-section"
      className={`bg-[#F6F4EF] py-12 sm:py-16 border-b border-stone-200 scroll-mt-40 transition-all ${
        highlightedTargetId === 'about-section' ? 'ring-4 ring-[#E5C143] ring-inset' : ''
      }`}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        <RevealBlock className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#064E2B] text-[#E5C143] flex items-center justify-center shadow-md">
              <Leaf className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#064E2B]">
                Heritage of Unani Healing
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
                About Karar Matab · Pure Hikmat
              </h1>
            </div>
          </div>

          <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
            Karar Matab is a traditional Unani dispensary offering 500+ classical herbal formulations prepared from clean, raw botanicals, pure wildflower honey, and traditional copper-still distillates. Our mission is to combine centuries-old Tibb-e-Unani wisdom with rigorous modern quality screening to deliver safe, effective, and natural healing.
          </p>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <StaggerItem>
              <motion.div
                whileHover={{ y: -3 }}
                transition={{ duration: 0.16, ease: EASE_PRO }}
                className="h-full p-4 rounded-xl bg-[#FAF4DF]/60 border border-[#E5CE8B] space-y-2"
              >
                <Award className="w-6 h-6 text-[#064E2B]" />
                <h3 className="font-bold text-stone-900 text-sm">100% Pure Botanicals</h3>
                <p className="text-xs text-stone-600">Sourced directly from certified organic harvesters and mountain growers.</p>
              </motion.div>
            </StaggerItem>

            <StaggerItem>
              <motion.div
                whileHover={{ y: -3 }}
                transition={{ duration: 0.16, ease: EASE_PRO }}
                className="h-full p-4 rounded-xl bg-[#DCEEE1]/60 border border-[#A5D6B7] space-y-2"
              >
                <ShieldCheck className="w-6 h-6 text-[#064E2B]" />
                <h3 className="font-bold text-stone-900 text-sm">Lab Tested Safety</h3>
                <p className="text-xs text-stone-600">Every batch undergoes rigorous heavy-metal and purity screening.</p>
              </motion.div>
            </StaggerItem>

            <StaggerItem>
              <motion.div
                whileHover={{ y: -3 }}
                transition={{ duration: 0.16, ease: EASE_PRO }}
                className="h-full p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2"
              >
                <HeartHandshake className="w-6 h-6 text-[#064E2B]" />
                <h3 className="font-bold text-stone-900 text-sm">Expert Guidance</h3>
                <p className="text-xs text-stone-600">Free consultations with qualified Unani Hakeems for personalized remedies.</p>
              </motion.div>
            </StaggerItem>
          </StaggerGrid>

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={onBrowseRemedies}
              className="flex-1 py-3 rounded-xl bg-[#064E2B] hover:bg-[#054424] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Explore Remedies</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={onBookConsult}
              className="flex-1 py-3 rounded-xl bg-[#E5C143] hover:bg-[#D4AF31] text-[#112A1B] text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Book Hakeem Consult</span>
            </motion.button>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
