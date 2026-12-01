import type { WeddingEvent } from '@/types';

export const byStartAsc = (a: WeddingEvent, b: WeddingEvent) => a.startAt.localeCompare(b.startAt);
export const byStartDesc = (a: WeddingEvent, b: WeddingEvent) => b.startAt.localeCompare(a.startAt);

/** 현재 시각 이후 시작하는 일정 (가까운 순) */
export function getUpcoming(events: WeddingEvent[], now = new Date()) {
  return events.filter((e) => new Date(e.startAt) >= now).sort(byStartAsc);
}

export function groupByDate(events: WeddingEvent[]) {
  const map: Record<string, WeddingEvent[]> = {};
  for (const e of [...events].sort(byStartAsc)) {
    (map[e.startAt.slice(0, 10)] ??= []).push(e);
  }
  return map;
}

/** 같은 날 다른 일정 + 시간이 가까운지(기본 3시간 이내) */
export function findSameDay(events: WeddingEvent[], startAt: string, excludeId?: string, windowHours = 3) {
  const t = new Date(startAt).getTime();
  if (Number.isNaN(t)) return [];
  return events
    .filter((e) => e.id !== excludeId && e.startAt.slice(0, 10) === startAt.slice(0, 10))
    .sort(byStartAsc)
    .map((e) => ({
      event: e,
      close: Math.abs(new Date(e.startAt).getTime() - t) < windowHours * 3_600_000,
    }));
}

/** 지난 결혼식(또는 축의금을 정해둔 일정) 중 아직 전달 기록이 없는 것 */
export function needsGiftRecord(e: WeddingEvent, now = new Date()) {
  if (new Date(e.startAt) >= now) return false;
  if (e.gift?.status === 'given') return false;
  return e.type === 'wedding' || e.gift?.plannedAmount != null;
}
