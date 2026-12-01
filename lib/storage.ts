'use client';

import { useSyncExternalStore } from 'react';
import type { EventInput, Settings, WeddingEvent } from '@/types';
import { DEFAULT_SETTINGS } from './constants';
import { toLocalDateTime } from './date';

/**
 * MVP 저장소: 브라우저 localStorage.
 * 저장이 막힌 환경(시크릿 모드 등)에서는 메모리에 보관한다.
 */
const EVENTS_KEY = 'your-wedding:events';
const SETTINGS_KEY = 'your-wedding:settings';

const memory = new Map<string, string>();
const listeners = new Set<() => void>();

function read(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function write(key: string, value: string) {
  memory.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* 메모리 저장으로 대체 */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key === EVENTS_KEY || e.key === SETTINGS_KEY) listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function cached<T>(key: string, parse: (raw: string | null) => T) {
  let lastRaw: string | null | undefined;
  let lastValue: T;
  return () => {
    const raw = read(key);
    if (raw !== lastRaw) {
      lastRaw = raw;
      lastValue = parse(raw);
    }
    return lastValue;
  };
}

function parseEvents(raw: string | null): WeddingEvent[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(isEvent) : [];
  } catch {
    return [];
  }
}

function parseSettings(raw: string | null): Settings {
  if (!raw) return DEFAULT_SETTINGS;
  try {
    const data = JSON.parse(raw) as Partial<Settings>;
    return {
      ...DEFAULT_SETTINGS,
      ...data,
      giftTemplates: { ...DEFAULT_SETTINGS.giftTemplates, ...data.giftTemplates },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function isEvent(v: unknown): v is WeddingEvent {
  if (!v || typeof v !== 'object') return false;
  const e = v as Record<string, unknown>;
  return typeof e.id === 'string' && typeof e.startAt === 'string' && typeof e.hostName === 'string';
}

export const getEvents = cached(EVENTS_KEY, parseEvents);
export const getSettings = cached(SETTINGS_KEY, parseSettings);

const EMPTY: WeddingEvent[] = [];

export function useEvents() {
  return useSyncExternalStore(subscribe, getEvents, () => EMPTY);
}

export function useSettings() {
  return useSyncExternalStore(subscribe, getSettings, () => DEFAULT_SETTINGS);
}

const noopSubscribe = () => () => {};

/** 클라이언트에서 저장소를 읽을 수 있게 되었는지 */
export function useHydrated() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

function newId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function saveEvents(events: WeddingEvent[]) {
  write(EVENTS_KEY, JSON.stringify(events));
}

export function addEvent(input: EventInput) {
  const now = toLocalDateTime(new Date());
  const event: WeddingEvent = { ...input, id: newId(), createdAt: now, updatedAt: now };
  saveEvents([...getEvents(), event]);
  return event.id;
}

export function updateEvent(id: string, patch: Partial<EventInput>) {
  const now = toLocalDateTime(new Date());
  saveEvents(getEvents().map((e) => (e.id === id ? { ...e, ...patch, updatedAt: now } : e)));
}

export function deleteEvent(id: string) {
  saveEvents(getEvents().filter((e) => e.id !== id));
}

export function replaceAllEvents(events: WeddingEvent[]) {
  saveEvents(events);
}

export function updateSettings(patch: Partial<Settings>) {
  write(SETTINGS_KEY, JSON.stringify({ ...getSettings(), ...patch }));
}

export function resetAll() {
  write(EVENTS_KEY, '[]');
  write(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
}
