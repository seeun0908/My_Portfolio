import type { EventType, GiftMethod, MapApp, Relation, Settings } from '@/types';

export const EVENT_TYPE_LABEL: Record<EventType, string> = {
  wedding: '결혼식',
  invitation_meetup: '청첩장 모임',
};

export const EVENT_TYPES: EventType[] = ['wedding', 'invitation_meetup'];

export const RELATION_LABEL: Record<Relation, string> = {
  friend: '친구',
  work: '회사',
  family: '가족',
  other: '기타',
};

export const RELATIONS: Relation[] = ['friend', 'work', 'family', 'other'];

export const GIFT_METHOD_LABEL: Record<GiftMethod, string> = {
  cash: '현금',
  transfer: '계좌이체',
  remote: '불참 송금',
};

export const GIFT_METHODS: GiftMethod[] = ['cash', 'transfer', 'remote'];

export const GIFT_PRESETS = [50_000, 100_000, 150_000, 200_000];

export const TEMPLATE_OPTIONS = [0, 30_000, 50_000, 70_000, 100_000, 150_000, 200_000, 300_000, 500_000];

export const MAP_APP_LABEL: Record<MapApp, string> = {
  kakao: '카카오맵',
  naver: '네이버지도',
  tmap: 'T맵',
};

export const MAP_APPS: MapApp[] = ['kakao', 'naver', 'tmap'];

export const DEFAULT_SETTINGS: Settings = {
  defaultMapApp: 'kakao',
  giftTemplates: {
    friend: 100_000,
    work: 50_000,
    family: 200_000,
    other: 50_000,
  },
};
