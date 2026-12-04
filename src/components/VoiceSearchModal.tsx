import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Mic,
  Square,
  ArrowRight,
  RotateCcw,
  Clock,
  Stethoscope,
  Volume2,
  AlertTriangle,
  Copy,
  Check,
  Building2,
  Loader2,
} from 'lucide-react';
import { EASE_PRO, SPRING_BOUNCY } from './MotionPrimitives';
import { ProductItem, SectionPageId, CATALOG_PRODUCTS } from '../data/catalog';
import { speakPhrase, stopSpeaking } from '../lib/speech';
import {
  ASSISTANT_LANG_CONFIGS,
  AssistantLanguage,
  ConversationalTurnResult,
  detectSpokenLanguage,
  DispensaryRecommendation,
  DoctorConsultState,
  processConversationalTurn,
} from '../lib/voiceAssistantNlu';

interface VoiceSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSearchQuerySelect: (query: string) => void;
  onNavigatePage?: (pageId: SectionPageId) => void;
  onSelectProduct?: (product: ProductItem) => void;
  products?: ProductItem[];
}

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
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

export function VoiceSearchModal({
  isOpen,
  onClose,
  onSearchQuerySelect,
  onNavigatePage,
  onSelectProduct,
  products = CATALOG_PRODUCTS,
}: VoiceSearchModalProps) {
  const [selectedLang, setSelectedLang] = useState<AssistantLanguage>('roman');
  const [consultState, setConsultState] = useState<DoctorConsultState>(INITIAL_CONSULT_STATE);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [micActive, setMicActive] = useState(false);
  const [recordingAudioMode, setRecordingAudioMode] = useState(false);
  const [transcribingAudio, setTranscribingAudio] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [assistantSpeaking, setAssistantSpeaking] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [pendingExtraction, setPendingExtraction] = useState<ConversationalTurnResult | null>(null);
  const [dispensaryCard, setDispensaryCard] = useState<DispensaryRecommendation | null>(null);
  const [copiedMedicine, setCopiedMedicine] = useState(false);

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
  const forceRecorderModeRef = useRef(false);
  const mountedSessionRef = useRef(0);
  const latestTranscriptRef = useRef('');
  const lastSpokenAtRef = useRef<number>(0);
  const preserveSpeechOnCloseRef = useRef(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const selectedLangRef = useRef(selectedLang);
  const consultStateRef = useRef(consultState);

  useEffect(() => {
    selectedLangRef.current = selectedLang;
  }, [selectedLang]);

  useEffect(() => {
    consultStateRef.current = consultState;
  }, [consultState]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, liveTranscript, pendingExtraction, dispensaryCard]);

  const appendMessage = (sender: 'assistant' | 'user', text: string) => {
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, sender, text },
    ]);
  };

  const clearCountdownTimers = () => {
    if (autoSearchTimerRef.current) {
      clearTimeout(autoSearchTimerRef.current);
      autoSearchTimerRef.current = null;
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
    clearCountdownTimers();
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

  const applyExtractedResult = (result: ConversationalTurnResult, keepSpeaking = false) => {
    preserveSpeechOnCloseRef.current = keepSpeaking;
    if (!keepSpeaking) {
      stopSpeaking();
    }
    clearMicAndTimers();
    if (result.matchedPage && onNavigatePage) {
      onNavigatePage(result.matchedPage.pageId);
      onClose();
      return;
    }
    onSearchQuerySelect(result.finalQuery);
    onClose();
  };

  const speakAndThenListen = (
    spokenText: string,
    ttsLang: string,
    recogLang: string,
    sessionId: number
  ) => {
    if (sessionId !== mountedSessionRef.current) return;
    clearMicAndTimers();
    setAssistantSpeaking(true);
    speakPhrase(
      spokenText,
      () => {
        if (sessionId !== mountedSessionRef.current) return;
        setAssistantSpeaking(false);
        startListening(recogLang, sessionId);
      },
      ttsLang
    );
  };

  const handleUserUtterance = (
    rawText: string,
    sessionId: number,
    spokenEndedAt: number
  ) => {
    if (sessionId !== mountedSessionRef.current) return;
    const clean = rawText.trim();
    if (!clean) return;

    clearMicAndTimers();
    stopSpeaking();
    setAssistantSpeaking(false);
    setLiveTranscript('');
    latestTranscriptRef.current = '';
    setStatusNotice(null);
    setCopiedMedicine(false);
    appendMessage('user', clean);

    const detected = detectSpokenLanguage(clean);
    const activeLang = detected || selectedLangRef.current;
    if (detected && detected !== selectedLangRef.current) {
      setSelectedLang(detected);
      selectedLangRef.current = detected;
    }

    // Direct extraction or safety consultation without language prompt
    const cfg = ASSISTANT_LANG_CONFIGS[activeLang];
    const turn = processConversationalTurn(
      clean,
      activeLang,
      consultStateRef.current,
      products
    );

    setConsultState(turn.updatedConsultState);
    consultStateRef.current = turn.updatedConsultState;
    appendMessage('assistant', turn.assistantReplyText);

    if (turn.action === 'reply_greeting' || turn.action === 'ask_doctor_followup') {
      setPendingExtraction(null);
      setDispensaryCard(null);
      speakAndThenListen(
        turn.assistantReplySpeech,
        cfg.ttsLang,
        cfg.recogLang,
        sessionId
      );
      return;
    }

    // 3. Emergency or Dispensary Referral
    if (turn.action === 'dispensary_referral' && turn.dispensaryRecommendation) {
      setPendingExtraction(null);
      setDispensaryCard(turn.dispensaryRecommendation);
      speakAndThenListen(
        turn.assistantReplySpeech,
        cfg.ttsLang,
        cfg.recogLang,
        sessionId
      );
      return;
    }

    // 4. Verified Store Remedy / Direct Product / Page -> open immediately (~650ms flash)
    setDispensaryCard(null);
    setPendingExtraction(turn);
    const delayMs = Math.max(450, 700 - (Date.now() - spokenEndedAt));

    autoSearchTimerRef.current = setTimeout(() => {
      if (sessionId !== mountedSessionRef.current) return;
      applyExtractedResult(turn, true);
    }, delayMs);

    setAssistantSpeaking(true);
    speakPhrase(
      turn.assistantReplySpeech,
      () => {
        if (sessionId === mountedSessionRef.current) {
          setAssistantSpeaking(false);
        }
      },
      cfg.ttsLang
    );
  };

  // Universal Computer + Mobile Audio Recorder Engine (bilingual English + Urdu via Gemini transcription)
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
      setStatusNotice(
        'Is browser mein mic support nahi mila — Chrome ya Safari par kholein.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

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
        if (blob.size < 800) {
          setStatusNotice(ASSISTANT_LANG_CONFIGS[selectedLangRef.current].noSpeechRetryText);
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
              handleUserUtterance(spoken, sessionId, Date.now());
            } else {
              setStatusNotice('Awaaz saaf nahi aai — Mic dabaa kar English ya Urdu mein dobara bolein.');
            }
          } else if (data.configured === false) {
            geminiTranscribeUnavailableRef.current = true;
            if (allowSpeechFallback) {
              startWebSpeechRecognition(recogLang, sessionId);
            } else {
              setStatusNotice('Mic dabaa kar English ya Urdu mein dobara bolein.');
            }
          } else if (allowSpeechFallback) {
            startWebSpeechRecognition(recogLang, sessionId);
          } else {
            setStatusNotice(
              data.error || ASSISTANT_LANG_CONFIGS[selectedLangRef.current].noSpeechRetryText
            );
          }
        } catch {
          if (sessionId === mountedSessionRef.current) {
            if (allowSpeechFallback) {
              startWebSpeechRecognition(recogLang, sessionId);
            } else {
              setStatusNotice(ASSISTANT_LANG_CONFIGS[selectedLangRef.current].noSpeechRetryText);
            }
          }
        } finally {
          if (sessionId === mountedSessionRef.current) {
            setTranscribingAudio(false);
          }
        }
      };

      // Live RMS audio level & crisp 1.2s silence auto-stop
      try {
        const AudioCtx =
          window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
            setMicLevel(Math.min(1, rms * 7));

            if (rms > 0.014) {
              heardVoice = true;
              lastVoiceAt = Date.now();
            } else if (
              heardVoice &&
              Date.now() - startedAt > 650 &&
              Date.now() - lastVoiceAt > 1200
            ) {
              if (recorder.state === 'recording') {
                recorder.stop();
              }
            } else if (!heardVoice && Date.now() - startedAt > 8000) {
              if (recorder.state === 'recording') {
                recorder.stop();
              }
            }
          }, 90);
        }
      } catch {
        // Level meter optional; max timeout below handles stop cleanly
      }

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setRecordingAudioMode(true);
      setMicActive(true);
      setStatusNotice(null);

      maxRecordTimerRef.current = setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
        }
      }, 10000);
    } catch (err: any) {
      setMicActive(false);
      setRecordingAudioMode(false);
      const errName = String(err?.name || '');
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setStatusNotice(
          'Browser mein Mic permission Allow karein (address bar mein mic icon dabayein), phir upar Mic button par click karein.'
        );
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setStatusNotice(
          'Computer ya phone par koi microphone connected nahi mila — Mic check karke button dabayein.'
        );
      } else if (allowSpeechFallback) {
        startWebSpeechRecognition(recogLang, sessionId);
      } else {
        setStatusNotice(ASSISTANT_LANG_CONFIGS[selectedLangRef.current].noSpeechRetryText);
      }
    }
  };

  const startWebSpeechRecognition = (recogLang: string, sessionId: number) => {
    if (sessionId !== mountedSessionRef.current) return;

    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setMicActive(false);
      setStatusNotice('Mic dabaa kar English ya Urdu mein bolein.');
      return;
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.lang = recogLang;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 3;

      latestTranscriptRef.current = '';
      setLiveTranscript('');

      let recognitionStarted = false;
      speechStartWatchdogRef.current = setTimeout(() => {
        if (!recognitionStarted && sessionId === mountedSessionRef.current) {
          forceRecorderModeRef.current = true;
          try {
            recognition.onresult = null;
            recognition.onerror = null;
            recognition.onend = null;
            recognition.stop();
          } catch {
            // ignore
          }
          if (!geminiTranscribeUnavailableRef.current) {
            void startMediaRecorderCapture(recogLang, sessionId, false);
          } else {
            setStatusNotice('Mic button dabaa kar dobara bolein.');
          }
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
        lastSpokenAtRef.current = Date.now();
        setLiveTranscript(trimmed);

        if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
        const settleDelay = hasFinal ? 600 : 1100;
        const spokenAt = lastSpokenAtRef.current;
        pauseTimerRef.current = setTimeout(() => {
          handleUserUtterance(latestTranscriptRef.current, sessionId, spokenAt);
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
          handleUserUtterance(
            latestTranscriptRef.current,
            sessionId,
            lastSpokenAtRef.current || Date.now()
          );
          return;
        }

        const code = String(evt?.error || '');
        if (code === 'language-not-supported' && recogLang !== 'en-US') {
          recognition.onend = null;
          startWebSpeechRecognition('en-US', sessionId);
          return;
        }
        if (
          (code === 'network' ||
            code === 'service-not-allowed' ||
            code === 'audio-capture' ||
            code === 'aborted' ||
            code === 'not-allowed') &&
          !geminiTranscribeUnavailableRef.current
        ) {
          forceRecorderModeRef.current = true;
          recognition.onend = null;
          void startMediaRecorderCapture(recogLang, sessionId, false);
          return;
        }

        if (code === 'not-allowed') {
          setStatusNotice(
            'Browser mein Mic permission Allow karein (address bar mein mic icon dabayein), phir upar Mic button par click karein.'
          );
        } else {
          setStatusNotice(ASSISTANT_LANG_CONFIGS[selectedLangRef.current].noSpeechRetryText);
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
          handleUserUtterance(
            latestTranscriptRef.current,
            sessionId,
            lastSpokenAtRef.current || Date.now()
          );
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      forceRecorderModeRef.current = true;
      if (!geminiTranscribeUnavailableRef.current) {
        void startMediaRecorderCapture(recogLang, sessionId, false);
      } else {
        setStatusNotice('Mic button dabaa kar dobara bolein.');
      }
    }
  };

  const startListening = (recogLang: string, sessionId: number) => {
    if (sessionId !== mountedSessionRef.current) return;

    if (pauseTimerRef.current) {
      clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    if (speechStartWatchdogRef.current) {
      clearTimeout(speechStartWatchdogRef.current);
      speechStartWatchdogRef.current = null;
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
      // ignore
    }
    stopAudioRecorderHardware();

    // Primary: universal MediaRecorder + Gemini transcription handles English AND Urdu cleanly on Computer & Mobile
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
      if (!preserveSpeechOnCloseRef.current) {
        stopSpeaking();
      }
      preserveSpeechOnCloseRef.current = false;
      clearMicAndTimers();
      return;
    }

    preserveSpeechOnCloseRef.current = false;
    forceRecorderModeRef.current = false;
    const sessionId = ++mountedSessionRef.current;
    setSelectedLang('roman');
    selectedLangRef.current = 'roman';
    setConsultState(INITIAL_CONSULT_STATE);
    consultStateRef.current = INITIAL_CONSULT_STATE;
    setPendingExtraction(null);
    setDispensaryCard(null);
    setCopiedMedicine(false);
    setLiveTranscript('');
    setStatusNotice(null);
    setTranscribingAudio(false);

    setMessages([
      {
        id: 'init-greet',
        sender: 'assistant',
        text: 'Bolen (English ya Urdu mein)! Maslan "Oil", "Dava", "Home Page", ya kisi bhi dawai/bimari ka naam — foran samne aa jaye ga.',
      },
    ]);

    startListening('en-PK', sessionId);

    return () => {
      mountedSessionRef.current += 1;
      if (!preserveSpeechOnCloseRef.current) {
        stopSpeaking();
      }
      clearMicAndTimers();
    };
  }, [isOpen]);

  const langCfg = ASSISTANT_LANG_CONFIGS[selectedLang];

  const handleKeepTalkingWithDoctor = () => {
    clearCountdownTimers();
    stopSpeaking();
    setPendingExtraction(null);
    setDispensaryCard(null);
    setConsultState({ symptomKey: null, followUpCount: 0, notes: [] });
    consultStateRef.current = { symptomKey: null, followUpCount: 0, notes: [] };
    setAssistantSpeaking(false);
    startListening('en-PK', mountedSessionRef.current);
  };

  const handleCopyMedicineName = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMedicine(true);
      setTimeout(() => setCopiedMedicine(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleMicOrbClick = () => {
    if (recordingAudioMode && mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
      return;
    }
    stopSpeaking();
    setAssistantSpeaking(false);
    clearCountdownTimers();
    setPendingExtraction(null);
    setStatusNotice(null);
    startListening('en-PK', mountedSessionRef.current);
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
            initial={{ opacity: 0, scale: 0.88, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 20 }}
            transition={{ duration: 0.28, ease: EASE_PRO }}
            className="relative w-full max-w-[460px] max-h-[90vh] flex flex-col rounded-3xl bg-gradient-to-b from-[#14261B] via-[#0A1810] to-[#040D07] text-white border-2 border-[#E5C143]/45 shadow-[0_25px_70px_rgba(0,0,0,0.85)] p-5 select-none z-10"
          >
            {/* Header + Close */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-full bg-[#064E2B] border border-[#E5C143] flex items-center justify-center text-[#F5CE3A]">
                  <Stethoscope className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="text-xs font-extrabold text-[#F5CE3A] uppercase tracking-wider">
                    Karar Matab Voice Search
                  </div>
                  <div className="text-[11px] text-emerald-200/80">
                    English ya Urdu mein bolen — foran samne aa jaye ga
                  </div>
                </div>
              </div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.12, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                transition={SPRING_BOUNCY}
                onClick={onClose}
                aria-label="Close voice assistant"
                className="anim-button-cycle w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>

            {/* Voice Orb & Status */}
            <div className="flex items-center gap-3.5 py-3 px-1">
              <div className="relative shrink-0 flex items-center justify-center">
                <motion.div
                  animate={{
                    scale: micActive || assistantSpeaking ? [1, 1.28, 1] : [1, 1.08, 1],
                    opacity: micActive || assistantSpeaking ? [0.35, 0.75, 0.35] : [0.2, 0.35, 0.2],
                  }}
                  transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
                  className="absolute w-16 h-16 rounded-full bg-[#E5C143]/25 blur-md pointer-events-none"
                />
                <button
                  type="button"
                  disabled={transcribingAudio}
                  onClick={handleMicOrbClick}
                  aria-label={recordingAudioMode ? 'Stop and search voice' : 'Tap mic to speak'}
                  className="relative w-14 h-14 rounded-full bg-gradient-to-br from-[#064E2B] via-[#0D7340] to-[#128C4B] border-2 border-[#E5C143] shadow-[0_0_24px_rgba(229,193,67,0.45)] flex items-center justify-center cursor-pointer hover:scale-105 transition-transform disabled:opacity-60"
                >
                  {transcribingAudio ? (
                    <Loader2 className="w-6 h-6 text-[#F5CE3A] animate-spin" />
                  ) : assistantSpeaking ? (
                    <Volume2 className="w-6 h-6 text-[#F5CE3A] animate-pulse" />
                  ) : recordingAudioMode ? (
                    <Square className="w-5 h-5 text-[#F5CE3A] fill-[#F5CE3A] animate-pulse" />
                  ) : (
                    <Mic className={`w-6 h-6 text-[#E5C143] ${micActive ? 'animate-pulse' : ''}`} />
                  )}
                </button>
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-[#F5CE3A]">
                  {transcribingAudio
                    ? 'Awaaz samajh kar samne nikaal raha hoon...'
                    : assistantSpeaking
                    ? 'Bol raha hoon — foran baat karne ke liye Mic dabayein'
                    : recordingAudioMode
                    ? 'Mic sun raha hai (English ya Urdu) — bol kar ruk jayein ya Mic dabayein'
                    : micActive
                    ? 'Sun raha hoon — English ya Urdu mein bolen...'
                    : 'Mic dabaa kar English ya Urdu mein bolen'}
                </div>
                <div className="flex items-center gap-1 h-4 mt-1">
                  {[...Array(8)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{
                        height: recordingAudioMode
                          ? Math.max(4, Math.min(18, 4 + micLevel * (10 + (i % 4) * 3)))
                          : micActive || assistantSpeaking
                          ? [4, 14 + (i % 3) * 4, 5]
                          : [4, 6, 4],
                      }}
                      transition={
                        recordingAudioMode
                          ? { duration: 0.08 }
                          : {
                              repeat: Infinity,
                              duration: 0.42 + (i % 3) * 0.12,
                              ease: 'easeInOut',
                            }
                      }
                      className="w-1 rounded-full bg-gradient-to-t from-[#E5C143] to-emerald-300"
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Live Two-Way Conversation & Dispensary Slip */}
            <div className="flex-1 min-h-[170px] max-h-[300px] overflow-y-auto space-y-2.5 pr-1 py-2">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed select-text ${
                      msg.sender === 'assistant'
                        ? 'bg-[#064E2B]/85 border border-[#E5C143]/40 text-white rounded-tl-xs'
                        : 'bg-[#E5C143] text-[#112A1B] font-semibold rounded-tr-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {liveTranscript && (
                <div className="flex justify-end">
                  <div className="max-w-[88%] rounded-2xl rounded-tr-xs px-3.5 py-2 text-xs bg-[#E5C143]/70 text-[#112A1B] font-semibold italic">
                    {liveTranscript}...
                  </div>
                </div>
              )}

              {/* Non-Store Dispensary / Emergency Referral Card */}
              {dispensaryCard && (
                <div
                  className={`rounded-2xl p-3.5 border-2 space-y-2.5 select-text ${
                    dispensaryCard.isEmergency
                      ? 'bg-red-950/90 border-red-400 text-white'
                      : 'bg-amber-950/75 border-[#E5C143] text-white'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {dispensaryCard.isEmergency ? (
                      <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
                    ) : (
                      <Building2 className="w-5 h-5 text-[#F5CE3A] shrink-0" />
                    )}
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#F5CE3A]">
                      {dispensaryCard.isEmergency
                        ? 'Emergency Medical Warning'
                        : 'Store Mein Nahi Hai — Nearby Dispensary Parchi'}
                    </span>
                  </div>

                  <p className="text-[11px] text-amber-100 leading-snug">
                    {dispensaryCard.dispensaryNote}
                  </p>

                  <div className="bg-black/45 rounded-xl p-2.5 border border-white/15 space-y-1">
                    <div className="text-[10px] uppercase tracking-wider text-emerald-300 font-bold">
                      Dawai / Checkup ka Naam:
                    </div>
                    <div className="text-base font-extrabold text-[#F5CE3A]">
                      {dispensaryCard.medicineName}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-emerald-300 font-bold pt-1">
                      Spelling (Likh Lein / Dikhayein):
                    </div>
                    <div className="font-mono text-xs font-bold tracking-widest text-white bg-white/10 rounded-lg px-2.5 py-1.5 break-words">
                      {dispensaryCard.spelledOut}
                    </div>
                  </div>

                  <div className="text-xs text-white/95 space-y-1">
                    <div>
                      <strong className="text-[#F5CE3A]">Maqsad:</strong> {dispensaryCard.purpose}
                    </div>
                    <div>
                      <strong className="text-[#F5CE3A]">Tareeqa:</strong> {dispensaryCard.dosageNote}
                    </div>
                    <div className="text-amber-200 font-semibold">
                      <strong>Safety Check:</strong> {dispensaryCard.safetyWarning}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {!dispensaryCard.isEmergency && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleCopyMedicineName(dispensaryCard.medicineName)}
                          className="anim-button-cycle px-3 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer flex items-center gap-1"
                        >
                          {copiedMedicine ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy Name</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            speakPhrase(
                              `Medicine name is ${dispensaryCard.medicineName}. Spelling: ${dispensaryCard.spelledOut.replace(
                                /-/g,
                                ', '
                              )}`,
                              undefined,
                              'en-US'
                            )
                          }
                          className="anim-button-cycle px-3 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer flex items-center gap-1"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Spell Dobara Sunein</span>
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={handleKeepTalkingWithDoctor}
                      className="anim-button-cycle px-3 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Aur Sawal Poochein</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Verified Karar Matab Herbal Recommendation */}
              {pendingExtraction && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-center gap-2 px-3 py-1.5 rounded-full bg-[#E5C143]/20 border border-[#E5C143]/50 text-[#F5CE3A] text-xs font-extrabold">
                    <Clock className="w-3.5 h-3.5 animate-spin" />
                    <span>Samne nikaal raha hoon...</span>
                  </div>

                  {pendingExtraction.matchedProducts.length > 0 && (
                    <div className="space-y-1.5">
                      {pendingExtraction.matchedProducts.map((prod) => (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => {
                            stopSpeaking();
                            clearMicAndTimers();
                            if (onSelectProduct) {
                              onSelectProduct(prod);
                              onClose();
                            } else {
                              applyExtractedResult(pendingExtraction);
                            }
                          }}
                          className="w-full flex items-center gap-2.5 p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-left transition-colors cursor-pointer"
                        >
                          <img
                            src={prod.image}
                            alt={prod.name}
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded-lg object-contain bg-white p-0.5 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-white truncate">{prod.name}</div>
                            <div className="text-[10px] text-emerald-200 truncate">{prod.category}</div>
                          </div>
                          <div className="text-xs font-extrabold text-[#F5CE3A] shrink-0">
                            Rs. {prod.price.toLocaleString()}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => applyExtractedResult(pendingExtraction)}
                      className="anim-button-cycle flex-1 py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <span>{langCfg.showNowLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleKeepTalkingWithDoctor}
                      className="anim-button-cycle py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{langCfg.askAgainLabel}</span>
                    </button>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {statusNotice && (
              <p className="text-[11px] text-amber-200 bg-amber-950/50 rounded-lg px-3 py-2 border border-amber-400/30 my-1.5 text-center">
                {statusNotice}
              </p>
            )}

            <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] text-emerald-200/75">
              <span>Bolen: &ldquo;Oil&rdquo;, &ldquo;Dava&rdquo;, &ldquo;Home Page&rdquo;, ya kisi bhi dawai ka naam</span>
              <button
                type="button"
                onClick={handleMicOrbClick}
                disabled={transcribingAudio}
                className="anim-button-cycle px-3 py-1.5 rounded-full border text-[11px] font-bold cursor-pointer shrink-0 inline-flex items-center gap-1 disabled:opacity-60"
              >
                <Mic className="w-3.5 h-3.5" />
                <span>{recordingAudioMode ? 'Stop' : 'Speak'}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
