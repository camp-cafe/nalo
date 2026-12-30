import type {
  BiText,
  EvidenceStatus,
  FlowerColorDef,
  FlowerRecipeDef,
  FlowersData,
  FlowerSpeciesDef,
  ItemQuality,
  Locale,
} from '../../data/types';

export type GridCell = string | null;

export const EVIDENCE_LABELS: Record<EvidenceStatus, BiText> = {
  official: { zh: '官方', en: 'Official' },
  verified: { zh: '实机核验', en: 'Verified' },
  consensus: { zh: '社区共识', en: 'Consensus' },
  conflicting: { zh: '存在分歧', en: 'Conflicting' },
  single_source: { zh: '单源待核', en: 'Single Source' },
  beta: { zh: '测试期旧数据', en: 'Beta Data' },
};

export const TIER_LABELS: Record<ItemQuality, BiText> = {
  common: { zh: '普通', en: 'Common' },
  uncommon: { zh: '优良', en: 'Uncommon' },
  rare: { zh: '稀有', en: 'Rare' },
  stellar: { zh: '星耀', en: 'Stellar' },
};

export const TIER_ORDER: Record<ItemQuality, number> = {
  common: 0,
  uncommon: 1,
  rare: 2,
  stellar: 3,
};

const EVIDENCE_PRIORITY: Record<EvidenceStatus, number> = {
  official: 0,
  verified: 1,
  consensus: 2,
  single_source: 3,
  conflicting: 4,
  beta: 5,
};

export type PresetId = 'checker_3x3' | 'alternating_strip' | 'isolated_pair' | 'clear';

export const ORTHOGONAL_DIRS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export const DIAGONAL_DIRS: ReadonlyArray<readonly [number, number]> = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

export function pickText(text: BiText, locale: Locale): string {
  return locale === 'en' ? text.en || text.zh : text.zh || text.en;
}

export function getColorMap(species: FlowerSpeciesDef): Map<string, FlowerColorDef> {
  const map = new Map<string, FlowerColorDef>();
  for (const color of species.colors) {
    map.set(color.id, color);
  }
  return map;
}

export function getGlobalColorMap(data: FlowersData): Map<string, FlowerColorDef> {
  const map = new Map<string, FlowerColorDef>();
  for (const sp of data.species) {
    for (const color of sp.colors) {
      map.set(color.id, color);
    }
  }
  return map;
}

export function makePairKey(idA: string, idB: string): string {
  return idA < idB ? `${idA}::${idB}` : `${idB}::${idA}`;
}

export function buildRecipeByPairMap(species: FlowerSpeciesDef): Map<string, FlowerRecipeDef[]> {
  const map = new Map<string, FlowerRecipeDef[]>();
  for (const recipe of species.recipes) {
    const key = makePairKey(recipe.parentA, recipe.parentB);
    const list = map.get(key);
    if (list) {
      list.push(recipe);
    } else {
      map.set(key, [recipe]);
    }
  }
  return map;
}

export function buildRecipesByResultMap(species: FlowerSpeciesDef): Map<string, FlowerRecipeDef[]> {
  const map = new Map<string, FlowerRecipeDef[]>();
  for (const recipe of species.recipes) {
    const list = map.get(recipe.result);
    if (list) {
      list.push(recipe);
    } else {
      map.set(recipe.result, [recipe]);
    }
  }
  return map;
}

export function isWeakEvidence(ev: EvidenceStatus): boolean {
  return ev === 'conflicting' || ev === 'single_source' || ev === 'beta';
}

export interface EvidenceSummary {
  hasConflicting: boolean;
  hasSingleSource: boolean;
  hasBeta: boolean;
  hasWarning: boolean;
  lowest: EvidenceStatus;
  statuses: EvidenceStatus[];
}

export function summarizeEvidence(evidences: EvidenceStatus[]): EvidenceSummary {
  const unique = Array.from(new Set(evidences));
  let lowest: EvidenceStatus = 'official';
  for (const ev of unique) {
    if (EVIDENCE_PRIORITY[ev] > EVIDENCE_PRIORITY[lowest]) {
      lowest = ev;
    }
  }
  const hasConflicting = unique.includes('conflicting');
  const hasSingleSource = unique.includes('single_source');
  const hasBeta = unique.includes('beta');
  return {
    hasConflicting,
    hasSingleSource,
    hasBeta,
    hasWarning: hasConflicting || hasSingleSource || hasBeta,
    lowest: unique.length > 0 ? lowest : 'consensus',
    statuses: unique.sort((a, b) => EVIDENCE_PRIORITY[a] - EVIDENCE_PRIORITY[b]),
  };
}

export interface BreedingStep {
  recipe: FlowerRecipeDef;
  parentA: FlowerColorDef;
  parentB: FlowerColorDef;
  result: FlowerColorDef;
  depth: number;
  status: 'owned' | 'ready' | 'pending';
}

export interface BreedingPlan {
  target: FlowerColorDef | null;
  alreadyOwned: boolean;
  steps: BreedingStep[];
  missingBaseColors: FlowerColorDef[];
  directRecipes: FlowerRecipeDef[];
  evidenceSummary: EvidenceSummary;
  hasAlternativeRecipes: boolean;
  cycleDetected: boolean;
}

function scoreRecipe(
  recipe: FlowerRecipeDef,
  ownedSet: ReadonlySet<string>,
  colorMap: Map<string, FlowerColorDef>,
): number {
  const aOwned = ownedSet.has(recipe.parentA);
  const bOwned = ownedSet.has(recipe.parentB);
  const aBase = colorMap.get(recipe.parentA)?.isBase ?? false;
  const bBase = colorMap.get(recipe.parentB)?.isBase ?? false;

  // Lower score is better: strongly prefer ready pairs, then reliable evidence, then base parents.
  let score = 0;
  if (aOwned && bOwned) score -= 100;
  else if (aOwned || bOwned) score -= 40;
  if (aBase) score -= 8;
  if (bBase) score -= 8;
  score += EVIDENCE_PRIORITY[recipe.evidence] * 10;
  if (recipe.parentA === recipe.parentB) score += 1;
  return score;
}

/**
 * Recursively traces ancestors back to base/owned colors, deduplicating intermediate steps,
 * returning ordered breeding steps, missing base colors, and evidence warning flags.
 */
export function buildBreedingPlan(
  species: FlowerSpeciesDef,
  targetColorId: string,
  ownedSet: ReadonlySet<string>,
): BreedingPlan {
  const colorMap = getColorMap(species);
  const target = colorMap.get(targetColorId) ?? null;

  if (!target) {
    return {
      target: null,
      alreadyOwned: false,
      steps: [],
      missingBaseColors: [],
      directRecipes: [],
      evidenceSummary: summarizeEvidence([]),
      hasAlternativeRecipes: false,
      cycleDetected: false,
    };
  }

  const byResult = buildRecipesByResultMap(species);
  const directRecipes = [...(byResult.get(targetColorId) ?? [])].sort(
    (a, b) => EVIDENCE_PRIORITY[a.evidence] - EVIDENCE_PRIORITY[b.evidence],
  );
  const alreadyOwned = ownedSet.has(targetColorId);

  if (alreadyOwned || target.isBase || directRecipes.length === 0) {
    return {
      target,
      alreadyOwned,
      steps: [],
      missingBaseColors: !alreadyOwned && target.isBase ? [target] : [],
      directRecipes,
      evidenceSummary: summarizeEvidence(directRecipes.map((r) => r.evidence)),
      hasAlternativeRecipes: directRecipes.length > 1,
      cycleDetected: false,
    };
  }

  const visiting = new Set<string>();
  const resolvedDepth = new Map<string, number>();
  const stepByResult = new Map<string, BreedingStep>();
  const orderedSteps: BreedingStep[] = [];
  const missingBaseMap = new Map<string, FlowerColorDef>();
  let cycleDetected = false;

  const resolve = (colorId: string): number => {
    const color = colorMap.get(colorId);
    if (!color) return 0;

    if (ownedSet.has(colorId)) {
      resolvedDepth.set(colorId, 0);
      return 0;
    }

    if (resolvedDepth.has(colorId)) {
      return resolvedDepth.get(colorId)!;
    }

    const candidates = byResult.get(colorId) ?? [];
    if (color.isBase || candidates.length === 0) {
      if (color.isBase && !ownedSet.has(colorId)) {
        missingBaseMap.set(colorId, color);
      }
      resolvedDepth.set(colorId, 0);
      return 0;
    }

    if (visiting.has(colorId)) {
      cycleDetected = true;
      return 0;
    }

    visiting.add(colorId);

    // Filter out direct self-loops referencing any currently visiting ancestor if alternatives exist
    const nonCyclic = candidates.filter(
      (r) => !visiting.has(r.parentA) && !visiting.has(r.parentB),
    );
    const pool = nonCyclic.length > 0 ? nonCyclic : candidates;
    const chosen = [...pool].sort(
      (a, b) => scoreRecipe(a, ownedSet, colorMap) - scoreRecipe(b, ownedSet, colorMap),
    )[0];

    const parentA = colorMap.get(chosen.parentA);
    const parentB = colorMap.get(chosen.parentB);

    let depthA = 0;
    let depthB = 0;
    if (parentA) depthA = resolve(parentA.id);
    if (parentB && parentB.id !== parentA?.id) {
      depthB = resolve(parentB.id);
    } else {
      depthB = depthA;
    }

    visiting.delete(colorId);

    const depth = Math.max(depthA, depthB) + 1;
    resolvedDepth.set(colorId, depth);

    if (parentA && parentB && !stepByResult.has(color.id)) {
      const status: BreedingStep['status'] = ownedSet.has(color.id)
        ? 'owned'
        : ownedSet.has(parentA.id) && ownedSet.has(parentB.id)
          ? 'ready'
          : 'pending';

      const step: BreedingStep = {
        recipe: chosen,
        parentA,
        parentB,
        result: color,
        depth,
        status,
      };
      stepByResult.set(color.id, step);
      orderedSteps.push(step);
    }

    return depth;
  };

  resolve(targetColorId);

  const sortedSteps = orderedSteps.sort((a, b) => {
    if (a.depth !== b.depth) return a.depth - b.depth;
    return TIER_ORDER[a.result.tier] - TIER_ORDER[b.result.tier];
  });

  const allEvidences: EvidenceStatus[] = [
    ...sortedSteps.map((s) => s.recipe.evidence),
    ...directRecipes.map((r) => r.evidence),
  ];

  return {
    target,
    alreadyOwned: false,
    steps: sortedSteps,
    missingBaseColors: Array.from(missingBaseMap.values()),
    directRecipes,
    evidenceSummary: summarizeEvidence(allEvidences),
    hasAlternativeRecipes: directRecipes.length > 1,
    cycleDetected,
  };
}

export interface ReadyHybridEntry {
  color: FlowerColorDef;
  recipe: FlowerRecipeDef;
  parentA: FlowerColorDef;
  parentB: FlowerColorDef;
  alreadyOwned: boolean;
}

/**
 * Lists all hybrid recipes whose two parents are both currently owned.
 */
export function findReadyHybrids(
  species: FlowerSpeciesDef,
  ownedSet: ReadonlySet<string>,
): ReadyHybridEntry[] {
  const colorMap = getColorMap(species);
  const results: ReadyHybridEntry[] = [];
  const seen = new Set<string>();

  for (const recipe of species.recipes) {
    if (!ownedSet.has(recipe.parentA) || !ownedSet.has(recipe.parentB)) continue;
    const result = colorMap.get(recipe.result);
    const parentA = colorMap.get(recipe.parentA);
    const parentB = colorMap.get(recipe.parentB);
    if (!result || !parentA || !parentB) continue;

    // Deduplicate identical result + unordered parent pair
    const key = `${result.id}::${makePairKey(parentA.id, parentB.id)}`;
    if (seen.has(key)) continue;
    seen.add(key);

    results.push({
      color: result,
      recipe,
      parentA,
      parentB,
      alreadyOwned: ownedSet.has(result.id),
    });
  }

  return results.sort((a, b) => {
    if (a.alreadyOwned !== b.alreadyOwned) return a.alreadyOwned ? 1 : -1;
    if (TIER_ORDER[b.color.tier] !== TIER_ORDER[a.color.tier]) {
      return TIER_ORDER[b.color.tier] - TIER_ORDER[a.color.tier];
    }
    return EVIDENCE_PRIORITY[a.recipe.evidence] - EVIDENCE_PRIORITY[b.recipe.evidence];
  });
}

export function idxOf(row: number, col: number, cols: number): number {
  return row * cols + col;
}

export function coordsOf(index: number, cols: number): [number, number] {
  return [Math.floor(index / cols), index % cols];
}

export interface NeighborCoord {
  row: number;
  col: number;
  color: FlowerColorDef;
}

export interface CandidateOffspring {
  result: FlowerColorDef;
  recipe: FlowerRecipeDef;
  parentA: FlowerColorDef;
  parentB: FlowerColorDef;
  parentCoords: Array<[number, number]>;
  isDiagonalUnconfirmed: boolean;
}

export interface EmptyCellEvaluation {
  row: number;
  col: number;
  index: number;
  orthogonalCandidates: CandidateOffspring[];
  /** Unique colors orthogonally adjacent to this cell (parents may clone themselves) */
  cloneableNeighbors: FlowerColorDef[];
  /** Diagonal-only signals, strictly separated as unconfirmed community notes */
  diagonalUnconfirmed: CandidateOffspring[];
}

export interface OccupiedCellEvaluation {
  row: number;
  col: number;
  index: number;
  color: FlowerColorDef | null;
  isForeignSpecies: boolean;
  orthogonalPartners: Array<{
    row: number;
    col: number;
    color: FlowerColorDef;
    recipes: FlowerRecipeDef[];
  }>;
}

export interface GridEvaluation {
  rows: number;
  cols: number;
  occupiedCount: number;
  foreignColorCount: number;
  /** Orthogonal pairs between two occupied cells that match at least one breeding recipe */
  activePairCount: number;
  /** All orthogonal neighbor pairs between two occupied cells */
  totalAdjacentPairs: number;
  /** Unique candidate result color IDs reachable on at least one empty cell orthogonally */
  reachableResultIds: string[];
  emptyCells: EmptyCellEvaluation[];
  occupiedCells: OccupiedCellEvaluation[];
  /** By flat cell index */
  emptyByIndex: Map<number, EmptyCellEvaluation>;
  occupiedByIndex: Map<number, OccupiedCellEvaluation>;
  /** Community-reported daily cap warning (> 10 active pairs) */
  exceedsDailyCap: boolean;
}

function collectCandidatesFromNeighbors(
  neighbors: Array<{ row: number; col: number; color: FlowerColorDef; isOrthogonal: boolean }>,
  recipeByPair: Map<string, FlowerRecipeDef[]>,
  colorMap: Map<string, FlowerColorDef>,
  mode: 'orthogonal_only' | 'diagonal_only',
): CandidateOffspring[] {
  const map = new Map<string, CandidateOffspring>();

  for (let i = 0; i < neighbors.length; i++) {
    for (let j = i + 1; j < neighbors.length; j++) {
      const a = neighbors[i];
      const b = neighbors[j];

      if (mode === 'orthogonal_only' && (!a.isOrthogonal || !b.isOrthogonal)) {
        continue;
      }
      if (mode === 'diagonal_only' && a.isOrthogonal && b.isOrthogonal) {
        continue;
      }

      const recipes = recipeByPair.get(makePairKey(a.color.id, b.color.id));
      if (!recipes) continue;

      for (const recipe of recipes) {
        const result = colorMap.get(recipe.result);
        const parentA = colorMap.get(recipe.parentA);
        const parentB = colorMap.get(recipe.parentB);
        if (!result || !parentA || !parentB) continue;

        const key = `${result.id}::${recipe.id}`;
        const existing = map.get(key);
        if (existing) {
          const coordKeySet = new Set(existing.parentCoords.map(([r, c]) => `${r},${c}`));
          if (!coordKeySet.has(`${a.row},${a.col}`)) {
            existing.parentCoords.push([a.row, a.col]);
          }
          if (!coordKeySet.has(`${b.row},${b.col}`)) {
            existing.parentCoords.push([b.row, b.col]);
          }
        } else {
          map.set(key, {
            result,
            recipe,
            parentA,
            parentB,
            parentCoords: [
              [a.row, a.col],
              [b.row, b.col],
            ],
            isDiagonalUnconfirmed: mode === 'diagonal_only',
          });
        }
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (TIER_ORDER[b.result.tier] !== TIER_ORDER[a.result.tier]) {
      return TIER_ORDER[b.result.tier] - TIER_ORDER[a.result.tier];
    }
    return EVIDENCE_PRIORITY[a.recipe.evidence] - EVIDENCE_PRIORITY[b.recipe.evidence];
  });
}

/**
 * Evaluates every cell in the garden grid:
 * - Orthogonal (↑↓←→) candidate offspring and cloneable neighbors (NO invented probabilities)
 * - Diagonal-only (↖↗↙↘) weak signals separated as unconfirmed
 * - Active parent pair count and community-reported daily cap (> 10) warning
 */
export function evaluateGrid(
  grid: ReadonlyArray<GridCell>,
  rows: number,
  cols: number,
  species: FlowerSpeciesDef,
): GridEvaluation {
  const colorMap = getColorMap(species);
  const recipeByPair = buildRecipeByPairMap(species);

  const emptyCells: EmptyCellEvaluation[] = [];
  const occupiedCells: OccupiedCellEvaluation[] = [];
  const emptyByIndex = new Map<number, EmptyCellEvaluation>();
  const occupiedByIndex = new Map<number, OccupiedCellEvaluation>();
  const reachableResultSet = new Set<string>();

  let occupiedCount = 0;
  let foreignColorCount = 0;
  let activePairCount = 0;
  let totalAdjacentPairs = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const index = idxOf(r, c, cols);
      const cellId = grid[index] ?? null;

      if (cellId) {
        occupiedCount++;
        const color = colorMap.get(cellId) ?? null;
        if (!color) foreignColorCount++;

        const partners: OccupiedCellEvaluation['orthogonalPartners'] = [];
        for (const [dr, dc] of ORTHOGONAL_DIRS) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
          const nId = grid[idxOf(nr, nc, cols)] ?? null;
          if (!nId) continue;

          // Count each undirected orthogonal edge once (down or right)
          const countEdge = dr > 0 || (dr === 0 && dc > 0);
          if (countEdge) {
            totalAdjacentPairs++;
          }

          const nColor = colorMap.get(nId) ?? null;
          if (color && nColor) {
            const recipes = recipeByPair.get(makePairKey(color.id, nColor.id)) ?? [];
            if (countEdge && recipes.length > 0) {
              activePairCount++;
            }
            partners.push({ row: nr, col: nc, color: nColor, recipes });
          }
        }

        const occ: OccupiedCellEvaluation = {
          row: r,
          col: c,
          index,
          color,
          isForeignSpecies: !color,
          orthogonalPartners: partners,
        };
        occupiedCells.push(occ);
        occupiedByIndex.set(index, occ);
      } else {
        const neighbors: Array<{ row: number; col: number; color: FlowerColorDef; isOrthogonal: boolean }> = [];
        const cloneMap = new Map<string, FlowerColorDef>();

        for (const [dr, dc] of ORTHOGONAL_DIRS) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
          const nId = grid[idxOf(nr, nc, cols)] ?? null;
          if (!nId) continue;
          const nColor = colorMap.get(nId);
          if (!nColor) continue;
          neighbors.push({ row: nr, col: nc, color: nColor, isOrthogonal: true });
          cloneMap.set(nColor.id, nColor);
        }

        for (const [dr, dc] of DIAGONAL_DIRS) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
          const nId = grid[idxOf(nr, nc, cols)] ?? null;
          if (!nId) continue;
          const nColor = colorMap.get(nId);
          if (!nColor) continue;
          neighbors.push({ row: nr, col: nc, color: nColor, isOrthogonal: false });
        }

        const orthogonalCandidates = collectCandidatesFromNeighbors(
          neighbors,
          recipeByPair,
          colorMap,
          'orthogonal_only',
        );
        const diagonalUnconfirmed = collectCandidatesFromNeighbors(
          neighbors,
          recipeByPair,
          colorMap,
          'diagonal_only',
        );

        for (const cand of orthogonalCandidates) {
          reachableResultSet.add(cand.result.id);
        }

        const emptyEval: EmptyCellEvaluation = {
          row: r,
          col: c,
          index,
          orthogonalCandidates,
          cloneableNeighbors: Array.from(cloneMap.values()),
          diagonalUnconfirmed,
        };
        emptyCells.push(emptyEval);
        emptyByIndex.set(index, emptyEval);
      }
    }
  }

  return {
    rows,
    cols,
    occupiedCount,
    foreignColorCount,
    activePairCount,
    totalAdjacentPairs,
    reachableResultIds: Array.from(reachableResultSet),
    emptyCells,
    occupiedCells,
    emptyByIndex,
    occupiedByIndex,
    exceedsDailyCap: activePairCount > 10,
  };
}

export type CommunityModelDef = FlowersData['communityModels'][number];

export interface StressTestResult {
  modelId: CommunityModelDef['id'];
  modelName: BiText;
  trials: number;
  seed: number;
  targetResultId: string | null;
  meanNew: number;
  meanTotal: number;
  meanTarget: number;
  chanceAtLeastOne: number;
  chanceAtLeastOneNew: number;
  meanByTier: Record<ItemQuality, number>;
  elapsedMs: number;
}

/** Fast deterministic seeded PRNG (Mulberry32) */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Lightweight deterministic/seeded Monte Carlo simulation for comparing
 * NON-OFFICIAL community-inferred working models (m1 / m3 / m0).
 * Runs ~600 fast trials well under 30ms.
 */
export function runSimpleStressTest(
  grid: ReadonlyArray<GridCell>,
  rows: number,
  cols: number,
  species: FlowerSpeciesDef,
  model: CommunityModelDef,
  caps: Record<ItemQuality, number>,
  targetResultId: string | null = null,
  trials = 600,
  seed = 20261230,
): StressTestResult {
  const startMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const safeTrials = Math.max(1, Math.min(5000, Math.floor(trials)));
  const colorMap = getColorMap(species);
  const recipeByPair = buildRecipeByPairMap(species);

  const cellCount = rows * cols;
  const occupiedIndices: number[] = [];
  const cellColor = new Map<number, FlowerColorDef>();

  for (let i = 0; i < cellCount; i++) {
    const id = grid[i] ?? null;
    if (!id) continue;
    const color = colorMap.get(id);
    if (!color) continue;
    occupiedIndices.push(i);
    cellColor.set(i, color);
  }

  if (occupiedIndices.length < 2) {
    return {
      modelId: model.id,
      modelName: model.name,
      trials: safeTrials,
      seed,
      targetResultId,
      meanNew: 0,
      meanTotal: 0,
      meanTarget: 0,
      chanceAtLeastOne: 0,
      chanceAtLeastOneNew: 0,
      meanByTier: { common: 0, uncommon: 0, rare: 0, stellar: 0 },
      elapsedMs: 0,
    };
  }

  interface PrecomputedEdge {
    partnerIndex: number;
    recipes: FlowerColorDef[];
    openEmpties: number[];
  }

  const neighborEdges = new Map<number, PrecomputedEdge[]>();
  const emptyList: number[] = [];
  const emptySlot = new Int32Array(cellCount).fill(-1);

  for (let i = 0; i < cellCount; i++) {
    if (!grid[i]) {
      emptySlot[i] = emptyList.length;
      emptyList.push(i);
    }
  }

  const getAdjacentEmptySlots = (cellIdx: number): number[] => {
    const [r, c] = coordsOf(cellIdx, cols);
    const slots: number[] = [];
    for (const [dr, dc] of ORTHOGONAL_DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      const nIdx = idxOf(nr, nc, cols);
      if (emptySlot[nIdx] >= 0) slots.push(emptySlot[nIdx]);
    }
    return slots;
  };

  for (const idx of occupiedIndices) {
    const [r, c] = coordsOf(idx, cols);
    const selfColor = cellColor.get(idx)!;
    const selfEmpties = getAdjacentEmptySlots(idx);
    const edges: PrecomputedEdge[] = [];

    for (const [dr, dc] of ORTHOGONAL_DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      const nIdx = idxOf(nr, nc, cols);
      const partnerColor = cellColor.get(nIdx);
      if (!partnerColor) continue;

      const rawRecipes = recipeByPair.get(makePairKey(selfColor.id, partnerColor.id)) ?? [];
      const resultColors = rawRecipes
        .map((rec) => colorMap.get(rec.result))
        .filter((col): col is FlowerColorDef => Boolean(col));

      if (model.validNeighborsOnly && resultColors.length === 0) continue;

      const partnerEmpties = getAdjacentEmptySlots(nIdx);
      const unionEmpties = Array.from(new Set([...selfEmpties, ...partnerEmpties]));
      edges.push({ partnerIndex: nIdx, recipes: resultColors, openEmpties: unionEmpties });
    }

    if (edges.length > 0) {
      neighborEdges.set(idx, edges);
    }
  }

  const initiators = Array.from(neighborEdges.keys());
  if (initiators.length === 0) {
    return {
      modelId: model.id,
      modelName: model.name,
      trials: safeTrials,
      seed,
      targetResultId,
      meanNew: 0,
      meanTotal: 0,
      meanTarget: 0,
      chanceAtLeastOne: 0,
      chanceAtLeastOneNew: 0,
      meanByTier: { common: 0, uncommon: 0, rare: 0, stellar: 0 },
      elapsedMs: 0,
    };
  }

  const rng = createRng(seed);
  const locked = new Uint8Array(cellCount);
  const usedEmpty = new Uint8Array(emptyList.length);
  const order = [...initiators];

  let sumNew = 0;
  let sumTotal = 0;
  let sumTarget = 0;
  let hitTargetTrials = 0;
  let hitNewTrials = 0;
  const tierTotals: Record<ItemQuality, number> = {
    common: 0,
    uncommon: 0,
    rare: 0,
    stellar: 0,
  };

  for (let t = 0; t < safeTrials; t++) {
    locked.fill(0);
    usedEmpty.fill(0);

    let capCommon = caps.common;
    let capUncommon = caps.uncommon;
    let capRare = caps.rare;
    let capStellar = caps.stellar;

    let trialNew = 0;
    let trialTotal = 0;
    let trialTarget = 0;

    // Fisher-Yates shuffle initiators for fair day order
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = order[i];
      order[i] = order[j];
      order[j] = tmp;
    }

    for (let k = 0; k < order.length; k++) {
      const idx = order[k];
      if (locked[idx]) continue;

      const edges = neighborEdges.get(idx)!;
      // Pick randomly among unlocked candidate neighbors
      const available: PrecomputedEdge[] = [];
      for (let e = 0; e < edges.length; e++) {
        if (!locked[edges[e].partnerIndex]) {
          available.push(edges[e]);
        }
      }
      if (available.length === 0) continue;

      const chosenEdge = available[Math.floor(rng() * available.length)];
      const partnerIdx = chosenEdge.partnerIndex;

      // Collect currently open empty slot(s)
      let openSlot = -1;
      let openCount = 0;
      for (let s = 0; s < chosenEdge.openEmpties.length; s++) {
        const slot = chosenEdge.openEmpties[s];
        if (!usedEmpty[slot]) {
          openCount++;
          if (Math.floor(rng() * openCount) === 0) {
            openSlot = slot;
          }
        }
      }

      const rollTarget = rng();
      if (rollTarget < model.pTarget && openSlot >= 0) {
        const rollNew = rng();
        let spawned: FlowerColorDef | null = null;
        let isNew = false;

        if (chosenEdge.recipes.length > 0 && rollNew < model.qNew) {
          spawned = chosenEdge.recipes[Math.floor(rng() * chosenEdge.recipes.length)];
          isNew = true;
        } else {
          // Clone fallback
          spawned = rng() < 0.5 ? cellColor.get(idx)! : cellColor.get(partnerIdx)!;
        }

        if (spawned) {
          const tier = spawned.tier;
          let allowed = false;
          if (tier === 'common' && capCommon > 0) {
            capCommon--;
            allowed = true;
          } else if (tier === 'uncommon' && capUncommon > 0) {
            capUncommon--;
            allowed = true;
          } else if (tier === 'rare' && capRare > 0) {
            capRare--;
            allowed = true;
          } else if (tier === 'stellar' && capStellar > 0) {
            capStellar--;
            allowed = true;
          }

          if (allowed) {
            usedEmpty[openSlot] = 1;
            trialTotal++;
            tierTotals[tier]++;
            if (isNew) {
              trialNew++;
              if (targetResultId && spawned.id === targetResultId) {
                trialTarget++;
              }
            }
          }
        }

        locked[idx] = 1;
        locked[partnerIdx] = 1;
      } else {
        if (model.lockOnFail === 'both') {
          locked[idx] = 1;
          locked[partnerIdx] = 1;
        } else {
          locked[idx] = 1;
        }
      }
    }

    sumNew += trialNew;
    sumTotal += trialTotal;
    sumTarget += trialTarget;
    if (trialNew >= 1) hitNewTrials++;
    if (targetResultId ? trialTarget >= 1 : trialNew >= 1) {
      hitTargetTrials++;
    }
  }

  const endMs = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return {
    modelId: model.id,
    modelName: model.name,
    trials: safeTrials,
    seed,
    targetResultId,
    meanNew: sumNew / safeTrials,
    meanTotal: sumTotal / safeTrials,
    meanTarget: sumTarget / safeTrials,
    chanceAtLeastOne: hitTargetTrials / safeTrials,
    chanceAtLeastOneNew: hitNewTrials / safeTrials,
    meanByTier: {
      common: tierTotals.common / safeTrials,
      uncommon: tierTotals.uncommon / safeTrials,
      rare: tierTotals.rare / safeTrials,
      stellar: tierTotals.stellar / safeTrials,
    },
    elapsedMs: Math.max(0, endMs - startMs),
  };
}

/**
 * Generates clean, proven starter layouts for the given species and grid size.
 */
export function buildPresetGrid(
  presetId: PresetId,
  rows: number,
  cols: number,
  species: FlowerSpeciesDef,
): GridCell[] {
  const grid: GridCell[] = new Array(rows * cols).fill(null);
  if (presetId === 'clear') return grid;

  const baseColors = species.colors.filter((c) => c.isBase);
  const colorMap = getColorMap(species);

  // Pick a reliable two-parent pair from species recipes (preferring base parents)
  let parentA: string | null = baseColors[0]?.id ?? species.colors[0]?.id ?? null;
  let parentB: string | null = baseColors[1]?.id ?? baseColors[0]?.id ?? species.colors[1]?.id ?? parentA;

  const basePairRecipe = [...species.recipes]
    .filter((rec) => {
      const a = colorMap.get(rec.parentA);
      const b = colorMap.get(rec.parentB);
      return Boolean(a && b && a.isBase && b.isBase);
    })
    .sort((a, b) => EVIDENCE_PRIORITY[a.evidence] - EVIDENCE_PRIORITY[b.evidence])[0];

  if (basePairRecipe) {
    parentA = basePairRecipe.parentA;
    parentB = basePairRecipe.parentB;
  }

  if (!parentA || !parentB) return grid;

  if (presetId === 'checker_3x3') {
    // Classic 3×3 nine-grid ring around an open center:
    //   A B .
    //   B . A
    //   . A B
    // Gives orthogonal parent pairs AND an open center cell surrounded orthogonally by A and B.
    const pattern: ReadonlyArray<readonly [number, number, 'A' | 'B']> = [
      [0, 0, 'A'],
      [0, 1, 'B'],
      [1, 0, 'B'],
      [1, 2, 'A'],
      [2, 1, 'A'],
      [2, 2, 'B'],
    ];

    if (rows < 3 || cols < 3) {
      if (cols >= 2) {
        grid[idxOf(0, 0, cols)] = parentA;
        grid[idxOf(0, 1, cols)] = parentB;
      }
      return grid;
    }

    const rowStride = rows >= 7 ? 4 : 3;
    const colStride = cols >= 7 ? 4 : 3;
    for (let br = 0; br + 2 < rows; br += rowStride) {
      for (let bc = 0; bc + 2 < cols; bc += colStride) {
        for (const [dr, dc, role] of pattern) {
          grid[idxOf(br + dr, bc + dc, cols)] = role === 'A' ? parentA : parentB;
        }
        // On 6×6, keep only diagonal corners to stay uncluttered and readable
        if (rows === 6 && cols === 6 && br === 0 && bc === 3) {
          for (const [dr, dc] of pattern) {
            grid[idxOf(br + dr, bc + dc, cols)] = null;
          }
        }
        if (rows === 6 && cols === 6 && br === 3 && bc === 0) {
          for (const [dr, dc] of pattern) {
            grid[idxOf(br + dr, bc + dc, cols)] = null;
          }
        }
      }
    }
    return grid;
  }

  if (presetId === 'alternating_strip') {
    // Vertical strips of A-B separated by open empty lanes
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (c % 3 === 2) continue; // open breeding lane
        grid[idxOf(r, c, cols)] = (r + c) % 2 === 0 ? parentA : parentB;
      }
    }
    return grid;
  }

  if (presetId === 'isolated_pair') {
    // Clean isolated pairs with guaranteed empty borders around each pair
    const rowStep = 3;
    const colStep = 3;
    let count = 0;
    for (let r = 1; r < rows && count < 8; r += rowStep) {
      for (let c = 0; c + 1 < cols && count < 8; c += colStep) {
        grid[idxOf(r, c, cols)] = parentA;
        grid[idxOf(r, c + 1, cols)] = parentB;
        count++;
      }
    }
    if (count === 0 && cols >= 2) {
      grid[idxOf(0, 0, cols)] = parentA;
      grid[idxOf(0, 1, cols)] = parentB;
    }
    return grid;
  }

  return grid;
}

/**
 * Encodes grid state into a compact shareable URL hash value (without leading `#`).
 * Format: `plot=v1.<speciesId>.<rows>x<cols>.<rleTokens>`
 */
export function encodeGridHash(
  grid: ReadonlyArray<GridCell>,
  rows: number,
  cols: number,
  species: FlowerSpeciesDef,
): string {
  const indexById = new Map<string, number>();
  species.colors.forEach((c, i) => indexById.set(c.id, i + 1)); // 0 is empty

  const tokens: string[] = [];
  let prev = -1;
  let run = 0;

  for (let i = 0; i < rows * cols; i++) {
    const id = grid[i] ?? null;
    const code = id ? indexById.get(id) ?? 0 : 0;
    if (code === prev) {
      run++;
    } else {
      if (prev >= 0) {
        tokens.push(run > 1 ? `${prev}x${run}` : `${prev}`);
      }
      prev = code;
      run = 1;
    }
  }
  if (prev >= 0) {
    tokens.push(run > 1 ? `${prev}x${run}` : `${prev}`);
  }

  return `plot=v1.${encodeURIComponent(species.id)}.${rows}x${cols}.${tokens.join('-')}`;
}

export interface DecodedGrid {
  speciesId: string;
  rows: number;
  cols: number;
  grid: GridCell[];
}

/**
 * Safely decodes a shareable `#plot=...` URL hash. Returns `null` on invalid or tampered input.
 */
export function decodeGridHash(rawHash: string, data: FlowersData): DecodedGrid | null {
  try {
    const cleaned = rawHash.replace(/^#/, '').trim();
    if (!cleaned) return null;

    const params = cleaned.split('&');
    const plotParam = params.find((p) => p.startsWith('plot='));
    const value = plotParam ? plotParam.slice('plot='.length) : cleaned;

    const parts = value.split('.');
    if (parts.length !== 4 || parts[0] !== 'v1') return null;

    const speciesId = decodeURIComponent(parts[1]);
    const species = data.species.find((s) => s.id === speciesId);
    if (!species) return null;

    const sizeMatch = /^(\d{1,2})x(\d{1,2})$/.exec(parts[2]);
    if (!sizeMatch) return null;

    const rows = Number(sizeMatch[1]);
    const cols = Number(sizeMatch[2]);
    if (rows < 2 || rows > 12 || cols < 2 || cols > 12) return null;

    const expectedLen = rows * cols;
    const grid: GridCell[] = [];
    const tokens = parts[3] ? parts[3].split('-') : [];

    for (const token of tokens) {
      const m = /^(\d+)(?:x(\d+))?$/.exec(token);
      if (!m) return null;
      const code = Number(m[1]);
      const run = m[2] ? Number(m[2]) : 1;
      if (run < 1 || run > expectedLen) return null;
      if (code < 0 || code > species.colors.length) return null;

      const cellId = code === 0 ? null : species.colors[code - 1].id;
      for (let i = 0; i < run; i++) {
        grid.push(cellId);
        if (grid.length > expectedLen) return null;
      }
    }

    if (grid.length !== expectedLen) return null;

    return { speciesId, rows, cols, grid };
  } catch {
    return null;
  }
}

export function resizeGrid(
  prevGrid: ReadonlyArray<GridCell>,
  prevRows: number,
  prevCols: number,
  nextRows: number,
  nextCols: number,
): GridCell[] {
  const next: GridCell[] = new Array(nextRows * nextCols).fill(null);
  const copyRows = Math.min(prevRows, nextRows);
  const copyCols = Math.min(prevCols, nextCols);
  for (let r = 0; r < copyRows; r++) {
    for (let c = 0; c < copyCols; c++) {
      next[idxOf(r, c, nextCols)] = prevGrid[idxOf(r, c, prevCols)] ?? null;
    }
  }
  return next;
}
