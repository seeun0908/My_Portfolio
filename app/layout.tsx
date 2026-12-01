import type { Metadata, Viewport } from 'next';
import TabBar from '@/components/TabBar';
import './globals.css';

export const metadata: Metadata = {
  title: '너의 결혼식',
  description: '하객으로서 청첩장 모임과 결혼식 일정을 관리하고 기록하는 도구',
  icons: { icon: '/icon.svg', apple: '/icon.svg' },
  appleWebApp: { capable: true, title: '너의 결혼식', statusBarStyle: 'default' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body>
        <div className="mx-auto min-h-dvh max-w-md bg-white sm:border-x sm:border-line">
          <main className="pb-[calc(6rem+env(safe-area-inset-bottom))]">{children}</main>
        </div>
        <TabBar />
      </body>
    </html>
  );
}
