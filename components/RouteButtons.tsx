'use client';

import type { MapApp, WeddingEvent } from '@/types';
import { MAP_APPS, MAP_APP_LABEL } from '@/lib/constants';
import { routeUrl } from '@/lib/map';
import { NavigationIcon } from './icons';
import { btn } from './ui';

function linkProps(app: MapApp, event: WeddingEvent) {
  const href = routeUrl(app, event);
  // tmap:// 같은 앱 스킴은 새 창이 아닌 현재 창에서 열어야 앱이 실행된다
  return href.startsWith('http') ? { href, target: '_blank', rel: 'noopener noreferrer' } : { href };
}

export function RouteButtons({ event, defaultApp }: { event: WeddingEvent; defaultApp: MapApp }) {
  const others = MAP_APPS.filter((a) => a !== defaultApp);
  return (
    <div className="space-y-2">
      <a {...linkProps(defaultApp, event)} className={`${btn.primary} w-full`}>
        <NavigationIcon width={18} height={18} />
        길찾기 · {MAP_APP_LABEL[defaultApp]}
      </a>
      <div className="grid grid-cols-2 gap-2">
        {others.map((app) => (
          <a key={app} {...linkProps(app, event)} className={`${btn.secondary} h-11 text-sm`}>
            {MAP_APP_LABEL[app]}
          </a>
        ))}
      </div>
    </div>
  );
}
