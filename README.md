# 🌹 An Evening in Bloom

> A little rose-gold world made for one very special evening.

**An Evening in Bloom** is a personalized, interactive date invitation for **Priya**. Built with gentle motion and a twilight-garden palette, it unfolds like a love letter: flowers first, wishes next, a candlelit plan, and a sweet RSVP that saves every little choice.

---

## ✨ The Experience

### 🌷 A bouquet that opens

The invitation begins behind an animated silk-petal bouquet. A single click opens the surprise, triggers petal confetti, and reveals the full garden-at-dusk experience.

### 💌 Wishes tucked in

Four expandable notes share quiet wishes about laughter, rest, dreams, and more evenings together. Each wish unfolds with warm editorial typography and delicate rose-gold details.

### 🕯️ An evening worth lingering over

The plan is presented as two chapters:

1. **Candlelit Dinner** — warm string lights, roses, brass tapers, and an unhurried meal
2. **Evening Walk** — a lantern-lit garden path beneath the fading sunset

### 💖 RSVP, surprises, and sweet choices

Priya can accept the invitation, then choose:

- Which evening feels sweetest
- When the candles should be lit
- What to do after dinner
- The dress mood for the night
- The perfect first greeting
- How to close out the evening

There is also room for a personal craving, song, or tiny wish.

### 🎹 A piano made for twilight

An optional Web Audio piano gently plays warm, felt-piano arpeggios with soft echo. It uses no external audio files, starts only when Priya chooses to play it, and can be paused from the invitation header.

### 🧸 One little companion

After the RSVP is complete, an adorable plush chibi companion appears to walk, wave, send floating kisses, hop, blink, and perch on a glowing twilight window sill. It can be tapped or dragged for a little extra interaction.

### 🌸 Small moments everywhere

- Persistent falling rose petals
- Celebration bursts around invitation moments
- Responsive desktop and mobile layouts
- Reduced-motion support
- Gentle focus states and accessible controls
- Choices saved in browser local storage

---

## 🛠️ Built With

- **Next.js 15** — App Router
- **React 19**
- **TypeScript**
- **Tailwind CSS 4**
- **Motion** — page, card, and companion animation
- **Lucide React** — lightweight interface icons
- **Web Audio API** — original in-browser piano sound
- **Canvas API** — ambient petals and confetti

---

## 🗂️ Project Map

```text
app/
  layout.tsx              # Fonts, metadata, and page shell
  page.tsx                # Invitation entry point
  globals.css             # Twilight palette and shared atmosphere

components/
  InvitationApp.tsx       # Main state and experience orchestration
  BouquetIntro.tsx        # Opening bouquet reveal
  InvitationHeader.tsx    # Navigation and piano control
  WishesSection.tsx       # Expandable wish cards
  EveningPlanSection.tsx  # Dinner and walk chapters
  RsvpSection.tsx         # RSVP and post-acceptance choices
  PetalCanvas.tsx         # Falling petals and celebration bursts
  LittleBoyCompanion.tsx  # Interactive animated companion

lib/
  invitation-data.ts      # Wishes, evening chapters, and surprise choices
  piano-engine.ts         # In-browser twilight piano synth
  utils.ts                # Shared class-name helper

public/images/
  bouquet.jpg
  dinner.jpg
  garden-walk.jpg
  roses-macro.jpg
```

---

## 💻 Local Development

```bash
npm install
npm run dev
```

Other available commands:

```bash
npm run build
npm run start
npm run lint
```

---

<div align="center">

🌹 *No rush, no noise—just twilight and us.* 🌹

</div>
