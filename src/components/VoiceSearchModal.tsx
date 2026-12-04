import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mic, Sparkles } from 'lucide-react';
import { EASE_PRO, SPRING_BOUNCY } from './MotionPrimitives';
import { SectionPageId } from '../data/catalog';
import { speakPhrase, stopSpeaking } from '../lib/speech';

interface VoiceSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSearchQuerySelect: (query: string) => void;
  onNavigatePage?: (pageId: SectionPageId) => void;
}

const SAMPLE_REMEDIES = [
  'Herbal Capsules',
  'Pure Shilajit',
  'Amla Powder',
  'Neem Powder',
  'Moringa Powder',
  'Majoon e Ajeeb',
  'Piles Care',
  'Pain Relief Oil',
  'Kalonji Black Seed',
  'Triphala Tonic',
];

const VOICE_PAGE_MATCHERS: { keywords: string[]; pageId: SectionPageId; title: string }[] = [
  { keywords: ['hikmat journal', 'blog', 'article', 'journal'], pageId: 'blog', title: 'Hikmat Journal (Blog)' },
  { keywords: ['contact', 'rabta', 'helpline', 'support'], pageId: 'contact', title: 'Contact Us' },
  { keywords: ['about', 'karar matab', 'company'], pageId: 'about', title: 'About Us' },
  { keywords: ['policy', 'policies', 'terms', 'privacy', 'shipping'], pageId: 'policies', title: 'Our Policies' },
  { keywords: ['track', 'parcel', 'order status', 'receipt'], pageId: 'track', title: 'Track Order Status' },
  { keywords: ['basket', 'custom basket', 'pick any 3'], pageId: 'custom-baskets', title: 'Custom Herbal Baskets' },
  { keywords: ['today deal', "today's deal", 'combo deal'], pageId: 'todays-deals', title: "Today's Deals" },
  { keywords: ['bundle'], pageId: 'bundle-deals', title: 'Bundle Deals' },
  { keywords: ['superdeal', 'super deal', '50%'], pageId: 'super-deals', title: 'SuperDeals' },
  { keywords: ['bulk', 'jari booti', 'bootiyan', 'raw herb'], pageId: 'bulk-herbs', title: 'Bulk Saver Herbs Hub' },
  { keywords: ['refill', 'buy again', 'monthly'], pageId: 'monthly-refills', title: 'Buy Again / Monthly Refills' },
  { keywords: ['consult', 'hakeem', 'appointment', 'tabib'], pageId: 'hakeem-consult', title: 'Book Hakeem Consultation' },
  { keywords: ['categories', 'category', 'health category'], pageId: 'categories', title: 'Shop by Health Category' },
  { keywords: ['upcoming', 'coming soon'], pageId: 'upcoming', title: 'Upcoming Formulations' },
  { keywords: ['bestseller', 'bestsellers', 'flash'], pageId: 'bestsellers', title: 'Bestselling Herbal Products' },
  { keywords: ['home', 'storefront', 'main page'], pageId: 'home', title: 'Home Storefront' },
];

export function VoiceSearchModal({
  isOpen,
  onClose,
  onSearchQuerySelect,
  onNavigatePage,
}: VoiceSearchModalProps) {
  const [listeningState, setListeningState] = useState<'listening' | 'recognized' | 'speaking'>('listening');
  const [recognizedQuery, setRecognizedQuery] = useState('Herbal Capsules');
  const recognitionRef = useRef<any>(null);

  const processVoiceInput = (rawText: string) => {
    const text = rawText.toLowerCase().trim();

    // Check if user spoke a page name
    const matchedPage = VOICE_PAGE_MATCHERS.find((p) =>
      p.keywords.some((kw) => text.includes(kw))
    );

    if (matchedPage && onNavigatePage) {
      setRecognizedQuery(matchedPage.title);
      setListeningState('recognized');
      speakPhrase(`Page name is ${matchedPage.title}`, () => {
        onNavigatePage(matchedPage.pageId);
        onClose();
      });
      return;
    }

    let finalQuery = rawText;
    let spokenReply = `Searching for ${rawText}`;

    // Smart Unani intent mapping
    if (text.includes('oil') || text.includes('tail') || text.includes('roghan')) {
      finalQuery = 'Oil';
      spokenReply = 'Yeh lijiye, tamam khalis aur roghani tel samne hain.';
    } else if (
      text.includes('davia') ||
      text.includes('dawa') ||
      text.includes('remedy') ||
      text.includes('medicines') ||
      text.includes('sab') ||
      text.includes('tamam')
    ) {
      finalQuery = '';
      spokenReply = 'Yeh lijiye, Karar Matab ki tamam classical dawaiyan hazir hain.';
    } else if (
      text.includes('piles') ||
      text.includes('bawaseer') ||
      text.includes('pet') ||
      text.includes('gas') ||
      text.includes('qabz') ||
      text.includes('constipation')
    ) {
      finalQuery = 'Piles & Gut Care';
      spokenReply = 'Meda aur bawaseer ke ilaaj ke liye yeh davi behtarin hai.';
    } else if (
      text.includes('pain') ||
      text.includes('dard') ||
      text.includes('joint') ||
      text.includes('knee') ||
      text.includes('ghutna')
    ) {
      finalQuery = 'Joint & Pain Relief';
      spokenReply = 'Joron aur ghotnon ke dard ke liye yeh roghan aur davi istimal karein.';
    } else if (
      text.includes('stamina') ||
      text.includes('taqat') ||
      text.includes('mardana') ||
      text.includes('weakness')
    ) {
      finalQuery = "Men's Vitality";
      spokenReply = 'Jismani aur quwat ke liye yeh majoon sab se behtarin hai.';
    }

    setRecognizedQuery(finalQuery || 'All Remedies');
    setListeningState('recognized');
    speakPhrase(spokenReply, () => {
      onSearchQuerySelect(finalQuery);
      onClose();
    });
  };

  useEffect(() => {
    if (!isOpen) {
      stopSpeaking();
      try {
        if (recognitionRef.current) {
          recognitionRef.current.stop();
        }
      } catch {
        // ignore
      }
      return;
    }

    setListeningState('listening');
    const randomRemedy = SAMPLE_REMEDIES[Math.floor(Math.random() * SAMPLE_REMEDIES.length)];
    setRecognizedQuery(randomRemedy);

    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
    const triggerFallback = () => {
      fallbackTimer = setTimeout(() => {
        processVoiceInput(randomRemedy);
      }, 2400);
    };

    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognitionAPI) {
      try {
        const recognition = new SpeechRecognitionAPI();
        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event: any) => {
          const transcript = event.results?.[0]?.[0]?.transcript;
          if (transcript) {
            processVoiceInput(transcript);
          }
        };

        recognition.onerror = () => {
          triggerFallback();
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch {
        triggerFallback();
      }
    } else {
      triggerFallback();
    }

    return () => {
      if (fallbackTimer) clearTimeout(fallbackTimer);
      try {
        if (recognitionRef.current) {
          recognitionRef.current.stop();
        }
      } catch {
        // ignore
      }
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-md cursor-pointer"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.82, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.82, y: 30 }}
            transition={{ duration: 0.35, ease: EASE_PRO }}
            className="relative w-full max-w-[380px] rounded-3xl bg-gradient-to-b from-[#14261B] via-[#0A1810] to-[#040D07] text-white border-2 border-[#E5C143]/40 shadow-[0_25px_70px_rgba(0,0,0,0.85)] p-7 flex flex-col items-center select-none z-10"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.15, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              transition={SPRING_BOUNCY}
              onClick={onClose}
              className="anim-button-cycle absolute top-4 right-4 w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </motion.button>

            <div className="relative my-6 flex items-center justify-center">
              <motion.div
                animate={{ scale: [1, 1.28, 1], opacity: [0.25, 0.65, 0.25] }}
                transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                className="absolute w-36 h-36 rounded-full bg-[#E5C143]/20 blur-xl pointer-events-none"
              />
              <motion.div
                animate={{ scale: [1.1, 1, 1.1], rotate: [0, 180, 360] }}
                transition={{ repeat: Infinity, duration: 10, ease: 'linear' }}
                className="absolute w-28 h-28 rounded-full border border-dashed border-[#E5C143]/60 pointer-events-none"
              />

              <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-[#064E2B] via-[#0D7340] to-[#128C4B] shadow-[0_0_40px_rgba(229,193,67,0.5)] border-2 border-[#E5C143] flex items-center justify-center">
                <Mic className="w-10 h-10 text-[#E5C143] animate-pulse" />
              </div>
            </div>

            <div className="text-[11px] font-bold uppercase tracking-widest text-[#E5C143] mb-1">
              Smart Voice AI & Remedy Finder
            </div>

            <h3 className="text-xl font-extrabold text-white text-center mb-2 font-serif">
              {listeningState === 'listening'
                ? 'Listening to your voice...'
                : `Found: "${recognizedQuery || 'All Remedies'}"`}
            </h3>

            <div className="w-full bg-white/10 rounded-xl px-4 py-3 border border-white/10 text-center mb-6 backdrop-blur-xs">
              <p className="text-xs text-emerald-200 font-medium">
                {listeningState === 'listening'
                  ? 'Say "oil", "davia", a page name (like "Blog"), or your pain...'
                  : `Hakeem Voice Match: "${recognizedQuery || 'All Remedies'}"`}
              </p>
            </div>

            <div className="flex items-center gap-1.5 h-8 mb-4">
              {[...Array(9)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{
                    height: listeningState === 'listening' ? [8, 28 + (i % 5) * 6, 10] : [14, 20, 14],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 0.45 + (i % 3) * 0.15,
                    ease: 'easeInOut',
                  }}
                  className="w-1.5 rounded-full bg-gradient-to-t from-[#E5C143] to-emerald-300"
                />
              ))}
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              transition={SPRING_BOUNCY}
              onClick={() => {
                onSearchQuerySelect(recognizedQuery === 'All Remedies' ? '' : recognizedQuery);
                onClose();
              }}
              className="anim-button-cycle w-full py-2.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-md"
            >
              <Sparkles className="w-4 h-4" />
              <span>View Recommended Remedies</span>
            </motion.button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
