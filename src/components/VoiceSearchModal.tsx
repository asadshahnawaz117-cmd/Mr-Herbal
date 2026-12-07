import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mic, Square, Loader2 } from 'lucide-react';
import { EASE_PRO, SPRING_BOUNCY } from './MotionPrimitives';
import { ProductItem, SectionPageId, CATALOG_PRODUCTS } from '../data/catalog';
import { stopSpeaking } from '../lib/speech';
import {
  AssistantLanguage,
  ConversationalTurnResult,
  detectSpokenLanguage,
  DoctorConsultState,
  processConversationalTurn,
} from '../lib/voiceAssistantNlu';

interface VoiceSearchModalProps {
  isOpen: boolean;
  isGreetingSpeaking?: boolean;
  onInterruptGreeting?: () => void;
  onClose: () => void;
  onSearchQuerySelect: (query: string) => void;
  onNavigatePage?: (pageId: SectionPageId) => void;
  onSelectProduct?: (product: ProductItem) => void;
  products?: ProductItem[];
}

const INITIAL_CONSULT_STATE: DoctorConsultState = {
  symptomKey: null,
  followUpCount: 0,
  notes: [],
};

function getSupportedRecorderMime(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return '';
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = res.indexOf(',');
      resolve(commaIdx >= 0 ? res.slice(commaIdx + 1) : res);
    };
    reader.onerror = () => reject(new Error('Could not read recorded audio'));
    reader.readAsDataURL(blob);
  });
}

async function acquireMicrophoneStream(): Promise<MediaStream> {
  // 1. Plain { audio: true } works across most desktop & mobile audio drivers without constraint rejections
  let mutedFallback: MediaStream | null = null;
  try {
    const primary = await navigator.mediaDevices.getUserMedia({ audio: true });
    const liveTracks = primary.getAudioTracks().filter((t) => t.readyState === 'live');
    const unmutedTracks = liveTracks.filter((t) => !t.muted);
    if (unmutedTracks.length > 0) {
      return primary;
    }
    if (liveTracks.length > 0) {
      mutedFallback = primary;
    } else {
      primary.getTracks().forEach((t) => t.stop());
    }
  } catch (err: any) {
    const name = String(err?.name || '');
    // Permission explicitly denied — do not loop devices
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      throw err;
    }
  }

  // 2. Fallback: enumerate every audioinput on the PC (helps when default device is disabled/virtual)
  if (navigator.mediaDevices?.enumerateDevices) {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const audioInputs = devices.filter(
      (d) => d.kind === 'audioinput' && Boolean(d.deviceId)
    );
    // Prefer physical microphones over virtual "stereo mix" / "monitor" inputs when multiple exist
    const sorted = [...audioInputs].sort((a, b) => {
      const aMonitor = /(stereo mix|monitor|loopback|what u hear)/i.test(a.label) ? 1 : 0;
      const bMonitor = /(stereo mix|monitor|loopback|what u hear)/i.test(b.label) ? 1 : 0;
      return aMonitor - bMonitor;
    });

    for (const dev of sorted) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: { deviceId: { exact: dev.deviceId } },
        });
        const live = stream.getAudioTracks().filter((t) => t.readyState === 'live');
        const unmuted = live.filter((t) => !t.muted);
        if (unmuted.length > 0) {
          mutedFallback?.getTracks().forEach((t) => t.stop());
          return stream;
        }
        if (live.length > 0 && !mutedFallback) {
          mutedFallback = stream;
        } else {
          stream.getTracks().forEach((t) => t.stop());
        }
      } catch {
        // Try next available audio input device
      }
    }
  }

  if (mutedFallback) {
    return mutedFallback;
  }

  // 3. Final attempt with explicit constraints to surface accurate browser error
  return navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
  });
}

export function VoiceSearchModal({
  isOpen,
  isGreetingSpeaking = false,
  onInterruptGreeting,
  onClose,
  onSearchQuerySelect,
  onNavigatePage,
  products = CATALOG_PRODUCTS,
}: VoiceSearchModalProps) {
  const [selectedLang, setSelectedLang] = useState<AssistantLanguage>('roman');
  const [micActive, setMicActive] = useState(false);
  const [recordingAudioMode, setRecordingAudioMode] = useState(false);
  const [transcribingAudio, setTranscribingAudio] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const meterIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const maxRecordTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pauseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speechStartWatchdogRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoSearchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const geminiTranscribeUnavailableRef = useRef(false);
  const mountedSessionRef = useRef(0);
  const latestTranscriptRef = useRef('');
  const selectedLangRef = useRef(selectedLang);

  useEffect(() => {
    selectedLangRef.current = selectedLang;
  }, [selectedLang]);

  const stopActiveRecorderSafely = () => {
    const rec = mediaRecorderRef.current;
    if (rec && rec.state === 'recording') {
      try {
        rec.requestData();
      } catch {
        // ignore if unsupported
      }
      try {
        rec.stop();
      } catch {
        // ignore
      }
    }
  };

  const stopAudioRecorderHardware = () => {
    if (meterIntervalRef.current) {
      clearInterval(meterIntervalRef.current);
      meterIntervalRef.current = null;
    }
    if (maxRecordTimerRef.current) {
      clearTimeout(maxRecordTimerRef.current);
      maxRecordTimerRef.current = null;
    }
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    } catch {
      // ignore stop errors
    }
    mediaRecorderRef.current = null;

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      void audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setRecordingAudioMode(false);
    setMicLevel(0);
  };

  const clearMicAndTimers = () => {
    if (pauseTimerRef.current) {
      clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    if (speechStartWatchdogRef.current) {
      clearTimeout(speechStartWatchdogRef.current);
      speechStartWatchdogRef.current = null;
    }
    if (autoSearchTimerRef.current) {
      clearTimeout(autoSearchTimerRef.current);
      autoSearchTimerRef.current = null;
    }
    try {
      if (recognitionRef.current) {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
    } catch {
      // ignore stop errors
    }
    stopAudioRecorderHardware();
    setMicActive(false);
  };

  const applyExtractedResult = (result: ConversationalTurnResult) => {
    stopSpeaking();
    clearMicAndTimers();
    if (result.matchedPage && onNavigatePage) {
      onNavigatePage(result.matchedPage.pageId);
      onClose();
      return;
    }
    onSearchQuerySelect(result.finalQuery);
    onClose();
  };

  const handleUserUtterance = (rawText: string, sessionId: number) => {
    if (sessionId !== mountedSessionRef.current) return;
    const clean = rawText.trim();
    if (!clean) return;

    clearMicAndTimers();
    stopSpeaking();
    latestTranscriptRef.current = '';
    setLiveTranscript(clean);
    setStatusNotice(null);

    const detected = detectSpokenLanguage(clean);
    const activeLang = detected || selectedLangRef.current;
    if (detected && detected !== selectedLangRef.current) {
      setSelectedLang(detected);
      selectedLangRef.current = detected;
    }

    const turn = processConversationalTurn(
      clean,
      activeLang,
      INITIAL_CONSULT_STATE,
      products
    );

    if (turn.action === 'open_page' || turn.action === 'prescribe_and_search') {
      autoSearchTimerRef.current = setTimeout(() => {
        if (sessionId !== mountedSessionRef.current) return;
        applyExtractedResult(turn);
      }, 120);
      return;
    }

    if (turn.action === 'dispensary_referral' && turn.dispensaryRecommendation) {
      setStatusNotice(
        `${turn.dispensaryRecommendation.medicineName} — ${turn.dispensaryRecommendation.safetyWarning}`
      );
      return;
    }

    setStatusNotice('Dobara Speak dabayein aur bolein.');
  };

  const startMediaRecorderCapture = async (
    recogLang: string,
    sessionId: number,
    allowSpeechFallback = true
  ) => {
    if (sessionId !== mountedSessionRef.current) return;

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      if (allowSpeechFallback) {
        geminiTranscribeUnavailableRef.current = true;
        startWebSpeechRecognition(recogLang, sessionId);
        return;
      }
      setMicActive(false);
      setRecordingAudioMode(false);
      setStatusNotice('Is browser mein mic support nahi hai.');
      return;
    }

    try {
      const stream = await acquireMicrophoneStream();

      if (sessionId !== mountedSessionRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      mediaStreamRef.current = stream;
      const mimeType = getSupportedRecorderMime();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      const chunks: BlobPart[] = [];
      let hasSentData = false;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunks.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        if (hasSentData || sessionId !== mountedSessionRef.current) return;
        hasSentData = true;
        stopAudioRecorderHardware();
        setMicActive(false);

        const actualMime = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(chunks, { type: actualMime });
        if (blob.size < 250) {
          setStatusNotice('Awaaz record nahi hui — Speak dabayein.');
          return;
        }

        setTranscribingAudio(true);
        setStatusNotice(null);
        try {
          const base64Audio = await blobToBase64(blob);
          const resp = await fetch('/api/voice-transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64Audio,
              mimeType: actualMime,
              langHint: recogLang,
            }),
          });
          const data = (await resp.json()) as {
            ok?: boolean;
            configured?: boolean;
            transcript?: string;
            error?: string;
          };

          if (sessionId !== mountedSessionRef.current) return;

          if (resp.ok && data.ok) {
            const spoken = data.transcript?.trim() || '';
            if (spoken) {
              handleUserUtterance(spoken, sessionId);
            } else {
              setStatusNotice('Awaaz sunai nahi di — Speak dabayein.');
            }
          } else if (data.configured === false) {
            geminiTranscribeUnavailableRef.current = true;
            if (allowSpeechFallback) {
              startWebSpeechRecognition(recogLang, sessionId);
            } else {
              setStatusNotice('Speak dabayein aur dobara bolein.');
            }
          } else if (allowSpeechFallback) {
            startWebSpeechRecognition(recogLang, sessionId);
          } else {
            setStatusNotice('Dobara Speak dabayein.');
          }
        } catch {
          if (sessionId === mountedSessionRef.current) {
            if (allowSpeechFallback) {
              startWebSpeechRecognition(recogLang, sessionId);
            } else {
              setStatusNotice('Dobara Speak dabayein.');
            }
          }
        } finally {
          if (sessionId === mountedSessionRef.current) {
            setTranscribingAudio(false);
          }
        }
      };

      // Adaptive RMS detector tuned for both quiet desktop PC mics and loud mobile mics
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          if (ctx.state === 'suspended') {
            void ctx.resume().catch(() => {});
          }
          audioContextRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 512;
          source.connect(analyser);

          const dataArr = new Uint8Array(analyser.fftSize);
          let minRms = 1;
          let heardVoice = false;
          let lastVoiceAt = Date.now();
          const startedAt = Date.now();

          meterIntervalRef.current = setInterval(() => {
            if (sessionId !== mountedSessionRef.current) return;
            analyser.getByteTimeDomainData(dataArr);
            let sumSquares = 0;
            for (let i = 0; i < dataArr.length; i += 1) {
              const norm = (dataArr[i] - 128) / 128;
              sumSquares += norm * norm;
            }
            const rms = Math.sqrt(sumSquares / dataArr.length);
            setMicLevel(Math.min(1, rms * 16));

            const elapsed = Date.now() - startedAt;
            if (rms > 0 && rms < minRms) {
              minRms = rms;
            }
            if (elapsed < 220) {
              return;
            }
            const noiseFloor = minRms < 1 ? minRms : 0.003;
            const voiceThreshold = Math.max(0.004, Math.min(0.014, noiseFloor * 2.2));

            if (rms > voiceThreshold) {
              heardVoice = true;
              lastVoiceAt = Date.now();
            } else if (
              heardVoice &&
              elapsed > 600 &&
              Date.now() - lastVoiceAt > 950
            ) {
              stopActiveRecorderSafely();
            } else if (!heardVoice && elapsed > 8000) {
              stopActiveRecorderSafely();
            }
          }, 90);
        }
      } catch {
        // Optional meter; max timeout handles stop
      }

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setRecordingAudioMode(true);
      setMicActive(true);
      setStatusNotice(null);

      maxRecordTimerRef.current = setTimeout(() => {
        stopActiveRecorderSafely();
      }, 10000);
    } catch (err: any) {
      setMicActive(false);
      setRecordingAudioMode(false);
      const errName = String(err?.name || '');
      if (allowSpeechFallback && errName !== 'NotAllowedError' && errName !== 'PermissionDeniedError') {
        startWebSpeechRecognition(recogLang, sessionId, errName);
        return;
      }
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setStatusNotice('Browser mein Mic Allow karein aur Speak dabayein.');
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setStatusNotice('Computer par Mic connected / ON karein aur Speak dabayein.');
      } else {
        setStatusNotice('Mic check karke Speak dabayein.');
      }
    }
  };

  const startWebSpeechRecognition = (
    recogLang: string,
    sessionId: number,
    priorMediaError = ''
  ) => {
    if (sessionId !== mountedSessionRef.current) return;

    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setMicActive(false);
      if (priorMediaError === 'NotAllowedError' || priorMediaError === 'PermissionDeniedError') {
        setStatusNotice('Mic Allow karein aur Speak dabayein.');
      } else if (priorMediaError === 'NotFoundError' || priorMediaError === 'DevicesNotFoundError') {
        setStatusNotice('Computer par Mic connected / ON karein aur Speak dabayein.');
      } else {
        setStatusNotice('Speak dabayein.');
      }
      return;
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.lang = recogLang === 'en-PK' ? 'en-US' : recogLang;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 3;

      latestTranscriptRef.current = '';
      setLiveTranscript('');

      let recognitionStarted = false;
      speechStartWatchdogRef.current = setTimeout(() => {
        if (!recognitionStarted && sessionId === mountedSessionRef.current) {
          try {
            recognition.onresult = null;
            recognition.onerror = null;
            recognition.onend = null;
            recognition.stop();
          } catch {
            // ignore
          }
          setStatusNotice('Computer par Mic check karke Speak dabayein.');
        }
      }, 1800);

      recognition.onstart = () => {
        recognitionStarted = true;
        if (speechStartWatchdogRef.current) {
          clearTimeout(speechStartWatchdogRef.current);
          speechStartWatchdogRef.current = null;
        }
        if (sessionId === mountedSessionRef.current) {
          setMicActive(true);
          setStatusNotice(null);
        }
      };

      recognition.onresult = (event: any) => {
        if (sessionId !== mountedSessionRef.current) return;
        let combined = '';
        let hasFinal = false;
        for (let i = 0; i < event.results.length; i += 1) {
          const res = event.results[i];
          combined += (combined ? ' ' : '') + (res[0]?.transcript || '');
          if (res.isFinal) hasFinal = true;
        }
        const trimmed = combined.trim();
        if (!trimmed) return;

        latestTranscriptRef.current = trimmed;
        setLiveTranscript(trimmed);

        if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
        const settleDelay = hasFinal ? 550 : 1000;
        pauseTimerRef.current = setTimeout(() => {
          handleUserUtterance(latestTranscriptRef.current, sessionId);
        }, settleDelay);
      };

      recognition.onerror = (evt: any) => {
        if (speechStartWatchdogRef.current) {
          clearTimeout(speechStartWatchdogRef.current);
          speechStartWatchdogRef.current = null;
        }
        if (sessionId !== mountedSessionRef.current) return;
        setMicActive(false);

        if (latestTranscriptRef.current.trim()) {
          handleUserUtterance(latestTranscriptRef.current, sessionId);
          return;
        }

        const code = String(evt?.error || '');
        if (code === 'language-not-supported' && recognition.lang !== 'en-US') {
          recognition.onend = null;
          startWebSpeechRecognition('en-US', sessionId, priorMediaError);
          return;
        }
        if (code === 'not-allowed' || priorMediaError === 'NotAllowedError') {
          setStatusNotice('Mic Allow karein aur Speak dabayein.');
        } else if (priorMediaError === 'NotFoundError' || priorMediaError === 'DevicesNotFoundError') {
          setStatusNotice('Computer par Mic connected / ON karein aur Speak dabayein.');
        } else {
          setStatusNotice('Speak dabayein aur dobara bolein.');
        }
      };

      recognition.onend = () => {
        if (speechStartWatchdogRef.current) {
          clearTimeout(speechStartWatchdogRef.current);
          speechStartWatchdogRef.current = null;
        }
        if (sessionId !== mountedSessionRef.current) return;
        setMicActive(false);
        if (latestTranscriptRef.current.trim()) {
          handleUserUtterance(latestTranscriptRef.current, sessionId);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setMicActive(false);
      setStatusNotice('Speak dabayein aur bolein.');
    }
  };

  const startListening = (recogLang: string, sessionId: number) => {
    if (sessionId !== mountedSessionRef.current) return;

    clearMicAndTimers();

    const canUseMediaRecorder =
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof MediaRecorder !== 'undefined';

    if (canUseMediaRecorder && !geminiTranscribeUnavailableRef.current) {
      void startMediaRecorderCapture(recogLang, sessionId, true);
      return;
    }

    startWebSpeechRecognition(recogLang, sessionId);
  };

  useEffect(() => {
    if (!isOpen) {
      mountedSessionRef.current += 1;
      stopSpeaking();
      clearMicAndTimers();
      return;
    }

    const sessionId = ++mountedSessionRef.current;
    setSelectedLang('roman');
    selectedLangRef.current = 'roman';
    setLiveTranscript('');
    setStatusNotice(null);
    setTranscribingAudio(false);

    if (isGreetingSpeaking) {
      clearMicAndTimers();
      return () => {
        mountedSessionRef.current += 1;
        clearMicAndTimers();
      };
    }

    stopSpeaking();
    startListening('en-US', sessionId);

    return () => {
      mountedSessionRef.current += 1;
      clearMicAndTimers();
    };
  }, [isOpen, isGreetingSpeaking]);

  const handleMicAction = () => {
    if (isGreetingSpeaking && onInterruptGreeting) {
      onInterruptGreeting();
      return;
    }
    if (recordingAudioMode && mediaRecorderRef.current?.state === 'recording') {
      stopActiveRecorderSafely();
      return;
    }
    if (micActive && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      if (latestTranscriptRef.current.trim()) {
        handleUserUtterance(latestTranscriptRef.current, mountedSessionRef.current);
      }
      return;
    }
    stopSpeaking();
    setLiveTranscript('');
    setStatusNotice(null);
    startListening('en-US', mountedSessionRef.current);
  };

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
            initial={{ opacity: 0, scale: 0.9, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 16 }}
            transition={{ duration: 0.24, ease: EASE_PRO }}
            className="relative w-full max-w-[340px] flex flex-col items-center rounded-3xl bg-gradient-to-b from-[#14261B] via-[#0A1810] to-[#040D07] text-white border-2 border-[#E5C143]/50 shadow-[0_25px_70px_rgba(0,0,0,0.85)] p-6 select-none z-10"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.12, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              transition={SPRING_BOUNCY}
              onClick={onClose}
              aria-label="Close voice search"
              className="anim-button-cycle absolute top-4 right-4 w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </motion.button>

            <div className="relative flex items-center justify-center mt-2 mb-4">
              <motion.div
                animate={{
                  scale: micActive ? [1, 1.32, 1] : [1, 1.1, 1],
                  opacity: micActive ? [0.4, 0.8, 0.4] : [0.2, 0.35, 0.2],
                }}
                transition={{ repeat: Infinity, duration: 1.3, ease: 'easeInOut' }}
                className="absolute w-24 h-24 rounded-full bg-[#E5C143]/25 blur-md pointer-events-none"
              />
              <button
                type="button"
                disabled={transcribingAudio}
                onClick={handleMicAction}
                aria-label={recordingAudioMode || micActive ? 'Stop listening' : 'Start listening'}
                className="relative w-20 h-20 rounded-full bg-gradient-to-br from-[#064E2B] via-[#0D7340] to-[#128C4B] border-2 border-[#E5C143] shadow-[0_0_28px_rgba(229,193,67,0.45)] flex items-center justify-center cursor-pointer hover:scale-105 transition-transform disabled:opacity-60"
              >
                {transcribingAudio ? (
                  <Loader2 className="w-8 h-8 text-[#F5CE3A] animate-spin" />
                ) : recordingAudioMode || micActive ? (
                  <Square className="w-6 h-6 text-[#F5CE3A] fill-[#F5CE3A] animate-pulse" />
                ) : (
                  <Mic className="w-8 h-8 text-[#E5C143]" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-center gap-1.5 h-5 mb-3">
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{
                    height: recordingAudioMode
                      ? Math.max(4, Math.min(20, 4 + micLevel * (10 + (i % 4) * 3)))
                      : micActive || isGreetingSpeaking
                      ? [4, 16 + (i % 3) * 4, 5]
                      : [4, 6, 4],
                  }}
                  transition={
                    recordingAudioMode
                      ? { duration: 0.08 }
                      : {
                          repeat: Infinity,
                          duration: 0.4 + (i % 3) * 0.12,
                          ease: 'easeInOut',
                        }
                  }
                  className="w-1.5 rounded-full bg-gradient-to-t from-[#E5C143] to-emerald-300"
                />
              ))}
            </div>

            <div className="text-sm font-bold text-[#F5CE3A] text-center min-h-[20px]">
              {isGreetingSpeaking
                ? 'Kya aap ko meri koi madad chahiye?'
                : transcribingAudio
                ? 'Samne nikaal raha hoon...'
                : recordingAudioMode || micActive
                ? 'Sun raha hoon — bolein...'
                : 'Bolen'}
            </div>

            {liveTranscript && (
              <div className="mt-2 px-3 py-1.5 rounded-xl bg-[#E5C143]/20 border border-[#E5C143]/40 text-xs font-semibold text-white text-center max-w-full truncate">
                {liveTranscript}
              </div>
            )}

            {statusNotice && (
              <p className="mt-2.5 text-xs text-amber-200 text-center">
                {statusNotice}
              </p>
            )}

            <button
              type="button"
              onClick={handleMicAction}
              disabled={transcribingAudio}
              className="anim-button-cycle mt-5 w-full py-3 rounded-full border-2 text-sm font-extrabold cursor-pointer inline-flex items-center justify-center gap-2 shadow-lg disabled:opacity-60"
            >
              {transcribingAudio ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Wait...</span>
                </>
              ) : recordingAudioMode || micActive ? (
                <>
                  <Square className="w-4 h-4 fill-current" />
                  <span>Stop &amp; Show</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  <span>Speak</span>
                </>
              )}
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
