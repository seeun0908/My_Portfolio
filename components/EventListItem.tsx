import Link from 'next/link';
import type { WeddingEvent } from '@/types';
import { RELATION_LABEL } from '@/lib/constants';
import { WEEKDAYS, dDayLabel, formatTime } from '@/lib/date';
import { ChevronRightIcon } from './icons';
import { TypeBadge } from './TypeBadge';

export function EventListItem({ event }: { event: WeddingEvent }) {
  const d = new Date(event.startAt);
  return (
    <Link href={`/events/${event.id}`} className="flex items-center gap-3 py-3.5 active:bg-surface">
      <div className="w-11 shrink-0 text-center">
        <p className="text-[11px] text-sub">{d.getMonth() + 1}월</p>
        <p className="text-xl leading-tight font-bold tabular-nums">{d.getDate()}</p>
        <p className="text-[11px] text-sub">{WEEKDAYS[d.getDay()]}</p>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <TypeBadge type={event.type} />
          <span className="text-xs text-sub">{RELATION_LABEL[event.relation]}</span>
        </div>
        <p className="mt-1 truncate font-semibold">{event.hostName}</p>
        <p className="truncate text-sm text-sub">
          {formatTime(d)} · {event.placeName}
        </p>
      </div>
      <span className="shrink-0 text-sm font-semibold tabular-nums">{dDayLabel(event.startAt)}</span>
      <ChevronRightIcon className="shrink-0 text-neutral-300" width={18} height={18} />
    </Link>
  );
}

export function EventList({ events }: { events: WeddingEvent[] }) {
  return (
    <ul className="divide-y divide-line">
      {events.map((e) => (
        <li key={e.id}>
          <EventListItem event={e} />
        </li>
      ))}
    </ul>
  );
}
