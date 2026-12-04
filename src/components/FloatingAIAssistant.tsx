import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, Sparkles, X, Mic } from 'lucide-react';
import { EASE_PRO, SPRING_BOUNCY } from './MotionPrimitives';
import { KararLeafMark } from './Icons';

interface FloatingAIAssistantProps {
  onOpenVoiceSearch?: () => void;
}

// 3 Color cycling sequence every 2 seconds: Forest Green (#064E2B), Golden Amber (#E5C143), Emerald (#0D7340)
const CYCLE_COLORS = [
  'bg-[#064E2B] border-[#0A6338] text-white', // Green
  'bg-[#E5C143] border-[#F5D86A] text-[#112318]', // Yellow / Gold
  'bg-[#10B981] border-[#34D399] text-white', // Parrot / Bright Emerald
  'bg-[#D97706] border-[#F59E0B] text-white', // Amber Gold
];

export function FloatingAIAssistant({ onOpenVoiceSearch }: FloatingAIAssistantProps) {
  const [colorIndex, setColorIndex] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  // Cycle colors every 2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setColorIndex((prev) => (prev + 1) % CYCLE_COLORS.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleAssistantClick = () => {
    if (!isExpanded) {
      setIsExpanded(true);
      // Speak greeting
      try {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance('Hello sir, I can help you');
          utterance.rate = 1.0;
          utterance.pitch = 1.05;
          window.speechSynthesis.speak(utterance);
        }
      } catch {
        // ignore
      }
    } else {
      if (onOpenVoiceSearch) {
        onOpenVoiceSearch();
      }
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 12 }}
            transition={{ duration: 0.25, ease: EASE_PRO }}
            className="mb-3 w-72 sm:w-80 rounded-2xl bg-white border border-stone-200 shadow-2xl p-4 text-stone-800 relative z-10"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={() => setIsExpanded(false)}
              aria-label="Close assistant"
              className="absolute top-3 right-3 w-6 h-6 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 hover:text-stone-800 flex items-center justify-center cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#064E2B] text-[#E5C143] flex items-center justify-center shrink-0 shadow-sm border border-[#E5C143]">
                <KararLeafMark className="w-6 h-6 text-[#E5C143]" />
              </div>
              <div className="min-w-0 pr-4">
                <div className="text-xs font-bold text-[#064E2B] uppercase tracking-wider">
                  Karar Matab AI Assistant
                </div>
                <p className="text-sm font-semibold text-stone-900 mt-0.5">
                  &ldquo;Hello sir, I can help you&rdquo;
                </p>
                <p className="text-[11px] text-stone-500 mt-1 leading-snug">
                  Click the button below to search herbal remedies by voice or ask anything!
                </p>
              </div>
            </div>

            {onOpenVoiceSearch && (
              <button
                type="button"
                onClick={() => {
                  setIsExpanded(false);
                  onOpenVoiceSearch();
                }}
                className="mt-3 w-full py-2 rounded-xl bg-[#064E2B] hover:bg-[#054424] text-white text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Mic className="w-3.5 h-3.5 text-[#E5C143]" />
                <span>Start Voice Remedy Search</span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Pill / Circle Button with 3-color 2-second cycle */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        transition={SPRING_BOUNCY}
        onClick={handleAssistantClick}
        aria-label="Karar Matab AI Assistant"
        className={`group relative flex items-center justify-center transition-all duration-700 shadow-xl cursor-pointer ${
          isExpanded
            ? 'px-5 py-3 rounded-full border-2 ' + CYCLE_COLORS[colorIndex]
            : 'w-14 h-14 rounded-full border-2 ' + CYCLE_COLORS[colorIndex]
        }`}
      >
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#E5C143] border-2 border-white animate-ping" />
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#E5C143] border-2 border-white" />

        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 animate-pulse shrink-0" />
          {isExpanded && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              className="text-xs font-bold whitespace-nowrap overflow-hidden"
            >
              Hello sir, I can help you
            </motion.span>
          )}
        </div>
      </motion.button>
    </div>
  );
}
