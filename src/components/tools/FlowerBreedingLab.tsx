import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Droplets,
  Eraser,
  FlaskConical,
  Flower2,
  Grid3X3,
  Info,
  Minus,
  Palette,
  Plus,
  RotateCcw,
  Search,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-preact';
import type {
  EvidenceStatus,
  FlowerColorDef,
  FlowerOrigin,
  FlowersData,
  FlowerSpeciesDef,
  ItemQuality,
  Locale,
} from '../../data/types';
import '../../styles/tokens.css';
import './flower-breeding-lab.css';
import {
  buildBreedingPlan,
  buildPresetGrid,
  coordsOf,
  decodeGridHash,
  encodeGridHash,
  evaluateGrid,
  EVIDENCE_LABELS,
  findReadyHybrids,
  getColorMap,
  idxOf,
  pickText,
  resizeGrid,
  runSimpleStressTest,
  TIER_LABELS,
  TIER_ORDER,
  type GridCell,
  type PresetId,
  type StressTestResult,
} from './flower-engine';

export interface FlowerBreedingLabProps {
  data: FlowersData;
  locale: Locale;
}

type LabTab = 'recipes' | 'planner' | 'tracker';
type GridSize = 4 | 6 | 8;
type OriginFilter = 'all' | FlowerOrigin;

interface TrackerBed {
  id: string;
  speciesId: string;
  colorId: string;
  label: string;
  harvested: number;
  maxHarvests: number;
  createdAt: number;
}

const STORAGE_OWNED_KEY = 'nalo:flower-owned:v1';
const STORAGE_TRACKER_KEY = 'nalo:flower-tracker:v1';

const ORIGIN_TAB_LABELS: Record<FlowerOrigin, { zh: string; en: string }> = {
  hexia: { zh: '禾夏', en: 'Hexia' },
  taffeh: { zh: '塔法', en: 'Taffeh' },
  islet: { zh: '星屿', en: 'Islet' },
  seasonal: { zh: '季节', en: 'Seasonal' },
  other: { zh: '其他', en: 'Other' },
};

const ORIGIN_FALLBACK_ORDER: FlowerOrigin[] = ['hexia', 'taffeh', 'islet', 'seasonal', 'other'];

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function collectDefaultOwnedIds(data: FlowersData): string[] {
  const ids: string[] = [];
  for (const sp of data.species) {
    for (const c of sp.colors) {
      if (c.isBase) ids.push(c.id);
    }
  }
  return ids;
}

function copyTextSafe(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text: string): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', 'true');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/** Concise color chip label: strips trailing '色' in Chinese (e.g. 白色 -> 白, 灿黄色 -> 灿黄). */
function compactColorLabel(color: FlowerColorDef, locale: Locale): string {
  const raw = pickText(color.colorLabel, locale).trim();
  if (locale === 'zh-CN') {
    return raw.length >= 2 && raw.endsWith('色') ? raw.slice(0, -1) : raw;
  }
  return raw;
}

/** Ultra-short label for square plot cells. */
function cellShortLabel(color: FlowerColorDef, locale: Locale): string {
  const raw = compactColorLabel(color, locale);
  if (locale === 'zh-CN') return raw.slice(0, 2);
  const firstWord = raw.split(/\s+/)[0] ?? raw;
  return firstWord.length <= 5 ? firstWord : firstWord.slice(0, 4);
}

interface FlowerDotProps {
  hex: string;
  tier?: ItemQuality;
  size?: number;
  title?: string;
  colorId?: string;
}

/** Real 256×256 in-game flower icon with SVG blossom fallback. */
function FlowerDot({ hex, tier, size = 24, title, colorId }: FlowerDotProps) {
  if (colorId) {
    return (
      <img
        class="fbl-flower-dot fbl-flower-img"
        src={`/game-assets/flowers/${colorId}.png`}
        alt=""
        title={title}
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        aria-hidden="true"
      />
    );
  }
  const isStellar = tier === 'stellar';
  const petals = [0, 60, 120, 180, 240, 300];
  return (
    <svg
      class="fbl-flower-dot"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
    >
      {title && <title>{title}</title>}
      {isStellar && (
        <circle
          cx="16"
          cy="16"
          r="14.6"
          fill="none"
          stroke="#FFD56B"
          stroke-width="1.5"
          stroke-dasharray="2.4 2.4"
          opacity="0.95"
        />
      )}
      <g transform="translate(16 16)">
        {petals.map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-7.1"
            rx="4.6"
            ry="6.1"
            fill={hex}
            stroke="#5A3E36"
            stroke-width="1.35"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle
          cx="0"
          cy="0"
          r="4.1"
          fill="#FFE49C"
          stroke="#5A3E36"
          stroke-width="1.3"
        />
        <circle cx="-1.1" cy="-1.1" r="1.2" fill="#FFFDF7" opacity="0.72" />
      </g>
    </svg>
  );
}

const I18N = {
  'zh-CN': {
    subtitle: '查询花卉杂交配方与培育步骤，在方格沙盘试摆配对并追踪珍稀花丛采摘耐久。',
    updated: '更新',
    speciesCount: '种',
    colorCount: '色',
    rulesTitle: '杂交规则',
    ruleCap: '每日上限：',
    ruleAdj: '相邻规则：',
    ruleWater: '浇水提示：',
    ruleDurability: '采摘耐久：',
    ruleDye: '染发联动：',
    tabRecipes: '配种速查',
    tabPlanner: '花田摆阵',
    tabTracker: '采摘耐久',
    originAll: '全部',
    selectSpecies: '选择花卉',
    ownedTitle: '我已有的花色',
    ownedHint: '点选你已培育出的颜色，下方将自动高亮可立刻配出的新花色。',
    resetBase: '仅基础色',
    selectAll: '全选',
    clearOwned: '清空',
    readySummary: (n: number) => `当前可立刻杂交 ${n} 种新花色`,
    searchPlaceholder: '搜索花色名或染发色系…',
    tierAll: '全部品质',
    readyOnly: '仅看可立刻配',
    hybridsTitle: '杂交配方',
    noHybridsMatch: '没有符合筛选条件的花色，试试切换筛选或搜索词。',
    noHybridsSpecies: '该品类暂无收录杂交配方。',
    readyBadge: '可配',
    ownedBadge: '已有',
    baseColorTag: '基础',
    dyeTag: '染发',
    durabilityTag: (n: number) => `约 ${n} 次耐久`,
    showPlan: '展开步骤',
    hidePlan: '收起步骤',
    planInGrid: '去沙盘试摆',
    alreadyOwnedNote: '你已标记拥有该花色，下方保留其已知配方供查阅。',
    missingBaseTitle: '缺少的基础花色：',
    stepsTitle: '分步培育顺序（已自动去重前置）：',
    stepOwned: '已有',
    stepReady: '可立刻种',
    stepPending: '待前置',
    altRecipesTitle: '其他 / 存在分歧的记录配方：',
    evidenceWarnConflicting: '路线包含「存在分歧」的配方，游戏实机结果可能有差异，请并列核对。',
    evidenceWarnSingle: '路线包含「单源待核」配方，样本仍较少，欢迎实测反馈。',
    evidenceWarnBeta: '路线包含「测试期旧数据」，公测版本可能已调整。',
    gridSize: '尺寸',
    presets: '预设',
    presetChecker: '3×3',
    presetStrip: '交替条带',
    presetIsolated: '独立配对',
    presetClear: '清空',
    undo: '撤销',
    shareBtn: '分享链接',
    shareCopied: '已复制分享链接',
    shareFailed: '未能自动复制，请手动复制地址栏链接',
    hashLoaded: '已从分享链接恢复花田布局',
    showDiag: '对角弱信号',
    showDiagTitle: '显示未证实的对角（斜角）弱信号参考',
    brushTitle: '画笔',
    eraser: '橡皮擦',
    statOccupied: '已种',
    statActivePairs: '有效配对',
    statAdjacentPairs: '相邻对',
    statReachable: '可出新色',
    capWarningTitle: '每日配对上限提醒',
    capWarningBody: (n: number) =>
      `当前有 ${n} 对正交有效花对（> 10 对）。社区反馈每日新芽可能存在上限，建议优先保留重点配对。`,
    foreignWarn: (n: number) => `画布中有 ${n} 格属于其他品类花卉，当前仅按所选品类计算候选结果。`,
    cloneNote: '正交相邻可能长出候选新色或克隆亲本；官方未公布具体概率。',
    diagBadge: '未证实弱信号',
    diagNote: '对角（斜角）关系尚未确认必然触发杂交，仅作对照参考。',
    inspectorTitle: '格子检查器',
    inspectorEmptyPrompt: '点击或悬停任意格子，查看候选后代与配对亲本。',
    cellCoord: (r: number, c: number) => `R${r + 1} · C${c + 1}`,
    cellEmptyTag: '空地',
    cellOccupiedTag: '已种',
    orthoCandidates: '正交候选后代',
    noOrthoCandidates: '该空地暂无满足已知配方的正交亲本对。',
    cloneableParents: '可克隆亲本：',
    diagCandidates: '对角弱信号（未证实）',
    occupiedPartners: '正交相邻伙伴',
    noPartners: '周围暂无同品类正交相邻花卉。',
    foreignCellNote: '该格花卉不属于当前选择的品类，请切换品类或用橡皮擦清除。',
    kbdClick: '点击 / 空格 涂色',
    kbdArrows: '方向键 移动',
    kbdEraser: '橡皮擦',
    kbdUndo: '撤销',
    drawerTitle: '出花率模拟（社区模型 · 参考）',
    drawerDisclaimer:
      '以下参数来自社区统计模型（M1 / M3 / M0），非官方公式，仅供对比不同摆法的相对表现。',
    stressTarget: '关注目标',
    stressAnyNew: '任意新杂交色',
    stressTrials: '模拟天数',
    stressCapsTitle: '假设每日各品质产出上限',
    stressResetCaps: '恢复默认',
    stressRunBtn: '重新运行',
    stressColModel: '工作模型',
    stressColMeanNew: '期望新色/天',
    stressColChance: '至少出1个',
    stressColMeanTotal: '期望总产出/天',
    stressColBreakdown: '分品质均值',
    stressElapsed: (ms: number, n: number) => `本地模拟 ${n} 天耗时 ${ms.toFixed(1)} ms`,
    trackerIntro: '记录珍稀/星耀杂交花丛的已采摘次数，避免不小心退回基础色。数据仅保存在本地浏览器。',
    trackerAddTitle: '添加追踪花丛',
    trackerSpecies: '花卉品类',
    trackerColor: '花色',
    trackerMax: '预计耐久',
    trackerLabel: '位置备注（可选）',
    trackerLabelPlaceholder: '如：屋前花坛 / 湖畔 2 号',
    trackerAddBtn: '添加',
    trackerQuickTitle: '快捷添加（当前品类稀有/星耀）',
    trackerEmpty: '还没有追踪的花丛。添加一丛后，每次采摘点 +1 即可记录剩余耐久。',
    trackerSampleBtn: '添加示例花丛',
    trackerUsed: (u: number, m: number) => `${u} / ${m} 次`,
    trackerLeft: (n: number) => (n > 0 ? `预计剩 ${n} 次` : '已达参考耐久'),
    trackerWarnLast: '仅剩 1 次参考耐久，下次采摘前建议留心是否退色。',
    trackerWarnDone: '已达参考耐久上限，继续采摘有退回基础色风险。',
    trackerPlus: '+1',
    trackerMinus: '-1',
    trackerReset: '重置',
    trackerRemove: '移除',
    trackerRemoveConfirm: '确认?',
    trackerNoMaxHint: '未收录精确耐久，暂按常见参考填 5 次（可自行调整）。',
  },
  en: {
    subtitle: 'Look up flower hybrid recipes, plan orthogonal garden layouts, and track rare bed durability.',
    updated: 'Updated',
    speciesCount: 'species',
    colorCount: 'colors',
    rulesTitle: 'Breeding Mechanics & Data Notes',
    ruleCap: 'Daily cap: ',
    ruleAdj: 'Adjacency: ',
    ruleWater: 'Watering: ',
    ruleDurability: 'Durability: ',
    ruleDye: 'Hair dye: ',
    tabRecipes: 'Recipes & Paths',
    tabPlanner: 'Plot Planner',
    tabTracker: 'Durability',
    originAll: 'All',
    selectSpecies: 'Species',
    ownedTitle: 'Colors I have',
    ownedHint: 'Toggle colors you own to highlight hybrids you can breed immediately.',
    resetBase: 'Base only',
    selectAll: 'All',
    clearOwned: 'Clear',
    readySummary: (n: number) => `${n} new hybrid${n === 1 ? '' : 's'} ready to breed now`,
    searchPlaceholder: 'Search color or hair dye family…',
    tierAll: 'All tiers',
    readyOnly: 'Ready only',
    hybridsTitle: 'Hybrid Recipes',
    noHybridsMatch: 'No hybrids match your filters. Try adjusting search or tier.',
    noHybridsSpecies: 'No hybrid recipes recorded for this species yet.',
    readyBadge: 'Ready',
    ownedBadge: 'Owned',
    baseColorTag: 'Base',
    dyeTag: 'Dye',
    durabilityTag: (n: number) => `~${n} picks`,
    showPlan: 'Steps',
    hidePlan: 'Hide',
    planInGrid: 'Try in Plot',
    alreadyOwnedNote: 'Marked as owned. Known recipes are kept below for reference.',
    missingBaseTitle: 'Missing base colors:',
    stepsTitle: 'Step-by-step order (prerequisites deduplicated):',
    stepOwned: 'Owned',
    stepReady: 'Ready',
    stepPending: 'Pending',
    altRecipesTitle: 'Alternative / conflicting records:',
    evidenceWarnConflicting: 'Includes conflicting records — please verify in-game results carefully.',
    evidenceWarnSingle: 'Includes single-source community data awaiting confirmation.',
    evidenceWarnBeta: 'Includes older beta-period data that may differ on launch.',
    gridSize: 'Size',
    presets: 'Presets',
    presetChecker: '3×3',
    presetStrip: 'Strips',
    presetIsolated: 'Isolated Pair',
    presetClear: 'Clear',
    undo: 'Undo',
    shareBtn: 'Share',
    shareCopied: 'Share link copied',
    shareFailed: 'Could not auto-copy — copy the URL from your address bar.',
    hashLoaded: 'Loaded garden blueprint from share link.',
    showDiag: 'Diag notes',
    showDiagTitle: 'Show unconfirmed diagonal weak signals',
    brushTitle: 'Brush',
    eraser: 'Eraser',
    statOccupied: 'Planted',
    statActivePairs: 'Active pairs',
    statAdjacentPairs: 'Adjacent',
    statReachable: 'Reachable',
    capWarningTitle: 'Daily pair cap warning',
    capWarningBody: (n: number) =>
      `${n} active orthogonal recipe pairs (> 10). Community reports suggest a daily cap — consider pruning to priority beds.`,
    foreignWarn: (n: number) => `${n} cell(s) hold another species and are excluded from candidate checks.`,
    cloneNote: 'Orthogonal parents may also clone themselves. No unconfirmed probabilities are invented here.',
    diagBadge: 'Unconfirmed signal',
    diagNote: 'Diagonal adjacency is unconfirmed in community testing and shown for reference only.',
    inspectorTitle: 'Cell Inspector',
    inspectorEmptyPrompt: 'Hover or tap any cell to inspect candidate offspring and parent pairs.',
    cellCoord: (r: number, c: number) => `R${r + 1} · C${c + 1}`,
    cellEmptyTag: 'Empty',
    cellOccupiedTag: 'Planted',
    orthoCandidates: 'Orthogonal candidates',
    noOrthoCandidates: 'No known orthogonal parent pairs surround this empty cell yet.',
    cloneableParents: 'Cloneable parents: ',
    diagCandidates: 'Diagonal-only (unconfirmed)',
    occupiedPartners: 'Orthogonal partners',
    noPartners: 'No orthogonal same-species neighbors adjacent.',
    foreignCellNote: 'This flower belongs to another species. Switch species or erase it.',
    kbdClick: 'Click / Space paint',
    kbdArrows: 'Arrows move',
    kbdEraser: 'Eraser',
    kbdUndo: 'Undo',
    drawerTitle: 'Advanced: Community Multi-Model Stress Test (non-official)',
    drawerDisclaimer:
      'Non-official disclaimer: Parameters come from community-inferred working models (M1 / M3 / M0), NOT official drop rates. Use strictly for relative layout comparison.',
    stressTarget: 'Target',
    stressAnyNew: 'Any new hybrid',
    stressTrials: 'Days',
    stressCapsTitle: 'Assumed daily tier caps',
    stressResetCaps: 'Reset',
    stressRunBtn: 'Re-run',
    stressColModel: 'Working model',
    stressColMeanNew: 'Mean new / day',
    stressColChance: 'Chance >= 1',
    stressColMeanTotal: 'Mean total / day',
    stressColBreakdown: 'By tier',
    stressElapsed: (ms: number, n: number) => `Ran ${n} local trials in ${ms.toFixed(1)} ms`,
    trackerIntro: 'Track harvest counts on rare and stellar hybrid beds so you do not accidentally revert them. Saved locally in your browser.',
    trackerAddTitle: 'Add a hybrid bed',
    trackerSpecies: 'Species',
    trackerColor: 'Color',
    trackerMax: 'Max picks',
    trackerLabel: 'Bed note (optional)',
    trackerLabelPlaceholder: 'e.g. Front yard / Lakeside #2',
    trackerAddBtn: 'Add',
    trackerQuickTitle: 'Quick-add (rare / stellar)',
    trackerEmpty: 'No beds tracked yet. Add one above and tap +1 after each harvest.',
    trackerSampleBtn: 'Add sample bed',
    trackerUsed: (u: number, m: number) => `${u} / ${m} picks`,
    trackerLeft: (n: number) => (n > 0 ? `${n} left (est.)` : 'At limit'),
    trackerWarnLast: 'Only 1 harvest left before estimated durability limit.',
    trackerWarnDone: 'Reference durability reached — further harvests risk reverting.',
    trackerPlus: '+1',
    trackerMinus: '-1',
    trackerReset: 'Reset',
    trackerRemove: 'Remove',
    trackerRemoveConfirm: 'Sure?',
    trackerNoMaxHint: 'Exact durability not listed yet — defaulting to 5 (editable).',
  },
} as const;

export default function FlowerBreedingLab({ data, locale }: FlowerBreedingLabProps) {
  const t = I18N[locale];
  const speciesList = data.species;
  const hasData = speciesList.length > 0;

  const [activeTab, setActiveTab] = useState<LabTab>('recipes');
  const [originFilter, setOriginFilter] = useState<OriginFilter>('all');
  const [selectedSpeciesId, setSelectedSpeciesId] = useState<string>(speciesList[0]?.id ?? '');

  // Owned colors persisted safely in localStorage
  const [ownedIds, setOwnedIds] = useState<string[]>(() => collectDefaultOwnedIds(data));
  const ownedHydratedRef = useRef(false);

  // Recipe tab filters & expanded breeding plans
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | ItemQuality>('all');
  const [readyOnly, setReadyOnly] = useState(false);
  const [expandedColorIds, setExpandedColorIds] = useState<Record<string, boolean>>({});

  // Planner state
  const [gridSize, setGridSize] = useState<GridSize>(6);
  const [grid, setGrid] = useState<GridCell[]>(() => {
    const first = speciesList[0];
    return first ? buildPresetGrid('checker_3x3', 6, 6, first) : [];
  });
  const [history, setHistory] = useState<GridCell[][]>([]);
  const [brush, setBrush] = useState<string | '__eraser__'>(() => {
    const first = speciesList[0];
    return first?.colors[0]?.id ?? '__eraser__';
  });
  const [selectedCellIdx, setSelectedCellIdx] = useState<number | null>(null);
  const [hoveredCellIdx, setHoveredCellIdx] = useState<number | null>(null);
  const [showDiagonal, setShowDiagonal] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const pointerPaintingRef = useRef(false);
  const gridRef = useRef<HTMLDivElement | null>(null);

  // Advanced collapsible Stress Test drawer (collapsed by default)
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [stressTargetId, setStressTargetId] = useState<string>('');
  const [stressTrials, setStressTrials] = useState<number>(600);
  const [stressSeed, setStressSeed] = useState<number>(20261230);
  const [stressCaps, setStressCaps] = useState<Record<ItemQuality, number>>(() => {
    const base = data.communityModels[0]?.defaultCaps;
    return base ? { ...base } : { common: 2, uncommon: 2, rare: 1, stellar: 1 };
  });

  // Durability Tracker persisted safely in localStorage
  const [trackerBeds, setTrackerBeds] = useState<TrackerBed[]>([]);
  const trackerHydratedRef = useRef(false);
  const [newBedSpeciesId, setNewBedSpeciesId] = useState<string>(speciesList[0]?.id ?? '');
  const [newBedColorId, setNewBedColorId] = useState<string>('');
  const [newBedMax, setNewBedMax] = useState<number>(5);
  const [newBedLabel, setNewBedLabel] = useState<string>('');
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  const selectedSpecies: FlowerSpeciesDef | undefined = useMemo(
    () => speciesList.find((s) => s.id === selectedSpeciesId) ?? speciesList[0],
    [speciesList, selectedSpeciesId],
  );

  const ownedSet = useMemo(() => new Set(ownedIds), [ownedIds]);

  const colorMap = useMemo(
    () => (selectedSpecies ? getColorMap(selectedSpecies) : new Map<string, FlowerColorDef>()),
    [selectedSpecies],
  );

  // Hydrate owned colors + tracker + URL hash on mount (client only)
  useEffect(() => {
    const savedOwned = safeReadJson<unknown>(STORAGE_OWNED_KEY, null);
    if (Array.isArray(savedOwned)) {
      const validIds = new Set<string>();
      for (const sp of data.species) {
        for (const c of sp.colors) validIds.add(c.id);
      }
      const filtered = savedOwned.filter(
        (id): id is string => typeof id === 'string' && validIds.has(id),
      );
      if (filtered.length > 0) {
        setOwnedIds(filtered);
      }
    }
    ownedHydratedRef.current = true;

    const savedBeds = safeReadJson<unknown>(STORAGE_TRACKER_KEY, null);
    if (Array.isArray(savedBeds)) {
      const cleaned: TrackerBed[] = [];
      for (const item of savedBeds) {
        if (
          item &&
          typeof item === 'object' &&
          typeof (item as TrackerBed).id === 'string' &&
          typeof (item as TrackerBed).speciesId === 'string' &&
          typeof (item as TrackerBed).colorId === 'string'
        ) {
          const b = item as TrackerBed;
          cleaned.push({
            id: b.id,
            speciesId: b.speciesId,
            colorId: b.colorId,
            label: typeof b.label === 'string' ? b.label : '',
            harvested: Number.isFinite(b.harvested) ? Math.max(0, Math.floor(b.harvested)) : 0,
            maxHarvests: Number.isFinite(b.maxHarvests) ? Math.max(1, Math.floor(b.maxHarvests)) : 3,
            createdAt: typeof b.createdAt === 'number' ? b.createdAt : Date.now(),
          });
        }
      }
      setTrackerBeds(cleaned);
    }
    trackerHydratedRef.current = true;

    if (typeof window !== 'undefined' && window.location.hash.includes('plot=')) {
      const decoded = decodeGridHash(window.location.hash, data);
      if (decoded) {
        setSelectedSpeciesId(decoded.speciesId);
        const clampedSize: GridSize =
          decoded.rows === 4 && decoded.cols === 4
            ? 4
            : decoded.rows === 8 && decoded.cols === 8
              ? 8
              : 6;
        const normalized =
          decoded.rows === clampedSize && decoded.cols === clampedSize
            ? decoded.grid
            : resizeGrid(decoded.grid, decoded.rows, decoded.cols, clampedSize, clampedSize);
        setGridSize(clampedSize);
        setGrid(normalized);
        setHistory([]);
        setActiveTab('planner');
        setShareFeedback(t.hashLoaded);
      }
    }
  }, [data]);

  useEffect(() => {
    if (!ownedHydratedRef.current) return;
    safeWriteJson(STORAGE_OWNED_KEY, ownedIds);
  }, [ownedIds]);

  useEffect(() => {
    if (!trackerHydratedRef.current) return;
    safeWriteJson(STORAGE_TRACKER_KEY, trackerBeds);
  }, [trackerBeds]);

  useEffect(() => {
    if (!selectedSpecies) return;
    if (brush !== '__eraser__' && !selectedSpecies.colors.some((c) => c.id === brush)) {
      setBrush(selectedSpecies.colors[0]?.id ?? '__eraser__');
    }
    if (stressTargetId && !selectedSpecies.colors.some((c) => c.id === stressTargetId)) {
      setStressTargetId('');
    }
  }, [selectedSpecies, brush, stressTargetId]);

  const newBedSpecies = useMemo(
    () => speciesList.find((s) => s.id === newBedSpeciesId) ?? speciesList[0],
    [speciesList, newBedSpeciesId],
  );

  useEffect(() => {
    if (!newBedSpecies) return;
    const exists = newBedSpecies.colors.some((c) => c.id === newBedColorId);
    if (!exists) {
      const preferred =
        newBedSpecies.colors.find((c) => c.tier === 'stellar') ??
        newBedSpecies.colors.find((c) => c.tier === 'rare') ??
        newBedSpecies.colors.find((c) => !c.isBase) ??
        newBedSpecies.colors[0];
      if (preferred) {
        setNewBedColorId(preferred.id);
        setNewBedMax(preferred.harvestDurability ?? 5);
      }
    }
  }, [newBedSpecies, newBedColorId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stop = () => {
      pointerPaintingRef.current = false;
    };
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    return () => {
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
  }, []);

  useEffect(() => {
    if (!shareFeedback) return;
    const id = window.setTimeout(() => setShareFeedback(null), 4000);
    return () => window.clearTimeout(id);
  }, [shareFeedback]);

  useEffect(() => {
    if (!confirmRemoveId) return;
    const id = window.setTimeout(() => setConfirmRemoveId(null), 4000);
    return () => window.clearTimeout(id);
  }, [confirmRemoveId]);

  // Group species by origin
  const speciesByOrigin = useMemo(() => {
    const groups = new Map<FlowerOrigin, { label: string; species: FlowerSpeciesDef[] }>();
    for (const sp of speciesList) {
      const existing = groups.get(sp.origin);
      if (existing) {
        existing.species.push(sp);
      } else {
        groups.set(sp.origin, {
          label: pickText(ORIGIN_TAB_LABELS[sp.origin] ?? sp.originLabel, locale),
          species: [sp],
        });
      }
    }
    return Array.from(groups.entries()).sort((a, b) => {
      const ia = ORIGIN_FALLBACK_ORDER.indexOf(a[0]);
      const ib = ORIGIN_FALLBACK_ORDER.indexOf(b[0]);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }, [speciesList, locale]);

  const visibleSpecies = useMemo(() => {
    if (originFilter === 'all') return speciesList;
    return speciesList.filter((sp) => sp.origin === originFilter);
  }, [speciesList, originFilter]);

  const readyHybrids = useMemo(
    () => (selectedSpecies ? findReadyHybrids(selectedSpecies, ownedSet) : []),
    [selectedSpecies, ownedSet],
  );

  const readyNewColorIds = useMemo(() => {
    const set = new Set<string>();
    for (const entry of readyHybrids) {
      if (!entry.alreadyOwned) set.add(entry.color.id);
    }
    return set;
  }, [readyHybrids]);

  const hybridRows = useMemo(() => {
    if (!selectedSpecies) return [];
    const q = searchQuery.trim().toLowerCase();
    return selectedSpecies.colors
      .filter((c) => !c.isBase || selectedSpecies.recipes.some((r) => r.result === c.id))
      .filter((c) => {
        if (tierFilter !== 'all' && c.tier !== tierFilter) return false;
        if (readyOnly && !readyNewColorIds.has(c.id)) return false;
        if (!q) return true;
        const fields = [
          c.name.zh,
          c.name.en,
          c.colorLabel.zh,
          c.colorLabel.en,
          c.hairDyeFamily?.zh ?? '',
          c.hairDyeFamily?.en ?? '',
        ];
        return fields.some((f) => f.toLowerCase().includes(q));
      })
      .sort((a, b) => {
        const aReady = readyNewColorIds.has(a.id) ? 0 : 1;
        const bReady = readyNewColorIds.has(b.id) ? 0 : 1;
        if (aReady !== bReady) return aReady - bReady;
        return TIER_ORDER[b.tier] - TIER_ORDER[a.tier];
      })
      .map((color) => ({
        color,
        plan: buildBreedingPlan(selectedSpecies, color.id, ownedSet),
        isReadyNew: readyNewColorIds.has(color.id),
        isOwned: ownedSet.has(color.id),
      }));
  }, [selectedSpecies, searchQuery, tierFilter, readyOnly, readyNewColorIds, ownedSet]);

  const evaluation = useMemo(
    () => (selectedSpecies ? evaluateGrid(grid, gridSize, gridSize, selectedSpecies) : null),
    [grid, gridSize, selectedSpecies],
  );

  const stressResults: StressTestResult[] = useMemo(() => {
    if (!drawerOpen || !selectedSpecies) return [];
    return data.communityModels.map((model) =>
      runSimpleStressTest(
        grid,
        gridSize,
        gridSize,
        selectedSpecies,
        model,
        stressCaps,
        stressTargetId || null,
        stressTrials,
        stressSeed,
      ),
    );
  }, [
    drawerOpen,
    selectedSpecies,
    data.communityModels,
    grid,
    gridSize,
    stressCaps,
    stressTargetId,
    stressTrials,
    stressSeed,
  ]);

  const pushGrid = useCallback((nextGrid: GridCell[]) => {
    setGrid((prev) => {
      setHistory((h) => [...h.slice(-24), prev]);
      return nextGrid;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const last = h[h.length - 1];
      setGrid(last);
      return h.slice(0, -1);
    });
  }, []);

  const applyBrushAt = useCallback(
    (index: number, recordHistory: boolean) => {
      const nextVal: GridCell = brush === '__eraser__' ? null : brush;
      setGrid((prev) => {
        if ((prev[index] ?? null) === nextVal) return prev;
        if (recordHistory) {
          setHistory((h) => [...h.slice(-24), prev]);
        }
        const copy = [...prev];
        copy[index] = nextVal;
        return copy;
      });
    },
    [brush],
  );

  useEffect(() => {
    if (typeof window === 'undefined' || activeTab !== 'planner') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
        return;
      }
      if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setBrush('__eraser__');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, handleUndo]);

  const handlePreset = (presetId: PresetId) => {
    if (!selectedSpecies) return;
    pushGrid(buildPresetGrid(presetId, gridSize, gridSize, selectedSpecies));
  };

  const handleGridSizeChange = (nextSize: GridSize) => {
    if (nextSize === gridSize) return;
    const resized = resizeGrid(grid, gridSize, gridSize, nextSize, nextSize);
    setHistory((h) => [...h.slice(-24), grid]);
    setGridSize(nextSize);
    setGrid(resized);
    setSelectedCellIdx(null);
    setHoveredCellIdx(null);
  };

  const handlePlanPairInGrid = (parentAId: string, parentBId: string) => {
    if (!selectedSpecies) return;
    const next: GridCell[] = new Array(gridSize * gridSize).fill(null);
    const centerR = Math.floor(gridSize / 2) - (gridSize >= 4 ? 1 : 0);
    const centerC = Math.max(0, Math.floor(gridSize / 2) - 1);
    next[idxOf(centerR, centerC, gridSize)] = parentAId;
    next[idxOf(centerR, centerC + 1, gridSize)] = parentBId;
    pushGrid(next);
    setBrush(parentAId);
    setSelectedCellIdx(idxOf(centerR + 1, centerC, gridSize));
    setActiveTab('planner');
  };

  const handleShareBlueprint = async () => {
    if (!selectedSpecies || typeof window === 'undefined') return;
    const hash = encodeGridHash(grid, gridSize, gridSize, selectedSpecies);
    const url = `${window.location.origin}${window.location.pathname}#${hash}`;
    window.history.replaceState(null, '', `#${hash}`);
    const ok = await copyTextSafe(url);
    setShareFeedback(ok ? t.shareCopied : t.shareFailed);
  };

  const toggleOwned = (colorId: string) => {
    setOwnedIds((prev) =>
      prev.includes(colorId) ? prev.filter((id) => id !== colorId) : [...prev, colorId],
    );
  };

  const resetSpeciesOwnedToBase = () => {
    if (!selectedSpecies) return;
    const spIds = new Set(selectedSpecies.colors.map((c) => c.id));
    const spBase = selectedSpecies.colors.filter((c) => c.isBase).map((c) => c.id);
    setOwnedIds((prev) => [...prev.filter((id) => !spIds.has(id)), ...spBase]);
  };

  const selectAllSpeciesOwned = () => {
    if (!selectedSpecies) return;
    const spIds = selectedSpecies.colors.map((c) => c.id);
    setOwnedIds((prev) => Array.from(new Set([...prev, ...spIds])));
  };

  const clearAllSpeciesOwned = () => {
    if (!selectedSpecies) return;
    const spIds = new Set(selectedSpecies.colors.map((c) => c.id));
    setOwnedIds((prev) => prev.filter((id) => !spIds.has(id)));
  };

  const handleTabKeyDown = (e: KeyboardEvent) => {
    const order: LabTab[] = ['recipes', 'planner', 'tracker'];
    const current = order.indexOf(activeTab);
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveTab(order[(current + 1) % order.length]);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveTab(order[(current - 1 + order.length) % order.length]);
    }
  };

  const focusCell = (targetIdx: number) => {
    setSelectedCellIdx(targetIdx);
    const el = gridRef.current?.querySelector<HTMLButtonElement>(`[data-cell-idx="${targetIdx}"]`);
    el?.focus();
  };

  const handleCellKeyDown = (e: KeyboardEvent, idx: number) => {
    const [r, c] = coordsOf(idx, gridSize);
    if (e.key === 'ArrowUp' && r > 0) {
      e.preventDefault();
      focusCell(idxOf(r - 1, c, gridSize));
    } else if (e.key === 'ArrowDown' && r + 1 < gridSize) {
      e.preventDefault();
      focusCell(idxOf(r + 1, c, gridSize));
    } else if (e.key === 'ArrowLeft' && c > 0) {
      e.preventDefault();
      focusCell(idxOf(r, c - 1, gridSize));
    } else if (e.key === 'ArrowRight' && c + 1 < gridSize) {
      e.preventDefault();
      focusCell(idxOf(r, c + 1, gridSize));
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      applyBrushAt(idx, true);
    }
  };

  const addTrackerBed = (speciesId: string, colorId: string, maxHarvests: number, label: string) => {
    const newBed: TrackerBed = {
      id: `bed-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      speciesId,
      colorId,
      label: label.trim(),
      harvested: 0,
      maxHarvests: Math.max(1, Math.min(99, Math.floor(maxHarvests) || 3)),
      createdAt: Date.now(),
    };
    setTrackerBeds((prev) => [newBed, ...prev]);
    setNewBedLabel('');
  };

  const updateBedHarvest = (bedId: string, delta: number) => {
    setTrackerBeds((prev) =>
      prev.map((bed) =>
        bed.id === bedId ? { ...bed, harvested: Math.max(0, bed.harvested + delta) } : bed,
      ),
    );
  };

  const resetBedHarvest = (bedId: string) => {
    setTrackerBeds((prev) =>
      prev.map((bed) => (bed.id === bedId ? { ...bed, harvested: 0 } : bed)),
    );
  };

  const removeBed = (bedId: string) => {
    if (confirmRemoveId !== bedId) {
      setConfirmRemoveId(bedId);
      return;
    }
    setTrackerBeds((prev) => prev.filter((bed) => bed.id !== bedId));
    setConfirmRemoveId(null);
  };

  if (!hasData || !selectedSpecies) {
    return (
      <div class="fbl-root not-content">
        <div class="fbl-alert fbl-alert-warn">
          <AlertTriangle size={16} class="fbl-alert-icon" aria-hidden="true" />
          <span>
            {locale === 'zh-CN' ? '暂无可用的花卉杂交数据。' : 'No flower breeding data available.'}
          </span>
        </div>
      </div>
    );
  }

  const inspectedIdx = hoveredCellIdx ?? selectedCellIdx;
  const inspectedEmpty =
    inspectedIdx !== null ? evaluation?.emptyByIndex.get(inspectedIdx) ?? null : null;
  const inspectedOccupied =
    inspectedIdx !== null ? evaluation?.occupiedByIndex.get(inspectedIdx) ?? null : null;

  const selectedSpeciesOwnedCount = selectedSpecies.colors.filter((c) => ownedSet.has(c.id)).length;
  const selectedNewBedColor = newBedSpecies?.colors.find((c) => c.id === newBedColorId);
  const quickAddColors = selectedSpecies.colors.filter(
    (c) => c.tier === 'rare' || c.tier === 'stellar',
  );

  const renderEvidenceBadge = (ev: EvidenceStatus) => (
    <span class={`fbl-badge fbl-ev-${ev}`}>{pickText(EVIDENCE_LABELS[ev], locale)}</span>
  );

  const renderTierBadge = (tier: ItemQuality) => (
    <span class={`fbl-badge fbl-tier-${tier}`}>{pickText(TIER_LABELS[tier], locale)}</span>
  );

  const flowerDotSize = gridSize === 8 ? 22 : gridSize === 6 ? 25 : 28;

  return (
    <div class="fbl-root not-content">
      {/* Compact Header */}
      <div class="fbl-header">
        <p class="fbl-subtitle">{t.subtitle}</p>
        <span class="fbl-meta-pill">
          <Flower2 size={13} class="fbl-icon" aria-hidden="true" />
          <span>
            {data.totalSpecies} {t.speciesCount} · {data.totalColors} {t.colorCount} · {t.updated} {data.updatedAt}
          </span>
        </span>
      </div>

      {/* Collapsible Mechanics Notes */}
      <details class="fbl-rules">
        <summary>
          <span class="fbl-rules-summary-left">
            <BookOpen size={15} class="fbl-icon" aria-hidden="true" />
            <span>{t.rulesTitle}</span>
          </span>
          <ChevronDown size={16} class="fbl-rules-chevron" aria-hidden="true" />
        </summary>
        <ul class="fbl-rules-list">
          <li>
            <strong>{t.ruleCap}</strong>
            {pickText(data.rules.dailyCapNote, locale)}
          </li>
          <li>
            <strong>{t.ruleAdj}</strong>
            {pickText(data.rules.adjacencyNote, locale)}
          </li>
          <li>
            <strong>{t.ruleWater}</strong>
            {pickText(data.rules.wateringNote, locale)}
          </li>
          <li>
            <strong>{t.ruleDurability}</strong>
            {pickText(data.rules.durabilityNote, locale)}
          </li>
          <li>
            <strong>{t.ruleDye}</strong>
            {pickText(data.rules.hairDyeNote, locale)}
          </li>
        </ul>
      </details>

      {/* Top 3 Equal-Width Mode Tabs */}
      <div
        class="fbl-tabs"
        role="tablist"
        aria-label={locale === 'zh-CN' ? '花卉杂交工具视图' : 'Flower Breeding Lab Tabs'}
        onKeyDown={handleTabKeyDown}
      >
        <button
          type="button"
          role="tab"
          class="fbl-tab"
          aria-selected={activeTab === 'recipes'}
          onClick={() => setActiveTab('recipes')}
        >
          <FlaskConical size={16} class="fbl-icon" aria-hidden="true" />
          <span class="fbl-tab-label">{t.tabRecipes}</span>
          {readyNewColorIds.size > 0 && (
            <span class="fbl-tab-badge" title={t.readySummary(readyNewColorIds.size)}>
              {readyNewColorIds.size}
            </span>
          )}
        </button>
        <button
          type="button"
          role="tab"
          class="fbl-tab"
          aria-selected={activeTab === 'planner'}
          onClick={() => setActiveTab('planner')}
        >
          <Grid3X3 size={16} class="fbl-icon" aria-hidden="true" />
          <span class="fbl-tab-label">{t.tabPlanner}</span>
          {evaluation && evaluation.occupiedCount > 0 && (
            <span class="fbl-tab-badge">{evaluation.activePairCount}</span>
          )}
        </button>
        <button
          type="button"
          role="tab"
          class="fbl-tab"
          aria-selected={activeTab === 'tracker'}
          onClick={() => setActiveTab('tracker')}
        >
          <Droplets size={16} class="fbl-icon" aria-hidden="true" />
          <span class="fbl-tab-label">{t.tabTracker}</span>
          {trackerBeds.length > 0 && <span class="fbl-tab-badge">{trackerBeds.length}</span>}
        </button>
      </div>

      {/* TAB 1: RECIPES & PATHS */}
      {activeTab === 'recipes' && (
        <div class="fbl-panel" role="tabpanel">
          {/* Clean 2-Row Species Selector */}
          <div class="fbl-card fbl-card-stack">
            <div class="fbl-origin-tabs" role="group" aria-label={t.selectSpecies}>
              <button
                type="button"
                class="fbl-origin-tab"
                aria-pressed={originFilter === 'all'}
                onClick={() => setOriginFilter('all')}
              >
                <span>{t.originAll}</span>
                <span class="fbl-pill-count">{speciesList.length}</span>
              </button>
              {speciesByOrigin.map(([originKey, group]) => (
                <button
                  key={originKey}
                  type="button"
                  class="fbl-origin-tab"
                  aria-pressed={originFilter === originKey}
                  onClick={() => setOriginFilter(originKey)}
                >
                  <span>{group.label}</span>
                  <span class="fbl-pill-count">{group.species.length}</span>
                </button>
              ))}
            </div>

            <div class="fbl-species-row">
              {visibleSpecies.map((sp) => {
                const representative = sp.colors[sp.colors.length - 1] ?? sp.colors[0];
                const active = sp.id === selectedSpecies.id;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    class="fbl-species-pill"
                    aria-pressed={active}
                    title={pickText(sp.originLabel, locale)}
                    onClick={() => setSelectedSpeciesId(sp.id)}
                  >
                    <FlowerDot colorId={representative?.id} hex={representative?.hex ?? '#A8E68F'}
                      tier={representative?.tier}
                      size={20}
                    />
                    <span>{pickText(sp.name, locale)}</span>
                    <span class="fbl-pill-count">{sp.colors.length}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Compact Owned Colors Strip */}
          <div class="fbl-card fbl-card-stack">
            <div class="fbl-section-head">
              <div>
                <h3 class="fbl-section-title">
                  <span>{t.ownedTitle}</span>
                  <span class="fbl-pill-count">
                    {selectedSpeciesOwnedCount} / {selectedSpecies.colors.length}
                  </span>
                </h3>
                <p class="fbl-micro" style={{ margin: '0.15rem 0 0' }}>
                  {t.ownedHint}
                </p>
              </div>
              <div class="fbl-control-group">
                <button type="button" class="fbl-btn fbl-btn-sm" onClick={resetSpeciesOwnedToBase}>
                  {t.resetBase}
                </button>
                <button type="button" class="fbl-btn fbl-btn-sm" onClick={selectAllSpeciesOwned}>
                  {t.selectAll}
                </button>
                <button type="button" class="fbl-btn fbl-btn-sm" onClick={clearAllSpeciesOwned}>
                  {t.clearOwned}
                </button>
              </div>
            </div>

            <div class="fbl-chip-strip">
              {selectedSpecies.colors.map((color) => {
                const owned = ownedSet.has(color.id);
                const fullName = pickText(color.name, locale);
                return (
                  <button
                    key={color.id}
                    type="button"
                    class="fbl-chip-toggle"
                    aria-pressed={owned}
                    title={color.isBase ? `${fullName} · ${t.baseColorTag}` : fullName}
                    onClick={() => toggleOwned(color.id)}
                  >
                    <FlowerDot colorId={color.id} hex={color.hex} tier={color.tier} size={18} />
                    <span>{compactColorLabel(color, locale)}</span>
                    {owned ? (
                      <Check size={13} strokeWidth={2.5} class="fbl-chip-check" aria-hidden="true" />
                    ) : color.isBase ? (
                      <span class="fbl-chip-base-dot" title={t.baseColorTag} />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {readyNewColorIds.size > 0 && (
              <div class="fbl-alert fbl-alert-ok">
                <Sparkles size={15} class="fbl-alert-icon" aria-hidden="true" />
                <span>{t.readySummary(readyNewColorIds.size)}</span>
              </div>
            )}
          </div>

          {/* Aligned Horizontal Formula Rows */}
          <div class="fbl-card fbl-card-stack">
            <div class="fbl-section-head">
              <h3 class="fbl-section-title">
                <FlowerDot colorId={selectedSpecies.colors[0]?.id} hex={selectedSpecies.colors[0]?.hex ?? '#A8E68F'}
                  size={20}
                />
                <span>
                  {pickText(selectedSpecies.name, locale)} · {t.hybridsTitle}
                </span>
                <span class="fbl-pill-count">{hybridRows.length}</span>
              </h3>
              <span class="fbl-micro">{pickText(selectedSpecies.originLabel, locale)}</span>
            </div>

            <div class="fbl-filter-bar">
              <div class="fbl-search-wrap">
                <Search size={15} class="fbl-search-icon" aria-hidden="true" />
                <input
                  type="search"
                  class="fbl-input fbl-search-input"
                  value={searchQuery}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchPlaceholder}
                  onInput={(e) => setSearchQuery((e.target as HTMLInputElement).value)}
                />
              </div>
              <select
                class="fbl-select"
                value={tierFilter}
                aria-label={t.tierAll}
                onChange={(e) =>
                  setTierFilter((e.target as HTMLSelectElement).value as 'all' | ItemQuality)
                }
              >
                <option value="all">{t.tierAll}</option>
                <option value="common">{pickText(TIER_LABELS.common, locale)}</option>
                <option value="uncommon">{pickText(TIER_LABELS.uncommon, locale)}</option>
                <option value="rare">{pickText(TIER_LABELS.rare, locale)}</option>
                <option value="stellar">{pickText(TIER_LABELS.stellar, locale)}</option>
              </select>
              <label class="fbl-checkbox-label">
                <input
                  type="checkbox"
                  checked={readyOnly}
                  onChange={(e) => setReadyOnly((e.target as HTMLInputElement).checked)}
                />
                <span>{t.readyOnly}</span>
              </label>
            </div>

            {hybridRows.length === 0 ? (
              <div class="fbl-empty-state">
                <Flower2 size={28} aria-hidden="true" />
                <span>
                  {selectedSpecies.recipes.length === 0 ? t.noHybridsSpecies : t.noHybridsMatch}
                </span>
              </div>
            ) : (
              <div class="fbl-hybrid-list">
                {hybridRows.map(({ color, plan, isReadyNew, isOwned }) => {
                  const primaryRecipe = plan.directRecipes[0] ?? null;
                  const parentA = primaryRecipe ? colorMap.get(primaryRecipe.parentA) : null;
                  const parentB = primaryRecipe ? colorMap.get(primaryRecipe.parentB) : null;
                  const isExpanded = Boolean(expandedColorIds[color.id]);
                  const hasMeta = Boolean(
                    color.hairDyeFamily ||
                      color.harvestDurability ||
                      primaryRecipe?.note ||
                      (plan.evidenceSummary.hasWarning && !isExpanded),
                  );

                  return (
                    <article
                      key={color.id}
                      class={`fbl-hybrid-row${isReadyNew ? ' is-ready' : ''}${isOwned ? ' is-owned' : ''}`}
                    >
                      <div class="fbl-hybrid-main">
                        {/* Left: Target Flower + Tier/Evidence Badges */}
                        <div class="fbl-hybrid-target">
                          <FlowerDot colorId={color.id} hex={color.hex}
                            tier={color.tier}
                            size={28}
                            title={pickText(color.name, locale)}
                          />
                          <div class="fbl-hybrid-target-text">
                            <div class="fbl-hybrid-name-line">
                              <h4 class="fbl-hybrid-name">{pickText(color.name, locale)}</h4>
                              {isReadyNew && (
                                <span class="fbl-badge fbl-badge-ready">{t.readyBadge}</span>
                              )}
                              {!isReadyNew && isOwned && (
                                <span class="fbl-badge fbl-badge-owned">{t.ownedBadge}</span>
                              )}
                            </div>
                            <div class="fbl-badges-row">
                              {renderTierBadge(color.tier)}
                              {primaryRecipe && renderEvidenceBadge(primaryRecipe.evidence)}
                            </div>
                          </div>
                        </div>

                        {/* Center: Vertically-centered Horizontal Formula */}
                        <div>
                          {primaryRecipe && parentA && parentB && (
                            <div class="fbl-formula-flow">
                              <span
                                class="fbl-formula-token"
                                title={pickText(parentA.name, locale)}
                              >
                                <FlowerDot colorId={parentA.id} hex={parentA.hex} tier={parentA.tier} size={20} />
                                <span>{compactColorLabel(parentA, locale)}</span>
                              </span>
                              <Plus size={13} class="fbl-formula-op" aria-hidden="true" />
                              <span
                                class="fbl-formula-token"
                                title={pickText(parentB.name, locale)}
                              >
                                <FlowerDot colorId={parentB.id} hex={parentB.hex} tier={parentB.tier} size={20} />
                                <span>{compactColorLabel(parentB, locale)}</span>
                              </span>
                              <ArrowRight size={14} class="fbl-formula-op" aria-hidden="true" />
                              <span
                                class="fbl-formula-token"
                                title={pickText(color.name, locale)}
                              >
                                <FlowerDot colorId={color.id} hex={color.hex} tier={color.tier} size={20} />
                                <span>{compactColorLabel(color, locale)}</span>
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Right: Actions */}
                        <div class="fbl-row-actions">
                          <button
                            type="button"
                            class="fbl-btn fbl-btn-sm"
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setExpandedColorIds((prev) => ({
                                ...prev,
                                [color.id]: !prev[color.id],
                              }))
                            }
                          >
                            <ChevronDown
                              size={14}
                              class="fbl-icon"
                              style={{
                                transform: isExpanded ? 'rotate(180deg)' : 'none',
                                transition: 'transform 140ms ease',
                              }}
                              aria-hidden="true"
                            />
                            <span>{isExpanded ? t.hidePlan : t.showPlan}</span>
                          </button>
                          {primaryRecipe && parentA && parentB && (
                            <button
                              type="button"
                              class="fbl-btn fbl-btn-sm fbl-btn-primary"
                              onClick={() => handlePlanPairInGrid(parentA.id, parentB.id)}
                            >
                              <Grid3X3 size={13} class="fbl-icon" aria-hidden="true" />
                              <span>{t.planInGrid}</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Clean Second Row: Muted Dye / Durability / Note tags */}
                      {hasMeta && (
                        <div class="fbl-hybrid-meta">
                          {color.hairDyeFamily && (
                            <span class="fbl-meta-tag">
                              <Palette size={12} class="fbl-icon" aria-hidden="true" />
                              <span>
                                {t.dyeTag}: {pickText(color.hairDyeFamily, locale)}
                              </span>
                            </span>
                          )}
                          {color.harvestDurability && (
                            <span class="fbl-meta-tag">
                              <Droplets size={12} class="fbl-icon" aria-hidden="true" />
                              <span>{t.durabilityTag(color.harvestDurability)}</span>
                            </span>
                          )}
                          {primaryRecipe?.note && (
                            <span class="fbl-meta-tag" style={{ whiteSpace: 'normal' }}>
                              <Info size={12} class="fbl-icon" aria-hidden="true" />
                              <span>{pickText(primaryRecipe.note, locale)}</span>
                            </span>
                          )}
                          {plan.evidenceSummary.hasWarning && !isExpanded && (
                            <span
                              class="fbl-meta-tag"
                              style={{
                                color: 'var(--nc-ev-conflicting-fg)',
                                whiteSpace: 'normal',
                              }}
                            >
                              <AlertTriangle size={12} class="fbl-icon" aria-hidden="true" />
                              <span>
                                {plan.evidenceSummary.hasConflicting
                                  ? t.evidenceWarnConflicting
                                  : plan.evidenceSummary.hasSingleSource
                                    ? t.evidenceWarnSingle
                                    : t.evidenceWarnBeta}
                              </span>
                            </span>
                          )}
                        </div>
                      )}

                      {/* Expanded Step-by-Step Plan */}
                      {isExpanded && (
                        <div class="fbl-plan-box">
                          {plan.alreadyOwned && <div class="fbl-muted">{t.alreadyOwnedNote}</div>}

                          {plan.evidenceSummary.hasConflicting && (
                            <div class="fbl-alert fbl-alert-warn">
                              <AlertTriangle size={14} class="fbl-alert-icon" aria-hidden="true" />
                              <span>{t.evidenceWarnConflicting}</span>
                            </div>
                          )}
                          {!plan.evidenceSummary.hasConflicting &&
                            plan.evidenceSummary.hasSingleSource && (
                              <div class="fbl-alert fbl-alert-warn">
                                <AlertTriangle
                                  size={14}
                                  class="fbl-alert-icon"
                                  aria-hidden="true"
                                />
                                <span>{t.evidenceWarnSingle}</span>
                              </div>
                            )}
                          {plan.evidenceSummary.hasBeta && (
                            <div class="fbl-alert fbl-alert-info">
                              <Info size={14} class="fbl-alert-icon" aria-hidden="true" />
                              <span>{t.evidenceWarnBeta}</span>
                            </div>
                          )}

                          {plan.missingBaseColors.length > 0 && (
                            <div class="fbl-badges-row">
                              <span class="fbl-muted">{t.missingBaseTitle}</span>
                              {plan.missingBaseColors.map((mc) => (
                                <span key={mc.id} class="fbl-badge fbl-badge-muted">
                                  <FlowerDot colorId={mc.id} hex={mc.hex} tier={mc.tier} size={14} />
                                  <span>{compactColorLabel(mc, locale)}</span>
                                </span>
                              ))}
                            </div>
                          )}

                          {plan.steps.length > 0 && (
                            <>
                              <strong>{t.stepsTitle}</strong>
                              <ol class="fbl-step-list">
                                {plan.steps.map((step) => (
                                  <li key={step.recipe.id} class="fbl-step-item">
                                    <div class="fbl-step-row">
                                      <span class="fbl-formula-token">
                                        <FlowerDot colorId={step.parentA.id} hex={step.parentA.hex}
                                          tier={step.parentA.tier}
                                          size={17}
                                        />
                                        <span>{compactColorLabel(step.parentA, locale)}</span>
                                      </span>
                                      <Plus size={12} class="fbl-formula-op" aria-hidden="true" />
                                      <span class="fbl-formula-token">
                                        <FlowerDot colorId={step.parentB.id} hex={step.parentB.hex}
                                          tier={step.parentB.tier}
                                          size={17}
                                        />
                                        <span>{compactColorLabel(step.parentB, locale)}</span>
                                      </span>
                                      <ArrowRight
                                        size={12}
                                        class="fbl-formula-op"
                                        aria-hidden="true"
                                      />
                                      <span class="fbl-formula-token">
                                        <FlowerDot colorId={step.result.id} hex={step.result.hex}
                                          tier={step.result.tier}
                                          size={17}
                                        />
                                        <span>{compactColorLabel(step.result, locale)}</span>
                                      </span>
                                      {renderEvidenceBadge(step.recipe.evidence)}
                                      <span
                                        class={`fbl-badge ${
                                          step.status === 'ready'
                                            ? 'fbl-badge-ready'
                                            : step.status === 'owned'
                                              ? 'fbl-badge-owned'
                                              : 'fbl-badge-muted'
                                        }`}
                                      >
                                        {step.status === 'ready'
                                          ? t.stepReady
                                          : step.status === 'owned'
                                            ? t.stepOwned
                                            : t.stepPending}
                                      </span>
                                    </div>
                                    {step.recipe.note && (
                                      <span class="fbl-micro">
                                        {pickText(step.recipe.note, locale)}
                                      </span>
                                    )}
                                  </li>
                                ))}
                              </ol>
                            </>
                          )}

                          {plan.directRecipes.length > 1 && (
                            <>
                              <strong>{t.altRecipesTitle}</strong>
                              <ul class="fbl-step-list">
                                {plan.directRecipes.map((rec) => {
                                  const a = colorMap.get(rec.parentA);
                                  const b = colorMap.get(rec.parentB);
                                  if (!a || !b) return null;
                                  return (
                                    <li key={rec.id} class="fbl-step-row">
                                      <span class="fbl-formula-token">
                                        <FlowerDot colorId={a.id} hex={a.hex} size={15} />
                                        <span>{compactColorLabel(a, locale)}</span>
                                      </span>
                                      <Plus size={11} class="fbl-formula-op" aria-hidden="true" />
                                      <span class="fbl-formula-token">
                                        <FlowerDot colorId={b.id} hex={b.hex} size={15} />
                                        <span>{compactColorLabel(b, locale)}</span>
                                      </span>
                                      {renderEvidenceBadge(rec.evidence)}
                                      {rec.note && (
                                        <span class="fbl-micro">
                                          ({pickText(rec.note, locale)})
                                        </span>
                                      )}
                                    </li>
                                  );
                                })}
                              </ul>
                            </>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: GARDEN PLOT PLANNER */}
      {activeTab === 'planner' && evaluation && (
        <div class="fbl-panel" role="tabpanel">
          {/* Compact Single Control Card */}
          <div class="fbl-card fbl-card-stack">
            <div class="fbl-planner-species-bar">
              <label class="fbl-species-picker">
                <FlowerDot colorId={selectedSpecies.colors[0]?.id} hex={selectedSpecies.colors[0]?.hex ?? '#A8E68F'}
                  size={22}
                />
                <span class="fbl-micro" style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                  {t.selectSpecies}
                </span>
                <select
                  class="fbl-select"
                  value={selectedSpecies.id}
                  aria-label={t.selectSpecies}
                  onChange={(e) =>
                    setSelectedSpeciesId((e.target as HTMLSelectElement).value)
                  }
                >
                  {speciesByOrigin.map(([originKey, group]) => (
                    <optgroup key={originKey} label={group.label}>
                      {group.species.map((sp) => (
                        <option key={sp.id} value={sp.id}>
                          {pickText(sp.name, locale)} ({sp.colors.length})
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>

              <label class="fbl-checkbox-label" title={t.showDiagTitle}>
                <input
                  type="checkbox"
                  checked={showDiagonal}
                  onChange={(e) => setShowDiagonal((e.target as HTMLInputElement).checked)}
                />
                <span>{t.showDiag}</span>
              </label>

              {shareFeedback && (
                <span class="fbl-share-feedback" role="status" aria-live="polite">
                  <Check size={14} class="fbl-icon" aria-hidden="true" />
                  <span>{shareFeedback}</span>
                </span>
              )}
            </div>

            <div class="fbl-control-bar">
              <div class="fbl-control-group">
                <span class="fbl-micro" style={{ fontWeight: 700 }}>
                  {t.gridSize}
                </span>
                <div class="fbl-segmented" role="group" aria-label={t.gridSize}>
                  {([4, 6, 8] as GridSize[]).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      class="fbl-seg-btn"
                      aria-pressed={gridSize === sz}
                      onClick={() => handleGridSizeChange(sz)}
                    >
                      {sz}×{sz}
                    </button>
                  ))}
                </div>

                <span class="fbl-micro" style={{ fontWeight: 700, marginLeft: '0.25rem' }}>
                  {t.presets}
                </span>
                <div class="fbl-segmented" role="group" aria-label={t.presets}>
                  <button
                    type="button"
                    class="fbl-seg-btn"
                    onClick={() => handlePreset('checker_3x3')}
                  >
                    {t.presetChecker}
                  </button>
                  <button
                    type="button"
                    class="fbl-seg-btn"
                    onClick={() => handlePreset('alternating_strip')}
                  >
                    {t.presetStrip}
                  </button>
                  <button
                    type="button"
                    class="fbl-seg-btn"
                    onClick={() => handlePreset('isolated_pair')}
                  >
                    {t.presetIsolated}
                  </button>
                </div>
              </div>

              <div class="fbl-control-group">
                <button
                  type="button"
                  class="fbl-btn fbl-btn-sm"
                  disabled={history.length === 0}
                  title={`${t.undo} (Ctrl+Z)`}
                  onClick={handleUndo}
                >
                  <Undo2 size={14} class="fbl-icon" aria-hidden="true" />
                  <span>{t.undo}</span>
                </button>
                <button
                  type="button"
                  class="fbl-btn fbl-btn-sm"
                  onClick={() => handlePreset('clear')}
                >
                  <Trash2 size={14} class="fbl-icon" aria-hidden="true" />
                  <span>{t.presetClear}</span>
                </button>
                <button
                  type="button"
                  class="fbl-btn fbl-btn-sm fbl-btn-primary"
                  onClick={handleShareBlueprint}
                >
                  <Share2 size={14} class="fbl-icon" aria-hidden="true" />
                  <span>{t.shareBtn}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 2-Column Layout: Left (Palette + Square Grid) | Right (Sticky Inspector) */}
          <div class="fbl-planner-layout">
            <div class="fbl-card fbl-card-stack">
              {/* Compact Brush Palette directly above the Grid */}
              <div class="fbl-palette-wrap">
                <div class="fbl-palette" role="group" aria-label={t.brushTitle}>
                  <button
                    type="button"
                    class="fbl-brush fbl-brush-eraser"
                    aria-pressed={brush === '__eraser__'}
                    title={`${t.eraser} (E)`}
                    onClick={() => setBrush('__eraser__')}
                  >
                    <Eraser size={15} class="fbl-icon" aria-hidden="true" />
                    <span>{t.eraser}</span>
                  </button>
                  {selectedSpecies.colors.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      class="fbl-brush"
                      aria-pressed={brush === color.id}
                      title={
                        color.isBase
                          ? `${pickText(color.name, locale)} · ${t.baseColorTag}`
                          : pickText(color.name, locale)
                      }
                      onClick={() => setBrush(color.id)}
                    >
                      <FlowerDot colorId={color.id} hex={color.hex} tier={color.tier} size={18} />
                      <span>{compactColorLabel(color, locale)}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Compact Stats Strip */}
              <div class="fbl-stats-row">
                <span class="fbl-stat-chip">
                  <span>{t.statOccupied}</span>
                  <strong>{evaluation.occupiedCount}</strong>
                </span>
                <span class={`fbl-stat-chip${evaluation.exceedsDailyCap ? ' is-warn' : ''}`}>
                  {evaluation.exceedsDailyCap && (
                    <AlertTriangle size={13} class="fbl-icon" aria-hidden="true" />
                  )}
                  <span>{t.statActivePairs}</span>
                  <strong>{evaluation.activePairCount}</strong>
                </span>
                <span class="fbl-stat-chip">
                  <span>{t.statAdjacentPairs}</span>
                  <strong>{evaluation.totalAdjacentPairs}</strong>
                </span>
                <span class="fbl-stat-chip">
                  <span>{t.statReachable}</span>
                  <strong>{evaluation.reachableResultIds.length}</strong>
                </span>
              </div>

              {evaluation.exceedsDailyCap && (
                <div class="fbl-alert fbl-alert-warn">
                  <AlertTriangle size={15} class="fbl-alert-icon" aria-hidden="true" />
                  <span>
                    <strong>{t.capWarningTitle}: </strong>
                    {t.capWarningBody(evaluation.activePairCount)}
                  </span>
                </div>
              )}

              {evaluation.foreignColorCount > 0 && (
                <div class="fbl-alert fbl-alert-info">
                  <Info size={15} class="fbl-alert-icon" aria-hidden="true" />
                  <span>{t.foreignWarn(evaluation.foreignColorCount)}</span>
                </div>
              )}

              {/* TRUE Square CSS Grid */}
              <div class="fbl-grid-scroll">
                <div
                  ref={gridRef}
                  class={`fbl-grid is-size-${gridSize}`}
                  role="grid"
                  aria-label={`${pickText(selectedSpecies.name, locale)} ${gridSize}x${gridSize}`}
                >
                  {grid.map((cellId, idx) => {
                    const [r, c] = coordsOf(idx, gridSize);
                    const emptyEval = evaluation.emptyByIndex.get(idx);
                    const occEval = evaluation.occupiedByIndex.get(idx);
                    const isSelected = selectedCellIdx === idx;
                    const orthoCount = emptyEval?.orthogonalCandidates.length ?? 0;
                    const diagCount = showDiagonal
                      ? emptyEval?.diagonalUnconfirmed.length ?? 0
                      : 0;

                    const cellClasses = ['fbl-cell'];
                    if (isSelected) cellClasses.push('is-selected');
                    if (orthoCount > 0) cellClasses.push('is-has-ortho');
                    else if (diagCount > 0) cellClasses.push('is-has-diag');
                    if (occEval?.isForeignSpecies) cellClasses.push('is-foreign');

                    const flowerColor = occEval?.color ?? null;
                    const labelText = flowerColor
                      ? `${t.cellCoord(r, c)} ${pickText(flowerColor.name, locale)}`
                      : orthoCount > 0
                        ? `${t.cellCoord(r, c)} ${t.orthoCandidates}: ${orthoCount}`
                        : t.cellCoord(r, c);

                    return (
                      <button
                        key={idx}
                        type="button"
                        role="gridcell"
                        data-cell-idx={idx}
                        class={cellClasses.join(' ')}
                        aria-label={labelText}
                        onPointerDown={() => {
                          pointerPaintingRef.current = true;
                          setSelectedCellIdx(idx);
                          applyBrushAt(idx, true);
                        }}
                        onPointerEnter={() => {
                          setHoveredCellIdx(idx);
                          if (pointerPaintingRef.current) {
                            applyBrushAt(idx, false);
                          }
                        }}
                        onPointerLeave={() => {
                          setHoveredCellIdx((prev) => (prev === idx ? null : prev));
                        }}
                        onFocus={() => setSelectedCellIdx(idx)}
                        onKeyDown={(e) => handleCellKeyDown(e, idx)}
                      >
                        {cellId && flowerColor && (
                          <>
                            <FlowerDot colorId={flowerColor.id} hex={flowerColor.hex}
                              tier={flowerColor.tier}
                              size={flowerDotSize}
                            />
                            <span class="fbl-cell-label">
                              {cellShortLabel(flowerColor, locale)}
                            </span>
                          </>
                        )}
                        {cellId && !flowerColor && <span class="fbl-cell-more">?</span>}
                        {!cellId && orthoCount > 0 && (
                          <div class="fbl-cell-dots">
                            {emptyEval!.orthogonalCandidates.slice(0, 3).map((cand) => (
                              <span
                                key={`${cand.result.id}-${cand.recipe.id}`}
                                class="fbl-cell-dot"
                                style={{ backgroundColor: cand.result.hex }}
                                title={pickText(cand.result.name, locale)}
                              />
                            ))}
                            {orthoCount > 3 && (
                              <span class="fbl-cell-more">+{orthoCount - 3}</span>
                            )}
                          </div>
                        )}
                        {!cellId && orthoCount === 0 && diagCount > 0 && (
                          <span class="fbl-cell-diag-mark" title={t.diagBadge}>
                            <Info size={11} class="fbl-icon" aria-hidden="true" />
                            <span>{diagCount}</span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div class="fbl-kbd-legend">
                <span>
                  <kbd class="fbl-kbd">E</kbd> {t.kbdEraser}
                </span>
                <span>
                  <kbd class="fbl-kbd">Ctrl+Z</kbd> {t.kbdUndo}
                </span>
                <span>{t.kbdArrows}</span>
                <span>{t.kbdClick}</span>
              </div>
            </div>

            {/* Sticky Right Inspector Card */}
            <aside class="fbl-card fbl-inspector" aria-live="polite">
              <div class="fbl-inspector-head">
                <h3 class="fbl-section-title">{t.inspectorTitle}</h3>
                {inspectedIdx !== null && (
                  <span class="fbl-meta-pill">
                    {t.cellCoord(
                      coordsOf(inspectedIdx, gridSize)[0],
                      coordsOf(inspectedIdx, gridSize)[1],
                    )}
                    {' · '}
                    {inspectedOccupied ? t.cellOccupiedTag : t.cellEmptyTag}
                  </span>
                )}
              </div>

              {inspectedIdx === null && (
                <p class="fbl-muted" style={{ margin: 0 }}>
                  {t.inspectorEmptyPrompt}
                </p>
              )}

              {inspectedEmpty && (
                <>
                  <strong style={{ fontSize: '0.84rem' }}>{t.orthoCandidates}</strong>
                  {inspectedEmpty.orthogonalCandidates.length === 0 ? (
                    <p class="fbl-muted" style={{ margin: 0 }}>
                      {t.noOrthoCandidates}
                    </p>
                  ) : (
                    <ul class="fbl-candidate-list">
                      {inspectedEmpty.orthogonalCandidates.map((cand) => (
                        <li
                          key={`${cand.result.id}-${cand.recipe.id}`}
                          class="fbl-candidate-item"
                        >
                          <div class="fbl-step-row">
                            <FlowerDot colorId={cand.result.id} hex={cand.result.hex}
                              tier={cand.result.tier}
                              size={18}
                            />
                            <strong>{pickText(cand.result.name, locale)}</strong>
                          </div>
                          <div class="fbl-badges-row">
                            {renderTierBadge(cand.result.tier)}
                            {renderEvidenceBadge(cand.recipe.evidence)}
                          </div>
                          <div class="fbl-micro">
                            {compactColorLabel(cand.parentA, locale)} +{' '}
                            {compactColorLabel(cand.parentB, locale)}{' '}
                            {cand.parentCoords.map(([pr, pc]) => `(${pr + 1},${pc + 1})`).join(' ')}
                          </div>
                          {cand.recipe.note && (
                            <div class="fbl-micro">{pickText(cand.recipe.note, locale)}</div>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}

                  {inspectedEmpty.cloneableNeighbors.length > 0 && (
                    <div class="fbl-badges-row">
                      <span class="fbl-micro">{t.cloneableParents}</span>
                      {inspectedEmpty.cloneableNeighbors.map((nc) => (
                        <span key={nc.id} class="fbl-badge fbl-badge-muted">
                          <FlowerDot colorId={nc.id} hex={nc.hex} tier={nc.tier} size={13} />
                          <span>{compactColorLabel(nc, locale)}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  {showDiagonal && inspectedEmpty.diagonalUnconfirmed.length > 0 && (
                    <>
                      <div class="fbl-step-row">
                        <strong style={{ fontSize: '0.82rem' }}>{t.diagCandidates}</strong>
                        <span class="fbl-badge fbl-ev-single_source">{t.diagBadge}</span>
                      </div>
                      <p class="fbl-micro" style={{ margin: 0 }}>
                        {t.diagNote}
                      </p>
                      <ul class="fbl-candidate-list">
                        {inspectedEmpty.diagonalUnconfirmed.map((cand) => (
                          <li
                            key={`diag-${cand.result.id}-${cand.recipe.id}`}
                            class="fbl-candidate-item is-diag"
                          >
                            <div class="fbl-step-row">
                              <FlowerDot colorId={cand.result.id} hex={cand.result.hex}
                                tier={cand.result.tier}
                                size={16}
                              />
                              <strong>{pickText(cand.result.name, locale)}</strong>
                              {renderEvidenceBadge(cand.recipe.evidence)}
                            </div>
                            <div class="fbl-micro">
                              {compactColorLabel(cand.parentA, locale)} +{' '}
                              {compactColorLabel(cand.parentB, locale)}{' '}
                              {cand.parentCoords
                                .map(([pr, pc]) => `(${pr + 1},${pc + 1})`)
                                .join(' ')}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </>
              )}

              {inspectedOccupied && (
                <>
                  {inspectedOccupied.isForeignSpecies || !inspectedOccupied.color ? (
                    <div class="fbl-alert fbl-alert-warn">
                      <AlertTriangle size={14} class="fbl-alert-icon" aria-hidden="true" />
                      <span>{t.foreignCellNote}</span>
                    </div>
                  ) : (
                    <>
                      <div class="fbl-inspector-flower">
                        <FlowerDot colorId={inspectedOccupied.color.id} hex={inspectedOccupied.color.hex}
                          tier={inspectedOccupied.color.tier}
                          size={30}
                        />
                        <div style={{ display: 'grid', gap: '0.2rem', minWidth: 0 }}>
                          <strong>{pickText(inspectedOccupied.color.name, locale)}</strong>
                          <div class="fbl-badges-row">
                            {renderTierBadge(inspectedOccupied.color.tier)}
                            {inspectedOccupied.color.harvestDurability && (
                              <span class="fbl-badge fbl-badge-muted">
                                <Droplets size={11} class="fbl-icon" aria-hidden="true" />
                                <span>
                                  {t.durabilityTag(inspectedOccupied.color.harvestDurability)}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <strong style={{ fontSize: '0.84rem' }}>{t.occupiedPartners}</strong>
                      {inspectedOccupied.orthogonalPartners.length === 0 ? (
                        <p class="fbl-muted" style={{ margin: 0 }}>
                          {t.noPartners}
                        </p>
                      ) : (
                        <ul class="fbl-candidate-list">
                          {inspectedOccupied.orthogonalPartners.map((partner) => (
                            <li
                              key={`${partner.row}-${partner.col}`}
                              class="fbl-candidate-item"
                            >
                              <div class="fbl-step-row">
                                <FlowerDot colorId={partner.color.id} hex={partner.color.hex}
                                  tier={partner.color.tier}
                                  size={16}
                                />
                                <strong>{compactColorLabel(partner.color, locale)}</strong>
                                <span class="fbl-micro">
                                  ({partner.row + 1},{partner.col + 1})
                                </span>
                              </div>
                              {partner.recipes.length > 0 ? (
                                <div class="fbl-badges-row">
                                  {partner.recipes.map((rec) => {
                                    const res = colorMap.get(rec.result);
                                    if (!res) return null;
                                    return (
                                      <span key={rec.id} class="fbl-badge fbl-tier-rare">
                                        <ArrowRight size={11} class="fbl-icon" aria-hidden="true" />
                                        <FlowerDot colorId={res.id} hex={res.hex} tier={res.tier} size={13} />
                                        <span>{compactColorLabel(res, locale)}</span>
                                      </span>
                                    );
                                  })}
                                </div>
                              ) : (
                                <span class="fbl-micro">—</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  )}
                </>
              )}

              <div class="fbl-inspector-foot">
                <span class="fbl-micro">{t.cloneNote}</span>
              </div>
            </aside>
          </div>

          {/* Collapsible Optional Multi-Model Stress Test */}
          <details
            class="fbl-drawer"
            open={drawerOpen}
            onToggle={(e) => setDrawerOpen((e.currentTarget as HTMLDetailsElement).open)}
          >
            <summary>
              <span class="fbl-rules-summary-left">
                <SlidersHorizontal size={15} class="fbl-icon" aria-hidden="true" />
                <span>{t.drawerTitle}</span>
              </span>
              <ChevronDown size={16} class="fbl-rules-chevron" aria-hidden="true" />
            </summary>
            {drawerOpen && (
              <div class="fbl-drawer-body">
                <div class="fbl-alert fbl-alert-warn">
                  <AlertTriangle size={15} class="fbl-alert-icon" aria-hidden="true" />
                  <span>{t.drawerDisclaimer}</span>
                </div>

                <div class="fbl-tracker-form" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
                  <label class="fbl-field">
                    <span>{t.stressTarget}</span>
                    <select
                      class="fbl-select"
                      value={stressTargetId}
                      onChange={(e) => setStressTargetId((e.target as HTMLSelectElement).value)}
                    >
                      <option value="">{t.stressAnyNew}</option>
                      {selectedSpecies.colors
                        .filter((c) => !c.isBase)
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            {pickText(c.name, locale)} ({pickText(TIER_LABELS[c.tier], locale)})
                          </option>
                        ))}
                    </select>
                  </label>
                  <label class="fbl-field">
                    <span>{t.stressTrials}</span>
                    <select
                      class="fbl-select"
                      value={stressTrials}
                      onChange={(e) =>
                        setStressTrials(Number((e.target as HTMLSelectElement).value))
                      }
                    >
                      <option value={300}>300</option>
                      <option value={600}>600</option>
                      <option value={1200}>1200</option>
                    </select>
                  </label>
                  <button
                    type="button"
                    class="fbl-btn fbl-btn-primary"
                    onClick={() => setStressSeed((s) => (s + 7919) >>> 0)}
                  >
                    <RotateCcw size={14} class="fbl-icon" aria-hidden="true" />
                    <span>{t.stressRunBtn}</span>
                  </button>
                </div>

                <div>
                  <div class="fbl-section-head" style={{ marginBottom: '0.4rem' }}>
                    <span class="fbl-micro" style={{ fontWeight: 700 }}>
                      {t.stressCapsTitle}
                    </span>
                    <button
                      type="button"
                      class="fbl-btn fbl-btn-sm"
                      onClick={() => {
                        const base = data.communityModels[0]?.defaultCaps;
                        if (base) setStressCaps({ ...base });
                      }}
                    >
                      {t.stressResetCaps}
                    </button>
                  </div>
                  <div class="fbl-caps-grid">
                    {(['common', 'uncommon', 'rare', 'stellar'] as ItemQuality[]).map((tier) => (
                      <label key={tier} class="fbl-field">
                        <span>{pickText(TIER_LABELS[tier], locale)}</span>
                        <input
                          type="number"
                          class="fbl-input"
                          min={0}
                          max={20}
                          value={stressCaps[tier]}
                          onInput={(e) => {
                            const val = Math.max(
                              0,
                              Math.min(20, Number((e.target as HTMLInputElement).value) || 0),
                            );
                            setStressCaps((prev) => ({ ...prev, [tier]: val }));
                          }}
                        />
                      </label>
                    ))}
                  </div>
                </div>

                {stressResults.length > 0 && (
                  <>
                    <div class="fbl-table-wrap">
                      <table class="fbl-table">
                        <thead>
                          <tr>
                            <th>{t.stressColModel}</th>
                            <th>{t.stressColMeanNew}</th>
                            <th>{t.stressColChance}</th>
                            <th>{t.stressColMeanTotal}</th>
                            <th>{t.stressColBreakdown}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.communityModels.map((model, idx) => {
                            const res = stressResults[idx];
                            if (!res) return null;
                            return (
                              <tr key={model.id}>
                                <td>
                                  <strong>{pickText(model.name, locale)}</strong>
                                  <div class="fbl-micro">{pickText(model.shortDesc, locale)}</div>
                                  <div class="fbl-micro">
                                    p={model.pTarget.toFixed(3)} · q={model.qNew.toFixed(3)} · lock=
                                    {model.lockOnFail}
                                  </div>
                                </td>
                                <td>
                                  <strong>{res.meanNew.toFixed(2)}</strong>
                                </td>
                                <td>{(res.chanceAtLeastOne * 100).toFixed(1)}%</td>
                                <td>{res.meanTotal.toFixed(2)}</td>
                                <td class="fbl-micro">
                                  C:{res.meanByTier.common.toFixed(2)} / U:
                                  {res.meanByTier.uncommon.toFixed(2)} / R:
                                  {res.meanByTier.rare.toFixed(2)} / S:
                                  {res.meanByTier.stellar.toFixed(2)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <div class="fbl-micro">
                      {t.stressElapsed(
                        stressResults.reduce((sum, r) => sum + r.elapsedMs, 0),
                        stressTrials,
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
          </details>
        </div>
      )}

      {/* TAB 3: HARVEST DURABILITY TRACKER */}
      {activeTab === 'tracker' && (
        <div class="fbl-panel" role="tabpanel">
          <div class="fbl-card fbl-card-stack">
            <div>
              <h3 class="fbl-section-title">
                <Droplets size={16} class="fbl-icon" aria-hidden="true" />
                <span>{t.trackerAddTitle}</span>
              </h3>
              <p class="fbl-muted" style={{ margin: '0.2rem 0 0' }}>
                {t.trackerIntro}
              </p>
            </div>

            <form
              class="fbl-tracker-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!newBedSpecies || !newBedColorId) return;
                addTrackerBed(newBedSpecies.id, newBedColorId, newBedMax, newBedLabel);
              }}
            >
              <label class="fbl-field">
                <span>{t.trackerSpecies}</span>
                <select
                  class="fbl-select"
                  value={newBedSpeciesId}
                  onChange={(e) => setNewBedSpeciesId((e.target as HTMLSelectElement).value)}
                >
                  {speciesList.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {pickText(sp.name, locale)}
                    </option>
                  ))}
                </select>
              </label>

              <label class="fbl-field">
                <span>{t.trackerColor}</span>
                <select
                  class="fbl-select"
                  value={newBedColorId}
                  onChange={(e) => {
                    const id = (e.target as HTMLSelectElement).value;
                    setNewBedColorId(id);
                    const c = newBedSpecies?.colors.find((col) => col.id === id);
                    setNewBedMax(c?.harvestDurability ?? 5);
                  }}
                >
                  {newBedSpecies?.colors.map((c) => (
                    <option key={c.id} value={c.id}>
                      {pickText(c.name, locale)} ({pickText(TIER_LABELS[c.tier], locale)})
                    </option>
                  ))}
                </select>
              </label>

              <label class="fbl-field">
                <span>{t.trackerMax}</span>
                <input
                  type="number"
                  class="fbl-input"
                  min={1}
                  max={99}
                  value={newBedMax}
                  onInput={(e) => setNewBedMax(Number((e.target as HTMLInputElement).value) || 5)}
                />
              </label>

              <label class="fbl-field">
                <span>{t.trackerLabel}</span>
                <input
                  type="text"
                  class="fbl-input"
                  value={newBedLabel}
                  placeholder={t.trackerLabelPlaceholder}
                  onInput={(e) => setNewBedLabel((e.target as HTMLInputElement).value)}
                />
              </label>

              <button type="submit" class="fbl-btn fbl-btn-primary">
                <Plus size={15} class="fbl-icon" aria-hidden="true" />
                <span>{t.trackerAddBtn}</span>
              </button>
            </form>

            {selectedNewBedColor && !selectedNewBedColor.harvestDurability && (
              <p class="fbl-micro" style={{ margin: 0 }}>
                {t.trackerNoMaxHint}
              </p>
            )}

            {quickAddColors.length > 0 && (
              <div style={{ display: 'grid', gap: '0.35rem' }}>
                <span class="fbl-micro" style={{ fontWeight: 700 }}>
                  {t.trackerQuickTitle} · {pickText(selectedSpecies.name, locale)}
                </span>
                <div class="fbl-chip-strip">
                  {quickAddColors.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      class="fbl-chip-toggle"
                      title={pickText(c.name, locale)}
                      onClick={() =>
                        addTrackerBed(selectedSpecies.id, c.id, c.harvestDurability ?? 5, '')
                      }
                    >
                      <FlowerDot colorId={c.id} hex={c.hex} tier={c.tier} size={17} />
                      <span>{compactColorLabel(c, locale)}</span>
                      <Plus size={12} class="fbl-icon" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {trackerBeds.length === 0 ? (
            <div class="fbl-empty-state">
              <Flower2 size={30} aria-hidden="true" />
              <span>{t.trackerEmpty}</span>
              {selectedSpecies.colors.length > 0 && (
                <button
                  type="button"
                  class="fbl-btn fbl-btn-primary"
                  onClick={() => {
                    const sample =
                      selectedSpecies.colors.find((c) => c.tier === 'stellar') ??
                      selectedSpecies.colors.find((c) => c.tier === 'rare') ??
                      selectedSpecies.colors.find((c) => !c.isBase) ??
                      selectedSpecies.colors[0];
                    if (sample) {
                      addTrackerBed(
                        selectedSpecies.id,
                        sample.id,
                        sample.harvestDurability ?? 5,
                        locale === 'zh-CN' ? '示例花坛' : 'Sample bed',
                      );
                    }
                  }}
                >
                  <Plus size={14} class="fbl-icon" aria-hidden="true" />
                  <span>{t.trackerSampleBtn}</span>
                </button>
              )}
            </div>
          ) : (
            <div class="fbl-tracker-list">
              {trackerBeds.map((bed) => {
                const sp = speciesList.find((s) => s.id === bed.speciesId);
                const col = sp?.colors.find((c) => c.id === bed.colorId);
                const remaining = bed.maxHarvests - bed.harvested;
                const pct = Math.min(100, (bed.harvested / bed.maxHarvests) * 100);
                const isDepleted = remaining <= 0;
                const isCaution = remaining === 1;

                return (
                  <article
                    key={bed.id}
                    class={`fbl-tracker-row${isDepleted ? ' is-depleted' : isCaution ? ' is-caution' : ''}`}
                  >
                    {/* Left: Blossom + Name/Species/Label + Tier */}
                    <div class="fbl-hybrid-target">
                      <FlowerDot colorId={col?.id} hex={col?.hex ?? '#A8E68F'}
                        tier={col?.tier}
                        size={30}
                      />
                      <div class="fbl-hybrid-target-text">
                        <div class="fbl-hybrid-name-line">
                          <h4 class="fbl-hybrid-name">
                            {col ? pickText(col.name, locale) : bed.colorId}
                          </h4>
                          {col && renderTierBadge(col.tier)}
                        </div>
                        <div class="fbl-micro">
                          {sp ? pickText(sp.name, locale) : bed.speciesId}
                          {bed.label ? ` · ${bed.label}` : ''}
                        </div>
                      </div>
                    </div>

                    {/* Center: Slim Progress Bar + Aligned Readout */}
                    <div class="fbl-tracker-progress">
                      <div class="fbl-tracker-readout">
                        <strong>{t.trackerUsed(bed.harvested, bed.maxHarvests)}</strong>
                        <span class="fbl-micro">{t.trackerLeft(remaining)}</span>
                      </div>
                      <div
                        class="fbl-progress-track"
                        role="progressbar"
                        aria-valuenow={bed.harvested}
                        aria-valuemin={0}
                        aria-valuemax={bed.maxHarvests}
                      >
                        <div
                          class={`fbl-progress-fill${isDepleted ? ' is-depleted' : isCaution ? ' is-caution' : ''}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {/* Right: Aligned -1 / +1 / Reset / Remove Button Group */}
                    <div class="fbl-tracker-actions">
                      <button
                        type="button"
                        class="fbl-btn fbl-btn-sm fbl-btn-icon"
                        disabled={bed.harvested === 0}
                        title={t.trackerMinus}
                        aria-label={t.trackerMinus}
                        onClick={() => updateBedHarvest(bed.id, -1)}
                      >
                        <Minus size={14} class="fbl-icon" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        class="fbl-btn fbl-btn-sm fbl-btn-primary"
                        onClick={() => updateBedHarvest(bed.id, 1)}
                      >
                        <Plus size={14} class="fbl-icon" aria-hidden="true" />
                        <span>{t.trackerPlus}</span>
                      </button>
                      <button
                        type="button"
                        class="fbl-btn fbl-btn-sm fbl-btn-icon"
                        title={t.trackerReset}
                        aria-label={t.trackerReset}
                        onClick={() => resetBedHarvest(bed.id)}
                      >
                        <RotateCcw size={14} class="fbl-icon" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        class={`fbl-btn fbl-btn-sm${confirmRemoveId === bed.id ? ' fbl-btn-danger' : ''}`}
                        onClick={() => removeBed(bed.id)}
                      >
                        <Trash2 size={14} class="fbl-icon" aria-hidden="true" />
                        <span>
                          {confirmRemoveId === bed.id ? t.trackerRemoveConfirm : t.trackerRemove}
                        </span>
                      </button>
                    </div>

                    {(isDepleted || isCaution) && (
                      <div class="fbl-tracker-warn-line fbl-alert fbl-alert-warn">
                        <AlertTriangle size={14} class="fbl-alert-icon" aria-hidden="true" />
                        <span>{isDepleted ? t.trackerWarnDone : t.trackerWarnLast}</span>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
