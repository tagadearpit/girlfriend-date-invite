'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Sparkles } from 'lucide-react';

type BoyPose = 'walk' | 'sit' | 'kiss' | 'wave' | 'shy' | 'hop' | 'carried';

const SWEET_WHISPERS = [
  'Mwah, Priya!',
  'Hi, Priya!',
  'Saved this rose',
  'See you soon',
  'Hehe, tickles!',
  'Just for you',
];

interface Position {
  x: number;
  y: number;
}

interface KissHeart {
  id: number;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  scale: number;
  delay: number;
  spark?: boolean;
}

interface TrailDot {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
}

export default function LittleBoyCompanion() {
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState<Position>({ x: 140, y: 500 });
  const [facing, setFacing] = useState<1 | -1>(1);
  const [pose, setPose] = useState<BoyPose>('wave');
  const [isOnWindow, setIsOnWindow] = useState(false);
  const [moveDuration, setMoveDuration] = useState(2.8);
  const [isBlinking, setIsBlinking] = useState(false);
  const [squish, setSquish] = useState(false);
  const [whisper, setWhisper] = useState<string | null>(null);
  const [kissHearts, setKissHearts] = useState<KissHeart[]>([]);
  const [trail, setTrail] = useState<TrailDot[]>([]);

  const windowSillRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef({ w: 1200, h: 800 });
  const sillAnchorRef = useRef<Position>({ x: 960, y: 640 });
  const posRef = useRef<Position>({ x: 140, y: 500 });
  const facingRef = useRef<1 | -1>(1);
  const whisperIdxRef = useRef(0);
  const fxIdRef = useRef(0);
  const isDraggingRef = useRef(false);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const movedDuringDragRef = useRef(false);
  const behaviorTimerRef = useRef<number | null>(null);
  const subTimerRef = useRef<number | null>(null);
  const whisperTimerRef = useRef<number | null>(null);
  const tapToggleRef = useRef(0);

  useEffect(() => {
    posRef.current = pos;
  }, [pos]);

  useEffect(() => {
    facingRef.current = facing;
  }, [facing]);

  const measureSill = useCallback(() => {
    viewportRef.current = { w: window.innerWidth, h: window.innerHeight };
    const el = windowSillRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      // Place seat center slightly left of the miniature flower pot on the sill
      sillAnchorRef.current = {
        x: rect.left + rect.width * 0.42,
        y: rect.top - 48,
      };
    } else {
      sillAnchorRef.current = {
        x: window.innerWidth - 120,
        y: window.innerHeight - 104,
      };
    }
  }, []);

  const showWhisper = useCallback((custom?: string) => {
    const next = custom ?? SWEET_WHISPERS[whisperIdxRef.current % SWEET_WHISPERS.length];
    whisperIdxRef.current += 1;
    setWhisper(next);
    if (whisperTimerRef.current !== null) {
      window.clearTimeout(whisperTimerRef.current);
    }
    whisperTimerRef.current = window.setTimeout(() => {
      setWhisper(null);
    }, 2400);
  }, []);

  const triggerSquish = useCallback(() => {
    setSquish(true);
    window.setTimeout(() => setSquish(false), 320);
  }, []);

  // Emit a delicate curving ribbon of floating hearts from his lips/hand!
  const emitKissHearts = useCallback((dir: 1 | -1, count = 4) => {
    const base = posRef.current;
    const lipX = base.x + dir * 24;
    const lipY = base.y - 4;
    const batch: KissHeart[] = Array.from({ length: count }, (_, i) => {
      fxIdRef.current += 1;
      return {
        id: fxIdRef.current,
        startX: lipX,
        startY: lipY,
        dx: dir * (58 + i * 24 + Math.random() * 18),
        dy: -54 - i * 16 - Math.random() * 24,
        scale: 0.8 + i * 0.12,
        delay: i * 0.16,
        spark: i === count - 1,
      };
    });
    setKissHearts((prev) => [...prev.slice(-10), ...batch]);
    window.setTimeout(() => {
      setKissHearts((prev) => prev.filter((h) => !batch.some((b) => b.id === h.id)));
    }, 2200);
  }, []);

  const clampPosition = useCallback((x: number, y: number) => {
    const { w, h } = viewportRef.current;
    return {
      x: Math.max(62, Math.min(w - 62, x)),
      y: Math.max(108, Math.min(h - 76, y)),
    };
  }, []);

  // Initialize character and glowing window sill coordinates
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      measureSill();
      const startX = Math.max(88, Math.min(180, window.innerWidth * 0.16));
      const startY = Math.max(150, window.innerHeight - 82);
      setPos({ x: startX, y: startY });
      setFacing(1);
      setMounted(true);
      setPose('kiss');
      emitKissHearts(1, 4);
      showWhisper('Mwah, Priya!');
    });

    const handleResize = () => {
      measureSill();
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [emitKissHearts, measureSill, showWhisper]);

  // Occasional gentle blinking eyes
  useEffect(() => {
    if (!mounted) return;
    let blinkTimeout: number | null = null;
    const scheduleBlink = () => {
      const delay = 2200 + Math.random() * 2900;
      blinkTimeout = window.setTimeout(() => {
        setIsBlinking(true);
        window.setTimeout(() => setIsBlinking(false), 140);
        scheduleBlink();
      }, delay);
    };
    scheduleBlink();
    return () => {
      if (blinkTimeout !== null) window.clearTimeout(blinkTimeout);
    };
  }, [mounted]);

  // Soft glowing petal/sparkle footsteps when skip-walking
  useEffect(() => {
    if (!mounted || pose !== 'walk') return;
    const colors = ['#f6c6c0', '#f7dab5', '#eba1ae'];
    const interval = window.setInterval(() => {
      const p = posRef.current;
      fxIdRef.current += 1;
      const dot: TrailDot = {
        id: fxIdRef.current,
        x: p.x + (Math.random() - 0.5) * 18,
        y: p.y + 44 + (Math.random() - 0.5) * 6,
        size: 4 + Math.random() * 4.5,
        color: colors[Math.floor(Math.random() * colors.length)],
      };
      setTrail((prev) => [...prev.slice(-10), dot]);
      window.setTimeout(() => {
        setTrail((prev) => prev.filter((item) => item.id !== dot.id));
      }, 1300);
    }, 320);

    return () => window.clearInterval(interval);
  }, [mounted, pose]);

  // Autonomous playful behavior: walks around, climbs & sits on the real twilight window ledge, blows floating kisses!
  useEffect(() => {
    if (!mounted) return;

    const clearSub = () => {
      if (subTimerRef.current !== null) {
        window.clearTimeout(subTimerRef.current);
        subTimerRef.current = null;
      }
    };

    const scheduleNext = (delayMs: number) => {
      if (behaviorTimerRef.current !== null) {
        window.clearTimeout(behaviorTimerRef.current);
      }
      behaviorTimerRef.current = window.setTimeout(() => {
        if (isDraggingRef.current) {
          scheduleNext(1200);
          return;
        }
        clearSub();
        measureSill();

        const { w, h } = viewportRef.current;
        const curr = posRef.current;
        const sill = sillAnchorRef.current;
        const roll = Math.random();

        if (roll < 0.42) {
          // Walk right over to the real glowing twilight window ledge & sit dangling feet!
          const dist = Math.hypot(sill.x - curr.x, sill.y - curr.y);
          const dur = Math.max(1.8, Math.min(4.0, dist / 125));
          setFacing(sill.x >= curr.x ? 1 : -1);
          setMoveDuration(dur);
          setIsOnWindow(false);
          setPos({ x: sill.x, y: sill.y });
          setPose('walk');
          subTimerRef.current = window.setTimeout(() => {
            if (isDraggingRef.current) return;
            setFacing(-1); // Look warmly toward Priya & the message
            setIsOnWindow(true);
            setPose('sit');
            triggerSquish();
            // After settling onto the window sill, blow a cute kiss!
            subTimerRef.current = window.setTimeout(() => {
              if (!isDraggingRef.current) {
                setPose('kiss');
                emitKissHearts(-1, 4);
                if (Math.random() < 0.65) showWhisper('Mwah, Priya!');
              }
            }, 1800);
          }, dur * 1000);
          scheduleNext(dur * 1000 + 5400);
        } else if (roll < 0.68) {
          // Skip-walk across the dusk screen leaving glowing petals
          const targetX = 86 + Math.random() * Math.max(120, w - 260);
          const targetY =
            Math.random() < 0.65
              ? h - 82
              : 170 + Math.random() * Math.max(180, h - 300);
          const dist = Math.hypot(targetX - curr.x, targetY - curr.y);
          const dur = Math.max(1.9, Math.min(4.3, dist / 118));
          const dir: 1 | -1 = targetX >= curr.x ? 1 : -1;
          setFacing(dir);
          setMoveDuration(dur);
          setIsOnWindow(false);
          setPos({ x: targetX, y: targetY });
          setPose('walk');
          subTimerRef.current = window.setTimeout(() => {
            if (isDraggingRef.current) return;
            const faceCenter: 1 | -1 = targetX < w * 0.5 ? 1 : -1;
            setFacing(faceCenter);
            const nextAction = Math.random() < 0.5 ? 'kiss' : 'wave';
            setPose(nextAction);
            if (nextAction === 'kiss') {
              emitKissHearts(faceCenter, 4);
            }
          }, dur * 1000);
          scheduleNext(dur * 1000 + 2800);
        } else if (roll < 0.85) {
          // Blow a sweet kiss right where he is standing/sitting!
          const dir: 1 | -1 = curr.x < w * 0.5 ? 1 : -1;
          setFacing(dir);
          setPose('kiss');
          emitKissHearts(dir, 5);
          if (Math.random() < 0.6) showWhisper('Mwah, Priya!');
          scheduleNext(3400);
        } else {
          // Shyly hold up his blooming rose and sway softly
          setPose('shy');
          if (Math.random() < 0.5) showWhisper('Saved this rose');
          scheduleNext(3100);
        }
      }, delayMs);
    };

    scheduleNext(2600);
    return () => {
      if (behaviorTimerRef.current !== null) window.clearTimeout(behaviorTimerRef.current);
      clearSub();
      if (whisperTimerRef.current !== null) window.clearTimeout(whisperTimerRef.current);
    };
  }, [mounted, emitKissHearts, measureSill, showWhisper, triggerSquish]);

  // Dragging & playful tapping
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    if (subTimerRef.current !== null) window.clearTimeout(subTimerRef.current);
    isDraggingRef.current = true;
    movedDuringDragRef.current = false;
    setIsOnWindow(false);
    dragOffsetRef.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
    setMoveDuration(0.05);
    setPose('carried');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const rawX = e.clientX - dragOffsetRef.current.x;
    const rawY = e.clientY - dragOffsetRef.current.y;
    if (Math.hypot(rawX - pos.x, rawY - pos.y) > 4) {
      movedDuringDragRef.current = true;
    }
    const clamped = clampPosition(rawX, rawY);
    setFacing(rawX >= pos.x ? 1 : -1);
    setPos(clamped);
  };

  const handlePointerUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;

    if (!movedDuringDragRef.current) {
      // Alternate between blowing a big floating-heart kiss and a joyful double-hop wave!
      tapToggleRef.current += 1;
      const doKiss = tapToggleRef.current % 2 === 1;
      if (doKiss) {
        const dir = facingRef.current;
        setPose('kiss');
        triggerSquish();
        emitKissHearts(dir, 5);
        showWhisper('Mwah, Priya!');
      } else {
        setPose('hop');
        triggerSquish();
        emitKissHearts(facingRef.current, 3);
        showWhisper();
        subTimerRef.current = window.setTimeout(() => {
          if (!isDraggingRef.current) setPose(isOnWindow ? 'sit' : 'wave');
        }, 720);
      }
      return;
    }

    // If dropped near the glowing twilight window sill, gently perch him on it!
    measureSill();
    const p = posRef.current;
    const sill = sillAnchorRef.current;
    const distToSill = Math.hypot(p.x - sill.x, p.y - sill.y);
    if (distToSill < 115) {
      setMoveDuration(0.38);
      setFacing(-1);
      setPos(sill);
      setIsOnWindow(true);
      setPose('sit');
      triggerSquish();
      subTimerRef.current = window.setTimeout(() => {
        if (!isDraggingRef.current) {
          setPose('kiss');
          emitKissHearts(-1, 4);
          showWhisper('Cozy window!');
        }
      }, 520);
    } else {
      const { h } = viewportRef.current;
      if (p.y > h - 160) {
        setMoveDuration(0.45);
        setPos({ x: p.x, y: h - 82 });
      }
      setPose('sit');
      triggerSquish();
      emitKissHearts(facingRef.current, 3);
    }
  };

  if (!mounted) return null;

  const isWalking = pose === 'walk';
  const isSittingPose = pose === 'sit' || (isOnWindow && (pose === 'kiss' || pose === 'shy' || pose === 'wave'));
  const isKissing = pose === 'kiss';
  const isWaving = pose === 'wave';
  const isShy = pose === 'shy';
  const isHopping = pose === 'hop';
  const isCarried = pose === 'carried';
  const happyEyes = isWaving || isHopping;

  return (
    <>
      {/* COZY GLOWING ARCHED TWILIGHT WINDOW LEDGE */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-4 right-4 sm:bottom-7 sm:right-10 z-20 flex flex-col items-center"
      >
        {/* Warm window halo */}
        <div
          className="absolute -inset-6 rounded-full blur-2xl opacity-35 animate-candle-breath"
          style={{
            background:
              'radial-gradient(circle, rgba(244,207,160,0.45) 0%, rgba(230,168,156,0.22) 48%, transparent 76%)',
          }}
        />

        {/* Arched glass frame */}
        <div
          className="relative w-[132px] h-[116px] sm:w-[162px] sm:h-[138px] p-[6px] bg-gradient-to-b from-[#6e464d] via-[#4a2e38] to-[#2e1c25] shadow-[0_12px_40px_rgba(8,3,7,0.65),inset_0_1px_1px_rgba(255,228,210,0.3)]"
          style={{ borderRadius: '999px 999px 6px 6px' }}
        >
          {/* Glowing twilight glass panes */}
          <div
            className="relative w-full h-full overflow-hidden"
            style={{
              borderRadius: '999px 999px 3px 3px',
              background:
                'linear-gradient(180deg, #271630 0%, #5c334c 48%, #c9857c 86%, #f0c29e 100%)',
            }}
          >
            {/* Faint twinkling stars inside glass */}
            <motion.span
              animate={{ opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 2.6, repeat: Infinity }}
              className="absolute top-[22%] left-[26%] w-[2.5px] h-[2.5px] rounded-full bg-[#fff3df]"
            />
            <motion.span
              animate={{ opacity: [0.85, 0.25, 0.85] }}
              transition={{ duration: 3.1, repeat: Infinity }}
              className="absolute top-[16%] right-[30%] w-[2px] h-[2px] rounded-full bg-[#ffe6c4]"
            />
            <motion.span
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2.1, repeat: Infinity }}
              className="absolute top-[36%] left-[18%] w-[2px] h-[2px] rounded-full bg-[#fff1dc]"
            />

            {/* Soft crescent moon */}
            <div className="absolute top-[17%] right-[22%] w-[18px] h-[18px] rounded-full shadow-[-4px_2px_0_0_#fae0c0] rotate-[-18deg] opacity-90" />

            {/* Soft rose-gold interior window light reflection */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/8 to-transparent" />

            {/* Delicate cross mullions */}
            <span className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3.5px] bg-[#4a2e38]/90 shadow-sm" />
            <span className="absolute inset-x-0 top-[54%] -translate-y-1/2 h-[3.5px] bg-[#4a2e38]/90 shadow-sm" />
          </div>
        </div>

        {/* Sculpted warm glowing wooden window ledge/sill where he actually sits */}
        <div
          ref={windowSillRef}
          className="relative -mt-[2px] w-[158px] sm:w-[194px] h-[15px] rounded-full bg-gradient-to-b from-[#8c5a57] via-[#5e383d] to-[#341d25] border-t border-[rgba(255,222,198,0.42)] shadow-[0_12px_28px_rgba(8,3,7,0.75)]"
        >
          {/* Soft warm bounce highlight across top of sill */}
          <span className="absolute top-[1px] inset-x-4 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#f6cfa6]/55 to-transparent" />

          {/* Tiny adorable flower pot tucked on the far right corner of the sill */}
          <div className="absolute -top-[20px] right-[14px] flex flex-col items-center">
            {/* Tiny rose blossoms */}
            <div className="relative w-[18px] h-[10px]">
              <span className="absolute left-[1px] bottom-0 w-[6px] h-[6px] rounded-full bg-[#f49ca4] shadow-[0_0_6px_rgba(244,160,166,0.7)]" />
              <span className="absolute right-[1px] bottom-[1px] w-[5.5px] h-[5.5px] rounded-full bg-[#f7d0b5]" />
              <span className="absolute left-[6px] bottom-[2px] w-[6px] h-[6px] rounded-full bg-[#e67f8c]" />
              <span className="absolute left-[3px] -bottom-[1px] w-[12px] h-[4px] rounded-full bg-[#5b8262]" />
            </div>
            {/* Tiny terracotta pot */}
            <div
              className="w-[14px] h-[12px] bg-gradient-to-b from-[#b9776d] to-[#7d4745] rounded-b-[4px] border-t border-[#d99d91]/60"
              style={{ clipPath: 'polygon(0 0, 100% 0, 86% 100%, 14% 100%)' }}
            />
          </div>
        </div>
      </div>

      {/* Soft glowing rose-gold footstep petals while walking */}
      <div aria-hidden="true" className="fixed inset-0 z-30 pointer-events-none">
        <AnimatePresence>
          {trail.map((dot) => (
            <motion.span
              key={dot.id}
              initial={{ opacity: 0.72, scale: 1 }}
              animate={{ opacity: 0, scale: 0.25, y: -14 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.25, ease: 'easeOut' }}
              style={{
                left: dot.x,
                top: dot.y,
                width: dot.size,
                height: dot.size,
                backgroundColor: dot.color,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full blur-[0.4px] shadow-[0_0_8px_rgba(244,207,160,0.5)]"
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Floating heart kisses traveling through the twilight air */}
      <div aria-hidden="true" className="fixed inset-0 z-50 pointer-events-none">
        <AnimatePresence>
          {kissHearts.map((kh) => (
            <motion.span
              key={kh.id}
              initial={{
                opacity: 0,
                x: kh.startX,
                y: kh.startY,
                scale: 0.35,
              }}
              animate={{
                opacity: [0, 1, 0.95, 0],
                x: kh.startX + kh.dx,
                y: kh.startY + kh.dy,
                scale: [0.45, kh.scale * 1.15, kh.scale * 0.95],
                rotate: [0, kh.dx > 0 ? 16 : -16, kh.dx > 0 ? -8 : 8],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 1.65,
                delay: kh.delay,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="absolute left-0 top-0"
            >
              {kh.spark ? (
                <Sparkles className="w-4 h-4 text-champagne drop-shadow-[0_0_8px_rgba(244,207,160,0.8)]" />
              ) : (
                <Heart className="w-4 h-4 text-[#f6939e] fill-[#f6939e] drop-shadow-[0_0_10px_rgba(246,147,158,0.75)]" />
              )}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      {/* SOFT PLUSH CHIBI BOY DOLL */}
      <motion.div
        role="button"
        tabIndex={0}
        aria-label="Cute plush little boy blowing kisses — tap or drag him onto the window sill"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setPose('kiss');
            triggerSquish();
            emitKissHearts(facingRef.current, 5);
            showWhisper('Mwah, Priya!');
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        animate={{
          x: pos.x - 56,
          y: pos.y - 64,
        }}
        transition={{
          duration: isCarried ? 0.04 : moveDuration,
          ease: isCarried ? 'linear' : [0.22, 1, 0.36, 1],
        }}
        className="fixed left-0 top-0 z-40 w-[112px] h-[126px] select-none touch-none cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-gold/60 rounded-full"
      >
        {/* Whisper bubble */}
        <AnimatePresence>
          {whisper && (
            <motion.div
              key={whisper}
              initial={{ opacity: 0, y: 10, scale: 0.86 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.9 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3.5 py-1 text-xs font-serif italic text-champagne bg-[#291620]/94 border border-[rgba(244,207,160,0.45)] shadow-[0_8px_22px_rgba(10,4,8,0.55)]"
            >
              {whisper}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Facing flip + lively bouncy motion + soft landing squish */}
        <motion.div
          animate={{
            scaleX: squish ? facing * 1.1 : facing,
            scaleY: squish ? 0.89 : 1,
            y: isHopping
              ? [0, -24, 3, -10, 0]
              : isWalking
                ? [0, -7, 0, -5, 0]
                : isSittingPose
                  ? 12
                  : isKissing
                    ? [0, -3, 0]
                    : 0,
            rotate: isCarried
              ? [-9, 9, -7, 7, -9]
              : isShy
                ? [-4, 4, -4]
                : isKissing
                  ? [0, 5, 0]
                  : isWalking
                    ? [-3.5, 3.5, -3.5]
                    : 0,
          }}
          transition={
            isHopping
              ? { duration: 0.68, ease: [0.16, 1, 0.3, 1] }
              : isWalking
                ? { duration: 0.56, repeat: Infinity, ease: 'easeInOut' }
                : isCarried
                  ? { duration: 0.54, repeat: Infinity, ease: 'easeInOut' }
                  : isKissing
                    ? { duration: 0.85, ease: [0.16, 1, 0.3, 1] }
                    : isShy
                      ? { duration: 2.1, repeat: Infinity, ease: 'easeInOut' }
                      : { duration: 0.35 }
          }
          className="relative w-full h-full flex flex-col items-center justify-end pb-1"
        >
          {/* Soft warm halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 w-[86px] h-[86px] rounded-full blur-xl opacity-38"
            style={{
              background:
                'radial-gradient(circle, rgba(244,207,160,0.6) 0%, rgba(230,168,156,0.28) 55%, transparent 100%)',
            }}
          />

          {/* Soft contact shadow (hidden/subtle when perched over the ledge edge) */}
          <motion.div
            aria-hidden="true"
            animate={{
              scaleX: isCarried ? 0.42 : isHopping ? 0.58 : isSittingPose ? 0.95 : 0.9,
              opacity: isCarried ? 0.12 : isOnWindow ? 0.22 : 0.3,
            }}
            className="absolute bottom-[4px] w-12 h-2.5 rounded-full bg-[#090407]/75 blur-[2.5px]"
          />

          {/* === PLUSH DOLL STACK === */}
          <div className="relative flex flex-col items-center">
            {/* BIG SOFT CHIBI HEAD */}
            <motion.div
              animate={{
                rotate: isKissing
                  ? 7
                  : isSittingPose
                    ? [-4, 4, -4]
                    : isWaving
                      ? [-6, 5, -6]
                      : isShy
                        ? [-7, 2, -7]
                        : 0,
              }}
              transition={{ duration: isKissing ? 0.65 : 2.5, repeat: isKissing ? 0 : Infinity, ease: 'easeInOut' }}
              className="relative z-20"
            >
              {/* Bouncy curly ahoge hair strand */}
              <motion.span
                aria-hidden="true"
                animate={{
                  rotate: isWalking || isHopping || isKissing ? [-22, 18, -22] : [-8, 8, -8],
                }}
                transition={{ duration: isWalking ? 0.52 : 2.1, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: 'bottom center' }}
                className="absolute -top-[11px] left-[29px] w-[14px] h-[15px] border-t-[4.2px] border-r-[4.2px] border-[#3b2430] rounded-tr-full rotate-[-18deg]"
              />

              {/* Soft plush ears */}
              <span
                aria-hidden="true"
                className="absolute top-[27px] -left-[5px] w-[13px] h-[14px] rounded-full bg-gradient-to-b from-[#ffe2d2] to-[#efbda4] shadow-inner"
              />
              <span
                aria-hidden="true"
                className="absolute top-[27px] -right-[5px] w-[13px] h-[14px] rounded-full bg-gradient-to-b from-[#ffe2d2] to-[#efbda4] shadow-inner"
              />

              {/* Velvety chubby chibi head */}
              <div
                className="relative w-[62px] h-[54px] bg-gradient-to-b from-[#ffede0] via-[#fde1d0] to-[#f4c6b0] shadow-[inset_0_-6px_12px_rgba(182,110,98,0.22),0_7px_18px_rgba(14,6,11,0.36)] overflow-hidden"
                style={{ borderRadius: '50% 50% 46% 46% / 56% 56% 44% 44%' }}
              >
                {/* Plush layered hair crown */}
                <div
                  aria-hidden="true"
                  className="absolute -top-[4px] -left-[3px] w-[68px] h-[26px] bg-gradient-to-b from-[#492f3d] via-[#35202b] to-[#271720]"
                  style={{ borderRadius: '52% 52% 40% 40% / 78% 78% 22% 22%' }}
                />
                {/* Soft hair sheen arc */}
                <span
                  aria-hidden="true"
                  className="absolute top-[4px] left-[15px] w-[20px] h-[5px] rounded-full bg-[#875f70]/55 rotate-[-7deg] blur-[0.8px]"
                />
                {/* Fluffy sweeping bangs */}
                <span
                  aria-hidden="true"
                  className="absolute top-[11px] left-[4px] w-[19px] h-[14px] rounded-br-full bg-[#301c26] rotate-[-18deg]"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-[10px] left-[22px] w-[19px] h-[12.5px] rounded-b-full bg-[#3a222f] rotate-[6deg]"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-[11px] right-[4px] w-[19px] h-[14px] rounded-bl-full bg-[#301c26] rotate-[16deg]"
                />

                {/* HUGE SPARKLING PLUSH EYES */}
                <div className="absolute top-[23px] inset-x-0 flex items-center justify-center gap-[12px]">
                  {[0, 1].map((eye) => {
                    // Right eye winks playfully when blowing a kiss!
                    if (isKissing && eye === 1) {
                      return (
                        <span
                          key={eye}
                          className="block w-[13px] h-[8px] border-t-[2.8px] border-[#29161f] rounded-t-full translate-y-[2px] rotate-[-8deg]"
                        />
                      );
                    }
                    if (isBlinking) {
                      return (
                        <span
                          key={eye}
                          className="block w-[12px] h-[4px] border-b-[2.4px] border-[#2b1820] rounded-b-full translate-y-[3px]"
                        />
                      );
                    }
                    if (happyEyes) {
                      return (
                        <span
                          key={eye}
                          className="block w-[12.5px] h-[7px] border-t-[2.8px] border-[#2b1820] rounded-t-full translate-y-[1px]"
                        />
                      );
                    }
                    return (
                      <span
                        key={eye}
                        className={`relative block rounded-full bg-gradient-to-b from-[#1f1219] via-[#4a2b3a] to-[#7c4d60] shadow-[inset_0_-2px_3px_rgba(255,215,190,0.45),0_1px_2px_rgba(40,18,28,0.2)] transition-all duration-150 ${
                          isCarried ? 'w-[14px] h-[15px]' : 'w-[13px] h-[14px]'
                        }`}
                      >
                        {/* Soft rounded dark upper lash arc */}
                        <span
                          aria-hidden="true"
                          className="absolute -top-[1.5px] -left-[1px] -right-[1px] h-[5px] border-t-[2.6px] border-[#201219] rounded-t-full"
                        />
                        {/* Huge primary glossy sparkle */}
                        <span className="absolute top-[2px] right-[2px] w-[5.5px] h-[5.5px] rounded-full bg-white shadow-[0_0_4px_white]" />
                        {/* Tiny twinkling lower-left catchlight */}
                        <span className="absolute bottom-[2.2px] left-[2.5px] w-[2.8px] h-[2.8px] rounded-full bg-[#fff2e6]/95" />
                        {/* Subtle golden sunset bottom iris glow */}
                        <span className="absolute bottom-[1px] inset-x-[3px] h-[2px] rounded-full bg-[#f6cba8]/55 blur-[0.4px]" />
                      </span>
                    );
                  })}
                </div>

                {/* Extra plush glowing rosy blush cheeks */}
                <motion.span
                  aria-hidden="true"
                  animate={{
                    opacity: isKissing || isShy || happyEyes ? 0.96 : 0.68,
                    scale: isKissing || isShy ? 1.2 : 1,
                  }}
                  className="absolute top-[36px] left-[6px] w-[12.5px] h-[7px] rounded-full bg-[#f28592] blur-[1.2px]"
                />
                <motion.span
                  aria-hidden="true"
                  animate={{
                    opacity: isKissing || isShy || happyEyes ? 0.96 : 0.68,
                    scale: isKissing || isShy ? 1.2 : 1,
                  }}
                  className="absolute top-[36px] right-[6px] w-[12.5px] h-[7px] rounded-full bg-[#f28592] blur-[1.2px]"
                />

                {/* Cute expressive mouth */}
                {isKissing ? (
                  /* Adorable little puckered kiss mouth! */
                  <span
                    aria-hidden="true"
                    className="absolute top-[38px] left-1/2 -translate-x-1/2 flex flex-col items-center"
                  >
                    <span className="w-[5.5px] h-[3px] border-t-[2px] border-[#964955] rounded-t-full" />
                    <span className="-mt-[1px] w-[5.5px] h-[3px] border-b-[2px] border-[#964955] rounded-b-full" />
                  </span>
                ) : isCarried ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-[38px] left-1/2 -translate-x-1/2 w-[6px] h-[6px] rounded-full bg-[#b05865]"
                  />
                ) : isHopping || isWaving ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-[37px] left-1/2 -translate-x-1/2 w-[11px] h-[6.5px] rounded-b-full bg-[#d46f7b] border-t border-[#7c3942]"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="absolute top-[37px] left-1/2 -translate-x-1/2 w-[9.5px] h-[5px] border-b-[2.2px] border-[#7a3f48] rounded-b-full"
                  />
                )}
              </div>
            </motion.div>

            {/* COZY ROSE-GOLD KNIT SCARF */}
            <div className="relative z-20 -mt-[5px] w-[37px] h-[9.5px] rounded-full bg-gradient-to-r from-[#d8898a] via-[#f7ceb7] to-[#d8898a] shadow-[0_2px_7px_rgba(20,8,14,0.3)]">
              <motion.span
                aria-hidden="true"
                animate={{
                  rotate: isWalking ? [-24, -44, -24] : isCarried ? [-58, -18, -58] : [-10, -24, -10],
                }}
                transition={{
                  duration: isWalking ? 0.52 : isCarried ? 0.4 : 1.9,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                style={{ transformOrigin: 'top center' }}
                className="absolute left-[4px] top-[5px] w-[8.5px] h-[17px] rounded-b-full bg-gradient-to-b from-[#eba79c] to-[#be6c79]"
              />
            </div>

            {/* PLUMP OVERSIZED SWEATER + ARTICULATED ARMS */}
            <div className="relative z-10 -mt-[2px] w-[38px] h-[28px] flex justify-center">
              {/* LEFT ARM */}
              <motion.div
                style={{ transformOrigin: 'top center' }}
                animate={
                  isWaving
                    ? { rotate: [20, 32, 20] }
                    : isKissing
                      ? { rotate: [-22, -10, -22] }
                      : isShy
                        ? { rotate: [-26, -16, -26] }
                        : isHopping
                          ? { rotate: [132, 108, 132] }
                          : isWalking
                            ? { rotate: [38, -38, 38] }
                            : isCarried
                              ? { rotate: [112, 62, 112] }
                              : isSittingPose
                                ? { rotate: [26, 34, 26] }
                                : { rotate: 22 }
                }
                transition={{
                  duration: isWalking ? 0.52 : isCarried ? 0.32 : 1.8,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="absolute top-[2px] -left-[9px] w-[12.5px] h-[22px] rounded-full bg-gradient-to-b from-[#fdf0e8] to-[#ecd2c8] shadow-sm flex flex-col items-center justify-end"
              >
                <span className="w-[10px] h-[10px] -mb-[3px] rounded-full bg-[#fbd8c6] shadow-inner" />
              </motion.div>

              {/* Cozy cream-blush knit sweater */}
              <div
                className="relative z-10 w-[38px] h-[28px] bg-gradient-to-b from-[#fff3eb] via-[#f6ddd2] to-[#e4bfb4] border border-[rgba(255,246,240,0.68)] shadow-[inset_0_-4px_8px_rgba(176,112,108,0.22),0_5px_12px_rgba(12,5,9,0.36)] flex items-center justify-center"
                style={{ borderRadius: '44% 44% 36% 36%' }}
              >
                <Heart className="w-3.5 h-3.5 text-[#d9707d] fill-[#eb8c99] translate-y-[1px]" />
              </div>

              {/* RIGHT (FRONT) ARM — blows kiss from lips, waves, or holds rose! */}
              <motion.div
                style={{ transformOrigin: 'top center' }}
                animate={
                  isKissing
                    ? { rotate: [-150, -108, -94, -108] }
                    : isWaving
                      ? { rotate: [-132, -162, -124, -158, -132] }
                      : isShy
                        ? { rotate: [-96, -80, -96] }
                        : isHopping
                          ? { rotate: [-140, -116, -140] }
                          : isWalking
                            ? { rotate: [-38, 38, -38] }
                            : isCarried
                              ? { rotate: [-112, -62, -112] }
                              : isSittingPose
                                ? { rotate: [-48, -34, -48] }
                                : { rotate: -34 }
                }
                transition={{
                  duration: isKissing
                    ? 1.15
                    : isWaving
                      ? 0.9
                      : isWalking
                        ? 0.52
                        : isCarried
                          ? 0.32
                          : 1.9,
                  repeat: isKissing ? 0 : Infinity,
                  ease: 'easeInOut',
                }}
                className="absolute z-20 top-[2px] -right-[9px] w-[12.5px] h-[22px] rounded-full bg-gradient-to-b from-[#fff3eb] to-[#ecd2c8] shadow-sm flex flex-col items-center justify-end"
              >
                <span className="relative w-[10px] h-[10px] -mb-[3px] rounded-full bg-[#fbd8c6] shadow-inner">
                  {/* Tiny blooming blush rosebud with two green leaves */}
                  <span
                    aria-hidden="true"
                    className="absolute left-[5px] -top-[12px] w-[2.4px] h-[15px] bg-[#5c8462] rotate-[24deg] rounded-full"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute left-[2px] -top-[9px] w-[6px] h-[3.5px] bg-[#6e9972] rounded-full rotate-[-28deg]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute left-[8px] -top-[8px] w-[5.5px] h-[3.5px] bg-[#5e8763] rounded-full rotate-[38deg]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute left-[5px] -top-[20px] w-[11.5px] h-[11.5px] rounded-full bg-gradient-to-br from-[#ffd4d1] via-[#f28a94] to-[#c44d63] shadow-[0_0_10px_rgba(244,160,166,0.8)]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute left-[8px] -top-[17px] w-[4px] h-[4px] rounded-full bg-[#ffe8e6]/85"
                  />
                </span>
              </motion.div>
            </div>

            {/* PLUMP LEGS + ROUNDED BOOTS (dangle cleanly over the window ledge when sitting!) */}
            <div className="relative z-0 -mt-[4px] w-[29px] h-[19px] flex justify-between">
              <motion.div
                style={{ transformOrigin: 'top center' }}
                animate={
                  isSittingPose
                    ? { rotate: [-62, -32, -62], y: -1 }
                    : isWalking
                      ? { rotate: [-38, 38, -38] }
                      : isCarried
                        ? { rotate: [-38, 28, -38] }
                        : isHopping
                          ? { rotate: [-22, 10, -22] }
                          : { rotate: 0 }
                }
                transition={{
                  duration: isSittingPose ? 1.2 : isWalking ? 0.52 : isCarried ? 0.28 : 0.6,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="w-[11px] h-[18px] rounded-full bg-[#4a2e3c] flex flex-col items-center justify-end"
              >
                <span className="w-[13px] h-[7.5px] -mr-[2px] -mb-[1.5px] rounded-full bg-gradient-to-b from-[#72444d] to-[#4a2a32] shadow-sm" />
              </motion.div>

              <motion.div
                style={{ transformOrigin: 'top center' }}
                animate={
                  isSittingPose
                    ? { rotate: [-32, -64, -32], y: -1 }
                    : isWalking
                      ? { rotate: [38, -38, 38] }
                      : isCarried
                        ? { rotate: [28, -36, 28] }
                        : isHopping
                          ? { rotate: [20, -10, 20] }
                          : { rotate: 0 }
                }
                transition={{
                  duration: isSittingPose ? 1.2 : isWalking ? 0.52 : isCarried ? 0.28 : 0.6,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="w-[11px] h-[18px] rounded-full bg-[#3e2632] flex flex-col items-center justify-end"
              >
                <span className="w-[13px] h-[7.5px] -mr-[2px] -mb-[1.5px] rounded-full bg-gradient-to-b from-[#72444d] to-[#4a2a32] shadow-sm" />
              </motion.div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </>
  );
}
