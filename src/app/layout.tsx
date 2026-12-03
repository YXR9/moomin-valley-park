import type { Metadata, Viewport } from 'next';
import { Fraunces, Noto_Sans_TC, Noto_Serif_TC } from 'next/font/google';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const notoSerifTc = Noto_Serif_TC({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-serif-tc',
  display: 'swap',
});

const notoSansTc = Noto_Sans_TC({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-sans-tc',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Moominvalley Park 3D | 嚕嚕米主題公園沉浸式漫遊',
  description:
    '以第一人稱視角在 3D 繪本風北歐森林中漫步探索日本嚕嚕米主題公園（Moominvalley Park & Metsä Village），支援嚕嚕米即時地圖定位與 Google 帳號接續探索。',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#2d5a47',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-Hant"
      className={`${fraunces.variable} ${notoSerifTc.variable} ${notoSansTc.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
