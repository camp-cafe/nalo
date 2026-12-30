import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  ArrowRight,
  ExternalLink,
  Filter,
  Grid3X3,
  Info,
  List,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Sprout,
  Star,
  Target,
  TreeDeciduous,
  Undo2,
  Users,
  X,
} from 'lucide-preact';
import type { Locale } from '../../data/types';
import '../../styles/tokens.css';
import './luca-arbor-planner.css';

export interface LucaArborSource {
  label: string;
  url: string;
  kind?: string;
  updatedAt?: string;
}

export interface LucaArborLevel {
  level: number;
  plots: number;
  neighborCap: number;
  fruitSlots: number;
  unlockZh: string;
  unlockEn: string;
  isMilestone?: boolean;
}

export interface LucaArborData {
  updatedAt: string;
  maxLevel: number;
  totalLuca: number;
  totalSprouts: number;
  levels: LucaArborLevel[];
  sources: LucaArborSource[];
}

export interface LucaArborPlannerProps {
  data: LucaArborData;
  locale: Locale;
}

type ViewMode = 'all' | 'milestones';

interface LevelRange {
  currentLevel: number;
  targetLevel: number;
}

const STORAGE_KEY = 'nalo:luca-level:v1';

const FALLBACK_MILESTONES = new Set([1, 2, 5, 13, 17, 23, 24, 28, 31, 40]);

function clampLevel(val: number, maxLevel: number): number {
  if (!Number.isFinite(val)) return 1;
  return Math.max(1, Math.min(maxLevel, Math.round(val)));
}

function readStoredRange(maxLevel: number): LevelRange | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LevelRange>;
    if (typeof parsed.currentLevel !== 'number' || typeof parsed.targetLevel !== 'number') {
      return null;
    }
    const cur = clampLevel(parsed.currentLevel, maxLevel);
    const tgt = Math.max(cur, clampLevel(parsed.targetLevel, maxLevel));
    return { currentLevel: cur, targetLevel: tgt };
  } catch {
    return null;
  }
}

function writeStoredRange(range: LevelRange): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(range));
  } catch {
    // Ignore quota or privacy-mode storage errors
  }
}

const COPY = {
  'zh-CN': {
    subtitle: '设定当前与目标露卡树等级，直观对比种植地块、友邻入住与果实空位变化，并速查 Lv.1–40 关键节点。',
    updatedLabel: '数据更新',
    totalsHeadline: (maxLv: number) => `Lv.1 → Lv.${maxLv} 累计资源参考：`,
    totalLucaPill: (n: string) => `共需 ${n} 露卡值`,
    totalSproutsPill: (n: string) => `返还 ${n} 露芽`,
    totalsDisclaimer: '官方未公布逐级露卡值拆解表，此处展示总计参考与公测双源核验的等级上限及解锁节点。',
    plannerTitle: '成长区间规划',
    undo: '撤销',
    reset: '重置 Lv.1→40',
    currentLabel: '当前等级',
    targetLabel: '目标等级',
    decCurrent: '降低当前等级',
    incCurrent: '提高当前等级',
    decTarget: '降低目标等级',
    incTarget: '提高目标等级',
    quickLabel: '目标快跳：',
    quickNames: {
      2: '种植',
      5: '天气',
      13: '高山',
      23: '流星雨',
      29: '满地块',
      40: '满级',
    } as Record<number, string>,
    progressOverall: (cur: number, max: number, pct: number) => `总进度：Lv.${cur} / ${max}（${pct}%）`,
    progressPlan: (rem: number, tgt: number) => (rem === 0 ? `已抵达目标 Lv.${tgt}` : `距目标 Lv.${tgt} 还差 ${rem} 级`),
    statPlots: '当前地块上限',
    statPlotsSub: (delta: number) => (delta > 0 ? `达成目标后再增 ${delta} 块耕地` : '目标区间内无新增地块'),
    statNeighbors: '友邻入住上限',
    statNeighborsSub: (delta: number) => (delta > 0 ? `达成目标后可多住 ${delta} 位友邻` : '目标区间内无新增名额'),
    statFruits: '露卡果实空位',
    statFruitsSub: (delta: number) => (delta > 0 ? `达成目标后再开 ${delta} 个空位` : '目标区间内无新增空位'),
    statProgress: '距目标等级进度',
    statProgressDone: '已达成',
    statProgressLeft: (n: number) => `剩 ${n} 级`,
    statProgressSub: (mCount: number, totalSpan: number) =>
      totalSpan === 0 ? '当前与目标等级相同' : `区间内含 ${mCount} 个关键节点`,
    viewAll: (max: number) => `查看全部 ${max} 级`,
    viewMilestones: '仅看关键节点',
    searchPlaceholder: '筛选解锁内容（如 友邻 / 天气 / 沙滩）',
    clearSearch: '清除筛选',
    jumpCurrent: (lv: number) => `定位 Lv.${lv}`,
    legendCurrent: '当前等级',
    legendRange: '规划区间',
    legendTarget: '目标等级',
    legendMilestone: '关键节点',
    colLevel: '等级',
    colPlots: '种植地块',
    colNeighbors: '友邻上限',
    colFruits: '果实空位',
    colUnlock: '解锁内容',
    colAction: '快捷设定',
    badgeCurrent: '当前',
    badgeTarget: '目标',
    badgeBoth: '当前·目标',
    badgeMilestone: '关键',
    setCurrent: '设为当前',
    setTarget: '设为目标',
    emptyTitle: '没有找到匹配的等级节点',
    emptyHint: '试试清空筛选关键词，或切换回「查看全部等级」。',
    resetFilters: '清空筛选并显示全部',
    kbdM: '切换关键节点',
    kbdR: '重置',
    kbdUndo: '撤销',
    kbdArrows: '滑块微调',
    sourcesLabel: '数据来源：',
    ariaTable: '露卡树等级成长与解锁对照表',
  },
  en: {
    subtitle: 'Set your current and target Luca Arbor levels to compare plot, neighbor, and fruit slot caps across Lv.1–40.',
    updatedLabel: 'Updated',
    totalsHeadline: (maxLv: number) => `Lv.1 → Lv.${maxLv} Cumulative Totals:`,
    totalLucaPill: (n: string) => `${n} Luca Points`,
    totalSproutsPill: (n: string) => `${n} Sprouts Returned`,
    totalsDisclaimer: 'Per-level Luca Point costs are not officially published. This planner tracks cumulative totals and verified launch caps and milestones.',
    plannerTitle: 'Level Range Planner',
    undo: 'Undo',
    reset: 'Reset Lv.1→40',
    currentLabel: 'Current Level',
    targetLabel: 'Target Level',
    decCurrent: 'Decrease current level',
    incCurrent: 'Increase current level',
    decTarget: 'Decrease target level',
    incTarget: 'Increase target level',
    quickLabel: 'Quick Goal:',
    quickNames: {
      2: 'Farming',
      5: 'Weather',
      13: 'Mountain',
      23: 'Meteor',
      29: 'Max Plots',
      40: 'Max Lv',
    } as Record<number, string>,
    progressOverall: (cur: number, max: number, pct: number) => `Overall: Lv.${cur} / ${max} (${pct}%)`,
    progressPlan: (rem: number, tgt: number) => (rem === 0 ? `Goal Lv.${tgt} reached` : `${rem} levels left to Lv.${tgt}`),
    statPlots: 'Plot Cap',
    statPlotsSub: (delta: number) => (delta > 0 ? `+${delta} farming plots to unlock` : 'No plot increase in this range'),
    statNeighbors: 'Neighbor Cap',
    statNeighborsSub: (delta: number) => (delta > 0 ? `+${delta} resident slots to unlock` : 'No neighbor slot increase in this range'),
    statFruits: 'Fruit Slots',
    statFruitsSub: (delta: number) => (delta > 0 ? `+${delta} Luca fruit slots to unlock` : 'No fruit slot increase in this range'),
    statProgress: 'Goal Progress',
    statProgressDone: 'Reached',
    statProgressLeft: (n: number) => `${n} lv left`,
    statProgressSub: (mCount: number, totalSpan: number) =>
      totalSpan === 0 ? 'Current level matches target' : `${mCount} key milestone${mCount === 1 ? '' : 's'} ahead`,
    viewAll: (max: number) => `All ${max} Levels`,
    viewMilestones: 'Key Milestones Only',
    searchPlaceholder: 'Filter unlocks (e.g. neighbor, weather, beach)',
    clearSearch: 'Clear search',
    jumpCurrent: (lv: number) => `Jump Lv.${lv}`,
    legendCurrent: 'Current',
    legendRange: 'Planned',
    legendTarget: 'Target',
    legendMilestone: 'Milestone',
    colLevel: 'Level',
    colPlots: 'Plots',
    colNeighbors: 'Neighbors',
    colFruits: 'Fruit Slots',
    colUnlock: 'Unlocks',
    colAction: 'Quick Set',
    badgeCurrent: 'Now',
    badgeTarget: 'Goal',
    badgeBoth: 'Now & Goal',
    badgeMilestone: 'Key',
    setCurrent: 'Now',
    setTarget: 'Goal',
    emptyTitle: 'No matching levels found',
    emptyHint: 'Try clearing the search query or switching back to all levels.',
    resetFilters: 'Clear Filters',
    kbdM: 'Toggle milestones',
    kbdR: 'Reset',
    kbdUndo: 'Undo',
    kbdArrows: 'Adjust slider',
    sourcesLabel: 'Sources:',
    ariaTable: 'Luca Arbor level progression and unlock table',
  },
} as const;

export default function LucaArborPlanner({ data, locale }: LucaArborPlannerProps) {
  const t = COPY[locale];
  const maxLevel = Math.max(1, data.maxLevel || data.levels.length || 40);

  const sortedLevels = useMemo(() => {
    return [...data.levels].sort((a, b) => a.level - b.level);
  }, [data.levels]);

  const levelMap = useMemo(() => {
    const map = new Map<number, LucaArborLevel>();
    for (const row of sortedLevels) {
      map.set(row.level, row);
    }
    return map;
  }, [sortedLevels]);

  const prevDeltaMap = useMemo(() => {
    const map = new Map<number, { plots: number; neighborCap: number; fruitSlots: number }>();
    let prev: LucaArborLevel | null = null;
    for (const row of sortedLevels) {
      if (!prev) {
        map.set(row.level, { plots: 0, neighborCap: 0, fruitSlots: 0 });
      } else {
        map.set(row.level, {
          plots: Math.max(0, row.plots - prev.plots),
          neighborCap: Math.max(0, row.neighborCap - prev.neighborCap),
          fruitSlots: Math.max(0, row.fruitSlots - prev.fruitSlots),
        });
      }
      prev = row;
    }
    return map;
  }, [sortedLevels]);

  const isRowMilestone = useCallback((row: LucaArborLevel): boolean => {
    return typeof row.isMilestone === 'boolean' ? row.isMilestone : FALLBACK_MILESTONES.has(row.level);
  }, []);

  const milestoneCountTotal = useMemo(() => {
    return sortedLevels.filter(isRowMilestone).length;
  }, [sortedLevels, isRowMilestone]);

  const [range, setRange] = useState<LevelRange>({ currentLevel: 1, targetLevel: maxLevel });
  const [history, setHistory] = useState<LevelRange[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const rowRefs = useRef<Map<number, HTMLTableRowElement>>(new Map());
  const rangeRef = useRef<LevelRange>(range);
  rangeRef.current = range;

  // Restore saved range from localStorage after mount to avoid SSR hydration mismatches
  useEffect(() => {
    const saved = readStoredRange(maxLevel);
    if (saved) {
      rangeRef.current = saved;
      setRange(saved);
    }
    setHydrated(true);
  }, [maxLevel]);

  // Persist range safely once hydrated
  useEffect(() => {
    if (!hydrated) return;
    writeStoredRange(range);
  }, [range, hydrated]);

  const applyRange = useCallback(
    (nextCurrent: number, nextTarget: number) => {
      const cur = clampLevel(nextCurrent, maxLevel);
      const tgt = clampLevel(nextTarget, maxLevel);
      const prev = rangeRef.current;
      if (prev.currentLevel === cur && prev.targetLevel === tgt) return;
      const next: LevelRange = { currentLevel: cur, targetLevel: tgt };
      rangeRef.current = next;
      setHistory((h) => [...h.slice(-19), prev]);
      setRange(next);
    },
    [maxLevel]
  );

  const handleSetCurrent = useCallback(
    (value: number) => {
      const nextCur = clampLevel(value, maxLevel);
      const prevTgt = rangeRef.current.targetLevel;
      const nextTgt = nextCur > prevTgt ? nextCur : prevTgt;
      applyRange(nextCur, nextTgt);
    },
    [applyRange, maxLevel]
  );

  const handleSetTarget = useCallback(
    (value: number) => {
      const nextTgt = clampLevel(value, maxLevel);
      const prevCur = rangeRef.current.currentLevel;
      const nextCur = nextTgt < prevCur ? nextTgt : prevCur;
      applyRange(nextCur, nextTgt);
    },
    [applyRange, maxLevel]
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    rangeRef.current = last;
    setRange(last);
    setHistory((prev) => prev.slice(0, -1));
  }, [history]);

  const handleReset = useCallback(() => {
    applyRange(1, maxLevel);
  }, [applyRange, maxLevel]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isEditable =
        tag === 'input' || tag === 'textarea' || tag === 'select' || Boolean(target?.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (!isEditable) {
          e.preventDefault();
          handleUndo();
        }
        return;
      }

      if (isEditable || e.ctrlKey || e.metaKey || e.altKey) return;

      const k = e.key.toLowerCase();
      if (k === 'm') {
        e.preventDefault();
        setViewMode((prev) => (prev === 'all' ? 'milestones' : 'all'));
      } else if (k === 'r') {
        e.preventDefault();
        handleReset();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleReset, handleUndo]);

  const currentRow = useMemo(() => {
    return (
      levelMap.get(range.currentLevel) ??
      sortedLevels[0] ?? {
        level: 1,
        plots: 35,
        neighborCap: 6,
        fruitSlots: 1,
        unlockZh: '',
        unlockEn: '',
      }
    );
  }, [levelMap, range.currentLevel, sortedLevels]);

  const targetRow = useMemo(() => {
    return (
      levelMap.get(range.targetLevel) ??
      sortedLevels[sortedLevels.length - 1] ??
      currentRow
    );
  }, [levelMap, range.targetLevel, sortedLevels, currentRow]);

  const plotsDelta = Math.max(0, targetRow.plots - currentRow.plots);
  const neighborsDelta = Math.max(0, targetRow.neighborCap - currentRow.neighborCap);
  const fruitsDelta = Math.max(0, targetRow.fruitSlots - currentRow.fruitSlots);
  const levelsRemaining = Math.max(0, range.targetLevel - range.currentLevel);

  const milestonesInRange = useMemo(() => {
    return sortedLevels.filter(
      (row) => row.level > range.currentLevel && row.level <= range.targetLevel && isRowMilestone(row)
    ).length;
  }, [sortedLevels, range.currentLevel, range.targetLevel, isRowMilestone]);

  const overallPct = Math.round(((range.currentLevel - 1) / Math.max(1, maxLevel - 1)) * 100);
  const doneWidthPct = ((range.currentLevel - 1) / Math.max(1, maxLevel - 1)) * 100;
  const planWidthPct = (levelsRemaining / Math.max(1, maxLevel - 1)) * 100;

  const quickJumpLevels = useMemo(() => {
    const candidates = [2, 5, 13, 23, 29, 40];
    return candidates.filter((lv) => levelMap.has(lv) && lv <= maxLevel);
  }, [levelMap, maxLevel]);

  const filteredLevels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedLevels.filter((row) => {
      if (viewMode === 'milestones' && !isRowMilestone(row)) {
        return false;
      }
      if (!q) return true;
      const lvLabel = `lv.${row.level} lv${row.level} ${row.level}`;
      return (
        lvLabel.includes(q) ||
        row.unlockZh.toLowerCase().includes(q) ||
        row.unlockEn.toLowerCase().includes(q)
      );
    });
  }, [sortedLevels, viewMode, searchQuery, isRowMilestone]);

  const handleJumpToCurrent = useCallback(() => {
    const el = rowRefs.current.get(range.currentLevel);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    // If filtered out (e.g. non-milestone row), reveal all levels and scroll on next frame
    setViewMode('all');
    setSearchQuery('');
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        rowRefs.current.get(range.currentLevel)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }, [range.currentLevel]);

  const formattedLuca = data.totalLuca.toLocaleString(locale === 'zh-CN' ? 'zh-CN' : 'en-US');
  const formattedSprouts = data.totalSprouts.toLocaleString(locale === 'zh-CN' ? 'zh-CN' : 'en-US');

  return (
    <div class="lap-root not-content">
      {/* Header */}
      <div class="lap-header">
        <p class="lap-subtitle">{t.subtitle}</p>
        <div class="lap-meta-group">
          <span class="lap-meta-pill">
            <TreeDeciduous size={14} class="lap-icon" aria-hidden="true" />
            <span>Lv.1–{maxLevel}</span>
          </span>
          {data.updatedAt && (
            <span class="lap-meta-pill">
              <span>{t.updatedLabel}: {data.updatedAt}</span>
            </span>
          )}
        </div>
      </div>

      {/* Cumulative Luca / Sprouts Callout */}
      <div class="lap-totals-note" role="note">
        <Info size={18} class="lap-totals-icon" aria-hidden="true" />
        <div class="lap-totals-body">
          <div class="lap-totals-headline">
            <span>{t.totalsHeadline(maxLevel)}</span>
            <span class="lap-resource-pill lap-resource-luca">
              <Sparkles size={13} class="lap-icon" aria-hidden="true" />
              <span>{t.totalLucaPill(formattedLuca)}</span>
            </span>
            <span class="lap-resource-pill lap-resource-sprout">
              <Sprout size={13} class="lap-icon" aria-hidden="true" />
              <span>{t.totalSproutsPill(formattedSprouts)}</span>
            </span>
          </div>
          <p class="lap-totals-sub">{t.totalsDisclaimer}</p>
        </div>
      </div>

      {/* Level Range Planner Card */}
      <section class="lap-card" aria-label={t.plannerTitle}>
        <div class="lap-controls-top">
          <h2 class="lap-card-title">
            <TreeDeciduous size={18} class="lap-icon" aria-hidden="true" />
            <span>{t.plannerTitle}</span>
          </h2>
          <div class="lap-action-group">
            <button
              type="button"
              class="lap-btn"
              onClick={handleUndo}
              disabled={history.length === 0}
              title={t.undo}
            >
              <Undo2 size={15} class="lap-icon" aria-hidden="true" />
              <span>{t.undo}</span>
            </button>
            <button
              type="button"
              class="lap-btn"
              onClick={handleReset}
              disabled={range.currentLevel === 1 && range.targetLevel === maxLevel}
              title={t.reset}
            >
              <RotateCcw size={15} class="lap-icon" aria-hidden="true" />
              <span>{t.reset}</span>
            </button>
          </div>
        </div>

        <div class="lap-range-grid">
          {/* Current Level */}
          <div class="lap-stepper-box lap-stepper-box-current">
            <div class="lap-stepper-head">
              <label for="lap-current-num" class="lap-stepper-label">
                <span class="lap-dot lap-dot-current" aria-hidden="true" />
                <span>{t.currentLabel}</span>
              </label>
              <div class="lap-stepper-controls">
                <button
                  type="button"
                  class="lap-step-btn"
                  aria-label={t.decCurrent}
                  disabled={range.currentLevel <= 1}
                  onClick={() => handleSetCurrent(range.currentLevel - 1)}
                >
                  <Minus size={15} class="lap-icon" aria-hidden="true" />
                </button>
                <span class="lap-num-wrap">
                  <span class="lap-num-prefix">Lv.</span>
                  <input
                    id="lap-current-num"
                    type="number"
                    class="lap-num-input"
                    min={1}
                    max={maxLevel}
                    value={range.currentLevel}
                    onInput={(e) => {
                      const raw = Number((e.currentTarget as HTMLInputElement).value);
                      if (Number.isFinite(raw) && raw >= 1) {
                        handleSetCurrent(raw);
                      }
                    }}
                  />
                </span>
                <button
                  type="button"
                  class="lap-step-btn"
                  aria-label={t.incCurrent}
                  disabled={range.currentLevel >= maxLevel}
                  onClick={() => handleSetCurrent(range.currentLevel + 1)}
                >
                  <Plus size={15} class="lap-icon" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div class="lap-slider-row">
              <span class="lap-slider-bound">1</span>
              <input
                type="range"
                class="lap-slider lap-slider-current"
                aria-label={t.currentLabel}
                min={1}
                max={maxLevel}
                step={1}
                value={range.currentLevel}
                onInput={(e) => handleSetCurrent(Number((e.currentTarget as HTMLInputElement).value))}
              />
              <span class="lap-slider-bound">{maxLevel}</span>
            </div>
          </div>

          <div class="lap-range-arrow" aria-hidden="true">
            <ArrowRight size={20} class="lap-icon" />
          </div>

          {/* Target Level */}
          <div class="lap-stepper-box lap-stepper-box-target">
            <div class="lap-stepper-head">
              <label for="lap-target-num" class="lap-stepper-label">
                <span class="lap-dot lap-dot-target" aria-hidden="true" />
                <span>{t.targetLabel}</span>
              </label>
              <div class="lap-stepper-controls">
                <button
                  type="button"
                  class="lap-step-btn"
                  aria-label={t.decTarget}
                  disabled={range.targetLevel <= 1}
                  onClick={() => handleSetTarget(range.targetLevel - 1)}
                >
                  <Minus size={15} class="lap-icon" aria-hidden="true" />
                </button>
                <span class="lap-num-wrap">
                  <span class="lap-num-prefix">Lv.</span>
                  <input
                    id="lap-target-num"
                    type="number"
                    class="lap-num-input"
                    min={1}
                    max={maxLevel}
                    value={range.targetLevel}
                    onInput={(e) => {
                      const raw = Number((e.currentTarget as HTMLInputElement).value);
                      if (Number.isFinite(raw) && raw >= 1) {
                        handleSetTarget(raw);
                      }
                    }}
                  />
                </span>
                <button
                  type="button"
                  class="lap-step-btn"
                  aria-label={t.incTarget}
                  disabled={range.targetLevel >= maxLevel}
                  onClick={() => handleSetTarget(range.targetLevel + 1)}
                >
                  <Plus size={15} class="lap-icon" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div class="lap-slider-row">
              <span class="lap-slider-bound">1</span>
              <input
                type="range"
                class="lap-slider lap-slider-target"
                aria-label={t.targetLabel}
                min={1}
                max={maxLevel}
                step={1}
                value={range.targetLevel}
                onInput={(e) => handleSetTarget(Number((e.currentTarget as HTMLInputElement).value))}
              />
              <span class="lap-slider-bound">{maxLevel}</span>
            </div>
          </div>
        </div>

        {/* Quick target milestone chips */}
        {quickJumpLevels.length > 0 && (
          <div class="lap-quick-row">
            <span class="lap-quick-label">{t.quickLabel}</span>
            {quickJumpLevels.map((lv) => {
              const active = range.targetLevel === lv;
              const label = t.quickNames[lv];
              return (
                <button
                  key={lv}
                  type="button"
                  class={`lap-chip${active ? ' lap-chip-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => handleSetTarget(lv)}
                >
                  <span>Lv.{lv}</span>
                  {label && <span>{label}</span>}
                </button>
              );
            })}
          </div>
        )}

        {/* Dual-segment progress bar */}
        <div class="lap-progress-block">
          <div class="lap-progress-meta">
            <span>{t.progressOverall(range.currentLevel, maxLevel, overallPct)}</span>
            <span>{t.progressPlan(levelsRemaining, range.targetLevel)}</span>
          </div>
          <div
            class="lap-progress-track"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={maxLevel}
            aria-valuenow={range.currentLevel}
            aria-label={t.progressOverall(range.currentLevel, maxLevel, overallPct)}
          >
            <div class="lap-progress-fill-done" style={{ width: `${doneWidthPct}%` }} />
            {levelsRemaining > 0 && (
              <div
                class="lap-progress-fill-plan"
                style={{ left: `${doneWidthPct}%`, width: `${planWidthPct}%` }}
              />
            )}
          </div>
        </div>
      </section>

      {/* Crisp 4-Stat Summary Strip */}
      <div class="lap-stats-grid" role="region" aria-live="polite">
        <div class="lap-stat-card">
          <div class="lap-stat-head">
            <span>{t.statPlots}</span>
            <Grid3X3 size={16} class="lap-stat-icon" aria-hidden="true" />
          </div>
          <div class="lap-stat-value">
            <span>{currentRow.plots}</span>
            {range.currentLevel !== range.targetLevel && (
              <>
                <span class="lap-stat-arrow">→</span>
                <span>{targetRow.plots}</span>
              </>
            )}
            {plotsDelta > 0 && <span class="lap-delta-badge">+{plotsDelta}</span>}
          </div>
          <div class="lap-stat-sub">{t.statPlotsSub(plotsDelta)}</div>
        </div>

        <div class="lap-stat-card">
          <div class="lap-stat-head">
            <span>{t.statNeighbors}</span>
            <Users size={16} class="lap-stat-icon" aria-hidden="true" />
          </div>
          <div class="lap-stat-value">
            <span>{currentRow.neighborCap}</span>
            {range.currentLevel !== range.targetLevel && (
              <>
                <span class="lap-stat-arrow">→</span>
                <span>{targetRow.neighborCap}</span>
              </>
            )}
            {neighborsDelta > 0 && <span class="lap-delta-badge">+{neighborsDelta}</span>}
          </div>
          <div class="lap-stat-sub">{t.statNeighborsSub(neighborsDelta)}</div>
        </div>

        <div class="lap-stat-card">
          <div class="lap-stat-head">
            <span>{t.statFruits}</span>
            <Sparkles size={16} class="lap-stat-icon" aria-hidden="true" />
          </div>
          <div class="lap-stat-value">
            <span>{currentRow.fruitSlots}</span>
            {range.currentLevel !== range.targetLevel && (
              <>
                <span class="lap-stat-arrow">→</span>
                <span>{targetRow.fruitSlots}</span>
              </>
            )}
            {fruitsDelta > 0 && <span class="lap-delta-badge">+{fruitsDelta}</span>}
          </div>
          <div class="lap-stat-sub">{t.statFruitsSub(fruitsDelta)}</div>
        </div>

        <div class="lap-stat-card">
          <div class="lap-stat-head">
            <span>{t.statProgress}</span>
            <Target size={16} class="lap-stat-icon" aria-hidden="true" />
          </div>
          <div class="lap-stat-value">
            <span>
              {levelsRemaining === 0 ? t.statProgressDone : t.statProgressLeft(levelsRemaining)}
            </span>
            {milestonesInRange > 0 && (
              <span class="lap-delta-badge lap-delta-badge-gold">
                {locale === 'zh-CN' ? `${milestonesInRange} 节点` : `${milestonesInRange} key`}
              </span>
            )}
          </div>
          <div class="lap-stat-sub">{t.statProgressSub(milestonesInRange, levelsRemaining)}</div>
        </div>
      </div>

      {/* Table Section */}
      <section class="lap-table-section" aria-label={t.ariaTable}>
        <div class="lap-toolbar">
          <div class="lap-segmented" role="group" aria-label={t.ariaTable}>
            <button
              type="button"
              class={`lap-seg-btn${viewMode === 'milestones' ? ' lap-seg-btn-active' : ''}`}
              aria-pressed={viewMode === 'milestones'}
              onClick={() => setViewMode('milestones')}
            >
              <Filter size={14} class="lap-icon" aria-hidden="true" />
              <span>{t.viewMilestones}</span>
              <span class="lap-seg-count">{milestoneCountTotal}</span>
            </button>
            <button
              type="button"
              class={`lap-seg-btn${viewMode === 'all' ? ' lap-seg-btn-active' : ''}`}
              aria-pressed={viewMode === 'all'}
              onClick={() => setViewMode('all')}
            >
              <List size={14} class="lap-icon" aria-hidden="true" />
              <span>{t.viewAll(sortedLevels.length || maxLevel)}</span>
            </button>
          </div>

          <div class="lap-toolbar-right">
            <div class="lap-search-wrap">
              <Search size={15} class="lap-search-icon" aria-hidden="true" />
              <input
                type="search"
                class="lap-search-input"
                value={searchQuery}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                onInput={(e) => setSearchQuery((e.currentTarget as HTMLInputElement).value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  class="lap-search-clear"
                  aria-label={t.clearSearch}
                  onClick={() => setSearchQuery('')}
                >
                  <X size={15} class="lap-icon" aria-hidden="true" />
                </button>
              )}
            </div>
            <button type="button" class="lap-btn" onClick={handleJumpToCurrent}>
              <Target size={14} class="lap-icon" aria-hidden="true" />
              <span>{t.jumpCurrent(range.currentLevel)}</span>
            </button>
          </div>
        </div>

        {/* Visual Legend */}
        <div class="lap-legend">
          <span class="lap-legend-item">
            <span class="lap-swatch lap-swatch-current" aria-hidden="true" />
            <span>{t.legendCurrent}</span>
          </span>
          <span class="lap-legend-item">
            <span class="lap-swatch lap-swatch-range" aria-hidden="true" />
            <span>{t.legendRange}</span>
          </span>
          <span class="lap-legend-item">
            <span class="lap-swatch lap-swatch-target" aria-hidden="true" />
            <span>{t.legendTarget}</span>
          </span>
          <span class="lap-legend-item">
            <span class="lap-swatch lap-swatch-milestone" aria-hidden="true" />
            <span>{t.legendMilestone}</span>
          </span>
        </div>

        {filteredLevels.length === 0 ? (
          <div class="lap-empty">
            <p><strong>{t.emptyTitle}</strong></p>
            <p>{t.emptyHint}</p>
            <button
              type="button"
              class="lap-btn"
              onClick={() => {
                setSearchQuery('');
                setViewMode('all');
              }}
            >
              {t.resetFilters}
            </button>
          </div>
        ) : (
          <div class="lap-table-wrap">
            <table class="lap-table">
              <thead>
                <tr>
                  <th>{t.colLevel}</th>
                  <th class="lap-col-num">{t.colPlots}</th>
                  <th class="lap-col-num">{t.colNeighbors}</th>
                  <th class="lap-col-num">{t.colFruits}</th>
                  <th class="lap-unlock-cell">{t.colUnlock}</th>
                  <th class="lap-col-act">{t.colAction}</th>
                </tr>
              </thead>
              <tbody>
                {filteredLevels.map((row, idx) => {
                  const isCurrent = row.level === range.currentLevel;
                  const isTarget = row.level === range.targetLevel;
                  const inRange = row.level > range.currentLevel && row.level < range.targetLevel;
                  const isDone = row.level < range.currentLevel;
                  const milestone = isRowMilestone(row);
                  const deltas = prevDeltaMap.get(row.level);
                  const unlockText = locale === 'zh-CN' ? row.unlockZh : row.unlockEn;

                  const rowClasses = [
                    idx % 2 === 1 ? 'lap-row-even' : '',
                    isDone ? 'lap-row-done' : '',
                    milestone ? 'lap-row-milestone' : '',
                    inRange ? 'lap-row-in-range' : '',
                    isCurrent ? 'lap-row-current' : '',
                    isTarget ? 'lap-row-target' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');

                  return (
                    <tr
                      key={row.level}
                      class={rowClasses}
                      ref={(el) => {
                        if (el) {
                          rowRefs.current.set(row.level, el);
                        } else {
                          rowRefs.current.delete(row.level);
                        }
                      }}
                    >
                      <td>
                        <div class="lap-lv-cell">
                          {milestone && (
                            <Star size={14} class="lap-milestone-star" aria-hidden="true" />
                          )}
                          <span>Lv.{row.level}</span>
                          {isCurrent && isTarget && (
                            <span class="lap-row-badge lap-badge-both">{t.badgeBoth}</span>
                          )}
                          {isCurrent && !isTarget && (
                            <span class="lap-row-badge lap-badge-current">{t.badgeCurrent}</span>
                          )}
                          {!isCurrent && isTarget && (
                            <span class="lap-row-badge lap-badge-target">{t.badgeTarget}</span>
                          )}
                        </div>
                      </td>
                      <td class="lap-col-num">
                        <span class="lap-cell-val">
                          <span>{row.plots}</span>
                          {deltas && deltas.plots > 0 && (
                            <span class="lap-cell-delta">+{deltas.plots}</span>
                          )}
                        </span>
                      </td>
                      <td class="lap-col-num">
                        <span class="lap-cell-val">
                          <span>{row.neighborCap}</span>
                          {deltas && deltas.neighborCap > 0 && (
                            <span class="lap-cell-delta">+{deltas.neighborCap}</span>
                          )}
                        </span>
                      </td>
                      <td class="lap-col-num">
                        <span class="lap-cell-val">
                          <span>{row.fruitSlots}</span>
                          {deltas && deltas.fruitSlots > 0 && (
                            <span class="lap-cell-delta">+{deltas.fruitSlots}</span>
                          )}
                        </span>
                      </td>
                      <td class="lap-unlock-cell">
                        <span class={milestone ? 'lap-unlock-text lap-unlock-milestone' : 'lap-unlock-text'}>
                          {unlockText}
                        </span>
                        {milestone && (
                          <span class="lap-milestone-pill">{t.badgeMilestone}</span>
                        )}
                      </td>
                      <td class="lap-col-act">
                        <div class="lap-row-actions">
                          <button
                            type="button"
                            class={`lap-mini-btn${isCurrent ? ' lap-mini-btn-active-cur' : ''}`}
                            aria-pressed={isCurrent}
                            onClick={() => handleSetCurrent(row.level)}
                          >
                            {t.setCurrent}
                          </button>
                          <button
                            type="button"
                            class={`lap-mini-btn${isTarget ? ' lap-mini-btn-active-tgt' : ''}`}
                            aria-pressed={isTarget}
                            onClick={() => handleSetTarget(row.level)}
                          >
                            {t.setTarget}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Keyboard shortcuts legend & sources */}
      <footer class="lap-footer-bar">
        <div class="lap-kbd-list">
          <span class="lap-kbd-item">
            <kbd class="lap-kbd">M</kbd>
            <span>{t.kbdM}</span>
          </span>
          <span class="lap-kbd-item">
            <kbd class="lap-kbd">R</kbd>
            <span>{t.kbdR}</span>
          </span>
          <span class="lap-kbd-item">
            <kbd class="lap-kbd">Ctrl+Z</kbd>
            <span>{t.kbdUndo}</span>
          </span>
          <span class="lap-kbd-item">
            <kbd class="lap-kbd">←/→</kbd>
            <span>{t.kbdArrows}</span>
          </span>
        </div>

        {data.sources && data.sources.length > 0 && (
          <div class="lap-sources">
            <span>{t.sourcesLabel}</span>
            {data.sources.map((src, i) => (
              <a
                key={`${src.url}-${i}`}
                class="lap-source-link"
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{src.label}</span>
                <ExternalLink size={12} class="lap-icon" aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
      </footer>
    </div>
  );
}
