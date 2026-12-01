/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * 카카오 지도 SDK / 다음 우편번호 서비스 로더.
 * NEXT_PUBLIC_KAKAO_MAP_KEY 가 없으면 지도·좌표 변환은 비활성화되고,
 * 주소 검색(우편번호 서비스)은 키 없이 동작한다.
 */
declare global {
  interface Window {
    kakao?: any;
    daum?: any;
  }
}

export const KAKAO_KEY = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY || '';

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      s.remove();
      reject(new Error(`스크립트를 불러오지 못했어요: ${src}`));
    };
    document.head.appendChild(s);
  });
}

let kakaoPromise: Promise<any> | null = null;

export function loadKakaoMaps(): Promise<any> {
  if (!KAKAO_KEY) return Promise.reject(new Error('카카오 지도 키가 없어요'));
  kakaoPromise ??= (async () => {
    if (!window.kakao?.maps) {
      await loadScript(
        `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_KEY}&libraries=services&autoload=false`,
      );
    }
    await new Promise<void>((r) => window.kakao.maps.load(() => r()));
    return window.kakao;
  })().catch((err) => {
    kakaoPromise = null;
    throw err;
  });
  return kakaoPromise;
}

/** 주소 → 좌표. 키가 없거나 실패하면 null */
export async function geocode(address: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const kakao = await loadKakaoMaps();
    return await new Promise((resolve) => {
      new kakao.maps.services.Geocoder().addressSearch(
        address,
        (result: Array<{ x: string; y: string }>, status: string) => {
          if (status === kakao.maps.services.Status.OK && result[0]) {
            resolve({ lat: Number(result[0].y), lng: Number(result[0].x) });
          } else {
            resolve(null);
          }
        },
      );
    });
  } catch {
    return null;
  }
}

let postcodePromise: Promise<any> | null = null;

function loadPostcode(): Promise<any> {
  postcodePromise ??= (async () => {
    if (!window.daum?.Postcode) {
      await loadScript('https://t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js');
    }
    return window.daum;
  })().catch((err) => {
    postcodePromise = null;
    throw err;
  });
  return postcodePromise;
}

export interface AddressResult {
  address: string;
  buildingName?: string;
}

/** 다음 우편번호 팝업으로 주소 검색 */
export async function openAddressSearch(): Promise<AddressResult | null> {
  const daum = await loadPostcode();
  return new Promise((resolve) => {
    new daum.Postcode({
      oncomplete: (data: any) =>
        resolve({
          address: data.roadAddress || data.jibunAddress || data.address,
          buildingName: data.buildingName || undefined,
        }),
      onclose: (state: string) => {
        if (state === 'FORCE_CLOSE') resolve(null);
      },
    }).open();
  });
}
