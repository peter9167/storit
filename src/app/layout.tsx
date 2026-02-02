import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { LearningProvider } from '@/contexts/LearningContext';

const geistSans = localFont({
  src: './fonts/GeistVF.woff',
  variable: '--font-geist-sans',
  weight: '100 900',
});
const geistMono = localFont({
  src: './fonts/GeistMonoVF.woff',
  variable: '--font-geist-mono',
  weight: '100 900',
});

export const metadata: Metadata = {
  title: '스토릿 - 노벨 엔지니어링 기반 융합 교육',
  description:
    '동화 속 문제를 공학적으로 해결하는 융합 교육 플랫폼. 독서, 분석, 코딩, 논술을 하나로 연결합니다.',
  keywords: ['교육', '코딩', '논술', '노벨 엔지니어링', '융합 교육', '초등 교육'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <LearningProvider>{children}</LearningProvider>
      </body>
    </html>
  );
}
