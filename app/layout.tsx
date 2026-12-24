import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'For Priya — An Evening in Bloom',
  description:
    'A sunset rose-gold twilight garden date invitation crafted for Priya with an unfolding bouquet reveal, heartfelt wishes, candlelit dinner and walk plans, gentle piano music, and petal confetti.',
  openGraph: {
    title: 'For Priya — An Evening in Bloom',
    description:
      'A romantic sunset twilight garden date invitation designed just for Priya.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'For Priya — An Evening in Bloom',
    description:
      'A romantic sunset twilight garden date invitation designed just for Priya.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased bg-dusk text-ivory min-h-screen" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
