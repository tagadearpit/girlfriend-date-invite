export type DateDay = 'This Friday' | 'This Saturday' | 'This Sunday';
export type DateTime = '6:30 PM' | '7:30 PM' | '8:15 PM';
export type EveningVibe =
  | 'Slow garden walk'
  | 'Stargazing bench'
  | 'Late gelato stroll';

export type PostYesQuestionId =
  | 'day'
  | 'time'
  | 'vibe'
  | 'dressVibe'
  | 'greeting'
  | 'nightEnding';

export type PostYesAnswers = Partial<Record<PostYesQuestionId, string>>;

export interface InvitationState {
  hasOpened: boolean;
  selectedDay: DateDay;
  selectedTime: DateTime;
  selectedVibe: EveningVibe;
  noteForPartner: string;
  rsvpAccepted: boolean;
  acceptedAt?: string;
  postYesCompleted: boolean;
  postYesAnswers: PostYesAnswers;
}

export const STORAGE_KEY = 'priya-twilight-invitation-v1';

export const DEFAULT_INVITATION_STATE: InvitationState = {
  hasOpened: false,
  selectedDay: 'This Saturday',
  selectedTime: '7:30 PM',
  selectedVibe: 'Slow garden walk',
  noteForPartner: '',
  rsvpAccepted: false,
  postYesCompleted: false,
  postYesAnswers: {},
};

export interface WishNote {
  id: string;
  index: string;
  title: string;
  preview: string;
  revealed: string;
  closing: string;
}

export const WISH_NOTES: WishNote[] = [
  {
    id: 'smile',
    index: '01',
    title: 'For the quiet way you brighten a room',
    preview: 'Some moments feel softer simply because you are in them.',
    revealed:
      'I hope you always know how effortlessly your laughter turns an ordinary evening into my favorite memory. May this year bring you gentle mornings, unhurried joy, and reasons to smile when you least expect it.',
    closing: 'Always cheering for your happiness',
  },
  {
    id: 'peace',
    index: '02',
    title: 'For rest, wonder, and unhurried days',
    preview: 'You give so much warmth to everyone around you.',
    revealed:
      'My wish for you, Priya, is space to breathe deeply—sunsets that make you pause, books that linger in your mind, and evenings where nothing is asked of you except to enjoy being exactly who you are.',
    closing: 'Slow down with me tonight',
  },
  {
    id: 'bloom',
    index: '03',
    title: 'For every dream taking root',
    preview: 'Watching you chase what matters is quietly inspiring.',
    revealed:
      'May every hope you carry quietly in your heart unfold with grace and good timing. Whatever chapter comes next, I want to be right beside you—clapping softly from the front row and saving the best seat.',
    closing: 'To everything blooming ahead',
  },
  {
    id: 'us',
    index: '04',
    title: 'For more evenings just like this',
    preview: 'No noise, no clocks—just us beneath warm lights.',
    revealed:
      'I made this little garden so that before we even step out the door, you feel how carefully I look forward to our time together. Thank you for being my favorite conversation and my calmest place.',
    closing: 'Yours for the evening',
  },
];

export interface EveningChapter {
  number: string;
  label: string;
  title: string;
  description: string;
  detailLine: string;
  image: string;
  imageAlt: string;
}

export const EVENING_CHAPTERS: EveningChapter[] = [
  {
    number: '01',
    label: 'First Chapter',
    title: 'Candlelit Dinner',
    description:
      'A tucked-away table beneath warm string lights and climbing roses. Brass tapers flickering softly, slow music humming in the background, and all the time we need to talk about everything and nothing.',
    detailLine: 'Warm dusk seating · Blush roses · Unhurried two-course meal',
    image: '/images/dinner.jpg',
    imageAlt:
      'Intimate outdoor candlelit dinner table under twilight string lights and climbing roses',
  },
  {
    number: '02',
    label: 'Second Chapter',
    title: 'Evening Walk',
    description:
      'After dessert, we wander along a quiet lantern-lit path while the sunset melts into twilight. Cool evening air, soft footsteps on stone, and nowhere else we need to be for the rest of the night.',
    detailLine:
      'Lantern-lit garden path · Cool sunset breeze · Sweet lingering finale',
    image: '/images/garden-walk.jpg',
    imageAlt:
      'Stone garden walkway lined with amber lanterns and rose arches at twilight',
  },
];

export const PLAYFUL_FLOWER_PROMPTS: string[] = [
  'What if I promise to bring your favorite flowers in person?',
  'And a handwritten note tucked inside the bouquet?',
  'Plus warm lighting, zero rush, and full dessert rights?',
  'Fair warning: I am very committed to spoiling you tonight.',
];

export interface PostYesQuestion {
  id: PostYesQuestionId;
  whisper: string;
  prompt: string;
  subtext: string;
  reaction: string;
  options: { label: string; hint: string }[];
}

export const SURPRISE_QUESTIONS: PostYesQuestion[] = [
  {
    id: 'day',
    whisper: 'First surprise',
    prompt: 'Which evening sounds sweetest?',
    subtext: 'Pick the night you want all to ourselves.',
    reaction: 'Saving that evening just for us.',
    options: [
      { label: 'This Friday', hint: 'Ease gently into the weekend' },
      { label: 'This Saturday', hint: 'Golden dusk & no rush' },
      { label: 'This Sunday', hint: 'Soft, quiet twilight' },
    ],
  },
  {
    id: 'time',
    whisper: 'One more thing',
    prompt: 'When should the candles be lit?',
    subtext: 'Choose the hour that feels most unhurried.',
    reaction: 'Perfect—I will be counting down the minutes.',
    options: [
      { label: '6:30 PM', hint: 'Catch the sunset glow' },
      { label: '7:30 PM', hint: 'Candles already glowing' },
      { label: '8:15 PM', hint: 'Deep twilight air' },
    ],
  },
  {
    id: 'vibe',
    whisper: 'Just a little further',
    prompt: 'Where should we wander after dinner?',
    subtext: 'Every good meal deserves a slow second chapter.',
    reaction: 'That sounds like a dream with you.',
    options: [
      { label: 'Slow garden walk', hint: 'Lanterns & climbing roses' },
      { label: 'Stargazing bench', hint: 'Quiet sky, warm tea' },
      { label: 'Late gelato stroll', hint: 'Sweet ending under lights' },
    ],
  },
  {
    id: 'dressVibe',
    whisper: 'Secretly curious',
    prompt: 'What vibe should we dress for?',
    subtext: 'So we both match the mood of the candles and dusk air.',
    reaction: 'You will look unforgettable either way.',
    options: [
      { label: 'Soft & dressed up', hint: 'Warm tones, graceful and timeless' },
      { label: 'Cozy romantic casual', hint: 'Relaxed, effortless, and comfortable' },
      { label: 'Surprise me with twilight elegance', hint: 'Anything that makes you feel radiant' },
    ],
  },
  {
    id: 'greeting',
    whisper: 'Just between us',
    prompt: 'First thing I should greet you with?',
    subtext: 'Choose the exact tone for the very first second I see you.',
    reaction: 'Already smiling just imagining it.',
    options: [
      { label: 'A warm, lingering hug', hint: 'Starting the night close' },
      { label: 'Flowers and a terrible compliment', hint: 'Guaranteed to make you laugh' },
      { label: 'Just that look and a big smile', hint: 'Saying everything without a word' },
    ],
  },
  {
    id: 'nightEnding',
    whisper: 'Almost there',
    prompt: 'How should we close out the night?',
    subtext: 'Every good evening deserves a lingering final chapter.',
    reaction: 'I promise to keep that.',
    options: [
      { label: 'One slow song before goodbye', hint: 'Quiet rhythm under twilight sky' },
      { label: 'A long walk nobody rushes', hint: 'Stretching the night a little longer' },
      { label: 'A promise for date number two', hint: 'Already looking forward to the next one' },
    ],
  },
];
