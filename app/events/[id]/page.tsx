'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { GiftPanel } from '@/components/GiftPanel';
import { MapPreview } from '@/components/MapPreview';
import { PageHeader } from '@/components/PageHeader';
import { RouteButtons } from '@/components/RouteButtons';
import { TypeBadge } from '@/components/TypeBadge';
import { BuildingIcon, ClockIcon, MapPinIcon, NoteIcon } from '@/components/icons';
import { EmptyState, Loading, btn } from '@/components/ui';
import { EVENT_TYPE_LABEL, RELATION_LABEL } from '@/lib/constants';
import { dDayLabel, formatFullDate, formatTime } from '@/lib/date';
import { deleteEvent, useEvents, useHydrated, useSettings } from '@/lib/storage';

function InfoRow({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 py-3">
      <span className="mt-0.5 shrink-0 text-sub">{icon}</span>
      <div className="min-w-0 flex-1 text-[15px]">{children}</div>
    </div>
  );
}

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const ready = useHydrated();
  const events = useEvents();
  const settings = useSettings();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const event = events.find((e) => e.id === id);

  if (!ready) {
    return (
      <>
        <PageHeader title="일정" back />
        <Loading />
      </>
    );
  }

  if (!event) {
    return (
      <>
        <PageHeader title="일정" back />
        <EmptyState
          title="일정을 찾을 수 없어요"
          description="삭제되었거나 다른 기기에서 만든 일정일 수 있어요."
          action={
            <Link href="/" className="text-sm font-semibold underline underline-offset-4">
              홈으로 가기
            </Link>
          }
        />
      </>
    );
  }

  const d = new Date(event.startAt);
  const iconSize = { width: 18, height: 18 };

  return (
    <>
      <PageHeader
        title={EVENT_TYPE_LABEL[event.type]}
        back
        right={
          <Link href={`/events/${event.id}/edit`} className={btn.small}>
            수정
          </Link>
        }
      />

      <div className="space-y-6 px-4 pt-5">
        <div>
          <div className="flex items-center gap-2">
            <TypeBadge type={event.type} />
            <span className="text-sm text-sub">{RELATION_LABEL[event.relation]}</span>
            <span className="ml-auto text-sm font-bold tabular-nums">{dDayLabel(event.startAt)}</span>
          </div>
          <h2 className="mt-3 text-2xl font-bold tracking-tight">{event.hostName}</h2>
        </div>

        <div className="divide-y divide-line border-y border-line">
          <InfoRow icon={<ClockIcon {...iconSize} />}>
            <p className="tabular-nums">
              {formatFullDate(d)} {formatTime(d)}
            </p>
          </InfoRow>
          <InfoRow icon={<BuildingIcon {...iconSize} />}>
            <p className="font-medium">
              {event.placeName}
              {event.hallName && <span className="ml-1 font-normal text-sub">{event.hallName}</span>}
            </p>
          </InfoRow>
          {event.address && (
            <InfoRow icon={<MapPinIcon {...iconSize} />}>
              <p>{event.address}</p>
            </InfoRow>
          )}
          {event.memo && (
            <InfoRow icon={<NoteIcon {...iconSize} />}>
              <p className="whitespace-pre-wrap text-sub">{event.memo}</p>
            </InfoRow>
          )}
        </div>

        <div className="space-y-3">
          <MapPreview lat={event.lat} lng={event.lng} label={event.placeName} address={event.address} />
          <RouteButtons event={event} defaultApp={settings.defaultMapApp} />
        </div>

        <GiftPanel key={`${event.id}-${event.updatedAt}`} event={event} />

        <div className="pt-2 pb-4">
          {confirmDelete ? (
            <div className="rounded-lg border border-ink p-4">
              <p className="text-sm font-semibold">이 일정을 삭제할까요?</p>
              <p className="mt-1 text-xs text-sub">축의금 기록도 함께 삭제되며 되돌릴 수 없어요.</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" className={btn.secondary} onClick={() => setConfirmDelete(false)}>
                  취소
                </button>
                <button
                  type="button"
                  className={btn.primary}
                  onClick={() => {
                    deleteEvent(event.id);
                    router.replace('/');
                  }}
                >
                  삭제
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="w-full py-3 text-sm text-sub underline underline-offset-4"
            >
              일정 삭제
            </button>
          )}
        </div>
      </div>
    </>
  );
}
