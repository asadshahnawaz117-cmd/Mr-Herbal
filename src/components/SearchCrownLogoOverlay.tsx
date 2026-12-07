import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import asadCrownLogo from '../assets/images/asad_crown_logo_1796631271231.jpg';

interface SearchCrownLogoOverlayProps {
  searchLabel: string;
  durationMs?: number;
  onComplete: () => void;
}

interface GoldSparkle {
  angle: number;
  radius: number;
  angularSpeed: number;
  yOffset: number;
  size: number;
  alpha: number;
  phase: number;
  isEmerald: boolean;
}

export function SearchCrownLogoOverlay({
  searchLabel,
  durationMs = 5000,
  onComplete,
}: SearchCrownLogoOverlayProps) {
  const prefersReduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const [exiting, setExiting] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(() => Math.ceil(durationMs / 1000));

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const triggerComplete = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setExiting(true);
    setTimeout(() => {
      onCompleteRef.current();
    }, 360);
  };

  useEffect(() => {
    const startAt = Date.now();
    const exitStartMs = Math.max(400, durationMs - 360);

    const countdownInterval = setInterval(() => {
      const elapsed = Date.now() - startAt;
      const remaining = Math.max(0, Math.ceil((durationMs - elapsed) / 1000));
      setSecondsLeft(remaining);
    }, 200);

    const exitTimer = setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        setExiting(true);
      }
    }, exitStartMs);

    const doneTimer = setTimeout(() => {
      onCompleteRef.current();
    }, durationMs);

    return () => {
      clearInterval(countdownInterval);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [durationMs]);

  useEffect(() => {
    if (prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const startTime = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count = window.innerWidth < 640 ? 36 : 56;
    const sparkles: GoldSparkle[] = Array.from({ length: count }, (_, idx) => ({
      angle: Math.random() * Math.PI * 2,
      radius: 105 + Math.random() * (window.innerWidth < 640 ? 120 : 210),
      angularSpeed: (0.18 + Math.random() * 0.35) * (idx % 2 === 0 ? 1 : -1),
      yOffset: (Math.random() - 0.5) * (window.innerWidth < 640 ? 180 : 240),
      size: 1.3 + Math.random() * 2.4,
      alpha: 0.4 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      isEmerald: idx % 5 === 0,
    }));

    const renderFrame = (now: number) => {
      const elapsedSec = (now - startTime) / 1000;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w / 2;
      const cy = h / 2 - 12;

      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < sparkles.length; i += 1) {
        const s = sparkles[i];
        const a = s.angle + elapsedSec * s.angularSpeed;
        const pulse = 0.5 + 0.5 * Math.sin(elapsedSec * 3.8 + s.phase);
        const x = cx + Math.cos(a) * s.radius;
        const y = cy + Math.sin(a) * (s.radius * 0.58) + s.yOffset * 0.35;
        const opacity = s.alpha * (0.45 + 0.55 * pulse);

        ctx.save();
        ctx.fillStyle = s.isEmerald
          ? `rgba(74, 222, 128, ${opacity.toFixed(3)})`
          : `rgba(245, 206, 58, ${opacity.toFixed(3)})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = s.isEmerald
          ? 'rgba(74, 222, 128, 0.85)'
          : 'rgba(245, 206, 58, 0.9)';
        ctx.beginPath();
        ctx.arc(x, y, s.size * (0.85 + 0.3 * pulse), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(renderFrame);
    };

    animId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [prefersReduced]);

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label={`Opening ${searchLabel}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: exiting ? 0 : 1, scale: exiting ? 1.03 : 1 }}
      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[110] flex flex-col items-center justify-center px-4 overflow-hidden select-none"
      style={{
        background:
          'radial-gradient(circle at 50% 45%, #0C3522 0%, #051A11 52%, #020806 100%)',
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
      />

      {/* Ambient Royal Gold Glow */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={
          prefersReduced
            ? { opacity: 0.4, scale: 1 }
            : { opacity: [0.3, 0.6, 0.42], scale: [0.95, 1.06, 1] }
        }
        transition={{ duration: 2.8, repeat: prefersReduced ? 0 : Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute w-[300px] sm:w-[460px] h-[300px] sm:h-[460px] rounded-full bg-radial from-[#E5C143]/35 via-[#34D399]/14 to-transparent blur-2xl"
      />

      {/* Rotating Concentric Royal Gold & Emerald Rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative flex items-center justify-center"
      >
        <motion.svg
          viewBox="0 0 420 420"
          animate={prefersReduced ? undefined : { rotate: 360 }}
          transition={
            prefersReduced
              ? undefined
              : { repeat: Infinity, duration: 20, ease: 'linear' }
          }
          className="absolute w-[310px] h-[310px] sm:w-[430px] sm:h-[430px] drop-shadow-[0_0_16px_rgba(229,193,67,0.45)]"
        >
          <circle
            cx="210"
            cy="210"
            r="196"
            fill="none"
            stroke="#E5C143"
            strokeWidth="1.6"
            strokeDasharray="24 14 8 14"
            strokeOpacity="0.65"
          />
          <circle
            cx="210"
            cy="210"
            r="174"
            fill="none"
            stroke="#34D399"
            strokeWidth="2"
            strokeDasharray="10 18"
            strokeOpacity="0.55"
          />
        </motion.svg>

        <motion.svg
          viewBox="0 0 420 420"
          animate={prefersReduced ? undefined : { rotate: -360 }}
          transition={
            prefersReduced
              ? undefined
              : { repeat: Infinity, duration: 14, ease: 'linear' }
          }
          className="absolute w-[264px] h-[264px] sm:w-[366px] sm:h-[366px]"
        >
          <circle
            cx="210"
            cy="210"
            r="160"
            fill="none"
            stroke="#F5CE3A"
            strokeWidth="1.4"
            strokeDasharray="40 20"
            strokeOpacity="0.45"
          />
        </motion.svg>

        {/* Illuminated Crown Medallion Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.52, y: 24 }}
          animate={
            prefersReduced
              ? { opacity: 1, scale: 1, y: 0 }
              : {
                  opacity: 1,
                  scale: [0.52, 1.05, 1],
                  y: [24, -4, 0],
                }
          }
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10"
        >
          <motion.div
            animate={prefersReduced ? undefined : { y: [0, -6, 0] }}
            transition={
              prefersReduced
                ? undefined
                : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
            }
            className="relative w-60 h-60 sm:w-76 sm:h-76 rounded-full bg-white p-3 sm:p-4 border-4 border-[#E5C143] shadow-[0_0_55px_rgba(229,193,67,0.72),0_0_95px_rgba(52,211,153,0.35)] flex items-center justify-center overflow-hidden"
          >
            <img
              src={asadCrownLogo}
              alt="Asad webdeveloper golden crown logo"
              className="w-full h-full object-contain scale-105"
            />
            {!prefersReduced && (
              <motion.div
                aria-hidden="true"
                initial={{ x: '-130%' }}
                animate={{ x: ['-130%', '140%'] }}
                transition={{
                  duration: 1.6,
                  delay: 0.65,
                  repeat: Infinity,
                  repeatDelay: 1.4,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/55 to-transparent"
              />
            )}
          </motion.div>
        </motion.div>
      </div>

      {/* Search Destination Caption + 5s Progress Bar */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mt-7 flex flex-col items-center text-center max-w-md w-full"
      >
        <div className="text-xs font-bold tracking-[0.22em] uppercase text-[#E5C143]">
          Asad Web Developer
        </div>
        <h2 className="mt-1.5 text-lg sm:text-2xl font-extrabold text-white tracking-tight truncate max-w-full px-2">
          Opening &ldquo;{searchLabel}&rdquo;
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-emerald-100/85 tabular-nums">
          Loading your page in {secondsLeft}s...
        </p>

        {/* Smooth 5s compositor-only progress bar */}
        <div className="mt-4 w-56 sm:w-72 h-1.5 rounded-full bg-white/15 overflow-hidden border border-[#E5C143]/30">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: durationMs / 1000, ease: 'linear' }}
            style={{ transformOrigin: 'left center' }}
            className="w-full h-full bg-gradient-to-r from-[#E5C143] via-[#65D01E] to-[#E5C143]"
          />
        </div>
      </motion.div>

      <button
        type="button"
        onClick={triggerComplete}
        className="anim-button-cycle absolute bottom-5 right-5 z-20 px-4 py-1.5 rounded-full border text-xs font-bold tracking-wider transition-transform hover:scale-105 cursor-pointer shadow-lg"
      >
        Skip &rarr;
      </button>
    </motion.div>
  );
}
