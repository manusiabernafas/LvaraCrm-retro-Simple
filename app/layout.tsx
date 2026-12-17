import type { Metadata, Viewport } from 'next';
import { Pixelify_Sans, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const pixelifySans = Pixelify_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-pixel',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#7C3AED',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'LvarCrm — ERP CRM & Pipeline Analytics Berbasis PWA',
  description:
    'Aplikasi web ERP CRM berbahasa Indonesia dengan analitik pipeline mendalam, asisten AI CRM, mode offline-first PWA, serta ekspor laporan PDF & Excel berkop kustom.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'LvarCrm',
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'LvarCrm — ERP CRM & Pipeline Analytics Berbasis PWA',
    description:
      'Relasi kuat. Closing melesat. Kelola prospek, analitik funnel, dan ekspor laporan berkop perusahaan.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LvarCrm — ERP CRM & Pipeline Analytics',
    description:
      'Aplikasi ERP CRM berbahasa Indonesia berbasis PWA dengan ekspor PDF & Excel berkop kustom.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${pixelifySans.variable} ${plusJakartaSans.variable}`}>
      <body className="antialiased selection:bg-[#C4B5FD] selection:text-[#1E1B4B]" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
