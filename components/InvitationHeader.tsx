'use client';

import { Music, Pause } from 'lucide-react';

interface InvitationHeaderProps {
  isPlayingMusic: boolean;
  onToggleMusic: () => void;
}

export default function InvitationHeader({
  isPlayingMusic,
  onToggleMusic,
}: InvitationHeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b hairline-rose bg-[#181016]/82 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-serif italic text-2xl font-medium tracking-wide text-ivory hover:text-champagne transition-colors whitespace-nowrap shrink-0"
        >
          For Priya
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Invitation sections"
          className="hidden md:flex items-center gap-7 text-sm text-dusty-rose"
        >
          <a
            href="#wishes"
            className="hover:text-ivory transition-colors whitespace-nowrap shrink-0"
          >
            Wishes
          </a>
          <a
            href="#evening"
            className="hover:text-ivory transition-colors whitespace-nowrap shrink-0"
          >
            The Evening
          </a>
          <a
            href="#rsvp"
            className="hover:text-ivory transition-colors whitespace-nowrap shrink-0"
          >
            RSVP
          </a>
        </nav>

        {/* Zone 3: Single primary action (ambient piano toggle) */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={
              isPlayingMusic
                ? 'Pause gentle twilight piano music'
                : 'Play gentle twilight piano music'
            }
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium tracking-wide border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isPlayingMusic
                ? 'border-champagne/60 bg-champagne/15 text-champagne'
                : 'border-[rgba(230,168,156,0.32)] bg-transparent text-ivory hover:border-rose-gold/65 hover:text-champagne'
            }`}
          >
            {isPlayingMusic ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Music className="w-3.5 h-3.5 text-rose-gold" />
            )}
            <span>{isPlayingMusic ? 'Pause Piano' : 'Play Piano'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
