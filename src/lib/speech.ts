let activeSpeechRunId = 0;
let activeFallbackTimer: ReturnType<typeof setTimeout> | null = null;

function pickBestVoice(langCode: string): SpeechSynthesisVoice | null {
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;
    const normalized = langCode.toLowerCase();
    const prefix = normalized.split('-')[0];

    const exact = voices.find((v) => v.lang.toLowerCase() === normalized);
    if (exact) return exact;

    const samePrefix = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (samePrefix) return samePrefix;

    // Fallback for Urdu/Punjabi when device only has Hindi/India or English voice packs
    if (prefix === 'ur' || prefix === 'pa') {
      const southAsianVoice = voices.find((v) =>
        ['ur', 'hi', 'pa', 'en-in', 'en-pk'].some((code) =>
          v.lang.toLowerCase().startsWith(code)
        )
      );
      if (southAsianVoice) return southAsianVoice;
    }

    return null;
  } catch {
    return null;
  }
}

export function speakPhrase(text: string, onComplete?: () => void, lang = 'en-US') {
  const runId = ++activeSpeechRunId;

  if (activeFallbackTimer) {
    clearTimeout(activeFallbackTimer);
    activeFallbackTimer = null;
  }

  let watchdogInterval: ReturnType<typeof setInterval> | null = null;

  const finish = () => {
    if (watchdogInterval) {
      clearInterval(watchdogInterval);
      watchdogInterval = null;
    }
    if (runId !== activeSpeechRunId) return;
    if (activeFallbackTimer) {
      clearTimeout(activeFallbackTimer);
      activeFallbackTimer = null;
    }
    onComplete?.();
  };

  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      const matchedVoice = pickBestVoice(lang);
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }
      utterance.rate = 0.98;
      utterance.pitch = 1.02;
      utterance.volume = 1.0;

      if (onComplete) {
        utterance.onend = finish;
        utterance.onerror = finish;
        const estimatedMs = Math.max(3200, Math.min(9500, text.length * 75));
        activeFallbackTimer = setTimeout(finish, estimatedMs);

        const startedAt = Date.now();
        let sawSpeaking = false;
        watchdogInterval = setInterval(() => {
          if (runId !== activeSpeechRunId) {
            if (watchdogInterval) {
              clearInterval(watchdogInterval);
              watchdogInterval = null;
            }
            return;
          }
          const synth = window.speechSynthesis;
          if (synth.speaking) {
            sawSpeaking = true;
          } else if (sawSpeaking && !synth.pending) {
            finish();
          } else if (!sawSpeaking && !synth.pending && Date.now() - startedAt > 850) {
            // Desktop browsers with no OS speech engine never start speaking
            finish();
          }
        }, 350);
      }

      window.speechSynthesis.speak(utterance);
      return;
    }
  } catch {
    // Ignore browser speech synthesis restrictions
  }

  if (onComplete) {
    activeFallbackTimer = setTimeout(finish, 450);
  }
}

export function stopSpeaking() {
  activeSpeechRunId += 1;
  if (activeFallbackTimer) {
    clearTimeout(activeFallbackTimer);
    activeFallbackTimer = null;
  }
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore
  }
}
