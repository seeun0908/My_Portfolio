'use client';

import { useRef, useState } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { Chip, Loading, Section, btn, inputCls } from '@/components/ui';
import { MAP_APPS, MAP_APP_LABEL, RELATIONS, RELATION_LABEL, TEMPLATE_OPTIONS } from '@/lib/constants';
import { downloadFile } from '@/lib/file';
import { formatManwon } from '@/lib/format';
import { KAKAO_KEY } from '@/lib/kakao';
import {
  getEvents,
  getSettings,
  isEvent,
  replaceAllEvents,
  resetAll,
  updateSettings,
  useEvents,
  useHydrated,
  useSettings,
} from '@/lib/storage';

export default function SettingsPage() {
  const ready = useHydrated();
  const settings = useSettings();
  const events = useEvents();
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const exportBackup = () => {
    const data = { app: 'your-wedding', version: 1, exportedAt: new Date().toISOString(), events: getEvents(), settings: getSettings() };
    downloadFile(`너의결혼식_백업_${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2), 'application/json');
    setMessage('백업 파일을 내보냈어요.');
  };

  const importBackup = async (file: File) => {
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data?.events)) throw new Error();
      const imported = data.events.filter(isEvent);
      replaceAllEvents(imported);
      if (data.settings) updateSettings(data.settings);
      setMessage(`일정 ${imported.length}건을 불러왔어요.`);
    } catch {
      setMessage('올바른 백업 파일이 아니에요.');
    }
  };

  return (
    <>
      <PageHeader title="설정" />
      {!ready ? (
        <Loading />
      ) : (
        <div className="space-y-9 pt-5">
          <Section title="기본 지도 앱">
            <p className="mb-3 text-sm text-sub">길찾기 버튼을 누르면 이 앱으로 먼저 연결돼요.</p>
            <div className="flex gap-2">
              {MAP_APPS.map((app) => (
                <Chip
                  key={app}
                  selected={settings.defaultMapApp === app}
                  onClick={() => updateSettings({ defaultMapApp: app })}
                >
                  {MAP_APP_LABEL[app]}
                </Chip>
              ))}
            </div>
            {settings.defaultMapApp === 'tmap' && (
              <p className="mt-2 text-xs text-sub">T맵은 휴대폰에 앱이 설치되어 있어야 열려요.</p>
            )}
          </Section>

          <Section title="관계별 기본 축의금">
            <p className="mb-3 text-sm text-sub">새 결혼식을 등록할 때 예정 축의금으로 자동 입력돼요.</p>
            <div className="divide-y divide-line rounded-xl border border-line">
              {RELATIONS.map((r) => {
                const value = settings.giftTemplates[r];
                const options = TEMPLATE_OPTIONS.includes(value) ? TEMPLATE_OPTIONS : [...TEMPLATE_OPTIONS, value].sort((a, b) => a - b);
                return (
                  <label key={r} className="flex items-center justify-between gap-4 px-4 py-2">
                    <span className="text-[15px] font-medium">{RELATION_LABEL[r]}</span>
                    <select
                      value={value}
                      onChange={(e) =>
                        updateSettings({ giftTemplates: { ...settings.giftTemplates, [r]: Number(e.target.value) } })
                      }
                      className={`${inputCls.replace('w-full', '')} h-10 w-32 text-right tabular-nums`}
                    >
                      {options.map((o) => (
                        <option key={o} value={o}>
                          {o === 0 ? '미정' : formatManwon(o)}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              })}
            </div>
          </Section>

          <Section title="데이터">
            <p className="mb-3 text-sm text-sub">
              모든 데이터는 이 기기의 브라우저에만 저장돼요. 기기를 바꾸기 전에 백업해 두세요.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className={btn.secondary} onClick={exportBackup}>
                백업 내보내기
              </button>
              <button type="button" className={btn.secondary} onClick={() => fileRef.current?.click()}>
                백업 불러오기
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) importBackup(f);
                  e.target.value = '';
                }}
              />
            </div>
            {message && (
              <p role="status" className="mt-3 rounded-lg bg-surface px-3 py-2.5 text-sm">
                {message}
              </p>
            )}

            <div className="mt-6">
              {confirmReset ? (
                <div className="rounded-lg border border-ink p-4">
                  <p className="text-sm font-semibold">모든 일정과 축의금 기록을 삭제할까요?</p>
                  <p className="mt-1 text-xs text-sub">일정 {events.length}건이 삭제되며 되돌릴 수 없어요.</p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button type="button" className={btn.secondary} onClick={() => setConfirmReset(false)}>
                      취소
                    </button>
                    <button
                      type="button"
                      className={btn.primary}
                      onClick={() => {
                        resetAll();
                        setConfirmReset(false);
                        setMessage('모든 데이터를 삭제했어요.');
                      }}
                    >
                      전체 삭제
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="text-sm text-sub underline underline-offset-4"
                >
                  전체 데이터 삭제
                </button>
              )}
            </div>
          </Section>

          <Section title="정보">
            <dl className="divide-y divide-line rounded-xl border border-line text-sm">
              <div className="flex justify-between px-4 py-3">
                <dt className="text-sub">버전</dt>
                <dd>0.1.0</dd>
              </div>
              <div className="flex justify-between px-4 py-3">
                <dt className="text-sub">카카오 지도 연동</dt>
                <dd>{KAKAO_KEY ? '사용 중' : '미설정'}</dd>
              </div>
            </dl>
          </Section>
        </div>
      )}
    </>
  );
}
