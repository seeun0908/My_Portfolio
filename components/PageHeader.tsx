'use client';

import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeftIcon } from './icons';
import { btn } from './ui';

export function useGoBack(fallback = '/') {
  const router = useRouter();
  return () => {
    if (window.history.length > 1) router.back();
    else router.replace(fallback);
  };
}

export function PageHeader({
  title,
  back,
  right,
}: {
  title: ReactNode;
  back?: boolean;
  right?: ReactNode;
}) {
  const goBack = useGoBack();

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="flex h-14 items-center gap-1 px-2">
        {back ? (
          <button type="button" onClick={goBack} className={btn.icon} aria-label="뒤로 가기">
            <ChevronLeftIcon width={24} height={24} />
          </button>
        ) : (
          <span className="w-2" />
        )}
        <h1 className="min-w-0 flex-1 truncate text-[17px] font-bold">{title}</h1>
        {right && <div className="flex items-center gap-1 pr-1">{right}</div>}
      </div>
    </header>
  );
}
