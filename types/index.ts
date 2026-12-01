export type EventType = 'wedding' | 'invitation_meetup';
export type Relation = 'friend' | 'work' | 'family' | 'other';
export type GiftMethod = 'cash' | 'transfer' | 'remote';
export type GiftStatus = 'planned' | 'given';
export type MapApp = 'kakao' | 'naver' | 'tmap';

export interface Gift {
  /** 예정 금액 (원) */
  plannedAmount?: number;
  /** 실제 전달 금액 (원) */
  actualAmount?: number;
  method?: GiftMethod;
  status: GiftStatus;
  givenAt?: string;
}

export interface WeddingEvent {
  id: string;
  type: EventType;
  /** 주인공 이름 */
  hostName: string;
  relation: Relation;
  /** 로컬 시각 'YYYY-MM-DDTHH:mm' */
  startAt: string;
  placeName: string;
  address: string;
  hallName?: string;
  lat?: number;
  lng?: number;
  memo?: string;
  gift?: Gift;
  createdAt: string;
  updatedAt: string;
}

export type EventInput = Omit<WeddingEvent, 'id' | 'createdAt' | 'updatedAt'>;

export interface Settings {
  defaultMapApp: MapApp;
  /** 관계별 기본 축의금 (원, 0 = 미정) */
  giftTemplates: Record<Relation, number>;
}
