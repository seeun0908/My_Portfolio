'use client';

import { useMemo, useState } from 'react';
import type { EventInput, EventType, Gift, Relation, WeddingEvent } from '@/types';
import { EVENT_TYPES, EVENT_TYPE_LABEL, RELATIONS, RELATION_LABEL } from '@/lib/constants';
import { formatTime, toDateKey } from '@/lib/date';
import { findSameDay } from '@/lib/events';
import { cn } from '@/lib/format';
import { geocode, openAddressSearch } from '@/lib/kakao';
import { useEvents, useSettings } from '@/lib/storage';
import { AmountPicker } from './AmountPicker';
import { AlertIcon, SearchIcon } from './icons';
import { Chip, Field, btn, inputCls } from './ui';

type Errors = Partial<Record<'hostName' | 'date' | 'placeName', string>>;

export function EventForm({
  initial,
  defaultDate,
  submitLabel,
  onSubmit,
}: {
  initial?: WeddingEvent;
  defaultDate?: string;
  submitLabel: string;
  onSubmit: (values: EventInput) => void;
}) {
  const events = useEvents();
  const settings = useSettings();
  const template = (r: Relation) => settings.giftTemplates[r] || undefined;

  const [type, setType] = useState<EventType>(initial?.type ?? 'wedding');
  const [hostName, setHostName] = useState(initial?.hostName ?? '');
  const [relation, setRelation] = useState<Relation>(initial?.relation ?? 'friend');
  const [date, setDate] = useState(initial?.startAt.slice(0, 10) ?? defaultDate ?? toDateKey(new Date()));
  const [time, setTime] = useState(initial?.startAt.slice(11, 16) ?? '12:00');
  const [placeName, setPlaceName] = useState(initial?.placeName ?? '');
  const [hallName, setHallName] = useState(initial?.hallName ?? '');
  const [address, setAddress] = useState(initial?.address ?? '');
  const [memo, setMemo] = useState(initial?.memo ?? '');
  const [planned, setPlanned] = useState<number | undefined>(
    initial ? initial.gift?.plannedAmount : template('friend'),
  );
  // 사용자가 금액을 직접 만졌다면 관계 변경 시 템플릿으로 덮어쓰지 않는다
  const [amountTouched, setAmountTouched] = useState(Boolean(initial));
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [searchError, setSearchError] = useState('');

  const startAt = `${date}T${time || '12:00'}`;
  const sameDay = useMemo(() => findSameDay(events, startAt, initial?.id), [events, startAt, initial?.id]);

  const changeRelation = (r: Relation) => {
    setRelation(r);
    if (!amountTouched && type === 'wedding') setPlanned(template(r));
  };

  const changeType = (t: EventType) => {
    setType(t);
    if (!amountTouched) setPlanned(t === 'wedding' ? template(relation) : undefined);
  };

  const searchAddress = async () => {
    setSearchError('');
    try {
      const result = await openAddressSearch();
      if (!result) return;
      setAddress(result.address);
      if (!placeName.trim() && result.buildingName) setPlaceName(result.buildingName);
    } catch {
      setSearchError('주소 검색을 열 수 없어요. 직접 입력해 주세요.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!hostName.trim()) next.hostName = '주인공 이름을 입력해 주세요';
    if (!date) next.date = '날짜를 선택해 주세요';
    if (!placeName.trim()) next.placeName = '장소를 입력해 주세요';
    setErrors(next);
    if (Object.keys(next).length) {
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }

    setSaving(true);
    const addr = address.trim();
    let lat = initial?.lat;
    let lng = initial?.lng;
    if (!addr) {
      lat = lng = undefined;
    } else if (addr !== (initial?.address ?? '') || lat == null) {
      const coords = await geocode(addr);
      lat = coords?.lat;
      lng = coords?.lng;
    }

    const gift: Gift | undefined =
      planned != null || initial?.gift
        ? { ...(initial?.gift ?? { status: 'planned' }), plannedAmount: planned }
        : undefined;

    onSubmit({
      type,
      hostName: hostName.trim(),
      relation,
      startAt,
      placeName: placeName.trim(),
      address: addr,
      hallName: hallName.trim() || undefined,
      lat,
      lng,
      memo: memo.trim() || undefined,
      gift,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-7 px-4 pt-5 pb-8">
      <Field label="유형" required>
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-surface p-1">
          {EVENT_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={type === t}
              onClick={() => changeType(t)}
              className={cn(
                'h-10 rounded-md text-sm font-semibold transition-colors',
                type === t ? 'bg-white text-ink shadow-[0_0_0_1px_var(--color-line)]' : 'text-sub',
              )}
            >
              {EVENT_TYPE_LABEL[t]}
            </button>
          ))}
        </div>
      </Field>

      <Field label="주인공 이름" required error={errors.hostName}>
        <input
          className={inputCls}
          value={hostName}
          onChange={(e) => setHostName(e.target.value)}
          placeholder="예) 김민지 · 이준호"
          aria-invalid={Boolean(errors.hostName)}
          maxLength={40}
        />
      </Field>

      <Field label="관계">
        <div className="flex flex-wrap gap-2">
          {RELATIONS.map((r) => (
            <Chip key={r} selected={relation === r} onClick={() => changeRelation(r)}>
              {RELATION_LABEL[r]}
            </Chip>
          ))}
        </div>
      </Field>

      <div className="grid grid-cols-[1.4fr_1fr] gap-2">
        <Field label="날짜" required error={errors.date}>
          <input
            type="date"
            className={inputCls}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-invalid={Boolean(errors.date)}
          />
        </Field>
        <Field label="시간">
          <input type="time" className={inputCls} value={time} onChange={(e) => setTime(e.target.value)} />
        </Field>
      </div>

      {sameDay.length > 0 && (
        <div className="flex gap-2.5 rounded-lg border border-ink p-3.5" role="status">
          <AlertIcon className="mt-0.5 shrink-0" width={18} height={18} />
          <div className="text-sm">
            <p className="font-semibold">
              {sameDay.some((s) => s.close) ? '시간이 겹칠 수 있어요' : '같은 날 다른 일정이 있어요'}
            </p>
            <ul className="mt-1 space-y-0.5 text-sub">
              {sameDay.map(({ event, close }) => (
                <li key={event.id}>
                  {formatTime(new Date(event.startAt))} · {event.hostName} ({EVENT_TYPE_LABEL[event.type]})
                  {close && <span className="ml-1 font-semibold text-ink">3시간 이내</span>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <Field label="장소" required error={errors.placeName}>
        <input
          className={inputCls}
          value={placeName}
          onChange={(e) => setPlaceName(e.target.value)}
          placeholder={type === 'wedding' ? '예) 더채플앳청담' : '예) 성수동 ○○식당'}
          aria-invalid={Boolean(errors.placeName)}
          maxLength={60}
        />
      </Field>

      {type === 'wedding' && (
        <Field label="홀 이름">
          <input
            className={inputCls}
            value={hallName}
            onChange={(e) => setHallName(e.target.value)}
            placeholder="예) 3층 그랜드홀"
            maxLength={40}
          />
        </Field>
      )}

      <Field label="주소" hint={searchError || '주소가 있으면 길찾기가 더 정확해져요'}>
        <div className="flex gap-2">
          <input
            className={inputCls}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="도로명 주소"
          />
          <button type="button" onClick={searchAddress} className={`${btn.secondary} shrink-0 px-3.5`}>
            <SearchIcon width={18} height={18} />
            검색
          </button>
        </div>
      </Field>

      <Field
        label={type === 'wedding' ? '예정 축의금' : '예정 축의금 (선택)'}
        hint={!amountTouched && planned != null ? '관계별 기본 금액이 적용됐어요 · 설정에서 바꿀 수 있어요' : undefined}
      >
        <AmountPicker
          value={planned}
          onChange={(v) => {
            setAmountTouched(true);
            setPlanned(v);
          }}
        />
      </Field>

      <Field label="메모">
        <textarea
          className={`${inputCls} h-24 resize-none py-3`}
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          placeholder="주차 정보, 대중교통, 같이 가는 사람 등"
          maxLength={500}
        />
      </Field>

      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-md border-t border-line bg-white px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:border-x">
        <button type="submit" disabled={saving} className={`${btn.primary} w-full`}>
          {saving ? '저장 중…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
