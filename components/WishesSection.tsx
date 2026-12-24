'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, Heart } from 'lucide-react';
import { WISH_NOTES } from '@/lib/invitation-data';

export default function WishesSection() {
  const [expandedIds, setExpandedIds] = useState<string[]>(['smile']);

  const toggleWish = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section
      id="wishes"
      className="relative scroll-mt-20 py-20 sm:py-28 px-5 sm:px-8 max-w-6xl mx-auto"
    >
      {/* Poetic atmospheric banner header with dewy twilight macro roses */}
      <div className="relative overflow-hidden rounded-3xl border hairline-rose mb-14 sm:mb-16">
        <div className="relative h-56 sm:h-64 w-full">
          <Image
            src="/images/roses-macro.jpg"
            alt="Close-up of dewy blush garden rose petals bathed in golden sunset light"
            fill
            referrerPolicy="no-referrer"
            sizes="(max-width: 1152px) 100vw, 1152px"
            className="object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#180e14]/92 via-[#180e14]/68 to-[#180e14]/38"
          />
          <div className="relative z-10 h-full flex flex-col justify-center px-7 sm:px-12 max-w-2xl">
            <p className="text-xs tracking-[0.18em] text-rose-gold/95 mb-3">
              A few wishes · Before the evening begins
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-light text-ivory leading-[1.12] [text-wrap:balance]">
              Little notes I wanted to leave with <em className="italic text-champagne">you</em>
            </h2>
            <p className="mt-3.5 text-sm sm:text-base text-ivory/80 leading-relaxed max-w-xl">
              Tap each note to unfold a wish written softly for you, Priya.
            </p>
          </div>
        </div>
      </div>

      {/* Airy 2x2 interactive wish stationery grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        {WISH_NOTES.map((wish, idx) => {
          const isExpanded = expandedIds.includes(wish.id);
          return (
            <motion.button
              key={wish.id}
              type="button"
              onClick={() => toggleWish(wish.id)}
              aria-expanded={isExpanded}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.55,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`group text-left rounded-2xl p-7 sm:p-9 transition-all duration-300 cursor-pointer velvet-surface ${
                isExpanded
                  ? 'border-rose-gold/45 shadow-[0_18px_50px_rgba(12,6,10,0.45)]'
                  : 'hover:border-rose-gold/35 hover:-translate-y-0.5'
              }`}
            >
              <div className="flex items-center justify-between gap-4 text-xs text-dusty-rose/90">
                <span>
                  Wish {wish.index}
                  <span aria-hidden="true" className="mx-2 text-rose-gold/60">
                    ·
                  </span>
                  {isExpanded ? 'Opened' : 'Tap to unfold'}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-rose-gold transition-transform duration-300 shrink-0 ${
                    isExpanded ? 'rotate-180 text-champagne' : ''
                  }`}
                />
              </div>

              <h3 className="mt-4 font-serif text-2xl sm:text-[1.75rem] font-normal text-ivory leading-snug group-hover:text-champagne transition-colors">
                {wish.title}
              </h3>

              <p className="mt-2.5 text-sm sm:text-[0.95rem] text-dusty-rose leading-relaxed">
                {wish.preview}
              </p>

              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    key="body"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-5 pt-5 border-t hairline-rose"
                  >
                    <p className="font-serif italic text-lg sm:text-[1.2rem] text-ivory/95 leading-relaxed">
                      &ldquo;{wish.revealed}&rdquo;
                    </p>
                    <div className="mt-4 flex items-center gap-2 text-xs text-rose-gold/90">
                      <Heart className="w-3.5 h-3.5 fill-rose-gold/30" />
                      <span>{wish.closing}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
