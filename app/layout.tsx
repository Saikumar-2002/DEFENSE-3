import type { Metadata } from 'next';
import { Providers } from '@/components/providers';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Bharat Defence — Unified Indian Defence Forces Management System',
    template: '%s | Bharat Defence',
  },
  description:
    'One Nation. Three Forces. One Unified Digital Platform. Fictional public informational and administrative demonstration platform representing the Indian Army, Indian Navy, and Indian Air Force.',
  keywords: [
    'Indian Armed Forces',
    'Indian Army',
    'Indian Navy',
    'Indian Air Force',
    'Bharat Defence',
    'Defence Management System',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    title: 'Bharat Defence — Unified Indian Defence Forces Platform',
    description: 'Fictional public-facing demonstration platform unifying Army, Navy, and Air Force.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Rajdhani:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
