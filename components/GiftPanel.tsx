'use client';

import { useState } from 'react';
import type { GiftMethod, WeddingEvent } from '@/types';
import { GIFT_METHODS, GIFT_METHOD_LABEL } from '@/lib/constants';
import { formatWon } from '@/lib/format';
import { updateEvent } from '@/lib/storage';
import { AmountPicker } from './AmountPicker';
import { Chip, btn } from './ui';

type Mode = 'view' | 'plan' | 'record';

export function GiftPanel({ event }: { event: WeddingEvent }) {
  const gift = event.gift;
  const isPast = new Date(event.startAt) < new Date();
  const given = gift?.status === 'given';

  const [mode, setMode] = useState<Mode>('view');
  const [planned, setPlanned] = useState<number | undefined>();
  const [actual, setActual] = useState<number | undefined>();
  const [method, setMethod] = useState<GiftMethod>('cash');

  const openPlan = () => {
    setPlanned(gift?.plannedAmount);
    setMode('plan');
  };

  const openRecord = () => {
    setActual(gift?.actualAmount ?? gift?.plannedAmount);
    setMethod(gift?.method ?? (isPast ? 'cash' : 'remote'));
    setMode('record');
  };

  const savePlan = () => {
    updateEvent(event.id, { gift: { ...gift, status: gift?.status ?? 'planned', plannedAmount: planned } });
    setMode('view');
  };

  const saveRecord = () => {
    if (!actual) return;
    updateEvent(event.id, {
      gift: { ...gift, status: 'given', actualAmount: actual, method, givenAt: event.startAt },
    });
    setMode('view');
  };

  const undoRecord = () => {
    updateEvent(event.id, { gift: { plannedAmount: gift?.plannedAmount, status: 'planned' } });
  };

  return (
    <section className="rounded-xl border border-line p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-bold">축의금</h2>
        <span
          className={
            given
              ? 'rounded-md bg-ink px-2 py-0.5 text-xs font-semibold text-white'
              : 'rounded-md border border-line px-2 py-0.5 text-xs font-medium text-sub'
          }
        >
          {given ? '전달 완료' : '예정'}
        </span>
      </div>

      {mode === 'view' && (
        <div className="mt-3">
          {given ? (
            <>
              <p className="text-2xl font-bold tabular-nums">{formatWon(gift!.actualAmount ?? 0)}</p>
              <p className="mt-1 text-sm text-sub">
                {gift!.method && GIFT_METHOD_LABEL[gift!.method]}
                {gift!.plannedAmount != null &&
                  gift!.plannedAmount !== gift!.actualAmount &&
                  ` · 예정 ${formatWon(gift!.plannedAmount)}`}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button type="button" className={btn.secondary} onClick={openRecord}>
                  기록 수정
                </button>
                <button type="button" className={btn.secondary} onClick={undoRecord}>
                  전달 취소
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-2xl font-bold tabular-nums">
                {gift?.plannedAmount != null ? (
                  formatWon(gift.plannedAmount)
                ) : (
                  <span className="text-base font-medium text-sub">아직 정하지 않았어요</span>
                )}
              </p>
              {isPast && (
                <p className="mt-3 rounded-lg bg-surface px-3 py-2.5 text-sm">
                  일정이 지났어요. 전달한 축의금을 기록해 두세요.
                </p>
              )}
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button type="button" className={btn.secondary} onClick={openPlan}>
                  {gift?.plannedAmount != null ? '금액 변경' : '금액 정하기'}
                </button>
                <button type="button" className={isPast ? btn.primary : btn.secondary} onClick={openRecord}>
                  전달 완료로 기록
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {mode === 'plan' && (
        <div className="mt-4 space-y-4">
          <AmountPicker value={planned} onChange={setPlanned} />
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className={btn.secondary} onClick={() => setMode('view')}>
              취소
            </button>
            <button type="button" className={btn.primary} onClick={savePlan}>
              저장
            </button>
          </div>
        </div>
      )}

      {mode === 'record' && (
        <div className="mt-4 space-y-4">
          <div className="space-y-2">
            <p className="text-sm font-semibold">전달한 금액</p>
            <AmountPicker value={actual} onChange={setActual} allowClear={false} />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-semibold">전달 방식</p>
            <div className="flex flex-wrap gap-2">
              {GIFT_METHODS.map((m) => (
                <Chip key={m} selected={method === m} onClick={() => setMethod(m)}>
                  {GIFT_METHOD_LABEL[m]}
                </Chip>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className={btn.secondary} onClick={() => setMode('view')}>
              취소
            </button>
            <button type="button" className={btn.primary} onClick={saveRecord} disabled={!actual}>
              기록하기
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
