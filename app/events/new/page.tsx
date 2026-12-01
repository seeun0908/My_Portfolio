'use client';

import { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { EventForm } from '@/components/EventForm';
import { PageHeader } from '@/components/PageHeader';
import { Loading } from '@/components/ui';
import { addEvent, useHydrated } from '@/lib/storage';

function NewEvent() {
  const router = useRouter();
  const params = useSearchParams();
  const ready = useHydrated();
  const dateParam = params.get('date');
  const defaultDate = dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : undefined;

  return ready ? (
    <EventForm
      defaultDate={defaultDate}
      submitLabel="일정 저장"
      onSubmit={(values) => {
        const id = addEvent(values);
        router.replace(`/events/${id}`);
      }}
    />
  ) : (
    <Loading />
  );
}

export default function NewEventPage() {
  return (
    <>
      <PageHeader title="일정 추가" back />
      <Suspense fallback={<Loading />}>
        <NewEvent />
      </Suspense>
    </>
  );
}
