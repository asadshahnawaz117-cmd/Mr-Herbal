import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { HEALTH_CATEGORIES, HealthCategoryId } from '../../data/catalog';

interface FooterSectionProps {
  highlightedTargetId: string | null;
  newsletterEmail: string;
  newsletterDone: boolean;
  onChangeNewsletterEmail: (val: string) => void;
  onSubmitNewsletter: () => void;
  onGoHome: () => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
  onOpenPolicies: () => void;
  onOpenFaqs: () => void;
  onOpenShipping: () => void;
  onOpenBackend?: () => void;
  onSelectCategory: (catId: Exclude<HealthCategoryId, 'all'>) => void;
}

export function FooterSection({
  highlightedTargetId,
  newsletterEmail,
  newsletterDone,
  onChangeNewsletterEmail,
  onSubmitNewsletter,
  onGoHome,
  onOpenAbout,
  onOpenContact,
  onOpenPolicies,
  onOpenFaqs,
  onOpenShipping,
  onOpenBackend,
  onSelectCategory,
}: FooterSectionProps) {
  return (
    <footer
      id="footer-section"
      className={`bg-[#064E2B] text-white py-9 scroll-mt-40 transition-all ${
        highlightedTargetId === 'footer-section' ? 'ring-4 ring-[#E5C143] ring-inset' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-3 flex items-center gap-2.5">
            <img
              src="/assets/extracted/logo_mark_transparent.png"
              alt="MrHerbal Logo"
              referrerPolicy="no-referrer"
              className="w-12 h-12 object-contain shrink-0"
            />
            <div className="leading-tight">
              <span className="block text-xl font-extrabold text-white whitespace-nowrap">
                MrHerbal
              </span>
              <span className="block text-xs italic text-[#D2F0DA] whitespace-nowrap">
                Nature&apos;s Care
              </span>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-2">
            <h3 className="text-sm font-bold text-white">Quick Links</h3>
            <ul className="space-y-1.5 text-xs text-emerald-100/90">
              <li>
                <button
                  type="button"
                  onClick={onGoHome}
                  className="hover:text-[#E5C143] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAbout}
                  className="hover:text-[#E5C143] transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="hover:text-[#E5C143] transition-colors cursor-pointer"
                >
                  Contact Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenPolicies}
                  className="hover:text-[#E5C143] transition-colors cursor-pointer"
                >
                  Our Policies
                </button>
              </li>
              {onOpenBackend && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenBackend}
                    className="hover:text-[#E5C143] transition-colors cursor-pointer inline-flex items-center gap-1 font-semibold"
                  >
                    <span>Admin Backend</span>
                  </button>
                </li>
              )}
            </ul>
          </div>


          <div className="lg:col-span-2 space-y-2">
            <h3 className="text-sm font-bold text-white">Health Categories</h3>
            <ul className="space-y-1.5 text-xs text-emerald-100/90">
              {HEALTH_CATEGORIES.slice(0, 4).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className="hover:text-[#E5C143] transition-colors cursor-pointer text-left"
                  >
                    {cat.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-2.5">
            <h3 className="text-sm font-bold text-white">Customer Support</h3>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-emerald-100/90">
              <button
                type="button"
                onClick={onOpenFaqs}
                className="hover:text-[#E5C143] transition-colors cursor-pointer"
              >
                FAQs
              </button>
              <button
                type="button"
                onClick={onOpenShipping}
                className="hover:text-[#E5C143] transition-colors cursor-pointer"
              >
                Shipping &amp; Returns
              </button>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <span className="px-2 py-1 rounded bg-white text-[#1A1F71] text-[10px] font-extrabold tracking-tight">
                VISA
              </span>
              <span className="px-2 py-1 rounded bg-white text-[#EB001B] text-[10px] font-extrabold tracking-tight flex items-center gap-0.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#EB001B] inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#F79E1B] -ml-1 inline-block" />
              </span>
              <span className="px-2 py-1 rounded bg-[#006FCF] text-white text-[9px] font-extrabold tracking-tight">
                AMEX
              </span>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-2.5">
            <h3 className="text-sm font-bold text-white">Newsletter</h3>
            {newsletterDone ? (
              <div className="p-2.5 rounded-lg bg-white/10 text-xs text-[#E5C143] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Subscribed to MrHerbal updates!</span>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newsletterEmail.trim()) {
                    onSubmitNewsletter();
                  }
                }}
                className="flex items-stretch h-10 rounded-lg overflow-hidden bg-white"
              >
                <input
                  required
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => onChangeNewsletterEmail(e.target.value)}
                  placeholder="Sign up newsletter"
                  aria-label="Email address for newsletter"
                  className="flex-1 min-w-0 px-3 text-xs text-stone-800 placeholder:text-stone-400 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to newsletter"
                  className="w-10 bg-[#E5C143] hover:bg-[#D8B135] text-[#112A1B] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
