'use client';

import Link from 'next/link';
import { EventList } from '@/components/EventListItem';
import { NextEventCard } from '@/components/NextEventCard';
import { ChevronRightIcon, PlusIcon } from '@/components/icons';
import { EmptyState, Loading, Section, btn } from '@/components/ui';
import { getUpcoming, needsGiftRecord } from '@/lib/events';
import { useEvents, useHydrated, useSettings } from '@/lib/storage';

export default function HomePage() {
  const ready = useHydrated();
  const events = useEvents();
  const settings = useSettings();

  const now = new Date();
  const upcoming = getUpcoming(events, now);
  const [next, ...rest] = upcoming;
  const pendingGifts = events.filter((e) => needsGiftRecord(e, now)).length;

  return (
    <>
      <header className="sticky top-0 z-20 bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="flex h-14 items-center justify-between px-4">
          <h1 className="text-lg font-bold tracking-tight">너의 결혼식</h1>
          <Link href="/events/new" className={btn.icon} aria-label="일정 추가">
            <PlusIcon width={24} height={24} />
          </Link>
        </div>
      </header>

      {!ready ? (
        <Loading />
      ) : (
        <div className="space-y-8 pt-2">
          <div className="px-4">
            {next ? (
              <NextEventCard event={next} defaultApp={settings.defaultMapApp} />
            ) : (
              <div className="rounded-xl border border-line">
                <EmptyState
                  title="다가오는 일정이 없어요"
                  description="받은 청첩장을 등록하고 일정과 축의금을 관리해 보세요."
                  action={
                    <Link href="/events/new" className={btn.primary}>
                      <PlusIcon width={18} height={18} />
                      일정 추가
                    </Link>
                  }
                />
              </div>
            )}
          </div>

          {pendingGifts > 0 && (
            <div className="px-4">
              <Link
                href="/gifts#pending"
                className="flex items-center justify-between rounded-lg bg-surface px-4 py-3.5 text-sm"
              >
                <span>
                  축의금 기록이 필요한 일정 <strong className="tabular-nums">{pendingGifts}건</strong>
                </span>
                <ChevronRightIcon width={18} height={18} className="text-sub" />
              </Link>
            </div>
          )}

          {rest.length > 0 && (
            <Section
              title="다가오는 일정"
              action={
                <Link href="/calendar" className="text-sm text-sub">
                  캘린더 보기
                </Link>
              }
            >
              <EventList events={rest.slice(0, 5)} />
            </Section>
          )}
        </div>
      )}
    </>
  );
}
