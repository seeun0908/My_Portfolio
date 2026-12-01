export function formatWon(n: number) {
  return `${n.toLocaleString('ko-KR')}원`;
}

/** 50000 → '5만원', 그 외는 원 단위 */
export function formatManwon(n: number) {
  return n % 10_000 === 0 ? `${(n / 10_000).toLocaleString('ko-KR')}만원` : formatWon(n);
}

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
