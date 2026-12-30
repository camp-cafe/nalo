import { useEffect, useMemo, useState } from 'preact/hooks';
import {
  Archive,
  Calendar,
  ChevronDown,
  ChevronRight,
  Clock,
  Globe,
  Pin,
  Timer,
} from 'lucide-preact';
import type { EventsData, EvidenceStatus, GameEventDef, Locale } from '../../data/types';

export interface PermanentEventItem {
  id: string;
  title: { zh: string; en: string };
  note?: { zh: string; en: string };
  hrefZh?: string;
  hrefEn?: string;
  evidence?: EvidenceStatus;
}

export interface ResetCountdownProps {
  locale: Locale;
  servers?: EventsData['servers'];
  events?: GameEventDef[];
  permanentEvents?: PermanentEventItem[];
  updatedAt?: string;
  compact?: boolean;
}

const STORAGE_KEY = 'nalo-cafe:server-region';
const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;

const DEFAULT_SERVERS: EventsData['servers'] = [
  {
    id: 'asia',
    label: { zh: '亚服', en: 'Asia' },
    resetHourUtcOffset: 6,
    utcOffsetHours: 8,
    note: { zh: 'UTC+8 每日 06:00 重置', en: 'Resets daily at 06:00 UTC+8' },
  },
  {
    id: 'tw_hk_mo',
    label: { zh: '港澳台服', en: 'TW / HK / MO' },
    resetHourUtcOffset: 6,
    utcOffsetHours: 8,
    note: { zh: 'UTC+8 每日 06:00 重置', en: 'Resets daily at 06:00 UTC+8' },
  },
  {
    id: 'america',
    label: { zh: '美服', en: 'America' },
    resetHourUtcOffset: 6,
    utcOffsetHours: -5,
    note: { zh: 'UTC-5 每日 06:00 重置', en: 'Resets daily at 06:00 UTC-5' },
  },
  {
    id: 'europe',
    label: { zh: '欧服', en: 'Europe' },
    resetHourUtcOffset: 6,
    utcOffsetHours: 1,
    note: { zh: 'UTC+1 每日 06:00 重置', en: 'Resets daily at 06:00 UTC+1' },
  },
];

const DEFAULT_PERMANENT_EVENTS: PermanentEventItem[] = [
  {
    id: 'seven_days_tea',
    title: { zh: '树下七日七盏茶 & 种星成长礼', en: '7-Day Tea Check-In & Luca Arbor Milestones' },
    note: { zh: '7 日登录领奇物海哨 ×10 · 露卡树 Lv.30 成长礼', en: '7-day login rewards & Luca Arbor Lv.30 rewards' },
    hrefZh: '/chronicle/launch-notes/',
    hrefEn: '/en/chronicle/launch-notes/',
    evidence: 'official',
  },
];

const EVIDENCE_META: Record<EvidenceStatus, { zh: string; en: string; key: string }> = {
  official: { zh: '官方', en: 'Official', key: 'official' },
  verified: { zh: '实机', en: 'Verified', key: 'verified' },
  consensus: { zh: '共识', en: 'Consensus', key: 'consensus' },
  conflicting: { zh: '分歧', en: 'Conflict', key: 'conflicting' },
  single_source: { zh: '待核', en: 'Single', key: 'single' },
  beta: { zh: '测试', en: 'Beta', key: 'beta' },
};

const CATEGORY_META: Record<GameEventDef['category'], { zh: string; en: string; tone: string }> = {
  season: { zh: '当季', en: 'Season', tone: 'season' },
  festival: { zh: '限时', en: 'Limited', tone: 'festival' },
  deadline: { zh: '截止', en: 'Deadline', tone: 'deadline' },
  launch: { zh: '开服', en: 'Launch', tone: 'launch' },
};

const SHORT_SERVER_LABEL: Record<string, { zh: string; en: string }> = {
  asia: { zh: '亚服', en: 'Asia' },
  tw_hk_mo: { zh: '港澳台', en: 'TW/HK/MO' },
  america: { zh: '美服', en: 'America' },
  europe: { zh: '欧服', en: 'Europe' },
};

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function formatHms(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
}

function formatRemainingDays(ms: number, isEn: boolean): string {
  const clamped = Math.max(0, ms);
  const days = Math.floor(clamped / DAY_MS);
  const hours = Math.floor((clamped % DAY_MS) / HOUR_MS);
  if (days >= 1) {
    return isEn ? `${days}d ${hours}h left` : `剩余 ${days} 天`;
  }
  if (hours >= 1) {
    return isEn ? `${hours}h left` : `剩余 ${hours} 小时`;
  }
  const mins = Math.max(1, Math.floor(clamped / 60_000));
  return isEn ? `${mins}m left` : `剩余 ${mins} 分`;
}

function formatStartsIn(ms: number, isEn: boolean): string {
  const clamped = Math.max(0, ms);
  const days = Math.floor(clamped / DAY_MS);
  const hours = Math.floor((clamped % DAY_MS) / HOUR_MS);
  if (days >= 1) {
    return isEn ? `In ${days}d ${hours}h` : `${days} 天后开启`;
  }
  if (hours >= 1) {
    return isEn ? `In ${hours}h` : `${hours} 小时后`;
  }
  const mins = Math.max(1, Math.floor(clamped / 60_000));
  return isEn ? `In ${mins}m` : `${mins} 分钟后`;
}

function getNextResetUtcMs(nowMs: number, utcOffsetHours: number, resetHour = 6): number {
  const offsetMs = utcOffsetHours * HOUR_MS;
  const serverNowMs = nowMs + offsetMs;
  const serverDate = new Date(serverNowMs);
  let targetServerMs = Date.UTC(
    serverDate.getUTCFullYear(),
    serverDate.getUTCMonth(),
    serverDate.getUTCDate(),
    resetHour,
    0,
    0,
    0
  );
  if (targetServerMs <= serverNowMs) {
    targetServerMs += DAY_MS;
  }
  return targetServerMs - offsetMs;
}

function formatCompactDate(ms: number, isEn: boolean): string {
  const d = new Date(ms);
  const m = pad2(d.getMonth() + 1);
  const day = pad2(d.getDate());
  const hh = pad2(d.getHours());
  const mm = pad2(d.getMinutes());
  return isEn ? `${m}/${day} ${hh}:${mm}` : `${m}/${day} ${hh}:${mm}`;
}

function formatLocalDateTime(ms: number, isEn: boolean): string {
  const fmtLocale = isEn ? 'en-US' : 'zh-CN';
  try {
    return new Intl.DateTimeFormat(fmtLocale, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(ms));
  } catch {
    return formatCompactDate(ms, isEn);
  }
}

function getLocalTzShort(): string {
  try {
    const parts = new Intl.DateTimeFormat(undefined, { timeZoneName: 'short' }).formatToParts(new Date());
    return parts.find((p) => p.type === 'timeZoneName')?.value ?? '';
  } catch {
    return '';
  }
}

const STYLES = `
.nc-rc {
  border: 1px solid var(--nc-border, var(--sl-color-hairline));
  border-radius: var(--nc-radius-md, 12px);
  background-color: var(--nc-surface-elevated, var(--sl-color-bg-nav));
  box-shadow: var(--nc-shadow-sm, none);
  overflow: hidden;
  color: var(--nc-text, var(--sl-color-text));
}
.nc-rc-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.45rem 0.75rem;
  padding: 0.48rem 0.78rem;
  background-color: var(--nc-accent-bg, #FBE9C8);
  border-bottom: 1px solid var(--nc-border, var(--sl-color-hairline));
}
.nc-rc-head-left {
  display: flex;
  align-items: center;
  gap: 0.42rem;
  min-width: 0;
}
.nc-rc-head-icon {
  width: 17px;
  height: 17px;
  color: var(--nc-accent, var(--sl-color-text-accent));
  flex-shrink: 0;
}
.nc-rc-title {
  margin: 0;
  font-size: 0.92rem;
  font-weight: 800;
  line-height: 1.25;
  color: var(--nc-text, var(--sl-color-text));
}
.nc-rc-clock-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.16rem 0.56rem;
  border-radius: var(--nc-radius-pill, 999px);
  background-color: var(--nc-surface-elevated, var(--sl-color-bg));
  border: 1px solid var(--nc-border-strong, var(--sl-color-hairline));
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--nc-text, var(--sl-color-text));
  white-space: nowrap;
}
.nc-rc-clock-label {
  color: var(--nc-text-muted, var(--sl-color-gray-3));
  font-weight: 600;
}
.nc-rc-clock-val {
  font-family: var(--sl-font-mono, ui-monospace, monospace);
  font-size: 0.88rem;
  color: var(--nc-accent, var(--sl-color-text-accent));
  font-variant-numeric: tabular-nums;
}
.nc-rc-server-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem 0.75rem;
  padding: 0.46rem 0.78rem;
  background-color: var(--nc-surface, var(--sl-color-bg));
  border-bottom: 1px solid var(--nc-border, var(--sl-color-hairline));
}
.nc-rc-server-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.3rem;
}
.nc-rc-server-prefix {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--nc-text-muted, var(--sl-color-gray-3));
  margin-inline-end: 0.15rem;
}
.nc-rc-srv-btn {
  appearance: none;
  padding: 0.18rem 0.56rem;
  min-height: 28px;
  border-radius: var(--nc-radius-pill, 999px);
  border: 1px solid var(--nc-border, var(--sl-color-hairline));
  background-color: var(--nc-surface-elevated, var(--sl-color-bg-nav));
  color: var(--nc-text, var(--sl-color-text));
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 130ms ease, border-color 130ms ease, color 130ms ease;
}
.nc-rc-srv-btn:hover {
  border-color: var(--nc-accent, var(--sl-color-accent));
}
.nc-rc-srv-btn:focus-visible {
  outline: 2px solid var(--nc-accent, var(--sl-color-accent));
  outline-offset: 2px;
}
.nc-rc-srv-btn[aria-checked='true'] {
  background-color: var(--nc-accent-bg, #FBE9C8);
  border-color: var(--nc-accent, #C9762E);
  color: var(--nc-accent, #C9762E);
  font-weight: 700;
}
.nc-rc-local-meta {
  font-size: 0.73rem;
  color: var(--nc-text-muted, var(--sl-color-gray-3));
  font-variant-numeric: tabular-nums;
}
.nc-rc-server-note {
  margin: 0;
  padding: 0.3rem 0.78rem;
  font-size: 0.72rem;
  line-height: 1.4;
  color: var(--nc-text-muted, var(--sl-color-gray-3));
  background-color: var(--nc-surface-muted, var(--sl-color-gray-6));
  border-bottom: 1px solid var(--nc-border, var(--sl-color-hairline));
}
.nc-rc-list {
  display: flex;
  flex-direction: column;
}
.nc-rc-row {
  display: grid;
  grid-template-columns: 3.1rem minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.45rem 0.65rem;
  padding: 0.52rem 0.78rem;
  border-bottom: 1px solid var(--nc-border, var(--sl-color-hairline));
  transition: background-color 120ms ease;
}
.nc-rc-row:last-child {
  border-bottom: none;
}
.nc-rc-row:hover {
  background-color: var(--nc-surface, var(--sl-color-bg));
}
.nc-rc-row.is-ended {
  opacity: 0.78;
}
.nc-rc-cat {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.2rem;
  padding: 0.16rem 0.36rem;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 800;
  line-height: 1.25;
  white-space: nowrap;
  background-color: var(--nc-surface-muted, var(--sl-color-gray-6));
  color: var(--nc-text-muted, var(--sl-color-gray-3));
}
.nc-rc-cat[data-tone='season'] {
  background-color: var(--nc-ev-official-bg, #E6F4EA);
  color: var(--nc-ev-official-fg, #1E6B3A);
}
.nc-rc-cat[data-tone='festival'] {
  background-color: var(--nc-ev-verified-bg, #E3F2FD);
  color: var(--nc-ev-verified-fg, #15588A);
}
.nc-rc-cat[data-tone='deadline'] {
  background-color: var(--nc-ev-conflicting-bg, #FFF3E0);
  color: var(--nc-ev-conflicting-fg, #9A4D00);
}
.nc-rc-cat[data-tone='permanent'] {
  background-color: var(--nc-accent-bg, #FBE9C8);
  color: var(--nc-accent, #C9762E);
}
.nc-rc-main {
  display: flex;
  flex-direction: column;
  gap: 0.18rem;
  min-width: 0;
}
.nc-rc-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  min-width: 0;
}
.nc-rc-ev-title {
  font-size: 0.86rem;
  font-weight: 700;
  line-height: 1.3;
  color: var(--nc-text, var(--sl-color-text));
  text-decoration: none;
}
a.nc-rc-ev-title:hover {
  color: var(--nc-accent, var(--sl-color-text-accent));
  text-decoration: underline;
  text-underline-offset: 2px;
}
.nc-rc-ev-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.02rem 0.34rem;
  border-radius: 4px;
  font-size: 0.64rem;
  font-weight: 700;
  line-height: 1.3;
  white-space: nowrap;
}
.nc-rc-ev-badge[data-ev='official'] {
  background-color: var(--nc-ev-official-bg, #E6F4EA);
  color: var(--nc-ev-official-fg, #1E6B3A);
}
.nc-rc-ev-badge[data-ev='verified'] {
  background-color: var(--nc-ev-verified-bg, #E3F2FD);
  color: var(--nc-ev-verified-fg, #15588A);
}
.nc-rc-ev-badge[data-ev='consensus'] {
  background-color: var(--nc-ev-consensus-bg, #F1F8E9);
  color: var(--nc-ev-consensus-fg, #3B6E22);
}
.nc-rc-ev-badge[data-ev='conflicting'] {
  background-color: var(--nc-ev-conflicting-bg, #FFF3E0);
  color: var(--nc-ev-conflicting-fg, #9A4D00);
}
.nc-rc-ev-badge[data-ev='single'] {
  background-color: var(--nc-ev-single-bg, #F3E5F5);
  color: var(--nc-ev-single-fg, #6A2C70);
}
.nc-rc-ev-badge[data-ev='beta'] {
  background-color: var(--nc-ev-beta-bg, #EFEBE9);
  color: var(--nc-ev-beta-fg, #5D4037);
}
.nc-rc-sub {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.55rem;
  font-size: 0.74rem;
  line-height: 1.3;
  color: var(--nc-text-muted, var(--sl-color-gray-3));
  font-variant-numeric: tabular-nums;
}
.nc-rc-sub-icon {
  width: 12px;
  height: 12px;
  vertical-align: -1px;
  margin-inline-end: 0.2rem;
}
.nc-rc-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.22rem;
  min-width: 5.2rem;
  flex-shrink: 0;
}
.nc-rc-countdown {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  font-size: 0.77rem;
  font-weight: 800;
  line-height: 1.25;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  color: var(--nc-text-muted, var(--sl-color-gray-3));
}
.nc-rc-countdown[data-state='active'] {
  color: var(--nc-ev-official-fg, #1E6B3A);
}
.nc-rc-countdown[data-state='upcoming'] {
  color: var(--nc-ev-verified-fg, #15588A);
}
.nc-rc-countdown[data-state='permanent'] {
  color: var(--nc-accent, #C9762E);
}
.nc-rc-progress {
  width: 100%;
  min-width: 4.5rem;
  height: 4px;
  border-radius: 999px;
  background-color: var(--nc-surface-muted, var(--sl-color-gray-6));
  overflow: hidden;
}
.nc-rc-progress-bar {
  height: 100%;
  border-radius: 999px;
  background-color: var(--nc-ev-official-fg, #1E6B3A);
  transition: width 300ms ease;
}
.nc-rc-link-arrow {
  display: inline-flex;
  align-items: center;
  gap: 0.1rem;
  font-size: 0.71rem;
  font-weight: 700;
  color: var(--nc-accent, var(--sl-color-text-accent));
  text-decoration: none;
  white-space: nowrap;
}
.nc-rc-link-arrow:hover {
  text-decoration: underline;
}
.nc-rc-empty {
  margin: 0;
  padding: 0.7rem 0.78rem;
  font-size: 0.8rem;
  color: var(--nc-text-muted, var(--sl-color-gray-3));
}
.nc-rc-empty a {
  color: var(--nc-accent, var(--sl-color-text-accent));
  font-weight: 600;
}
.nc-rc-ended {
  border-top: 1px solid var(--nc-border, var(--sl-color-hairline));
  background-color: var(--nc-surface, var(--sl-color-bg));
}
.nc-rc-ended-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
  padding: 0.38rem 0.78rem;
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--nc-text-muted, var(--sl-color-gray-3));
  cursor: pointer;
  list-style: none;
  user-select: none;
}
.nc-rc-ended-summary::-webkit-details-marker {
  display: none;
}
.nc-rc-ended-summary-left {
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
}
.nc-rc-ended[open] .nc-rc-ended-caret {
  transform: rotate(180deg);
}
.nc-rc-ended-caret {
  transition: transform 150ms ease;
}
.nc-rc-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.3rem 0.75rem;
  padding: 0.32rem 0.78rem;
  border-top: 1px solid var(--nc-border, var(--sl-color-hairline));
  background-color: var(--nc-surface-muted, var(--sl-color-gray-6));
  font-size: 0.7rem;
  color: var(--nc-text-muted, var(--sl-color-gray-3));
}
.nc-rc-foot a {
  color: var(--nc-accent, var(--sl-color-text-accent));
  font-weight: 700;
  text-decoration: none;
}
.nc-rc-foot a:hover {
  text-decoration: underline;
}
@media (max-width: 38rem) {
  .nc-rc-row {
    grid-template-columns: 2.9rem minmax(0, 1fr);
    gap: 0.3rem 0.5rem;
  }
  .nc-rc-right {
    grid-column: 2;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    min-width: 0;
    width: 100%;
    margin-top: 0.08rem;
  }
  .nc-rc-progress {
    max-width: 6.5rem;
  }
}
`;

export default function ResetCountdown({
  locale,
  servers,
  events,
  permanentEvents,
  updatedAt,
}: ResetCountdownProps) {
  const isEn = locale === 'en';
  const serverList = servers && servers.length > 0 ? servers : DEFAULT_SERVERS;
  const eventList = events ?? [];
  const permanentList = permanentEvents ?? DEFAULT_PERMANENT_EVENTS;

  const [selectedId, setSelectedId] = useState<string>(serverList[0]?.id ?? 'asia');
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [tzLabel, setTzLabel] = useState<string>('');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && serverList.some((s) => s.id === saved)) {
        setSelectedId(saved);
      }
    } catch {
      // Ignore storage access errors in private browsing.
    }

    setNowMs(Date.now());
    setTzLabel(getLocalTzShort());
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const activeServer = useMemo(
    () => serverList.find((s) => s.id === selectedId) ?? serverList[0],
    [serverList, selectedId]
  );

  const handleSelectServer = (id: string) => {
    setSelectedId(id);
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // Ignore storage write errors.
    }
  };

  const resetInfo = useMemo(() => {
    if (nowMs === null || !activeServer) return null;
    const resetHour = activeServer.resetHourUtcOffset ?? 6;
    const nextUtcMs = getNextResetUtcMs(nowMs, activeServer.utcOffsetHours, resetHour);
    const remainingMs = Math.max(0, nextUtcMs - nowMs);
    return {
      remainingLabel: formatHms(remainingMs),
      localTimeLabel: formatLocalDateTime(nextUtcMs, isEn),
    };
  }, [nowMs, activeServer, isEn]);

  const classifiedEvents = useMemo(() => {
    if (nowMs === null) {
      return {
        active: [] as GameEventDef[],
        upcoming: [] as GameEventDef[],
        ended: [] as GameEventDef[],
      };
    }
    const active: GameEventDef[] = [];
    const upcoming: GameEventDef[] = [];
    const ended: GameEventDef[] = [];

    for (const ev of eventList) {
      const start = Date.parse(ev.startIso);
      const end = Date.parse(ev.endIso);
      if (Number.isNaN(start) || Number.isNaN(end)) {
        upcoming.push(ev);
      } else if (nowMs < start) {
        upcoming.push(ev);
      } else if (nowMs <= end) {
        active.push(ev);
      } else {
        ended.push(ev);
      }
    }

    upcoming.sort((a, b) => Date.parse(a.startIso) - Date.parse(b.startIso));
    active.sort((a, b) => Date.parse(a.endIso) - Date.parse(b.endIso));
    ended.sort((a, b) => Date.parse(b.endIso) - Date.parse(a.endIso));
    return { active, upcoming, ended };
  }, [eventList, nowMs]);

  const renderEventRow = (ev: GameEventDef, state: 'active' | 'upcoming' | 'ended') => {
    const startMs = Date.parse(ev.startIso);
    const endMs = Date.parse(ev.endIso);
    const validDates = !Number.isNaN(startMs) && !Number.isNaN(endMs);
    const evMeta = EVIDENCE_META[ev.evidence] ?? EVIDENCE_META.single_source;
    const catMeta = CATEGORY_META[ev.category] ?? CATEGORY_META.festival;
    const href = isEn ? ev.hrefEn ?? ev.hrefZh : ev.hrefZh ?? ev.hrefEn;

    let progress = 0;
    let statusText = isEn ? 'Ended' : '已结束';
    if (validDates && nowMs !== null) {
      if (state === 'active') {
        const total = Math.max(1, endMs - startMs);
        progress = Math.min(100, Math.max(0, ((nowMs - startMs) / total) * 100));
        statusText = formatRemainingDays(endMs - nowMs, isEn);
      } else if (state === 'upcoming') {
        statusText = formatStartsIn(startMs - nowMs, isEn);
      }
    }

    return (
      <div key={ev.id} class={`nc-rc-row${state === 'ended' ? ' is-ended' : ''}`}>
        <span class="nc-rc-cat" data-tone={state === 'ended' ? 'ended' : catMeta.tone}>
          {isEn ? catMeta.en : catMeta.zh}
        </span>

        <div class="nc-rc-main">
          <div class="nc-rc-title-row">
            {href ? (
              <a class="nc-rc-ev-title" href={href}>
                {isEn ? ev.title.en : ev.title.zh}
              </a>
            ) : (
              <span class="nc-rc-ev-title">{isEn ? ev.title.en : ev.title.zh}</span>
            )}
            <span class="nc-rc-ev-badge" data-ev={evMeta.key}>
              {isEn ? evMeta.en : evMeta.zh}
            </span>
          </div>
          {validDates && nowMs !== null && (
            <div class="nc-rc-sub">
              <span>
                <Calendar class="nc-rc-sub-icon" aria-hidden="true" />
                {formatCompactDate(startMs, isEn)} – {formatCompactDate(endMs, isEn)}
              </span>
            </div>
          )}
        </div>

        <div class="nc-rc-right">
          <span class="nc-rc-countdown" data-state={state}>
            {state === 'active' && <Timer size={12} aria-hidden="true" />}
            {statusText}
          </span>
          {state === 'active' && validDates && nowMs !== null && (
            <div
              class="nc-rc-progress"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
              aria-label={isEn ? ev.title.en : ev.title.zh}
            >
              <div class="nc-rc-progress-bar" style={{ width: `${progress.toFixed(1)}%` }} />
            </div>
          )}
          {href && (
            <a class="nc-rc-link-arrow" href={href}>
              <span>{isEn ? 'Details' : '详情'}</span>
              <ChevronRight size={12} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    );
  };

  const renderPermanentRow = (item: PermanentEventItem) => {
    const href = isEn ? item.hrefEn ?? item.hrefZh : item.hrefZh ?? item.hrefEn;
    const evMeta = item.evidence ? EVIDENCE_META[item.evidence] : null;
    return (
      <div key={item.id} class="nc-rc-row">
        <span class="nc-rc-cat" data-tone="permanent">
          <Pin size={10} aria-hidden="true" />
          {isEn ? 'Perm' : '常驻'}
        </span>

        <div class="nc-rc-main">
          <div class="nc-rc-title-row">
            {href ? (
              <a class="nc-rc-ev-title" href={href}>
                {isEn ? item.title.en : item.title.zh}
              </a>
            ) : (
              <span class="nc-rc-ev-title">{isEn ? item.title.en : item.title.zh}</span>
            )}
            {evMeta && (
              <span class="nc-rc-ev-badge" data-ev={evMeta.key}>
                {isEn ? evMeta.en : evMeta.zh}
              </span>
            )}
          </div>
          {item.note && (
            <div class="nc-rc-sub">
              <span>{isEn ? item.note.en : item.note.zh}</span>
            </div>
          )}
        </div>

        <div class="nc-rc-right">
          <span class="nc-rc-countdown" data-state="permanent">
            {isEn ? 'Permanent' : '永久常驻'}
          </span>
          {href && (
            <a class="nc-rc-link-arrow" href={href}>
              <span>{isEn ? 'Details' : '详情'}</span>
              <ChevronRight size={12} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    );
  };

  const liveEvents = [...classifiedEvents.active, ...classifiedEvents.upcoming];
  const fallbackChronicleHref = isEn ? '/en/chronicle/festivals-snowfall/' : '/chronicle/festivals-snowfall/';
  const timelineHref = isEn ? '/en/chronicle/timeline/' : '/chronicle/timeline/';

  return (
    <section
      class="nc-rc not-content"
      aria-label={isEn ? 'Current events and daily server reset countdown' : '当季活动与区服每日重置倒计时'}
    >
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />

      <header class="nc-rc-head">
        <div class="nc-rc-head-left">
          <Clock class="nc-rc-head-icon" aria-hidden="true" />
          <h2 class="nc-rc-title">
            {isEn ? 'Current Events & Daily Reset' : '当季活动与区服重置'}
          </h2>
        </div>

        <div class="nc-rc-clock-pill" aria-live="off">
          <span class="nc-rc-clock-label">
            {isEn ? 'Reset 06:00' : '距 06:00 重置'}
          </span>
          <span class="nc-rc-clock-val">
            {resetInfo ? resetInfo.remainingLabel : '--:--:--'}
          </span>
        </div>
      </header>

      <div class="nc-rc-server-bar">
        <div
          class="nc-rc-server-group"
          role="radiogroup"
          aria-label={isEn ? 'Server region' : '选择区服'}
        >
          <span class="nc-rc-server-prefix">
            <Globe size={13} aria-hidden="true" />
            {isEn ? 'Server' : '区服'}
          </span>
          {serverList.map((srv) => {
            const checked = srv.id === activeServer?.id;
            const shortLbl = SHORT_SERVER_LABEL[srv.id];
            const text = shortLbl ? (isEn ? shortLbl.en : shortLbl.zh) : isEn ? srv.label.en : srv.label.zh;
            return (
              <button
                key={srv.id}
                type="button"
                role="radio"
                aria-checked={checked}
                class="nc-rc-srv-btn"
                onClick={() => handleSelectServer(srv.id)}
              >
                {text}
              </button>
            );
          })}
        </div>

        <span class="nc-rc-local-meta">
          {resetInfo
            ? isEn
              ? `Local: ${resetInfo.localTimeLabel}${tzLabel ? ` (${tzLabel})` : ''}`
              : `本地：${resetInfo.localTimeLabel}${tzLabel ? `（${tzLabel}）` : ''}`
            : isEn
              ? 'Converting time...'
              : '换算本地时间...'}
        </span>
      </div>

      {activeServer && (
        <p class="nc-rc-server-note">
          {isEn ? activeServer.note.en : activeServer.note.zh}
        </p>
      )}

      {eventList.length === 0 && permanentList.length === 0 ? (
        <p class="nc-rc-empty">
          {isEn ? (
            <>
              Structured festival schedule data is syncing. Browse the{' '}
              <a href={timelineHref}>Starsea Chronicle</a> for confirmed windows.
            </>
          ) : (
            <>
              活动日程正在同步中，可先前往 <a href={timelineHref}>星海编年史</a> 查阅已归档时间表。
            </>
          )}
        </p>
      ) : nowMs === null ? (
        <div class="nc-rc-list">
          {permanentList.map(renderPermanentRow)}
          <p class="nc-rc-empty">
            {isEn ? 'Loading live event countdowns...' : '正在计算活动倒计时...'}
          </p>
        </div>
      ) : (
        <div class="nc-rc-list">
          {classifiedEvents.active.map((ev) => renderEventRow(ev, 'active'))}
          {classifiedEvents.upcoming.map((ev) => renderEventRow(ev, 'upcoming'))}
          {permanentList.map(renderPermanentRow)}
          {liveEvents.length === 0 && permanentList.length === 0 && (
            <p class="nc-rc-empty">
              {isEn ? 'No active or upcoming events listed.' : '当前暂无进行中或预告中的活动。'}
            </p>
          )}
        </div>
      )}

      {classifiedEvents.ended.length > 0 && (
        <details class="nc-rc-ended">
          <summary class="nc-rc-ended-summary">
            <span class="nc-rc-ended-summary-left">
              <Archive size={13} aria-hidden="true" />
              {isEn
                ? `Past events archive (${classifiedEvents.ended.length})`
                : `已结束活动归档（${classifiedEvents.ended.length}）`}
            </span>
            <ChevronDown size={14} class="nc-rc-ended-caret" aria-hidden="true" />
          </summary>
          <div class="nc-rc-list">
            {classifiedEvents.ended.map((ev) => renderEventRow(ev, 'ended'))}
          </div>
        </details>
      )}

      <footer class="nc-rc-foot">
        <span>
          {tzLabel
            ? isEn
              ? `Times shown in local timezone (${tzLabel})`
              : `活动时间已按本地时区（${tzLabel}）换算`
            : isEn
              ? 'Times converted to local browser time'
              : '按浏览器本地时区换算'}
          {updatedAt ? ` · ${isEn ? 'Updated' : '更新'} ${updatedAt}` : ''}
        </span>
        <a href={fallbackChronicleHref}>
          {isEn ? 'Winter festivals archive' : '沐雪季与冬日节庆档案'}
        </a>
      </footer>
    </section>
  );
}
