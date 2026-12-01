'use client';

import { useState } from 'react';
import { GIFT_PRESETS } from '@/lib/constants';
import { formatManwon } from '@/lib/format';
import { Chip, inputCls } from './ui';

export function AmountPicker({
  value,
  onChange,
  allowClear = true,
}: {
  value?: number;
  onChange: (v: number | undefined) => void;
  allowClear?: boolean;
}) {
  const [custom, setCustom] = useState(value != null && !GIFT_PRESETS.includes(value));

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {GIFT_PRESETS.map((p) => {
          const selected = !custom && value === p;
          return (
            <Chip
              key={p}
              selected={selected}
              onClick={() => {
                setCustom(false);
                onChange(selected && allowClear ? undefined : p);
              }}
            >
              {formatManwon(p)}
            </Chip>
          );
        })}
        <Chip
          selected={custom}
          onClick={() => {
            if (custom && allowClear) onChange(undefined);
            setCustom(!custom);
          }}
        >
          직접 입력
        </Chip>
      </div>
      {custom && (
        <div className="relative">
          <input
            inputMode="numeric"
            autoFocus
            aria-label="축의금 직접 입력"
            className={`${inputCls} pr-10 text-right tabular-nums`}
            value={value != null ? value.toLocaleString('ko-KR') : ''}
            placeholder="0"
            onChange={(e) => {
              const digits = e.target.value.replace(/[^0-9]/g, '').slice(0, 9);
              onChange(digits ? Number(digits) : undefined);
            }}
          />
          <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sub">원</span>
        </div>
      )}
    </div>
  );
}
