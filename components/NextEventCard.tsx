'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { MapApp, WeddingEvent } from '@/types';
import { RELATION_LABEL } from '@/lib/constants';
import { dDayLabel, formatDate, formatTime } from '@/lib/date';
import { distanceKm } from '@/lib/map';
import { formatManwon } from '@/lib/format';
import { MapPinIcon } from './icons';
import { MapPreview } from './MapPreview';
import { RouteButtons } from './RouteButtons';
import { TypeBadge } from './TypeBadge';

type DistanceState = { status: 'idle' | 'loading' | 'denied' } | { status: 'done'; km: number };

export function NextEventCard({ event, defaultApp }: { event: WeddingEvent; defaultApp: MapApp }) {
  const d = new Date(event.startAt);
  const [distance, setDistance] = useState<DistanceState>({ status: 'idle' });
  const hasCoords = event.lat != null && event.lng != null;

  const checkDistance = () => {
    if (!hasCoords || !('geolocation' in navigator)) return setDistance({ status: 'denied' });
    setDistance({ status: 'loading' });
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setDistance({
          status: 'done',
          km: distanceKm(
            { lat: pos.coords.latitude, lng: pos.coords.longitude },
            { lat: event.lat!, lng: event.lng! },
          ),
        }),
      () => setDistance({ status: 'denied' }),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  };

  return (
    <article className="overflow-hidden rounded-xl border border-ink">
      <Link href={`/events/${event.id}`} className="block bg-ink p-5 text-white">
        <div className="flex items-center justify-between">
          <TypeBadge type={event.type} inverted />
          <span className="text-xs text-neutral-400">다음 일정</span>
        </div>
        <p className="mt-4 text-4xl font-bold tracking-tight tabular-nums">{dDayLabel(event.startAt)}</p>
        <p className="mt-2 text-lg font-semibold">
          {event.hostName}
          <span className="ml-1.5 text-sm font-normal text-neutral-400">{RELATION_LABEL[event.relation]}</span>
        </p>
        <p className="mt-0.5 text-sm text-neutral-300 tabular-nums">
          {formatDate(d)} {formatTime(d)}
        </p>
        {event.gift?.plannedAmount != null && event.gift.status !== 'given' && (
          <p className="mt-3 inline-block rounded-md border border-neutral-700 px-2 py-1 text-xs text-neutral-300">
            준비할 축의금 {formatManwon(event.gift.plannedAmount)}
          </p>
        )}
      </Link>

      <div className="space-y-3 p-4">
        <div className="flex items-start gap-2">
          <MapPinIcon className="mt-0.5 shrink-0" width={18} height={18} />
          <div className="min-w-0">
            <p className="font-semibold">
              {event.placeName}
              {event.hallName && <span className="ml-1 font-normal text-sub">{event.hallName}</span>}
            </p>
            {event.address && <p className="text-sm text-sub">{event.address}</p>}
          </div>
        </div>

        <MapPreview lat={event.lat} lng={event.lng} label={event.placeName} address={event.address} />
        <RouteButtons event={event} defaultApp={defaultApp} />

        {hasCoords && (
          <div className="text-center text-xs text-sub">
            {distance.status === 'idle' && (
              <button type="button" onClick={checkDistance} className="underline underline-offset-4">
                현재 위치에서 거리 확인
              </button>
            )}
            {distance.status === 'loading' && '위치를 확인하는 중…'}
            {distance.status === 'denied' && '위치 권한이 없어 거리를 확인할 수 없어요'}
            {distance.status === 'done' && `현재 위치에서 직선 거리 약 ${distance.km.toFixed(1)}km`}
          </div>
        )}
      </div>
    </article>
  );
}
