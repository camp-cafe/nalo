/**
 * Shared TypeScript contracts for nalo.cafe structured data,
 * Wiki components, and interactive Preact tools.
 * Single Source of Truth — keep Data JSON files and UI tools aligned here.
 */

export type Locale = 'zh-CN' | 'en';

export type EvidenceStatus =
  | 'official'     // 官方公告 / 官推 / 官网明确记载
  | 'verified'     // 公测 1.0 客户端或实机多源核验
  | 'consensus'    // 社区广泛实测共识
  | 'conflicting'  // 多源记录存在分歧（需并列说明）
  | 'single_source'// 单一社区来源，待复核
  | 'beta';        // 测试期旧数据，公测可能已变动

export type ItemQuality = 'common' | 'uncommon' | 'rare' | 'stellar';

export interface BiText {
  zh: string;
  en: string;
}

export interface SourceRef {
  label: string;
  url: string;
  kind?: 'official' | 'wiki' | 'guide' | 'community' | 'repo';
  updatedAt?: string;
}

/** Optional media asset reference with explicit attribution / copyright credit. */
export interface MediaRef {
  url: string;
  alt: BiText;
  credit: string;       // e.g. "© miHoYo / HoYoverse · 来源：官方公告 / BWIKI"
  sourceUrl?: string;
}

/* =========================
 * 1. Music Tiles (音乐地砖)
 * ========================= */

export interface MusicTileDef {
  id: 'do' | 're' | 'mi' | 'fa' | 'so' | 'la' | 'ti' | 'do_high';
  index: number;          // 1..8
  solfege: BiText;        // 哆 / Do
  jianpu: string;         // 1..7, 1̇
  pitch: string;          // C4..C5
  frequencyHz: number;    // 261.63 .. 523.25
  colorName: BiText;      // 粉色 / Pink
  hex: string;            // Game-sampled color hex
  textHex: string;        // Accessible foreground text hex on top of `hex`
  buyDough: number;
  sellDough: number;
  betaSellDough?: number;
  size: string;           // "1.0 × 1.0"
  material: BiText;
  type: BiText;
  quality: ItemQuality;
  wikiSlug?: string;
}

export interface MusicTilesData {
  updatedAt: string;
  evidence: EvidenceStatus;
  walkSpeedTilesPerSec: number; // 20 / 3.85 ≈ 5.195
  runSpeedTilesPerSec: number;  // 20 / 2.70 ≈ 7.407
  walkSecondsPer20Tiles: number;
  runSecondsPer20Tiles: number;
  acquisition: {
    beatBoogie: {
      window: BiText;
      jellyCap: number;
      description: BiText;
    };
    magicWheel: {
      npc: BiText;
      description: BiText;
    };
  };
  vignette: {
    name: BiText;
    stars: number;
    maxArea: string;
    requiredIds: MusicTileDef['id'][];
    rewardFootprints: number;
  };
  tiles: MusicTileDef[];
  presets: Array<{
    id: string;
    name: BiText;
    description: BiText;
    bpm: number;
    mode: 'walk' | 'run';
    stepsPerBeat: number;
    /** Sparse sequence: each entry is column index (half-tile allowed) + primary/secondary note ids */
    notes: Array<{
      pos: number;
      primary: MusicTileDef['id'];
      secondary?: MusicTileDef['id'];
    }>;
  }>;
  sources: SourceRef[];
}

/* =========================
 * 2. Flower Breeding (花卉杂交)
 * ========================= */

export type FlowerOrigin = 'hexia' | 'taffeh' | 'islet' | 'seasonal' | 'other';

export interface FlowerColorDef {
  id: string;             // e.g. "lily_white"
  speciesId: string;      // e.g. "lily"
  name: BiText;
  colorLabel: BiText;     // e.g. 白色 / White
  hex: string;            // Representative UI swatch hex
  tier: ItemQuality;      // common (base), uncommon (1st), rare (2nd/3rd), stellar (final)
  isBase: boolean;
  /** Approx harvests before reverting to base color (community reported) */
  harvestDurability?: number;
  hairDyeFamily?: BiText;
}

export interface FlowerRecipeDef {
  id: string;
  speciesId: string;
  parentA: string;        // FlowerColorDef.id
  parentB: string;        // FlowerColorDef.id
  result: string;         // FlowerColorDef.id
  evidence: EvidenceStatus;
  note?: BiText;
}

export interface FlowerSpeciesDef {
  id: string;
  name: BiText;
  origin: FlowerOrigin;
  originLabel: BiText;
  colors: FlowerColorDef[];
  recipes: FlowerRecipeDef[];
}

export interface FlowersData {
  updatedAt: string;
  totalSpecies: number;
  totalColors: number;
  rules: {
    dailyCapNote: BiText;
    adjacencyNote: BiText;
    wateringNote: BiText;
    durabilityNote: BiText;
    hairDyeNote: BiText;
  };
  /** Optional community-inferred stress-test parameters (clearly labeled non-official) */
  communityModels: Array<{
    id: 'm1' | 'm3' | 'm0';
    name: BiText;
    shortDesc: BiText;
    pTarget: number;      // e.g. 0.604
    qNew: number;         // e.g. 0.2971
    lockOnFail: 'both' | 'initiator';
    validNeighborsOnly: boolean;
    defaultCaps: Record<ItemQuality, number>;
    evidence: EvidenceStatus;
  }>;
  species: FlowerSpeciesDef[];
  sources: SourceRef[];
}

/* =========================
 * 3. Events & Reset (活动与重置)
 * ========================= */

export interface GameEventDef {
  id: string;
  title: BiText;
  category: 'season' | 'festival' | 'launch' | 'deadline';
  startIso: string;       // ISO 8601 with +08:00
  endIso: string;         // ISO 8601 with +08:00
  summary: BiText;
  highlights: BiText[];
  hrefZh?: string;
  hrefEn?: string;
  evidence: EvidenceStatus;
}

export interface EventsData {
  updatedAt: string;
  servers: Array<{
    id: 'asia' | 'tw_hk_mo' | 'america' | 'europe';
    label: BiText;
    resetHourUtcOffset: number; // Daily reset 06:00 server time; stored for display
    utcOffsetHours: number;
    note: BiText;
  }>;
  events: GameEventDef[];
  sources: SourceRef[];
}

/* =========================
 * 4. Vignettes (小栖地)
 * ========================= */

export interface VignetteDef {
  id: string;
  name: BiText;
  stars: 1 | 2 | 3;
  maxSize: string;
  checklist: BiText;
  layoutRule: BiText;
  footprints: number;
  creature?: BiText;
  unlock?: BiText;
  evidence: EvidenceStatus;
}

export interface VignettesData {
  updatedAt: string;
  totalCount: number;
  totalFootprints: number;
  skillLevels: Array<{
    level: number;
    unlocks: BiText;
    reward: BiText;
  }>;
  featured: VignetteDef[];
  sources: SourceRef[];
}

/* =========================
 * 5. Neighbors Summary (友邻速查)
 * ========================= */

export interface NeighborSummary {
  id: string;
  name: BiText;
  slug: string;
  galaxy: 'bazaar' | 'planet' | 'hexia' | 'taffeh' | 'norvan' | 'pashah';
  galaxyLabel: BiText;
  role: BiText;
  isLimited?: boolean;
  seasonNote?: BiText;
  specialty?: BiText;
  houseUnlock?: BiText;
}

export interface NeighborsData {
  updatedAt: string;
  neighbors: NeighborSummary[];
  sources: SourceRef[];
}
