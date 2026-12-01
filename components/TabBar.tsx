'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/format';
import { CalendarIcon, EnvelopeIcon, HomeIcon, SlidersIcon } from './icons';

const TABS = [
  { href: '/', label: '홈', Icon: HomeIcon },
  { href: '/calendar', label: '캘린더', Icon: CalendarIcon },
  { href: '/gifts', label: '축의금', Icon: EnvelopeIcon },
  { href: '/settings', label: '설정', Icon: SlidersIcon },
];

export default function TabBar() {
  const pathname = usePathname();
  // 일정 상세/등록/수정 화면에서는 자체 하단 버튼을 쓰므로 숨김
  if (pathname.startsWith('/events')) return null;

  return (
    <nav
      aria-label="주요 메뉴"
      className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:border-x"
    >
      <ul className="grid h-16 grid-cols-4">
        {TABS.map(({ href, label, Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex h-full flex-col items-center justify-center gap-1 text-[11px] transition-colors',
                  active ? 'font-semibold text-ink' : 'text-neutral-400',
                )}
              >
                <Icon strokeWidth={active ? 2.2 : 1.8} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
