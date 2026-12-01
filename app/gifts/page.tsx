'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { TypeBadge } from '@/components/TypeBadge';
import { DownloadIcon, SearchIcon } from '@/components/icons';
import { Chip, EmptyState, Loading, Section, btn, inputCls } from '@/components/ui';
import { RELATION_LABEL } from '@/lib/constants';
import { formatDate } from '@/lib/date';
import { byStartDesc, needsGiftRecord } from '@/lib/events';
import { downloadFile, giftsToCsv } from '@/lib/file';
import { cn, formatWon } from '@/lib/format';
import { useEvents, useHydrated } from '@/lib/storage';
import type { WeddingEvent } from '@/types';

type Filter = 'all' | 'planned' | 'given';
type Period = 'month' | 'year';

const amountOf = (e: WeddingEvent) =>
  e.gift?.status === 'given' ? (e.gift.actualAmount ?? 0) : (e.gift?.plannedAmount ?? 0);

export default function GiftsPage() {
  const ready = useHydrated();
  const events = useEvents();
  const [filter, setFilter] = useState<Filter>('all');
  const [period, setPeriod] = useState<Period>('month');
  const [query, setQuery] = useState('');

  const now = new Date();
  const year = now.getFullYear();

  const giftEvents = useMemo(
    () =>
      events
        .filter((e) => e.gift && (e.gift.plannedAmount != null || e.gift.actualAmount != null))
        .sort(byStartDesc),
    [events],
  );
  const given = giftEvents.filter((e) => e.gift?.status === 'given');
  const pending = events.filter((e) => needsGiftRecord(e, now)).sort(byStartDesc);

  const yearTotal = given
    .filter((e) => e.startAt.startsWith(String(year)))
    .reduce((s, e) => s + (e.gift?.actualAmount ?? 0), 0);
  const upcomingPlanned = giftEvents
    .filter((e) => new Date(e.startAt) >= now && e.gift?.status !== 'given')
    .reduce((s, e) => s + (e.gift?.plannedAmount ?? 0), 0);

  const stats = useMemo(() => {
    const map = new Map<string, { total: number; count: number }>();
    for (const e of given) {
      if (period === 'month' && !e.startAt.startsWith(String(year))) continue;
      const key = period === 'month' ? e.startAt.slice(0, 7) : e.startAt.slice(0, 4);
      const cur = map.get(key) ?? { total: 0, count: 0 };
      map.set(key, { total: cur.total + (e.gift?.actualAmount ?? 0), count: cur.count + 1 });
    }
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [given, period, year]);
  const maxStat = Math.max(1, ...stats.map(([, v]) => v.total));

  const list = giftEvents.filter((e) => {
    if (filter === 'planned' && e.gift?.status === 'given') return false;
    if (filter === 'given' && e.gift?.status !== 'given') return false;
    return !query.trim() || e.hostName.includes(query.trim());
  });

  const exportCsv = () => {
    downloadFile(`축의금내역_${new Date().toISOString().slice(0, 10)}.csv`, giftsToCsv(giftEvents), 'text/csv;charset=utf-8');
  };

  return (
    <>
      <PageHeader
        title="축의금"
        right={
          giftEvents.length > 0 && (
            <button type="button" onClick={exportCsv} className={btn.small}>
              <DownloadIcon width={16} height={16} />
              CSV
            </button>
          )
        }
      />

      {!ready ? (
        <Loading />
      ) : (
        <div className="space-y-8 pt-4">
          <div className="grid grid-cols-2 gap-2 px-4">
            <div className="rounded-xl bg-ink p-4 text-white">
              <p className="text-xs text-neutral-400">{year}년 전달 합계</p>
              <p className="mt-1.5 text-xl font-bold tabular-nums">{formatWon(yearTotal)}</p>
            </div>
            <div className="rounded-xl border border-line p-4">
              <p className="text-xs text-sub">다가오는 예정 합계</p>
              <p className="mt-1.5 text-xl font-bold tabular-nums">{formatWon(upcomingPlanned)}</p>
            </div>
          </div>

          {pending.length > 0 && (
            <Section title={`기록이 필요해요 ${pending.length}`}>
              <div id="pending" className="scroll-mt-20 space-y-2">
                {pending.map((e) => (
                  <Link
                    key={e.id}
                    href={`/events/${e.id}`}
                    className="flex items-center justify-between rounded-lg border border-ink px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{e.hostName}</p>
                      <p className="text-xs text-sub">{formatDate(new Date(e.startAt))}</p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold underline underline-offset-4">기록하기</span>
                  </Link>
                ))}
              </div>
            </Section>
          )}

          <Section
            title="통계"
            action={
              <div className="flex gap-1 rounded-md bg-surface p-0.5 text-xs">
                {(['month', 'year'] as Period[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPeriod(p)}
                    className={cn('rounded px-2.5 py-1', period === p ? 'bg-white font-semibold shadow-sm' : 'text-sub')}
                  >
                    {p === 'month' ? `${year} 월별` : '연도별'}
                  </button>
                ))}
              </div>
            }
          >
            {stats.length === 0 ? (
              <p className="rounded-lg bg-surface py-6 text-center text-sm text-sub">전달 완료된 축의금이 아직 없어요</p>
            ) : (
              <ul className="space-y-3">
                {stats.map(([key, v]) => (
                  <li key={key} className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-3 text-sm">
                    <span className="text-sub tabular-nums">
                      {period === 'month' ? `${Number(key.slice(5))}월` : `${key}년`}
                    </span>
                    <div className="h-2 overflow-hidden rounded-full bg-surface">
                      <div className="h-full rounded-full bg-ink" style={{ width: `${(v.total / maxStat) * 100}%` }} />
                    </div>
                    <span className="text-right font-semibold tabular-nums">
                      {formatWon(v.total)}
                      <span className="ml-1 text-xs font-normal text-sub">{v.count}건</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="내역">
            <div className="relative">
              <SearchIcon
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sub"
                width={18}
                height={18}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="이름으로 검색"
                aria-label="이름으로 검색"
                className={`${inputCls} pl-10`}
              />
            </div>
            <div className="mt-3 flex gap-2">
              {(
                [
                  ['all', '전체'],
                  ['planned', '예정'],
                  ['given', '전달 완료'],
                ] as [Filter, string][]
              ).map(([f, label]) => (
                <Chip key={f} selected={filter === f} onClick={() => setFilter(f)}>
                  {label}
                </Chip>
              ))}
            </div>

            {list.length === 0 ? (
              <EmptyState
                title={giftEvents.length ? '조건에 맞는 내역이 없어요' : '축의금 내역이 없어요'}
                description={giftEvents.length ? undefined : '일정에서 축의금을 정하거나 기록하면 여기에 모여요.'}
              />
            ) : (
              <ul className="mt-2 divide-y divide-line">
                {list.map((e) => {
                  const isGiven = e.gift?.status === 'given';
                  return (
                    <li key={e.id}>
                      <Link href={`/events/${e.id}`} className="flex items-center gap-3 py-3.5">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <TypeBadge type={e.type} />
                            <span className="text-xs text-sub">{RELATION_LABEL[e.relation]}</span>
                          </div>
                          <p className="mt-1 truncate font-semibold">{e.hostName}</p>
                          <p className="text-xs text-sub">{formatDate(new Date(e.startAt))}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className={cn('font-bold tabular-nums', !isGiven && 'text-sub')}>{formatWon(amountOf(e))}</p>
                          <p className="text-xs text-sub">{isGiven ? '전달 완료' : '예정'}</p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Section>
        </div>
      )}
    </>
  );
}
