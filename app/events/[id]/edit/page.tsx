'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { EventForm } from '@/components/EventForm';
import { PageHeader, useGoBack } from '@/components/PageHeader';
import { EmptyState, Loading } from '@/components/ui';
import { updateEvent, useEvents, useHydrated } from '@/lib/storage';

export default function EditEventPage() {
  const { id } = useParams<{ id: string }>();
  const ready = useHydrated();
  const events = useEvents();
  const goBack = useGoBack(`/events/${id}`);
  const event = events.find((e) => e.id === id);

  return (
    <>
      <PageHeader title="일정 수정" back />
      {!ready ? (
        <Loading />
      ) : !event ? (
        <EmptyState
          title="일정을 찾을 수 없어요"
          action={
            <Link href="/" className="text-sm font-semibold underline underline-offset-4">
              홈으로 가기
            </Link>
          }
        />
      ) : (
        <EventForm
          initial={event}
          submitLabel="수정 완료"
          onSubmit={(values) => {
            updateEvent(event.id, values);
            goBack();
          }}
        />
      )}
    </>
  );
}
