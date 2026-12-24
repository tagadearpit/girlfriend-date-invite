'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
import { EVENING_CHAPTERS } from '@/lib/invitation-data';

export default function EveningPlanSection() {
  return (
    <section
      id="evening"
      className="relative scroll-mt-20 py-20 sm:py-28 px-5 sm:px-8 max-w-6xl mx-auto border-t hairline-rose"
    >
      <div className="max-w-2xl mb-14 sm:mb-20">
        <p className="text-xs tracking-[0.18em] text-rose-gold/95 mb-3">
          The Evening · Two quiet chapters
        </p>
        <h2 className="font-serif text-3xl sm:text-5xl font-light text-ivory leading-[1.12] [text-wrap:balance]">
          Candlelit dinner, then a slow walk under <em className="italic text-champagne">twilight</em>
        </h2>
        <p className="mt-4 text-sm sm:text-base text-dusty-rose leading-relaxed">
          No rushed schedule, no crowded plans—just warm light, good food, and my favorite company.
        </p>
      </div>

      <div className="space-y-16 sm:space-y-24">
        {EVENING_CHAPTERS.map((chapter, index) => {
          const isReversed = index % 2 === 1;
          return (
            <motion.article
              key={chapter.number}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch"
            >
              {/* Image frame */}
              <div
                className={`lg:col-span-7 relative overflow-hidden rounded-3xl border hairline-rose min-h-[280px] sm:min-h-[380px] ${
                  isReversed ? 'lg:order-2' : 'lg:order-1'
                }`}
              >
                <Image
                  src={chapter.image}
                  alt={chapter.imageAlt}
                  fill
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#181016]/55 via-transparent to-transparent"
                />
              </div>

              {/* Narrative column */}
              <div
                className={`lg:col-span-5 flex flex-col justify-center ${
                  isReversed ? 'lg:order-1' : 'lg:order-2'
                }`}
              >
                <p className="text-xs tracking-[0.16em] text-rose-gold/90">
                  {chapter.number}
                  <span aria-hidden="true" className="mx-2 text-champagne/50">
                    /
                  </span>
                  {chapter.label}
                </p>

                <h3 className="mt-3 font-serif text-3xl sm:text-4xl font-normal text-ivory leading-tight">
                  {chapter.title}
                </h3>

                <p className="mt-5 text-[0.98rem] text-dusty-rose leading-[1.8]">
                  {chapter.description}
                </p>

                <div className="mt-7 pt-5 border-t hairline-rose">
                  <p className="text-xs sm:text-[0.8rem] text-champagne/90 tracking-wide">
                    {chapter.detailLine}
                  </p>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
