export const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export const pad = (n: number) => String(n).padStart(2, '0');

export function toDateKey(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** 'YYYY-MM-DDTHH:mm' 형식의 로컬 시각 문자열 */
export function toLocalDateTime(d: Date) {
  return `${toDateKey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function diffDays(from: Date, to: Date) {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / 86_400_000);
}

export function dDayLabel(startAt: string, now = new Date()) {
  const n = diffDays(now, new Date(startAt));
  if (n === 0) return 'D-DAY';
  return n > 0 ? `D-${n}` : `D+${-n}`;
}

export function formatDate(d: Date) {
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEKDAYS[d.getDay()]})`;
}

export function formatFullDate(d: Date) {
  return `${d.getFullYear()}년 ${formatDate(d)}`;
}

export function formatTime(d: Date) {
  const h = d.getHours();
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h < 12 ? '오전' : '오후'} ${h12}:${pad(d.getMinutes())}`;
}

/** 일요일 시작 월간 그리드 (필요한 주 수만큼) */
export function getMonthGrid(year: number, month: number) {
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const weeks = Math.ceil((first.getDay() + daysInMonth) / 7);
  return Array.from(
    { length: weeks * 7 },
    (_, i) => new Date(year, month, 1 - first.getDay() + i),
  );
}
