import type { EventType } from '@/types';
import { EVENT_TYPE_LABEL } from '@/lib/constants';
import { cn } from '@/lib/format';

/** 결혼식 = 검정 채움, 청첩장 모임 = 검정 테두리 (PRD 5.2) */
export function TypeBadge({ type, inverted }: { type: EventType; inverted?: boolean }) {
  const filled = type === 'wedding';
  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center rounded-md border px-2 text-xs font-semibold',
        inverted
          ? filled
            ? 'border-white bg-white text-ink'
            : 'border-white text-white'
          : filled
            ? 'border-ink bg-ink text-white'
            : 'border-ink bg-white text-ink',
      )}
    >
      {EVENT_TYPE_LABEL[type]}
    </span>
  );
}

/** 캘린더용 점 표시 */
export function TypeDot({ type, inverted }: { type: EventType; inverted?: boolean }) {
  const color = inverted ? 'border-white' : 'border-ink';
  return (
    <span
      className={cn(
        'block size-1.5 rounded-full border',
        color,
        type === 'wedding' && (inverted ? 'bg-white' : 'bg-ink'),
      )}
    />
  );
}
