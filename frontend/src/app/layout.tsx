import type { Metadata, Viewport } from 'next';
import { Inter, Tinos } from 'next/font/google';
import { Suspense } from 'react';
import { RouteChrome, ShellPlaceholder } from '@/components/AppShell';
import { THEME_SCRIPT } from '@/components/keel/theme';
import { BRAND } from '@/theme/theme';
import { Providers } from './Providers';
import './globals.css';

/** The only UI font. */
const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});
/** Used only for the word "Insurance" in the logo, behind Times New Roman and Times. */
const tinos = Tinos({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-tinos',
  display: 'swap',
});

export const metadata: Metadata = {
  title: BRAND.name,
  description:
    'Business insurance for independent businesses, in plain words. Get a price in minutes, change any answer, and buy cover online.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0b1f3a' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1d33' },
  ],
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en-GB"
      className={`${inter.variable} ${tinos.variable} antialiased`}
      // The head script sets data-theme before React hydrates.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className={`${inter.className} flex min-h-dvh flex-col`}>
        <RouteChrome />
        <Suspense fallback={<ShellPlaceholder />}>
          <Providers>{children}</Providers>
        </Suspense>
      </body>
    </html>
  );
}
