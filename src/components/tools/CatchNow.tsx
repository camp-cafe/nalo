import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  ArrowUpDown,
  Bug,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  CloudRain,
  Compass,
  EyeOff,
  Fish,
  Globe,
  Info,
  MapPin,
  Moon,
  RotateCcw,
  Search,
  Shell,
  Snowflake,
  Sparkles,
  Sun,
  X,
} from 'lucide-preact';
import type { BiText, Locale } from '../../data/types';
import '../../styles/tokens.css';
import './catch-now.css';

export type CreatureCategory = 'fish' | 'bug' | 'shore';
export type CreatureRegion = 'all' | 'hexia' | 'taffeh' | 'snowfall_h84';
export type SeasonToken = 'spring' | 'summer' | 'autumn' | 'winter';
export type TimeToken = 'day' | 'night';
export type WeatherToken = 'rain' | 'snow';

export interface CreatureEntry {
  id: string;
  name: BiText;
  category: CreatureCategory;
  region: CreatureRegion | string;
  habitat: BiText;
  season: string | string[];
  time: string | string[];
  weather: string | string[];
  basePriceDough: number | null;
  isLimited?: boolean;
}

export interface CreaturesSourceRef {
  label: string;
  url: string;
  kind?: string;
  updatedAt?: string;
}

export interface CreaturesData {
  updatedAt: string;
  totals?: {
    total?: number;
    all?: number;
    fish?: number;
    bug?: number;
    shore?: number;
    [key: string]: number | undefined;
  };
  creatures: CreatureEntry[];
  sources?: CreaturesSourceRef[];
}

export interface CatchNowProps {
  data: CreaturesData;
  locale: Locale;
}

type CategoryFilter = 'all' | CreatureCategory;
type RegionFilter = 'all' | 'hexia' | 'taffeh' | 'snowfall_h84';
type WeatherFilter = 'all' | 'rain' | 'snow';
type TimeFilter = 'all' | 'day' | 'night';
type SeasonFilter = 'all' | SeasonToken;
type SortMode = 'name' | 'price_desc' | 'price_asc';

const STORAGE_KEY = 'nalo:creatures-caught:v1';

const CATEGORY_ORDER: CategoryFilter[] = ['all', 'fish', 'bug', 'shore'];
const SEASON_ORDER: SeasonToken[] = ['spring', 'summer', 'autumn', 'winter'];

const COPY = {
  'zh-CN': {
    reminderStrong: '天气时钟仅改变光照，不影响生物刷新。',
    reminderSub: '昼夜刷新按服务器时间 06:00 / 18:00 切换。',
    tabsAria: '生物类目筛选',
    tabAll: '全部',
    tabFish: '鱼类',
    tabBug: '昆虫',
    tabShore: '赶海',
    updatedLabel: '数据更新',
    progressLabel: (done: number, total: number) => `已记录 ${done} / ${total}`,
    progressScope: (cat: string, done: number, total: number) => `${cat} ${done} / ${total}`,
    resetBtn: '重置记录',
    resetConfirmText: '确认清空全部已记录进度？',
    resetConfirmYes: '确认清空',
    resetCancel: '取消',
    searchLabel: '搜索',
    searchPlaceholder: '名称 / 栖息地 / 关键词',
    searchClear: '清空搜索',
    regionLabel: '地域',
    regionAll: '全部地域',
    regionHexia: '禾夏',
    regionTaffeh: '塔法',
    regionSnowfall: '沐雪季 H84',
    weatherLabel: '天气',
    weatherAll: '全部天气',
    weatherRain: '仅雨天',
    weatherSnow: '仅雪天',
    timeLabel: '时段',
    timeAll: '全部时段',
    timeDay: '白天',
    timeNight: '夜晚',
    seasonLabel: '季节',
    seasonAll: '全部季节',
    seasonSpring: '春',
    seasonSummer: '夏',
    seasonAutumn: '秋',
    seasonWinter: '冬',
    sortLabel: '排序',
    sortName: '名称',
    sortPriceDesc: '售价高→低',
    sortPriceAsc: '售价低→高',
    uncaughtOnly: '仅未收集',
    resetFilters: '清除筛选',
    showingCount: (shown: number, total: number) => `显示 ${shown} / ${total} 种`,
    colCaught: '已抓',
    colName: '生物名称',
    colCategory: '类目',
    colLocation: '地域 / 栖息地',
    colConditions: '季节 · 时段 · 天气',
    colPrice: '基础售价',
    priceUnit: '碎钱',
    priceUnknown: '—',
    badgeLimited: '限定',
    tagAllYear: '全年',
    tagAllDay: '全天',
    tagAnyWeather: '不限天气',
    checkAria: (name: string, caught: boolean) => (caught ? `取消标记 ${name}` : `标记已收集 ${name}`),
    emptyTitle: '没有符合筛选条件的生物',
    emptyDesc: '可以尝试放宽地域、天气、时段或季节筛选条件。',
    emptyAutumnDesc: '目前游戏中暂未发现带有「秋季」季节标签的生物，可切换为全年或其他季节查看。',
    emptyAllCaught: '当前筛选范围内的生物已全部记录完成。',
    emptyDataset: '图鉴数据尚未载入，请稍后再试。',
    shortcutSearch: '搜索',
    shortcutClear: '清除 / 取消',
    privacyNote: '收集进度仅保存在当前浏览器本地，不会上传服务器。',
    sourcesTitle: '数据来源与口径说明',
    sourcesDesc: '价格与出现条件整理自公开社区资料与实机记录，部分稀有或季节限定条目随版本更新持续修订。',
  },
  en: {
    reminderStrong: 'The Weather Clock only changes lighting — it does not affect creature spawns.',
    reminderSub: 'Day and night spawns switch at 06:00 / 18:00 server time.',
    tabsAria: 'Creature category filter',
    tabAll: 'All',
    tabFish: 'Fish',
    tabBug: 'Bugs',
    tabShore: 'Shore-Dwellers',
    updatedLabel: 'Updated',
    progressLabel: (done: number, total: number) => `Caught ${done} / ${total}`,
    progressScope: (cat: string, done: number, total: number) => `${cat} ${done} / ${total}`,
    resetBtn: 'Reset',
    resetConfirmText: 'Clear all saved progress?',
    resetConfirmYes: 'Clear all',
    resetCancel: 'Cancel',
    searchLabel: 'Search',
    searchPlaceholder: 'Name, habitat, or keyword',
    searchClear: 'Clear search',
    regionLabel: 'Region',
    regionAll: 'All Regions',
    regionHexia: 'Hexia',
    regionTaffeh: 'Taffeh',
    regionSnowfall: 'Snowfall H84',
    weatherLabel: 'Weather',
    weatherAll: 'All Weather',
    weatherRain: 'Rain only',
    weatherSnow: 'Snow only',
    timeLabel: 'Time',
    timeAll: 'All Times',
    timeDay: 'Day',
    timeNight: 'Night',
    seasonLabel: 'Season',
    seasonAll: 'All Seasons',
    seasonSpring: 'Spring',
    seasonSummer: 'Summer',
    seasonAutumn: 'Autumn',
    seasonWinter: 'Winter',
    sortLabel: 'Sort',
    sortName: 'Name',
    sortPriceDesc: 'Price high→low',
    sortPriceAsc: 'Price low→high',
    uncaughtOnly: 'Uncaught only',
    resetFilters: 'Clear filters',
    showingCount: (shown: number, total: number) => `Showing ${shown} of ${total}`,
    colCaught: 'Done',
    colName: 'Creature',
    colCategory: 'Type',
    colLocation: 'Region / Habitat',
    colConditions: 'Season · Time · Weather',
    colPrice: 'Base Price',
    priceUnit: 'Dough',
    priceUnknown: '—',
    badgeLimited: 'Limited',
    tagAllYear: 'Year-round',
    tagAllDay: 'All day',
    tagAnyWeather: 'Any weather',
    checkAria: (name: string, caught: boolean) => (caught ? `Unmark ${name}` : `Mark ${name} as caught`),
    emptyTitle: 'No creatures match these filters',
    emptyDesc: 'Try loosening the region, weather, time, or season filters.',
    emptyAutumnDesc: 'No creatures currently carry an Autumn season tag in the game. Try All Seasons or another season.',
    emptyAllCaught: 'Every creature in this filtered view is already marked as caught.',
    emptyDataset: 'Creature data is not available yet.',
    shortcutSearch: 'Search',
    shortcutClear: 'Clear / Cancel',
    privacyNote: 'Your checklist is saved locally in this browser and is never uploaded.',
    sourcesTitle: 'Data Sources & Notes',
    sourcesDesc: 'Prices and spawn conditions are compiled from public community databases and in-game checks.',
  },
} as const;

function pickText(text: BiText | undefined, locale: Locale): string {
  if (!text) return '';
  return locale === 'zh-CN' ? text.zh || text.en : text.en || text.zh;
}

function splitTokens(raw: string | string[] | undefined): string[] {
  if (!raw) return [];
  const items = Array.isArray(raw) ? raw : [raw];
  const out: string[] = [];
  for (const item of items) {
    if (typeof item !== 'string') continue;
    const parts = item.split(/[,/、;|\s]+/);
    for (const part of parts) {
      const cleaned = part.trim().toLowerCase();
      if (cleaned) out.push(cleaned);
    }
  }
  return out;
}

function parseSeasons(raw: string | string[] | undefined): SeasonToken[] {
  const tokens = splitTokens(raw);
  const set = new Set<SeasonToken>();
  for (const tok of tokens) {
    if (tok === 'all' || tok === 'any' || tok === 'year-round' || tok === 'year_round' || tok === 'yearround' || tok === '全年' || tok === '不限') {
      return [];
    }
    if (tok === 'spring' || tok === '春' || tok === '春季') set.add('spring');
    else if (tok === 'summer' || tok === '夏' || tok === '夏季') set.add('summer');
    else if (tok === 'autumn' || tok === 'fall' || tok === '秋' || tok === '秋季') set.add('autumn');
    else if (tok === 'winter' || tok === '冬' || tok === '冬季') set.add('winter');
  }
  return SEASON_ORDER.filter((s) => set.has(s));
}

function parseTimes(raw: string | string[] | undefined): TimeToken[] {
  const tokens = splitTokens(raw);
  const set = new Set<TimeToken>();
  for (const tok of tokens) {
    if (tok === 'all' || tok === 'any' || tok === 'all-day' || tok === 'all_day' || tok === 'allday' || tok === '全天' || tok === '不限') {
      return [];
    }
    if (tok === 'day' || tok === 'daytime' || tok === '白天' || tok === '昼') set.add('day');
    else if (tok === 'night' || tok === 'nighttime' || tok === '夜晚' || tok === '夜' || tok === '夜间') set.add('night');
  }
  if (set.has('day') && set.has('night')) return [];
  return Array.from(set);
}

function parseWeathers(raw: string | string[] | undefined): WeatherToken[] {
  const tokens = splitTokens(raw);
  const set = new Set<WeatherToken>();
  for (const tok of tokens) {
    if (tok === 'all' || tok === 'any' || tok === 'clear' || tok === '不限' || tok === '全部' || tok === '晴' || tok === '晴天') {
      return [];
    }
    if (tok === 'rain' || tok === 'rainy' || tok === '雨' || tok === '雨天' || tok === '仅雨天') set.add('rain');
    else if (tok === 'snow' || tok === 'snowy' || tok === '雪' || tok === '雪天' || tok === '仅雪天') set.add('snow');
  }
  return Array.from(set);
}

function safeReadCaughtSet(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((item): item is string => typeof item === 'string'));
  } catch {
    return new Set();
  }
}

function safeWriteCaughtSet(ids: Set<string>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(ids)));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

function CategoryIcon({ category, size = 14 }: { category: CategoryFilter; size?: number }) {
  if (category === 'fish') return <Fish size={size} class="cnw-icon" aria-hidden="true" />;
  if (category === 'bug') return <Bug size={size} class="cnw-icon" aria-hidden="true" />;
  if (category === 'shore') return <Shell size={size} class="cnw-icon" aria-hidden="true" />;
  return <Compass size={size} class="cnw-icon" aria-hidden="true" />;
}

export default function CatchNow({ data, locale }: CatchNowProps) {
  const t = COPY[locale];
  const isZh = locale === 'zh-CN';
  const creatures = Array.isArray(data?.creatures) ? data.creatures : [];

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [region, setRegion] = useState<RegionFilter>('all');
  const [weather, setWeather] = useState<WeatherFilter>('all');
  const [time, setTime] = useState<TimeFilter>('all');
  const [season, setSeason] = useState<SeasonFilter>('all');
  const [search, setSearch] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('name');
  const [uncaughtOnly, setUncaughtOnly] = useState(false);

  const [caughtIds, setCaughtIds] = useState<Set<string>>(() => new Set());
  const [storageReady, setStorageReady] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Hydrate caught state safely after mount
  useEffect(() => {
    setCaughtIds(safeReadCaughtSet());
    setStorageReady(true);
  }, []);

  // Persist caught state whenever it changes after hydration
  useEffect(() => {
    if (!storageReady) return;
    safeWriteCaughtSet(caughtIds);
  }, [caughtIds, storageReady]);

  // Keyboard shortcuts: "/" focuses search, "Escape" clears search or cancels reset confirm
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !isEditing) {
        event.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (event.key === 'Escape') {
        if (confirmingReset) {
          setConfirmingReset(false);
          return;
        }
        if (target === searchInputRef.current) {
          if (search) {
            setSearch('');
          } else {
            searchInputRef.current?.blur();
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmingReset, search]);

  const normalized = useMemo(() => {
    return creatures.map((entry) => ({
      entry,
      primaryName: pickText(entry.name, locale),
      secondaryName: isZh ? entry.name?.en || '' : entry.name?.zh || '',
      habitatText: pickText(entry.habitat, locale),
      seasons: parseSeasons(entry.season),
      times: parseTimes(entry.time),
      weathers: parseWeathers(entry.weather),
      regionKey: (entry.region || 'all').toLowerCase(),
      searchBlob: [
        entry.id,
        entry.name?.zh,
        entry.name?.en,
        entry.habitat?.zh,
        entry.habitat?.en,
        entry.region,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase(),
    }));
  }, [creatures, locale, isZh]);

  const validIdSet = useMemo(() => new Set(creatures.map((c) => c.id)), [creatures]);

  const categoryCounts = useMemo(() => {
    const counts = { all: creatures.length, fish: 0, bug: 0, shore: 0 };
    for (const c of creatures) {
      if (c.category === 'fish') counts.fish += 1;
      else if (c.category === 'bug') counts.bug += 1;
      else if (c.category === 'shore') counts.shore += 1;
    }
    return counts;
  }, [creatures]);

  const caughtStats = useMemo(() => {
    let totalCaught = 0;
    const byCat = { fish: 0, bug: 0, shore: 0 };
    for (const c of creatures) {
      if (!caughtIds.has(c.id)) continue;
      totalCaught += 1;
      if (c.category === 'fish') byCat.fish += 1;
      else if (c.category === 'bug') byCat.bug += 1;
      else if (c.category === 'shore') byCat.shore += 1;
    }
    return {
      totalCaught,
      totalCount: creatures.length,
      byCat,
      hasAnyValidCaught: totalCaught > 0 || Array.from(caughtIds).some((id) => validIdSet.has(id)),
    };
  }, [creatures, caughtIds, validIdSet]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const rows = normalized.filter((item) => {
      if (category !== 'all' && item.entry.category !== category) return false;
      if (region !== 'all' && item.regionKey !== region) return false;
      if (weather !== 'all' && !item.weathers.includes(weather)) return false;
      if (time !== 'all' && !item.times.includes(time)) return false;
      if (season !== 'all' && !item.seasons.includes(season)) return false;
      if (uncaughtOnly && caughtIds.has(item.entry.id)) return false;
      if (query && !item.searchBlob.includes(query)) return false;
      return true;
    });

    const collator = new Intl.Collator(isZh ? 'zh-Hans-CN' : 'en', { numeric: true, sensitivity: 'base' });
    rows.sort((a, b) => {
      if (sortMode === 'price_desc') {
        const pa = a.entry.basePriceDough;
        const pb = b.entry.basePriceDough;
        if (pa === null && pb === null) return collator.compare(a.primaryName, b.primaryName);
        if (pa === null) return 1;
        if (pb === null) return -1;
        if (pb !== pa) return pb - pa;
        return collator.compare(a.primaryName, b.primaryName);
      }
      if (sortMode === 'price_asc') {
        const pa = a.entry.basePriceDough;
        const pb = b.entry.basePriceDough;
        if (pa === null && pb === null) return collator.compare(a.primaryName, b.primaryName);
        if (pa === null) return 1;
        if (pb === null) return -1;
        if (pa !== pb) return pa - pb;
        return collator.compare(a.primaryName, b.primaryName);
      }
      return collator.compare(a.primaryName, b.primaryName);
    });

    return rows;
  }, [normalized, category, region, weather, time, season, uncaughtOnly, caughtIds, search, sortMode, isZh]);

  const toggleCaught = useCallback((id: string) => {
    setConfirmingReset(false);
    setCaughtIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleConfirmReset = useCallback(() => {
    setCaughtIds(new Set());
    setConfirmingReset(false);
  }, []);

  const clearFilters = useCallback(() => {
    setRegion('all');
    setWeather('all');
    setTime('all');
    setSeason('all');
    setSearch('');
    setUncaughtOnly(false);
  }, []);

  const hasActiveFilters =
    region !== 'all' ||
    weather !== 'all' ||
    time !== 'all' ||
    season !== 'all' ||
    search.trim().length > 0 ||
    uncaughtOnly;

  const getCategoryLabel = (cat: CategoryFilter): string => {
    if (cat === 'fish') return t.tabFish;
    if (cat === 'bug') return t.tabBug;
    if (cat === 'shore') return t.tabShore;
    return t.tabAll;
  };

  const getRegionLabel = (key: string): string => {
    if (key === 'hexia') return t.regionHexia;
    if (key === 'taffeh') return t.regionTaffeh;
    if (key === 'snowfall_h84') return t.regionSnowfall;
    return t.regionAll;
  };

  const getSeasonLabel = (tok: SeasonToken): string => {
    if (tok === 'spring') return t.seasonSpring;
    if (tok === 'summer') return t.seasonSummer;
    if (tok === 'autumn') return t.seasonAutumn;
    return t.seasonWinter;
  };

  const progressPct =
    caughtStats.totalCount > 0
      ? Math.round((caughtStats.totalCaught / caughtStats.totalCount) * 100)
      : 0;

  const scopedDone =
    category === 'all' ? caughtStats.totalCaught : caughtStats.byCat[category];
  const scopedTotal = categoryCounts[category];

  return (
    <div class="cnw-root not-content">
      {/* Helpful Weather Clock Reminder */}
      <div class="cnw-reminder" role="note">
        <Info size={16} class="cnw-icon cnw-reminder-icon" aria-hidden="true" />
        <div class="cnw-reminder-body">
          <span class="cnw-reminder-strong">{t.reminderStrong}</span>
          <span class="cnw-reminder-sub">{t.reminderSub}</span>
        </div>
      </div>

      {/* Category Tabs + Progress Bar + Two-Step Reset */}
      <div class="cnw-top-card">
        <div class="cnw-tabs-row">
          <div class="cnw-tabs" role="tablist" aria-label={t.tabsAria}>
            {CATEGORY_ORDER.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                class="cnw-tab"
                onClick={() => setCategory(cat)}
              >
                <CategoryIcon category={cat} size={15} />
                <span>{getCategoryLabel(cat)}</span>
                <span class="cnw-tab-count">{categoryCounts[cat]}</span>
              </button>
            ))}
          </div>

          {data?.updatedAt && (
            <span class="cnw-meta-pill">
              <Calendar size={13} class="cnw-icon" aria-hidden="true" />
              <span>
                {t.updatedLabel}: {data.updatedAt}
              </span>
            </span>
          )}
        </div>

        <div class="cnw-progress-row">
          <div class="cnw-progress-info">
            <div class="cnw-progress-text-row">
              <span class="cnw-progress-label">
                {t.progressLabel(caughtStats.totalCaught, caughtStats.totalCount)}
              </span>
              <span class="cnw-progress-pct">
                {category !== 'all'
                  ? `${t.progressScope(getCategoryLabel(category), scopedDone, scopedTotal)} · `
                  : ''}
                {progressPct}%
              </span>
            </div>
            <div
              class="cnw-progress-track"
              role="progressbar"
              aria-valuenow={caughtStats.totalCaught}
              aria-valuemin={0}
              aria-valuemax={Math.max(1, caughtStats.totalCount)}
              aria-label={t.progressLabel(caughtStats.totalCaught, caughtStats.totalCount)}
            >
              <div class="cnw-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          <div class="cnw-reset-group">
            {!confirmingReset ? (
              <button
                type="button"
                class="cnw-btn"
                disabled={!caughtStats.hasAnyValidCaught}
                onClick={() => setConfirmingReset(true)}
              >
                <RotateCcw size={14} class="cnw-icon" aria-hidden="true" />
                <span>{t.resetBtn}</span>
              </button>
            ) : (
              <>
                <span class="cnw-confirm-text">{t.resetConfirmText}</span>
                <button
                  type="button"
                  class="cnw-btn cnw-btn-danger"
                  onClick={handleConfirmReset}
                >
                  <span>{t.resetConfirmYes}</span>
                </button>
                <button
                  type="button"
                  class="cnw-btn"
                  onClick={() => setConfirmingReset(false)}
                >
                  <span>{t.resetCancel}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Compact Filter Bar */}
      <div class="cnw-filter-card">
        <div class="cnw-filter-grid">
          <div class="cnw-field cnw-field-search">
            <label class="cnw-field-label" htmlFor="cnw-search">
              <Search size={13} class="cnw-icon" aria-hidden="true" />
              <span>{t.searchLabel}</span>
            </label>
            <div class="cnw-search-wrap">
              <Search size={15} class="cnw-icon cnw-search-icon" aria-hidden="true" />
              <input
                ref={searchInputRef}
                id="cnw-search"
                type="search"
                class="cnw-input cnw-search-input"
                value={search}
                placeholder={t.searchPlaceholder}
                onInput={(e) => setSearch((e.currentTarget as HTMLInputElement).value)}
              />
              {search && (
                <button
                  type="button"
                  class="cnw-search-clear"
                  aria-label={t.searchClear}
                  onClick={() => {
                    setSearch('');
                    searchInputRef.current?.focus();
                  }}
                >
                  <X size={15} class="cnw-icon" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div class="cnw-field">
            <label class="cnw-field-label" htmlFor="cnw-region">
              <MapPin size={13} class="cnw-icon" aria-hidden="true" />
              <span>{t.regionLabel}</span>
            </label>
            <select
              id="cnw-region"
              class="cnw-select"
              value={region}
              onChange={(e) => setRegion((e.currentTarget as HTMLSelectElement).value as RegionFilter)}
            >
              <option value="all">{t.regionAll}</option>
              <option value="hexia">{t.regionHexia}</option>
              <option value="taffeh">{t.regionTaffeh}</option>
              <option value="snowfall_h84">{t.regionSnowfall}</option>
            </select>
          </div>

          <div class="cnw-field">
            <label class="cnw-field-label" htmlFor="cnw-weather">
              <CloudRain size={13} class="cnw-icon" aria-hidden="true" />
              <span>{t.weatherLabel}</span>
            </label>
            <select
              id="cnw-weather"
              class="cnw-select"
              value={weather}
              onChange={(e) => setWeather((e.currentTarget as HTMLSelectElement).value as WeatherFilter)}
            >
              <option value="all">{t.weatherAll}</option>
              <option value="rain">{t.weatherRain}</option>
              <option value="snow">{t.weatherSnow}</option>
            </select>
          </div>

          <div class="cnw-field">
            <label class="cnw-field-label" htmlFor="cnw-time">
              <Clock size={13} class="cnw-icon" aria-hidden="true" />
              <span>{t.timeLabel}</span>
            </label>
            <select
              id="cnw-time"
              class="cnw-select"
              value={time}
              onChange={(e) => setTime((e.currentTarget as HTMLSelectElement).value as TimeFilter)}
            >
              <option value="all">{t.timeAll}</option>
              <option value="day">{t.timeDay}</option>
              <option value="night">{t.timeNight}</option>
            </select>
          </div>

          <div class="cnw-field">
            <label class="cnw-field-label" htmlFor="cnw-season">
              <Calendar size={13} class="cnw-icon" aria-hidden="true" />
              <span>{t.seasonLabel}</span>
            </label>
            <select
              id="cnw-season"
              class="cnw-select"
              value={season}
              onChange={(e) => setSeason((e.currentTarget as HTMLSelectElement).value as SeasonFilter)}
            >
              <option value="all">{t.seasonAll}</option>
              <option value="spring">{t.seasonSpring}</option>
              <option value="summer">{t.seasonSummer}</option>
              <option value="autumn">{t.seasonAutumn}</option>
              <option value="winter">{t.seasonWinter}</option>
            </select>
          </div>

          <div class="cnw-field">
            <label class="cnw-field-label" htmlFor="cnw-sort">
              <ArrowUpDown size={13} class="cnw-icon" aria-hidden="true" />
              <span>{t.sortLabel}</span>
            </label>
            <select
              id="cnw-sort"
              class="cnw-select"
              value={sortMode}
              onChange={(e) => setSortMode((e.currentTarget as HTMLSelectElement).value as SortMode)}
            >
              <option value="name">{t.sortName}</option>
              <option value="price_desc">{t.sortPriceDesc}</option>
              <option value="price_asc">{t.sortPriceAsc}</option>
            </select>
          </div>
        </div>

        <div class="cnw-filter-footer">
          <div class="cnw-filter-toggles">
            <button
              type="button"
              class="cnw-toggle-pill"
              aria-pressed={uncaughtOnly}
              onClick={() => setUncaughtOnly((v) => !v)}
            >
              <EyeOff size={14} class="cnw-icon" aria-hidden="true" />
              <span>{t.uncaughtOnly}</span>
            </button>

            {hasActiveFilters && (
              <button type="button" class="cnw-link-btn" onClick={clearFilters}>
                <X size={13} class="cnw-icon" aria-hidden="true" />
                <span>{t.resetFilters}</span>
              </button>
            )}
          </div>

          <div class="cnw-results-meta" aria-live="polite">
            <span class="cnw-results-count">
              {t.showingCount(filtered.length, categoryCounts[category])}
            </span>
          </div>
        </div>
      </div>

      {/* Results Area */}
      {creatures.length === 0 ? (
        <div class="cnw-empty">
          <Compass size={26} class="cnw-icon" aria-hidden="true" />
          <p class="cnw-empty-title">{t.emptyDataset}</p>
        </div>
      ) : filtered.length === 0 ? (
        <div class="cnw-empty">
          <Search size={26} class="cnw-icon" aria-hidden="true" />
          <p class="cnw-empty-title">{t.emptyTitle}</p>
          <p class="cnw-empty-desc">
            {season === 'autumn'
              ? t.emptyAutumnDesc
              : uncaughtOnly && caughtStats.totalCaught > 0
                ? t.emptyAllCaught
                : t.emptyDesc}
          </p>
          {hasActiveFilters && (
            <button type="button" class="cnw-btn" onClick={clearFilters}>
              <X size={14} class="cnw-icon" aria-hidden="true" />
              <span>{t.resetFilters}</span>
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop / Tablet BWIKI Table */}
          <div class="cnw-table-wrap">
            <table class="cnw-table">
              <thead>
                <tr>
                  <th scope="col">{t.colCaught}</th>
                  <th scope="col">{t.colName}</th>
                  <th scope="col">{t.colCategory}</th>
                  <th scope="col">{t.colLocation}</th>
                  <th scope="col">{t.colConditions}</th>
                  <th scope="col" class="cnw-col-price">
                    {t.colPrice}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const { entry } = item;
                  const isCaught = caughtIds.has(entry.id);
                  const regionClass =
                    item.regionKey === 'hexia' ||
                    item.regionKey === 'taffeh' ||
                    item.regionKey === 'snowfall_h84'
                      ? `cnw-region-tag cnw-region-${item.regionKey}`
                      : 'cnw-region-tag';

                  return (
                    <tr key={entry.id} class={isCaught ? 'cnw-row-caught' : undefined}>
                      <td class="cnw-cell-check">
                        <label class="cnw-check-label">
                          <input
                            type="checkbox"
                            class="cnw-check-input"
                            checked={isCaught}
                            aria-label={t.checkAria(item.primaryName, isCaught)}
                            onChange={() => toggleCaught(entry.id)}
                          />
                          <span class="cnw-check-box" aria-hidden="true">
                            {isCaught && <Check size={14} strokeWidth={3} />}
                          </span>
                        </label>
                      </td>

                      <td>
                        <div class="cnw-name-with-icon">
                          <img
                            class="cnw-creature-img"
                            src={`/game-assets/creatures/${entry.id}.png`}
                            alt=""
                            width="38"
                            height="38"
                            loading="lazy"
                            decoding="async"
                            aria-hidden="true"
                          />
                          <div class="cnw-name-stack">
                            <div class="cnw-name-line">
                              <span class="cnw-name-primary">{item.primaryName}</span>
                              {entry.isLimited && (
                                <span class="cnw-badge cnw-badge-limited">
                                  <Sparkles size={11} class="cnw-icon" aria-hidden="true" />
                                  <span>{t.badgeLimited}</span>
                                </span>
                              )}
                            </div>
                            {item.secondaryName && item.secondaryName !== item.primaryName && (
                              <span class="cnw-name-sub">{item.secondaryName}</span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td>
                        <span class={`cnw-badge cnw-badge-${entry.category}`}>
                          <CategoryIcon category={entry.category} size={13} />
                          <span>{getCategoryLabel(entry.category)}</span>
                        </span>
                      </td>

                      <td>
                        <div class="cnw-region-cell">
                          <span class={regionClass}>
                            {item.regionKey === 'all' ? (
                              <Globe size={11} class="cnw-icon" aria-hidden="true" />
                            ) : (
                              <MapPin size={11} class="cnw-icon" aria-hidden="true" />
                            )}
                            <span>{getRegionLabel(item.regionKey)}</span>
                          </span>
                          {item.habitatText && (
                            <span class="cnw-habitat-text">{item.habitatText}</span>
                          )}
                        </div>
                      </td>

                      <td>
                        <div class="cnw-tags-row">
                          {item.seasons.length === 0 ? (
                            <span class="cnw-tag">{t.tagAllYear}</span>
                          ) : (
                            <span class="cnw-tag cnw-tag-season-active">
                              <Calendar size={11} class="cnw-icon" aria-hidden="true" />
                              <span>{item.seasons.map(getSeasonLabel).join(' / ')}</span>
                            </span>
                          )}

                          {item.times.length === 0 ? (
                            <span class="cnw-tag">{t.tagAllDay}</span>
                          ) : item.times.includes('day') && !item.times.includes('night') ? (
                            <span class="cnw-tag cnw-tag-time-day">
                              <Sun size={11} class="cnw-icon" aria-hidden="true" />
                              <span>{t.timeDay}</span>
                            </span>
                          ) : (
                            <span class="cnw-tag cnw-tag-time-night">
                              <Moon size={11} class="cnw-icon" aria-hidden="true" />
                              <span>{t.timeNight}</span>
                            </span>
                          )}

                          {item.weathers.length === 0 ? (
                            <span class="cnw-tag">{t.tagAnyWeather}</span>
                          ) : (
                            item.weathers.map((w) => (
                              <span
                                key={w}
                                class={`cnw-tag cnw-tag-weather-${w}`}
                              >
                                {w === 'rain' ? (
                                  <CloudRain size={11} class="cnw-icon" aria-hidden="true" />
                                ) : (
                                  <Snowflake size={11} class="cnw-icon" aria-hidden="true" />
                                )}
                                <span>{w === 'rain' ? (isZh ? '雨天' : 'Rain') : (isZh ? '雪天' : 'Snow')}</span>
                              </span>
                            ))
                          )}
                        </div>
                      </td>

                      <td class="cnw-price-cell">
                        {entry.basePriceDough === null ? (
                          <span class="cnw-price-empty">{t.priceUnknown}</span>
                        ) : (
                          <>
                            <span>{entry.basePriceDough.toLocaleString(isZh ? 'zh-CN' : 'en-US')}</span>
                            <span class="cnw-price-unit">{t.priceUnit}</span>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Compact Cards */}
          <div class="cnw-card-list">
            {filtered.map((item) => {
              const { entry } = item;
              const isCaught = caughtIds.has(entry.id);
              const regionClass =
                item.regionKey === 'hexia' ||
                item.regionKey === 'taffeh' ||
                item.regionKey === 'snowfall_h84'
                  ? `cnw-region-tag cnw-region-${item.regionKey}`
                  : 'cnw-region-tag';

              return (
                <article
                  key={entry.id}
                  class={isCaught ? 'cnw-card cnw-card-caught' : 'cnw-card'}
                >
                  <label class="cnw-check-label">
                    <input
                      type="checkbox"
                      class="cnw-check-input"
                      checked={isCaught}
                      aria-label={t.checkAria(item.primaryName, isCaught)}
                      onChange={() => toggleCaught(entry.id)}
                    />
                    <span class="cnw-check-box" aria-hidden="true">
                      {isCaught && <Check size={14} strokeWidth={3} />}
                    </span>
                  </label>

                  <div class="cnw-card-body">
                    <div class="cnw-card-head">
                      <img
                        class="cnw-creature-img"
                        src={`/game-assets/creatures/${entry.id}.png`}
                        alt=""
                        width="42"
                        height="42"
                        loading="lazy"
                        decoding="async"
                        aria-hidden="true"
                      />
                      <div class="cnw-name-stack">
                        <div class="cnw-name-line">
                          <span class="cnw-name-primary">{item.primaryName}</span>
                          {entry.isLimited && (
                            <span class="cnw-badge cnw-badge-limited">
                              <Sparkles size={11} class="cnw-icon" aria-hidden="true" />
                              <span>{t.badgeLimited}</span>
                            </span>
                          )}
                        </div>
                        {item.secondaryName && item.secondaryName !== item.primaryName && (
                          <span class="cnw-name-sub">{item.secondaryName}</span>
                        )}
                      </div>

                      <div class="cnw-card-price">
                        {entry.basePriceDough === null ? (
                          <span class="cnw-price-empty">{t.priceUnknown}</span>
                        ) : (
                          <>
                            <span>{entry.basePriceDough.toLocaleString(isZh ? 'zh-CN' : 'en-US')}</span>
                            <span class="cnw-price-unit">{t.priceUnit}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div class="cnw-card-meta">
                      <span class={`cnw-badge cnw-badge-${entry.category}`}>
                        <CategoryIcon category={entry.category} size={12} />
                        <span>{getCategoryLabel(entry.category)}</span>
                      </span>

                      <span class={regionClass}>
                        {item.regionKey === 'all' ? (
                          <Globe size={11} class="cnw-icon" aria-hidden="true" />
                        ) : (
                          <MapPin size={11} class="cnw-icon" aria-hidden="true" />
                        )}
                        <span>{getRegionLabel(item.regionKey)}</span>
                      </span>

                      {item.habitatText && (
                        <span class="cnw-habitat-text">{item.habitatText}</span>
                      )}
                    </div>

                    <div class="cnw-tags-row">
                      {item.seasons.length === 0 ? (
                        <span class="cnw-tag">{t.tagAllYear}</span>
                      ) : (
                        <span class="cnw-tag cnw-tag-season-active">
                          <Calendar size={11} class="cnw-icon" aria-hidden="true" />
                          <span>{item.seasons.map(getSeasonLabel).join(' / ')}</span>
                        </span>
                      )}

                      {item.times.length === 0 ? (
                        <span class="cnw-tag">{t.tagAllDay}</span>
                      ) : item.times.includes('day') && !item.times.includes('night') ? (
                        <span class="cnw-tag cnw-tag-time-day">
                          <Sun size={11} class="cnw-icon" aria-hidden="true" />
                          <span>{t.timeDay}</span>
                        </span>
                      ) : (
                        <span class="cnw-tag cnw-tag-time-night">
                          <Moon size={11} class="cnw-icon" aria-hidden="true" />
                          <span>{t.timeNight}</span>
                        </span>
                      )}

                      {item.weathers.length === 0 ? (
                        <span class="cnw-tag">{t.tagAnyWeather}</span>
                      ) : (
                        item.weathers.map((w) => (
                          <span key={w} class={`cnw-tag cnw-tag-weather-${w}`}>
                            {w === 'rain' ? (
                              <CloudRain size={11} class="cnw-icon" aria-hidden="true" />
                            ) : (
                              <Snowflake size={11} class="cnw-icon" aria-hidden="true" />
                            )}
                            <span>{w === 'rain' ? (isZh ? '雨天' : 'Rain') : (isZh ? '雪天' : 'Snow')}</span>
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* Footer: Keyboard Legend & Privacy Note */}
      <div class="cnw-footer">
        <div class="cnw-shortcuts" aria-label={isZh ? '键盘快捷键' : 'Keyboard shortcuts'}>
          <span>
            <kbd class="cnw-kbd">/</kbd>
            {t.shortcutSearch}
          </span>
          <span>
            <kbd class="cnw-kbd">Esc</kbd>
            {t.shortcutClear}
          </span>
        </div>
        <p class="cnw-privacy-note">{t.privacyNote}</p>
      </div>

      {/* Collapsible Sources */}
      {Array.isArray(data?.sources) && data.sources.length > 0 && (
        <details class="cnw-sources">
          <summary>
            <span>{t.sourcesTitle}</span>
            <ChevronDown size={15} class="cnw-icon cnw-sources-chevron" aria-hidden="true" />
          </summary>
          <div class="cnw-sources-body">
            <p style={{ margin: 0 }}>{t.sourcesDesc}</p>
            <ul class="cnw-sources-list">
              {data.sources.map((src) => (
                <li key={src.url}>
                  <a href={src.url} target="_blank" rel="noopener noreferrer">
                    {src.label}
                  </a>
                  {src.updatedAt ? ` (${src.updatedAt})` : ''}
                </li>
              ))}
            </ul>
          </div>
        </details>
      )}
    </div>
  );
}
