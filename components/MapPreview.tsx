'use client';

import { useEffect, useRef, useState } from 'react';
import { KAKAO_KEY, loadKakaoMaps } from '@/lib/kakao';
import { MapPinIcon } from './icons';

export function MapPreview({
  lat,
  lng,
  label,
  address,
}: {
  lat?: number;
  lng?: number;
  label: string;
  address?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const canRender = Boolean(KAKAO_KEY) && lat != null && lng != null;

  useEffect(() => {
    if (!canRender || !ref.current) return;
    let cancelled = false;
    loadKakaoMaps()
      .then((kakao) => {
        if (cancelled || !ref.current) return;
        const center = new kakao.maps.LatLng(lat, lng);
        const map = new kakao.maps.Map(ref.current, { center, level: 4 });
        map.setZoomable(false);
        new kakao.maps.Marker({ position: center, map });
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [canRender, lat, lng]);

  if (!canRender || failed) {
    return (
      <div className="flex h-36 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-line bg-surface px-4 text-center">
        <MapPinIcon className="text-sub" />
        <p className="text-sm font-medium">{label}</p>
        {address && <p className="text-xs text-sub">{address}</p>}
        {!KAKAO_KEY && (
          <p className="mt-1 text-[11px] text-neutral-400">카카오 지도 키를 설정하면 지도 미리보기가 표시돼요</p>
        )}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      role="img"
      aria-label={`${label} 위치 지도`}
      className="h-44 w-full overflow-hidden rounded-lg border border-line bg-surface grayscale"
    />
  );
}
