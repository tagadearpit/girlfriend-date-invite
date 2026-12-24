'use client';

import { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import BouquetIntro from './BouquetIntro';
import InvitationHeader from './InvitationHeader';
import PetalCanvas from './PetalCanvas';
import WishesSection from './WishesSection';
import EveningPlanSection from './EveningPlanSection';
import RsvpSection from './RsvpSection';
import LittleBoyCompanion from './LittleBoyCompanion';
import {
  DEFAULT_INVITATION_STATE,
  STORAGE_KEY,
  type DateDay,
  type DateTime,
  type EveningVibe,
  type InvitationState,
  type PostYesQuestionId,
} from '@/lib/invitation-data';
import { getPianoEngine } from '@/lib/piano-engine';

export default function InvitationApp() {
  const [state, setState] = useState<InvitationState>(DEFAULT_INVITATION_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [burstTrigger, setBurstTrigger] = useState(0);

  // Restore saved choices from localStorage on mount without hydration mismatch
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<InvitationState>;
          setState((prev) => ({
            ...prev,
            selectedDay: parsed.selectedDay || prev.selectedDay,
            selectedTime: parsed.selectedTime || prev.selectedTime,
            selectedVibe: parsed.selectedVibe || prev.selectedVibe,
            noteForPartner:
              typeof parsed.noteForPartner === 'string'
                ? parsed.noteForPartner
                : prev.noteForPartner,
            rsvpAccepted: Boolean(parsed.rsvpAccepted),
            acceptedAt: parsed.acceptedAt,
            postYesCompleted: Boolean(parsed.postYesCompleted),
            postYesAnswers:
              parsed.postYesAnswers && typeof parsed.postYesAnswers === 'object'
                ? parsed.postYesAnswers
                : prev.postYesAnswers,
            // Always let Priya experience the unfolding bouquet surprise on fresh page open
            hasOpened: false,
          }));
        }
      } catch {
        // ignore storage errors
      } finally {
        setHydrated(true);
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Persist Priya's date picks and RSVP confirmation
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state, hydrated]);

  // Dispose audio cleanly on unmount
  useEffect(() => {
    return () => {
      getPianoEngine().dispose();
    };
  }, []);

  const handleToggleMusic = useCallback(async () => {
    const engine = getPianoEngine();
    if (isPlayingMusic) {
      engine.stop();
      setIsPlayingMusic(false);
    } else {
      const started = await engine.start();
      setIsPlayingMusic(started);
    }
  }, [isPlayingMusic]);

  const handleOpenInvitation = useCallback(() => {
    setState((prev) => ({ ...prev, hasOpened: true }));
    setBurstTrigger((n) => n + 1);
  }, []);

  const handleAcceptRsvp = useCallback(() => {
    setState((prev) => ({
      ...prev,
      rsvpAccepted: true,
      postYesCompleted: false,
      acceptedAt: new Date().toISOString(),
    }));
    setBurstTrigger((n) => n + 1);
  }, []);

  const handleUpdateAnswer = useCallback(
    (id: PostYesQuestionId, value: string) => {
      setState((prev) => ({
        ...prev,
        selectedDay: id === 'day' ? (value as DateDay) : prev.selectedDay,
        selectedTime: id === 'time' ? (value as DateTime) : prev.selectedTime,
        selectedVibe: id === 'vibe' ? (value as EveningVibe) : prev.selectedVibe,
        postYesAnswers: {
          ...prev.postYesAnswers,
          [id]: value,
        },
      }));
    },
    []
  );

  const handleChangeNote = useCallback((noteForPartner: string) => {
    setState((prev) => ({ ...prev, noteForPartner }));
  }, []);

  const handleCompletePostYes = useCallback(() => {
    setState((prev) => ({
      ...prev,
      postYesCompleted: true,
    }));
    setBurstTrigger((n) => n + 1);
  }, []);

  return (
    <div id="top" className="relative min-h-screen overflow-x-clip">
      {/* Persistent falling petals & RSVP confetti canvas */}
      <PetalCanvas burstTrigger={burstTrigger} />

      {/* Opening surprise: animated bouquet unfolding into the invite */}
      <BouquetIntro
        isOpen={state.hasOpened}
        onCompleteOpen={handleOpenInvitation}
        isPlayingMusic={isPlayingMusic}
        onToggleMusic={handleToggleMusic}
      />

      {/* Playful romantic little boy companion on the See you soon screen */}
      {state.hasOpened && state.rsvpAccepted && state.postYesCompleted && (
        <LittleBoyCompanion />
      )}

      {/* Main Invitation Experience */}
      <div
        className={`relative z-10 transition-opacity duration-700 ${
          state.hasOpened ? 'opacity-100' : 'opacity-0 pointer-events-none select-none'
        }`}
        aria-hidden={!state.hasOpened}
      >
        <InvitationHeader
          isPlayingMusic={isPlayingMusic}
          onToggleMusic={handleToggleMusic}
        />

        <main>
          {/* Hero Editorial Split */}
          <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-20 sm:pt-20 sm:pb-28">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
              {/* Left Typographic Anchor */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={state.hasOpened ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 flex flex-col justify-center"
              >
                <p className="text-xs tracking-[0.2em] text-rose-gold/95 mb-5">
                  Date invitation · Sunset twilight garden
                </p>

                <h1 className="font-serif text-[2.8rem] sm:text-6xl lg:text-[4.25rem] font-light text-ivory leading-[1.06] tracking-[-0.01em] [text-wrap:balance]">
                  An evening made just for you,{' '}
                  <em className="italic text-champagne">Priya</em>
                </h1>

                <p className="mt-6 text-base sm:text-[1.05rem] text-dusty-rose leading-[1.8] max-w-lg">
                  I gathered soft flowers, a few honest wishes, and a quiet plan for candlelit dinner followed by a slow evening walk—no rush, just twilight and us.
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <a
                    href="#rsvp"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-rose-gold text-[#1b0f16] text-sm font-semibold tracking-wide hover:bg-champagne transition-colors shadow-[0_12px_32px_rgba(230,168,156,0.24)] whitespace-nowrap shrink-0"
                  >
                    <span>See the Invitation</span>
                  </a>
                  <a
                    href="#wishes"
                    className="inline-flex items-center gap-2 px-5 py-3.5 text-sm text-ivory/85 hover:text-champagne transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Read Wishes</span>
                    <ArrowDown className="w-4 h-4 text-rose-gold" />
                  </a>
                </div>
              </motion.div>

              {/* Right Bouquet Portrait Anchor */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 18 }}
                animate={
                  state.hasOpened
                    ? { opacity: 1, scale: 1, y: 0 }
                    : { opacity: 0, scale: 0.96, y: 18 }
                }
                transition={{ duration: 0.85, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 relative min-h-[380px] sm:min-h-[500px] lg:min-h-[560px]"
              >
                <div
                  className="relative w-full h-full overflow-hidden border border-[rgba(244,207,160,0.3)] shadow-[0_28px_80px_rgba(10,4,8,0.65)]"
                  style={{ borderRadius: '999px 999px 28px 28px' }}
                >
                  <Image
                    src="/images/bouquet.jpg"
                    alt="Blush garden roses, champagne ranunculus, and eucalyptus bouquet at twilight sunset"
                    fill
                    priority
                    referrerPolicy="no-referrer"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#181016]/72 via-transparent to-transparent"
                  />
                  <div className="absolute bottom-6 inset-x-6 flex items-end justify-between gap-4">
                    <p className="font-serif italic text-xl sm:text-2xl text-ivory">
                      Picked for your smile
                    </p>
                    <p className="text-xs text-champagne/90 tracking-wide whitespace-nowrap">
                      Dinner · Walk · Dusk
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Quiet full-width invitation details strip below hero split */}
            <div className="mt-16 pt-8 border-t hairline-rose grid grid-cols-2 lg:grid-cols-4 gap-6 text-left">
              <div>
                <p className="text-xs text-rose-gold/85">Guest of honor</p>
                <p className="mt-1 font-serif text-xl sm:text-2xl text-ivory">Priya</p>
              </div>
              <div>
                <p className="text-xs text-rose-gold/85">Evening plan</p>
                <p className="mt-1 font-serif text-xl sm:text-2xl text-ivory">
                  Candlelit Dinner
                </p>
              </div>
              <div>
                <p className="text-xs text-rose-gold/85">Afterwards</p>
                <p className="mt-1 font-serif text-xl sm:text-2xl text-ivory">
                  Evening Walk
                </p>
              </div>
              <div>
                <p className="text-xs text-rose-gold/85">Mood</p>
                <p className="mt-1 font-serif text-xl sm:text-2xl text-ivory">
                  Just us two
                </p>
              </div>
            </div>
          </section>

          {/* Heartfelt wishes */}
          <WishesSection />

          {/* Candlelit dinner & evening walk */}
          <EveningPlanSection />

          {/* Celebratory RSVP & one-by-one surprise questions */}
          <RsvpSection
            noteForPartner={state.noteForPartner}
            rsvpAccepted={state.rsvpAccepted}
            postYesCompleted={state.postYesCompleted}
            postYesAnswers={state.postYesAnswers}
            onAcceptRsvp={handleAcceptRsvp}
            onUpdateAnswer={handleUpdateAnswer}
            onChangeNote={handleChangeNote}
            onCompletePostYes={handleCompletePostYes}
          />
        </main>

        {/* Quiet minimalist footer */}
        <footer className="border-t hairline-rose py-12 px-5 sm:px-8">
          <div className="max-w-6xl mx-auto text-center">
            <p className="font-serif italic text-2xl text-ivory">Always yours</p>
            <p className="mt-1 text-xs text-dusty-rose">
              For Priya · Sunset twilight garden
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
