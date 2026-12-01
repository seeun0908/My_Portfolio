'use client';

import type { WeddingEvent } from '@/types';
import { WEEKDAYS, getMonthGrid, toDateKey } from '@/lib/date';
import { cn } from '@/lib/format';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';
import { TypeDot } from './TypeBadge';
import { btn } from './ui';

export function MonthCalendar({
  month,
  selected,
  eventsByDate,
  onSelect,
  onMonthChange,
}: {
  /** 해당 월의 1일 */
  month: Date;
  selected: string;
  eventsByDate: Record<string, WeddingEvent[]>;
  onSelect: (key: string) => void;
  onMonthChange: (month: Date) => void;
}) {
  const y = month.getFullYear();
  const m = month.getMonth();
  const days = getMonthGrid(y, m);
  const todayKey = toDateKey(new Date());

  const go = (delta: number) => onMonthChange(new Date(y, m + delta, 1));
  const goToday = () => {
    const t = new Date();
    onMonthChange(new Date(t.getFullYear(), t.getMonth(), 1));
    onSelect(toDateKey(t));
  };

  return (
    <div>
      <div className="flex items-center justify-between px-2 py-2">
        <button type="button" className={btn.icon} onClick={() => go(-1)} aria-label="이전 달">
          <ChevronLeftIcon />
        </button>
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold tabular-nums">
            {y}년 {m + 1}월
          </h2>
          <button type="button" onClick={goToday} className="rounded-md border border-line px-2 py-0.5 text-xs">
            오늘
          </button>
        </div>
        <button type="button" className={btn.icon} onClick={() => go(1)} aria-label="다음 달">
          <ChevronRightIcon />
        </button>
      </div>

      <div className="grid grid-cols-7 px-2 text-center text-xs text-sub">
        {WEEKDAYS.map((w) => (
          <div key={w} className="py-2">
            {w}
          </div>
        ))}
      </div>

      <div role="grid" className="grid grid-cols-7 px-2">
        {days.map((d) => {
          const key = toDateKey(d);
          const inMonth = d.getMonth() === m;
          const isSelected = key === selected;
          const isToday = key === todayKey;
          const dayEvents = eventsByDate[key] ?? [];
          return (
            <button
              key={key}
              type="button"
              role="gridcell"
              aria-selected={isSelected}
              aria-label={`${d.getMonth() + 1}월 ${d.getDate()}일${dayEvents.length ? `, 일정 ${dayEvents.length}개` : ''}`}
              onClick={() => onSelect(key)}
              className="flex h-14 flex-col items-center gap-1 pt-1.5"
            >
              <span
                className={cn(
                  'flex size-8 items-center justify-center rounded-full text-sm tabular-nums transition-colors',
                  isSelected && 'bg-ink font-semibold text-white',
                  !isSelected && isToday && 'border border-ink font-semibold',
                  !isSelected && !inMonth && 'text-neutral-300',
                )}
              >
                {d.getDate()}
              </span>
              <span className="flex h-1.5 gap-0.5">
                {dayEvents.slice(0, 3).map((e) => (
                  <TypeDot key={e.id} type={e.type} />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-end gap-3 px-4 pt-1 text-[11px] text-sub">
        <span className="flex items-center gap-1">
          <TypeDot type="wedding" /> 결혼식
        </span>
        <span className="flex items-center gap-1">
          <TypeDot type="invitation_meetup" /> 청첩장 모임
        </span>
      </div>
    </div>
  );
}
