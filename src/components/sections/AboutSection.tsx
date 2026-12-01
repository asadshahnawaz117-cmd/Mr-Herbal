import { Leaf, Award, ShieldCheck, HeartHandshake, ArrowRight } from 'lucide-react';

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
        {/* Header Card */}
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#064E2B] text-[#E5C143] flex items-center justify-center shadow-md">
              <Leaf className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#064E2B]">
                Heritage of Unani Healing
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
                About MrHerbal · Nature&apos;s Care
              </h1>
            </div>
          </div>

          <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
            MrHerbal is a traditional Unani dispensary offering 500+ classical herbal formulations prepared from clean, raw botanicals, pure wildflower honey, and traditional copper-still distillates. Our mission is to combine centuries-old Tibb-e-Unani wisdom with rigorous modern quality screening to deliver safe, effective, and natural healing.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-[#FAF4DF]/60 border border-[#E5CE8B] space-y-2">
              <Award className="w-6 h-6 text-[#064E2B]" />
              <h3 className="font-bold text-stone-900 text-sm">100% Pure Botanicals</h3>
              <p className="text-xs text-stone-600">Sourced directly from certified organic harvesters and mountain growers.</p>
            </div>

            <div className="p-4 rounded-xl bg-[#DCEEE1]/60 border border-[#A5D6B7] space-y-2">
              <ShieldCheck className="w-6 h-6 text-[#064E2B]" />
              <h3 className="font-bold text-stone-900 text-sm">Lab Tested Safety</h3>
              <p className="text-xs text-stone-600">Every batch undergoes rigorous heavy-metal and purity screening.</p>
            </div>

            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
              <HeartHandshake className="w-6 h-6 text-[#064E2B]" />
              <h3 className="font-bold text-stone-900 text-sm">Expert Guidance</h3>
              <p className="text-xs text-stone-600">Free consultations with qualified Unani Hakeems for personalized remedies.</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              type="button"
              onClick={onBrowseRemedies}
              className="flex-1 py-3 rounded-xl bg-[#064E2B] hover:bg-[#054424] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Explore Remedies</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onBookConsult}
              className="flex-1 py-3 rounded-xl bg-[#E5C143] hover:bg-[#D4AF31] text-[#112A1B] text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Book Hakeem Consult</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
