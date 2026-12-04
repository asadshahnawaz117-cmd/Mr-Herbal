export function speakPhrase(text: string, onComplete?: () => void) {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.05;
      utterance.volume = 1.0;

      if (onComplete) {
        let finished = false;
        const done = () => {
          if (!finished) {
            finished = true;
            onComplete();
          }
        };
        utterance.onend = done;
        utterance.onerror = done;
        setTimeout(done, 3200);
      }

      window.speechSynthesis.speak(utterance);
      return;
    }
  } catch {
    // Ignore browser speech blocks
  }

  if (onComplete) {
    setTimeout(onComplete, 450);
  }
}

export function stopSpeaking() {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore
  }
}
