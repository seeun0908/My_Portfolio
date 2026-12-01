import type { MapApp, WeddingEvent } from '@/types';

type Place = Pick<WeddingEvent, 'placeName' | 'address' | 'lat' | 'lng'>;

const enc = encodeURIComponent;

/** 외부 지도 앱 길찾기 링크 */
export function routeUrl(app: MapApp, place: Place) {
  const name = (place.placeName || place.address).replace(/,/g, ' ');
  const query = place.address || place.placeName;
  const hasCoords = place.lat != null && place.lng != null;

  switch (app) {
    case 'kakao':
      return hasCoords
        ? `https://map.kakao.com/link/to/${enc(name)},${place.lat},${place.lng}`
        : `https://map.kakao.com/link/search/${enc(query)}`;
    case 'naver':
      return `https://map.naver.com/p/search/${enc(query)}`;
    case 'tmap':
      return hasCoords
        ? `tmap://route?goalname=${enc(name)}&goalx=${place.lng}&goaly=${place.lat}`
        : `tmap://search?name=${enc(query)}`;
  }
}

/** 두 좌표 사이 직선 거리 (km) */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
