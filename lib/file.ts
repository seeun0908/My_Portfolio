import type { WeddingEvent } from '@/types';
import { EVENT_TYPE_LABEL, GIFT_METHOD_LABEL, RELATION_LABEL } from './constants';

export function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const csvCell = (v: string | number | undefined) => {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** 축의금 내역 CSV (엑셀 한글 깨짐 방지용 BOM 포함) */
export function giftsToCsv(events: WeddingEvent[]) {
  const header = ['날짜', '유형', '이름', '관계', '장소', '예정 금액', '전달 금액', '전달 방식', '상태'];
  const rows = events.map((e) => [
    e.startAt.replace('T', ' '),
    EVENT_TYPE_LABEL[e.type],
    e.hostName,
    RELATION_LABEL[e.relation],
    e.placeName,
    e.gift?.plannedAmount,
    e.gift?.actualAmount,
    e.gift?.method ? GIFT_METHOD_LABEL[e.gift.method] : '',
    e.gift?.status === 'given' ? '전달 완료' : '예정',
  ]);
  return '﻿' + [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\n');
}
