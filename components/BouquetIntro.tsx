'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Music, Pause } from 'lucide-react';

interface BouquetIntroProps {
  isOpen: boolean;
  onCompleteOpen: () => void;
  isPlayingMusic: boolean;
  onToggleMusic: () => void;
}

const OUTER_PETALS = [
  { angle: -66, delay: 0.04, width: 140, height: 220, hue: 'from-[#d98e8e]/90 via-[#9e5362]/85 to-[#3d1e2b]/95' },
  { angle: -42, delay: 0.08, width: 152, height: 242, hue: 'from-[#ebb2a4]/90 via-[#b86f73]/85 to-[#482330]/95' },
  { angle: -18, delay: 0.02, width: 162, height: 258, hue: 'from-[#f4c9b2]/88 via-[#c98482]/85 to-[#542a37]/95' },
  { angle: 18, delay: 0.02, width: 162, height: 258, hue: 'from-[#f4c9b2]/88 via-[#c98482]/85 to-[#542a37]/95' },
  { angle: 42, delay: 0.08, width: 152, height: 242, hue: 'from-[#ebb2a4]/90 via-[#b86f73]/85 to-[#482330]/95' },
  { angle: 66, delay: 0.04, width: 140, height: 220, hue: 'from-[#d98e8e]/90 via-[#9e5362]/85 to-[#3d1e2b]/95' },
];

export default function BouquetIntro({
  isOpen,
  onCompleteOpen,
  isPlayingMusic,
  onToggleMusic,
}: BouquetIntroProps) {
  const [unfolding, setUnfolding] = useState(false);

  const handleOpen = () => {
    if (unfolding) return;
    setUnfolding(true);
    window.setTimeout(() => {
      onCompleteOpen();
    }, 1050);
  };

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="bouquet-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden px-6 py-10"
          style={{
            background:
              'radial-gradient(circle at 50% 44%, rgba(154, 84, 92, 0.28) 0%, rgba(36, 20, 30, 0.96) 52%, #140c12 100%)',
          }}
        >
          {/* Quiet ambient glow behind the bouquet */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[420px] h-[420px] sm:w-[580px] sm:h-[580px] rounded-full animate-candle-breath"
            style={{
              background:
                'radial-gradient(circle, rgba(244, 207, 160, 0.22) 0%, rgba(230, 168, 156, 0.14) 38%, transparent 72%)',
            }}
          />

          {/* Top subtle sound toggle so she can start piano before opening */}
          <div className="absolute top-6 right-6 z-20">
            <button
              type="button"
              onClick={onToggleMusic}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium tracking-wide text-ivory/85 border border-[rgba(230,168,156,0.28)] rounded-full bg-[rgba(32,19,28,0.55)] backdrop-blur-md hover:border-rose-gold/60 hover:text-ivory transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={isPlayingMusic ? 'Pause ambient piano' : 'Play ambient piano'}
            >
              {isPlayingMusic ? (
                <Pause className="w-3.5 h-3.5 text-champagne" />
              ) : (
                <Music className="w-3.5 h-3.5 text-rose-gold" />
              )}
              <span>{isPlayingMusic ? 'Pause Piano' : 'Play Piano'}</span>
            </button>
          </div>

          {/* Kicker above the bouquet */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: unfolding ? 0 : 1, y: unfolding ? -10 : 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 mb-6 text-xs tracking-[0.22em] text-rose-gold/90 font-sans text-center"
          >
            A quiet evening prepared for you
          </motion.p>

          {/* Animated unfolding bouquet frame */}
          <motion.button
            type="button"
            onClick={handleOpen}
            aria-label="Tap to unfold the bouquet and open Priya's invitation"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{
              opacity: unfolding ? 0 : 1,
              scale: unfolding ? 1.14 : 1,
              y: unfolding ? -18 : 0,
            }}
            transition={{
              duration: unfolding ? 0.95 : 0.9,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-10 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-gold rounded-full"
          >
            {/* Layered unfolding silk rose petals behind & around the bouquet */}
            <div className="relative flex items-center justify-center w-[290px] h-[340px] sm:w-[360px] sm:h-[420px]">
              {OUTER_PETALS.map((petal, idx) => (
                <motion.span
                  key={idx}
                  aria-hidden="true"
                  initial={{ rotate: petal.angle * 0.42, scale: 0.76, opacity: 0.45 }}
                  animate={
                    unfolding
                      ? {
                          rotate: petal.angle * 1.9,
                          scale: 1.28,
                          y: -40,
                          opacity: 0,
                        }
                      : {
                          rotate: [petal.angle * 0.78, petal.angle * 0.88, petal.angle * 0.78],
                          scale: [0.95, 1, 0.95],
                          opacity: [0.68, 0.82, 0.68],
                        }
                  }
                  transition={
                    unfolding
                      ? {
                          duration: 0.92,
                          delay: petal.delay,
                          ease: [0.16, 1, 0.3, 1],
                        }
                      : {
                          duration: 6 + idx * 0.35,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }
                  }
                  style={{
                    width: `${petal.width}px`,
                    height: `${petal.height}px`,
                    transformOrigin: 'bottom center',
                    borderRadius: '62% 62% 48% 48% / 74% 74% 34% 34%',
                    boxShadow: 'inset 0 1px 18px rgba(255, 232, 214, 0.25)',
                  }}
                  className={`absolute bottom-10 bg-gradient-to-b ${petal.hue} border border-[rgba(255,224,208,0.18)] backdrop-blur-[2px]`}
                />
              ))}

              {/* Front center blooming bouquet photo portrait */}
              <motion.div
                animate={
                  unfolding
                    ? { scale: 1.18, y: -14, rotate: 0 }
                    : { scale: 1, y: 0, rotate: 0 }
                }
                whileHover={unfolding ? undefined : { scale: 1.035 }}
                transition={{ duration: unfolding ? 0.95 : 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 w-[228px] h-[296px] sm:w-[268px] sm:h-[346px] overflow-hidden border border-[rgba(244,207,160,0.42)] shadow-[0_28px_80px_rgba(12,6,10,0.75)]"
                style={{
                  borderRadius: '999px 999px 24px 24px',
                }}
              >
                <Image
                  src="/images/bouquet.jpg"
                  alt="A twilight bouquet of blush garden roses, champagne ranunculus, and eucalyptus wrapped in silk ribbon"
                  fill
                  priority
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 640px) 228px, 268px"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                {/* Soft dusk vignette scrim for poetic caption */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#180d14]/88 via-[#180d14]/15 to-transparent"
                />

                <div className="absolute inset-x-0 bottom-5 text-center px-4">
                  <p className="font-serif italic text-3xl sm:text-4xl text-ivory tracking-wide">
                    For Priya
                  </p>
                  <p className="mt-1 text-xs text-champagne/90 tracking-wide">
                    Tap to bloom
                  </p>
                </div>
              </motion.div>

              {/* Soft lower silk ribbon sheen */}
              <motion.span
                aria-hidden="true"
                animate={unfolding ? { scaleX: 1.5, opacity: 0 } : { scaleX: 1, opacity: 0.7 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="absolute bottom-4 w-44 h-[1px] bg-gradient-to-r from-transparent via-champagne/70 to-transparent"
              />
            </div>
          </motion.button>

          {/* Headline & primary open invitation CTA */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: unfolding ? 0 : 1, y: unfolding ? 14 : 0 }}
            transition={{ duration: 0.75, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 mt-6 text-center max-w-md"
          >
            <h1 className="font-serif text-3xl sm:text-4xl font-light text-ivory leading-tight [text-wrap:balance]">
              Someone saved a sunset evening just for <em className="italic text-champagne">you</em>
            </h1>

            <div className="mt-7">
              <button
                type="button"
                onClick={handleOpen}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-rose-gold text-[#1d1017] text-sm font-semibold tracking-wide hover:bg-champagne transition-colors shadow-[0_12px_36px_rgba(230,168,156,0.28)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open Your Invitation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
