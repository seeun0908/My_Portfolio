'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { EventList } from '@/components/EventListItem';
import { MonthCalendar } from '@/components/MonthCalendar';
import { PageHeader } from '@/components/PageHeader';
import { PlusIcon } from '@/components/icons';
import { Loading, btn } from '@/components/ui';
import { formatDate, toDateKey } from '@/lib/date';
import { groupByDate } from '@/lib/events';
import { useEvents, useHydrated } from '@/lib/storage';

export default function CalendarPage() {
  const ready = useHydrated();
  const events = useEvents();
  const [month, setMonth] = useState(() => {
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth(), 1);
  });
  const [selected, setSelected] = useState(() => toDateKey(new Date()));

  const byDate = useMemo(() => groupByDate(events), [events]);
  const dayEvents = byDate[selected] ?? [];
  const [sy, sm, sd] = selected.split('-').map(Number);

  const monthCount = useMemo(() => {
    const prefix = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
    return events.filter((e) => e.startAt.startsWith(prefix)).length;
  }, [events, month]);

  return (
    <>
      <PageHeader
        title="캘린더"
        right={
          <Link href={`/events/new?date=${selected}`} className={btn.icon} aria-label="일정 추가">
            <PlusIcon width={24} height={24} />
          </Link>
        }
      />
      {!ready ? (
        <Loading />
      ) : (
        <>
          <MonthCalendar
            month={month}
            selected={selected}
            eventsByDate={byDate}
            onSelect={setSelected}
            onMonthChange={setMonth}
          />
          <p className="px-4 pt-1 text-xs text-sub">이번 달 일정 {monthCount}건</p>

          <div className="mt-4 border-t-8 border-surface px-4 pt-5">
            <h2 className="text-[15px] font-bold">{formatDate(new Date(sy, sm - 1, sd))}</h2>
            {dayEvents.length > 0 ? (
              <EventList events={dayEvents} />
            ) : (
              <div className="py-8 text-center">
                <p className="text-sm text-sub">이 날은 일정이 없어요</p>
                <Link href={`/events/new?date=${selected}`} className={`${btn.small} mt-3`}>
                  <PlusIcon width={16} height={16} />이 날 일정 추가
                </Link>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
