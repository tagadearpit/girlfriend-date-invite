'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Flower2, Check, ArrowLeft, ArrowRight } from 'lucide-react';
import {
  PLAYFUL_FLOWER_PROMPTS,
  SURPRISE_QUESTIONS,
  type PostYesAnswers,
  type PostYesQuestionId,
} from '@/lib/invitation-data';

interface RsvpSectionProps {
  noteForPartner: string;
  rsvpAccepted: boolean;
  postYesCompleted: boolean;
  postYesAnswers: PostYesAnswers;
  onAcceptRsvp: () => void;
  onUpdateAnswer: (id: PostYesQuestionId, value: string) => void;
  onChangeNote: (note: string) => void;
  onCompletePostYes: () => void;
}

export default function RsvpSection({
  noteForPartner,
  rsvpAccepted,
  postYesCompleted,
  postYesAnswers,
  onAcceptRsvp,
  onUpdateAnswer,
  onChangeNote,
  onCompletePostYes,
}: RsvpSectionProps) {
  const [promptIndex, setPromptIndex] = useState(-1);
  const [stepIndex, setStepIndex] = useState(0);
  const [reactionText, setReactionText] = useState<string | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  const totalQuestionCount = SURPRISE_QUESTIONS.length;
  const isNoteStep = stepIndex === totalQuestionCount;
  const activeQuestion = !isNoteStep ? SURPRISE_QUESTIONS[stepIndex] : null;
  const currentAnswer = activeQuestion ? postYesAnswers[activeQuestion.id] : undefined;

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const clearPendingAdvance = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  const handlePlayfulAsk = () => {
    setPromptIndex((prev) => (prev + 1) % PLAYFUL_FLOWER_PROMPTS.length);
  };

  const handleSelectOption = (id: PostYesQuestionId, value: string, reaction: string) => {
    clearPendingAdvance();
    onUpdateAnswer(id, value);
    setReactionText(reaction);

    advanceTimerRef.current = window.setTimeout(() => {
      setReactionText(null);
      setStepIndex((prev) => Math.min(prev + 1, totalQuestionCount));
      advanceTimerRef.current = null;
    }, 820);
  };

  const handleBack = () => {
    clearPendingAdvance();
    setReactionText(null);
    if (stepIndex > 0) {
      setStepIndex((prev) => prev - 1);
    }
  };

  const stageKey = !rsvpAccepted
    ? 'prompt'
    : !postYesCompleted
      ? 'surprise-deck'
      : 'see-you-soon';

  return (
    <section
      id="rsvp"
      className="relative scroll-mt-20 py-20 sm:py-32 px-5 sm:px-8 max-w-4xl mx-auto border-t hairline-rose"
    >
      {/* Subtle twilight glow behind RSVP centerpiece */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] sm:w-[560px] sm:h-[560px] rounded-full animate-candle-breath"
        style={{
          background:
            'radial-gradient(circle, rgba(230, 168, 156, 0.16) 0%, rgba(244, 207, 160, 0.08) 42%, transparent 72%)',
        }}
      />

      <div className="relative z-10 velvet-surface rounded-[2rem] p-8 sm:p-16 text-center overflow-hidden">
        <AnimatePresence mode="wait">
          {stageKey === 'prompt' && (
            <motion.div
              key="prompt"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14, scale: 0.98 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="text-xs tracking-[0.2em] text-rose-gold/95 mb-4">
                The only question left
              </p>

              <h2 className="font-serif text-4xl sm:text-6xl font-light text-ivory leading-[1.08] [text-wrap:balance]">
                Will you come with me, <em className="italic text-champagne">Priya</em>?
              </h2>

              <p className="mt-5 text-sm sm:text-base text-dusty-rose max-w-lg mx-auto leading-relaxed">
                Candlelit dinner, a slow twilight walk, and a few sweet surprises waiting on the other side of yes.
              </p>

              <AnimatePresence mode="wait">
                {promptIndex >= 0 && (
                  <motion.p
                    key={promptIndex}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                    className="mt-5 font-serif italic text-xl text-champagne"
                  >
                    {PLAYFUL_FLOWER_PROMPTS[promptIndex]}
                  </motion.p>
                )}
              </AnimatePresence>

              <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    clearPendingAdvance();
                    setReactionText(null);
                    setStepIndex(0);
                    onAcceptRsvp();
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-rose-gold text-[#1b0f16] text-sm font-semibold tracking-wide hover:bg-champagne transition-all duration-200 shadow-[0_14px_38px_rgba(230,168,156,0.32)] hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  <Heart className="w-4 h-4 fill-[#1b0f16]" />
                  <span>Yes, I would love to</span>
                </button>

                <button
                  type="button"
                  onClick={handlePlayfulAsk}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full border border-[rgba(230,168,156,0.34)] text-ivory/90 text-sm font-medium hover:border-champagne/65 hover:text-champagne transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Flower2 className="w-4 h-4 text-rose-gold" />
                  <span>Ask me with flowers</span>
                </button>
              </div>
            </motion.div>
          )}

          {stageKey === 'surprise-deck' && (
            <motion.div
              key="surprise-deck"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-xl mx-auto text-left"
            >
              {/* Whisper bar — no count spoiler */}
              <div className="flex items-center justify-between gap-4 pb-5 border-b hairline-rose">
                <span className="inline-flex items-center gap-2 text-xs text-champagne/95 tracking-[0.12em]">
                  <Heart className="w-3.5 h-3.5 fill-champagne/30" />
                  <span>{isNoteStep ? 'One last wish' : activeQuestion?.whisper}</span>
                </span>

                {stepIndex > 0 && (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="inline-flex items-center gap-1.5 text-xs text-dusty-rose hover:text-ivory transition-colors cursor-pointer py-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Previous</span>
                  </button>
                )}
              </div>

              {/* Single surprise question revealed at a time */}
              <div className="relative mt-8 min-h-[320px] sm:min-h-[300px]">
                <AnimatePresence mode="wait">
                  {!isNoteStep && activeQuestion ? (
                    <motion.div
                      key={activeQuestion.id}
                      initial={{ opacity: 0, y: 20, scale: 0.985 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -16, scale: 0.985 }}
                      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <h2 className="font-serif text-3xl sm:text-[2.65rem] font-light text-ivory leading-[1.12] [text-wrap:balance]">
                        {activeQuestion.prompt}
                      </h2>
                      <p className="mt-2.5 text-sm text-dusty-rose leading-relaxed">
                        {activeQuestion.subtext}
                      </p>

                      <div className="mt-7 space-y-3">
                        {activeQuestion.options.map((opt) => {
                          const isSelected = currentAnswer === opt.label;
                          return (
                            <button
                              key={opt.label}
                              type="button"
                              onClick={() =>
                                handleSelectOption(
                                  activeQuestion.id,
                                  opt.label,
                                  activeQuestion.reaction
                                )
                              }
                              aria-pressed={isSelected}
                              className={`w-full text-left rounded-2xl px-5 py-4 border transition-all duration-200 flex items-center justify-between gap-4 cursor-pointer ${
                                isSelected
                                  ? 'bg-rose-gold/20 border-champagne text-ivory shadow-[0_10px_28px_rgba(230,168,156,0.18)] scale-[1.01]'
                                  : 'bg-[#1a1016]/55 border-[rgba(230,168,156,0.15)] text-dusty-rose hover:border-rose-gold/45 hover:text-ivory'
                              }`}
                            >
                              <div>
                                <p className="text-sm font-semibold text-ivory">{opt.label}</p>
                                <p className="mt-0.5 text-xs text-dusty-rose/90">{opt.hint}</p>
                              </div>
                              <span
                                aria-hidden="true"
                                className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                                  isSelected
                                    ? 'border-champagne bg-champagne text-[#1b0f16]'
                                    : 'border-[rgba(230,168,156,0.3)]'
                                }`}
                              >
                                {isSelected && <Check className="w-3 h-3" strokeWidth={2.75} />}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="mt-5 h-7 flex items-center">
                        <AnimatePresence mode="wait">
                          {reactionText && (
                            <motion.p
                              key={reactionText}
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -4 }}
                              transition={{ duration: 0.25 }}
                              className="font-serif italic text-lg text-champagne"
                            >
                              {reactionText}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="final-note-card"
                      initial={{ opacity: 0, y: 20, scale: 0.985 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -16, scale: 0.985 }}
                      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <h2 className="font-serif text-3xl sm:text-[2.65rem] font-light text-ivory leading-[1.12] [text-wrap:balance]">
                        Any craving, song, or tiny wish for the night?
                      </h2>
                      <p className="mt-2.5 text-sm text-dusty-rose leading-relaxed">
                        Leave a sweet note if you like—or leave it blank and let me surprise you.
                      </p>

                      <textarea
                        rows={3}
                        value={noteForPartner}
                        onChange={(e) => onChangeNote(e.target.value)}
                        placeholder="e.g., chocolate dessert, lilies, or a favorite song for our walk..."
                        className="mt-6 w-full rounded-2xl bg-[#180f14]/80 border hairline-rose px-5 py-4 text-sm text-ivory placeholder:text-dusty-rose/55 focus:border-rose-gold focus:outline-none transition-colors resize-none"
                      />

                      <div className="mt-8 flex justify-end">
                        <button
                          type="button"
                          onClick={onCompletePostYes}
                          className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-rose-gold text-[#1b0f16] text-sm font-semibold hover:bg-champagne transition-colors shadow-[0_12px_32px_rgba(230,168,156,0.28)] cursor-pointer whitespace-nowrap"
                        >
                          <span>See You Soon</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {stageKey === 'see-you-soon' && (
            <motion.div
              key="see-you-soon"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="py-6 sm:py-10 max-w-lg mx-auto"
            >
              <motion.div
                animate={{ scale: [1, 1.12, 1] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                className="inline-flex items-center justify-center mb-6"
              >
                <Heart className="w-6 h-6 text-rose-gold fill-rose-gold/30" />
              </motion.div>

              <h2 className="font-serif text-5xl sm:text-7xl font-light text-ivory leading-[1.06] [text-wrap:balance]">
                See you soon, <em className="italic text-champagne">Priya</em>
              </h2>

              <p className="mt-6 text-sm sm:text-base text-dusty-rose leading-[1.8] max-w-sm mx-auto">
                With flowers ready and candles waiting, I cannot wait to see you smile.
              </p>

              <div className="mt-10 pt-8 border-t hairline-rose max-w-[160px] mx-auto" />

              <p className="mt-6 font-serif italic text-2xl text-champagne/95">
                Always yours.
              </p>

              <p className="mt-5 text-[11px] tracking-[0.14em] text-dusty-rose/70">
                Say hi to the little one wandering around
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
