# 너의 결혼식

하객으로서 청첩장 모임(청모)과 결혼식 일정을 관리하고 기록하는 도구입니다. 기획 문서는 [docs/PRD.md](docs/PRD.md)에 있어요.

## 주요 기능
- **캘린더**: 가야 할 결혼식과 청첩장 모임을 월간 캘린더로 확인 (결혼식 ● / 청모 ○)
- **축의금**: 예정 금액 설정 → 전달 완료 기록, 월별·연도별 통계, 이름 검색, CSV 내보내기
- **길 안내**: 홈에서 가장 가까운 일정을 보여주고 카카오맵 / 네이버지도 / T맵으로 길찾기 연결

## 시작하기
```bash
npm install
cp .env.example .env.local   # (선택) 카카오 지도 키 입력
npm run dev                  # http://localhost:3000
```

### 카카오 지도 키 (선택)
`NEXT_PUBLIC_KAKAO_MAP_KEY`를 설정하면 **지도 미리보기**와 **주소 → 좌표 변환**(더 정확한 길찾기)이 켜져요.
키가 없어도 주소 검색과 길찾기 링크는 동작합니다.

1. https://developers.kakao.com 에서 애플리케이션 생성
2. 앱 키 → **JavaScript 키** 복사
3. 플랫폼 → Web → 사이트 도메인에 `http://localhost:3000` (및 배포 도메인) 등록
4. 카카오맵 API 사용 설정 활성화

## 기술 스택
- Next.js 16 (App Router) · React 19 · TypeScript
- Tailwind CSS 4 (모노톤 디자인 토큰: `app/globals.css`)
- 데이터 저장: 브라우저 localStorage (로그인 없음, 설정 화면에서 JSON 백업/복원)

## 폴더 구조
```
app/
  layout.tsx              # 공통 레이아웃 + 하단 탭 바
  page.tsx                # 홈: 다음 일정 카드(길 안내) + 다가오는 일정
  calendar/page.tsx       # 월간 캘린더 + 날짜별 일정
  events/new/page.tsx     # 일정 등록 (?date=YYYY-MM-DD)
  events/[id]/page.tsx    # 일정 상세 + 축의금 + 길찾기
  events/[id]/edit/page.tsx
  gifts/page.tsx          # 축의금 요약·통계·내역
  settings/page.tsx       # 기본 지도 앱, 관계별 축의금, 백업
  globals.css             # 디자인 토큰
components/               # UI 컴포넌트
lib/
  storage.ts              # localStorage 저장소 + React 훅
  events.ts               # 일정 정렬·그룹·중복 검사
  date.ts / format.ts     # 날짜·금액 포맷
  map.ts                  # 지도 앱 딥링크, 거리 계산
  kakao.ts                # 카카오 지도 SDK / 우편번호 로더
  file.ts                 # CSV·파일 다운로드
types/index.ts            # 데이터 모델
```
