import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  AlertTriangle,
  Copy,
  Eraser,
  Image as ImageIcon,
  Link2,
  Pause,
  Play,
  Repeat,
  Redo2,
  Square,
  Trash2,
  Undo2,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-preact';
import type { Locale, MusicTileDef, MusicTilesData } from '../../data/types';
import {
  MAX_SONG_LENGTH,
  MAX_TEMPO_MULT,
  MIN_SONG_LENGTH,
  MIN_TEMPO_MULT,
  MusicTileSynth,
  copyTextSafely,
  decodeSongFromHash,
  encodeSongToHash,
  formatStepPos,
  normalizeNotes,
  readSongTokenFromUrl,
  snapHalf,
  type SerializedSong,
  type SongNote,
  type TileId,
} from './music-tile-audio';
import './music-tile-composer.css';

interface MusicTileComposerProps {
  data: MusicTilesData;
  locale: Locale;
}

type TrackRow = 'primary' | 'secondary';
type BrushId = TileId | 'eraser';

interface ComposerState {
  title: string;
  notes: SongNote[];
  length: number;
  mode: 'walk' | 'run';
  tempoMultiplier: number;
  dualTrack: boolean;
  halfStep: boolean;
  activePresetId: string | null;
  hasUserEdits: boolean;
}

interface HistorySnapshot {
  notes: SongNote[];
  length: number;
  dualTrack: boolean;
  halfStep: boolean;
  title: string;
  activePresetId: string | null;
  hasUserEdits: boolean;
}

interface ToastMessage {
  id: number;
  text: string;
  undoable?: boolean;
}

const STORAGE_KEY = 'nalo_music_tiles_v1';
const MAX_HISTORY = 40;
const LENGTH_OPTIONS = [16, 32, 48, 64, 96] as const;

function tText(bi: { zh: string; en: string }, locale: Locale): string {
  return locale === 'en' ? bi.en : bi.zh;
}

function getStrings(locale: Locale) {
  if (locale === 'en') {
    return {
      titleLabel: 'Melody title',
      titlePlaceholder: 'Untitled melody',
      presets: 'Presets',
      confirmReplace: 'Replace your current edits with',
      confirmLoad: 'Load',
      cancel: 'Cancel',
      undo: 'Undo',
      redo: 'Redo',
      clear: 'Clear',
      clearedToast: 'Canvas cleared.',
      paletteLabel: 'Music Tile Palette (1–8)',
      eraser: 'Eraser',
      selectedTilePrefix: 'Selected',
      play: 'Play',
      pause: 'Pause',
      stop: 'Stop',
      loop: 'Loop',
      speedWalk: 'Walk',
      speedRun: 'Run',
      per20: '/ 20 tiles',
      tempoLabel: 'Tempo',
      resetSpeed: '1.0× In-game',
      trackMode: 'Layout',
      singleRow: 'Single Row',
      dualColumn: 'Dual Column',
      seamTip:
        'Stand on the seam between two columns while walking straight to trigger both notes together (chords / half-steps).',
      spacing: 'Spacing',
      wholeTile: '1.0 Tile',
      halfTile: '0.5 Tile',
      halfHiddenNote:
        'This melody contains half-tile (0.5) notes. Switch to 0.5 spacing to view or edit them.',
      overlapWarn: (n: number) =>
        `${n} physical overlap warning${n > 1 ? 's' : ''}: each tile is 1.0 × 1.0 wide, so two notes 0.5 apart on the same row overlap. Move one to the second column or adjust spacing.`,
      overlapBadgeTitle:
        'Physical overlap: each tile is 1.0 × 1.0 wide. Placing two tiles 0.5 apart on the same row will collide in-game.',
      lengthLabel: 'Length',
      addSteps: '+8',
      volume: 'Volume',
      mute: 'Mute',
      unmute: 'Unmute',
      primaryRow: 'Primary',
      secondaryRow: 'Seam 2',
      stepHint: 'Click any beat marker to jump',
      summaryNotes: 'Notes',
      summaryChords: 'Chords',
      summaryDuration: 'Duration',
      summaryRate: 'Speed',
      tilesPerSec: 'tiles/s',
      secShort: 's',
      shortcutsTitle: 'Keyboard shortcuts',
      shortcuts: [
        { keys: '1–8', label: 'Place & preview' },
        { keys: '0 / E', label: 'Eraser' },
        { keys: 'Space', label: 'Play / Pause' },
        { keys: '← →', label: 'Move cursor' },
        { keys: '↑ ↓', label: 'Switch row' },
        { keys: 'Del', label: 'Erase cell' },
        { keys: 'Ctrl+Z / Y', label: 'Undo / Redo' },
        { keys: 'Esc', label: 'Stop' },
      ],
      shoppingTitle: 'Tile Shopping List',
      totalTiles: 'Total tiles',
      totalBuy: 'Est. buy cost',
      doughUnit: 'Dough',
      sellRef: 'Sell ref',
      acquisitionTitle: 'Where to get tiles',
      exportPng: 'Export Blueprint PNG',
      exportText: 'Copy Text Layout',
      exportLink: 'Copy Share Link',
      toastHashLoaded: 'Loaded melody from share link.',
      toastHashInvalid: 'Share link was invalid or incomplete. Loaded your draft instead.',
      toastPngOk: 'Blueprint PNG exported.',
      toastPngFail: 'Could not generate PNG in this browser.',
      toastTextOk: 'Text layout copied to clipboard.',
      toastLinkOk: 'Share link copied to clipboard.',
      toastCopyFail: 'Clipboard access failed. Please copy manually.',
      emptyHint: 'Click a cell or press 1–8 to place notes.',
      presetLoaded: (name: string) => `Loaded preset: ${name}`,
      autoExpanded: (len: number) => `Expanded length to ${len} tiles to fit all notes.`,
      bpHeaderMeta: (mode: string, mult: string, dur: string) =>
        `${mode} · ${mult}× · ~${dur}s`,
      bpFooterBrand: 'nalo.cafe · Petit Planet Music Tile Blueprint',
      bpColLegend: 'Top: Primary row · Bottom: Secondary seam row (dual column)',
      bpSingleLegend: 'Single row straight-walk layout',
      bpOverlapNote: 'Dashed amber border = 0.5 spacing overlap on the same row',
      textHeader: 'Petit Planet Music Tile Blueprint',
      textStep: 'Tile',
      textPrimary: 'Primary',
      textSecondary: 'Seam 2',
      textEmpty: '(no notes placed yet)',
    };
  }
  return {
    titleLabel: '曲谱名称',
    titlePlaceholder: '未命名旋律',
    presets: '预设旋律',
    confirmReplace: '是否用以下预设替换当前编曲：',
    confirmLoad: '确认载入',
    cancel: '取消',
    undo: '撤销',
    redo: '重做',
    clear: '清空',
    clearedToast: '已清空画布。',
    paletteLabel: '音乐地砖调色盘（快捷键 1–8）',
    eraser: '橡皮擦',
    selectedTilePrefix: '当前画笔',
    play: '播放',
    pause: '暂停',
    stop: '停止',
    loop: '循环',
    speedWalk: '步行',
    speedRun: '奔跑',
    per20: '/ 20 格',
    tempoLabel: '速度倍率',
    resetSpeed: '1.0× 实机原速',
    trackMode: '铺设方式',
    singleRow: '单列直行',
    dualColumn: '双列拼缝',
    seamTip:
      '小贴士：沿两列地砖之间的接缝直行，可同时踩响左右两个音符（轻松拼出和弦与连音）。',
    spacing: '步进间距',
    wholeTile: '1.0 整砖',
    halfTile: '0.5 半砖',
    halfHiddenNote: '当前曲谱包含半砖（0.5）音符，切换至「0.5 半砖」间距即可查看与编辑。',
    overlapWarn: (n: number) =>
      `检测到 ${n} 处物理重叠提醒：单块地砖占地为 1.0 × 1.0，同一行间隔 0.5 格在游戏里会互相重叠，建议移到第二列或改为 1.0 整砖间隔。`,
    overlapBadgeTitle:
      '物理重叠提醒：每块地砖尺寸为 1.0 × 1.0，同一行间隔 0.5 格会碰撞重叠。',
    lengthLabel: '长度',
    addSteps: '+8 格',
    volume: '音量',
    mute: '静音',
    unmute: '取消静音',
    primaryRow: '主列',
    secondaryRow: '副列',
    stepHint: '点击上方刻尺可跳转播放位置',
    summaryNotes: '音符数',
    summaryChords: '双音和弦',
    summaryDuration: '预计时长',
    summaryRate: '移动速度',
    tilesPerSec: '格/秒',
    secShort: '秒',
    shortcutsTitle: '快捷键',
    shortcuts: [
      { keys: '1–8', label: '放音并试听' },
      { keys: '0 / E', label: '橡皮擦' },
      { keys: 'Space', label: '播放/暂停' },
      { keys: '← →', label: '移动光标' },
      { keys: '↑ ↓', label: '切换行列' },
      { keys: 'Del', label: '擦除当前格' },
      { keys: 'Ctrl+Z / Y', label: '撤销/重做' },
      { keys: 'Esc', label: '停止归零' },
    ],
    shoppingTitle: '地砖采购清单',
    totalTiles: '总计地砖',
    totalBuy: '预计购入花费',
    doughUnit: '碎钱',
    sellRef: '回收参考',
    acquisitionTitle: '获取方式提醒',
    exportPng: '导出蓝图 PNG',
    exportText: '复制文字布局',
    exportLink: '复制分享链接',
    toastHashLoaded: '已从分享链接载入曲谱。',
    toastHashInvalid: '分享链接格式异常或已损坏，已恢复本地草稿。',
    toastPngOk: '蓝图 PNG 已生成并下载。',
    toastPngFail: '当前浏览器无法生成 PNG 图片。',
    toastTextOk: '文字布局已复制到剪贴板。',
    toastLinkOk: '分享链接已复制到剪贴板。',
    toastCopyFail: '复制失败，请手动复制地址栏链接。',
    emptyHint: '点击格子或按键盘 1–8 即可放置音符。',
    presetLoaded: (name: string) => `已载入预设：${name}`,
    autoExpanded: (len: number) => `已自动扩展至 ${len} 格以容纳全部音符。`,
    bpHeaderMeta: (mode: string, mult: string, dur: string) =>
      `${mode} · ${mult}× · 约 ${dur} 秒`,
    bpFooterBrand: 'nalo.cafe · 星布谷地 音乐地砖蓝图',
    bpColLegend: '上行：主列 · 下行：副列（双列接缝同踩和弦）',
    bpSingleLegend: '单列直行布局',
    bpOverlapNote: '虚线琥珀色框 = 同行 0.5 间距物理重叠提醒',
    textHeader: '星布谷地 · 音乐地砖摆法蓝图',
    textStep: '位置',
    textPrimary: '主列',
    textSecondary: '副列',
    textEmpty: '（暂未放置音符）',
  };
}

function chooseLengthForNotes(notes: SongNote[], preferred = 16): number {
  const maxPos = notes.reduce((acc, n) => Math.max(acc, n.pos), -1);
  const needed = Math.ceil(maxPos + 1);
  const target = Math.max(preferred, needed);
  for (const opt of LENGTH_OPTIONS) {
    if (opt >= target) return opt;
  }
  return MAX_SONG_LENGTH;
}

function computePresetTempoMult(
  data: MusicTilesData,
  mode: 'walk' | 'run',
  bpm: number,
  stepsPerBeat: number
): number {
  const baseSpeed = mode === 'run' ? data.runSpeedTilesPerSec : data.walkSpeedTilesPerSec;
  if (!Number.isFinite(bpm) || bpm <= 0 || !Number.isFinite(baseSpeed) || baseSpeed <= 0) {
    return 1.0;
  }
  // Treat bpm / 60 * stepsPerBeat as approximate steps per second in 1.0-tile units
  const safeSpb = stepsPerBeat > 0 ? stepsPerBeat : 1;
  const presetTilesPerSec = (bpm / 60) * safeSpb;
  const mult = presetTilesPerSec / baseSpeed;
  // Keep close to comfortable playable range; clamp safely
  return Math.round(Math.max(MIN_TEMPO_MULT, Math.min(MAX_TEMPO_MULT, mult)) * 20) / 20;
}

function buildStateFromPreset(
  data: MusicTilesData,
  preset: MusicTilesData['presets'][number],
  locale: Locale
): ComposerState {
  const notes = normalizeNotes(
    preset.notes.map((n) => ({
      pos: n.pos,
      primary: n.primary,
      ...(n.secondary ? { secondary: n.secondary } : {}),
    })),
    MAX_SONG_LENGTH
  );
  const hasHalf = notes.some((n) => !Number.isInteger(snapHalf(n.pos)));
  const hasDual = notes.some((n) => Boolean(n.secondary));
  const length = chooseLengthForNotes(notes, 16);
  const tempoMultiplier = computePresetTempoMult(data, preset.mode, preset.bpm, preset.stepsPerBeat);
  return {
    title: tText(preset.name, locale),
    notes,
    length,
    mode: preset.mode,
    tempoMultiplier,
    dualTrack: hasDual,
    halfStep: hasHalf,
    activePresetId: preset.id,
    hasUserEdits: false,
  };
}

function loadDraftFromStorage(): SerializedSong | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return decodeSongFromHash(raw);
  } catch {
    return null;
  }
}

function saveDraftToStorage(song: SerializedSong): void {
  if (typeof window === 'undefined') return;
  try {
    const encoded = encodeSongToHash(song);
    if (encoded) {
      window.localStorage.setItem(STORAGE_KEY, encoded);
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export default function MusicTileComposer({ data, locale }: MusicTileComposerProps) {
  const s = useMemo(() => getStrings(locale), [locale]);

  const tileById = useMemo(() => {
    const map = new Map<TileId, MusicTileDef>();
    for (const tile of data.tiles) {
      map.set(tile.id, tile);
    }
    return map;
  }, [data.tiles]);

  const tileByIndex = useMemo(() => {
    const map = new Map<number, MusicTileDef>();
    for (const tile of data.tiles) {
      map.set(tile.index, tile);
    }
    return map;
  }, [data.tiles]);

  // Initial safe state (SSR matches first client render; hash/localStorage hydrate in useEffect)
  const initialComposerState = useMemo<ComposerState>(() => {
    if (data.presets.length > 0) {
      return buildStateFromPreset(data, data.presets[0], locale);
    }
    return {
      title: '',
      notes: [],
      length: 16,
      mode: 'walk',
      tempoMultiplier: 1.0,
      dualTrack: false,
      halfStep: false,
      activePresetId: null,
      hasUserEdits: false,
    };
  }, [data, locale]);

  const [state, setState] = useState<ComposerState>(initialComposerState);
  const [brush, setBrush] = useState<BrushId>(data.tiles[0]?.id ?? 'do');
  const [cursorPos, setCursorPos] = useState<number>(0);
  const [cursorRow, setCursorRow] = useState<TrackRow>('primary');
  const [isPlaying, setIsPlaying] = useState(false);
  const [loop, setLoop] = useState(true);
  const [playheadPos, setPlayheadPos] = useState<number>(0);
  const [activeNoteKey, setActiveNoteKey] = useState<string | null>(null);
  const [volume, setVolume] = useState<number>(0.65);
  const [muted, setMuted] = useState<boolean>(false);
  const [pendingPresetId, setPendingPresetId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const [past, setPast] = useState<HistorySnapshot[]>([]);
  const [future, setFuture] = useState<HistorySnapshot[]>([]);

  const synthRef = useRef<MusicTileSynth | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);
  const playheadRef = useRef<number>(0);
  const stateRef = useRef<ComposerState>(state);
  const loopRef = useRef<boolean>(loop);
  const scrollWrapRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);

  stateRef.current = state;
  loopRef.current = loop;

  // Lazy synth init + cleanup
  useEffect(() => {
    const synth = new MusicTileSynth();
    synth.setVolume(volume);
    synth.setMuted(muted);
    synthRef.current = synth;
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
      if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current);
      synth.dispose();
      synthRef.current = null;
    };
  }, []);

  const showToast = useCallback((text: string, undoable = false) => {
    if (typeof window === 'undefined') return;
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, undoable });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, undoable ? 5000 : 3200);
  }, []);

  // Hydrate from URL hash first, then localStorage draft
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const token = readSongTokenFromUrl();
    if (token) {
      const decoded = decodeSongFromHash(token);
      if (decoded) {
        setState({
          title: decoded.title ?? '',
          notes: decoded.notes,
          length: chooseLengthForNotes(decoded.notes, decoded.length),
          mode: decoded.mode,
          tempoMultiplier: decoded.tempoMultiplier,
          dualTrack: decoded.dualTrack,
          halfStep: decoded.halfStep,
          activePresetId: null,
          hasUserEdits: true,
        });
        showToast(s.toastHashLoaded);
        setHydrated(true);
        return;
      }
      showToast(s.toastHashInvalid);
    }

    const draft = loadDraftFromStorage();
    if (draft) {
      setState({
        title: draft.title ?? '',
        notes: draft.notes,
        length: chooseLengthForNotes(draft.notes, draft.length),
        mode: draft.mode,
        tempoMultiplier: draft.tempoMultiplier,
        dualTrack: draft.dualTrack,
        halfStep: draft.halfStep,
        activePresetId: null,
        hasUserEdits: draft.notes.length > 0,
      });
    }
    setHydrated(true);
  }, []);

  // Debounced autosave to localStorage
  useEffect(() => {
    if (!hydrated || typeof window === 'undefined') return;
    if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      saveDraftToStorage({
        version: 1,
        title: state.title,
        mode: state.mode,
        tempoMultiplier: state.tempoMultiplier,
        dualTrack: state.dualTrack,
        halfStep: state.halfStep,
        length: state.length,
        notes: state.notes,
      });
    }, 300);
  }, [hydrated, state]);

  // Derived map: snapped position key -> SongNote
  const noteMap = useMemo(() => {
    const map = new Map<number, SongNote>();
    for (const note of state.notes) {
      map.set(Math.round(note.pos * 2), note);
    }
    return map;
  }, [state.notes]);

  // Step list for the active grid spacing
  const stepPositions = useMemo(() => {
    const inc = state.halfStep ? 0.5 : 1.0;
    const count = Math.round(state.length / inc);
    const out: number[] = [];
    for (let i = 0; i < count; i++) {
      out.push(snapHalf(i * inc));
    }
    return out;
  }, [state.length, state.halfStep]);

  // Hidden half-tile note detection (when user toggled back to 1.0 spacing)
  const hasHiddenHalfNotes = useMemo(() => {
    if (state.halfStep) return false;
    return state.notes.some((n) => !Number.isInteger(snapHalf(n.pos)));
  }, [state.halfStep, state.notes]);

  // Physical 1.0 × 1.0 overlap check per row independently
  const overlaps = useMemo(() => {
    const primaryKeys = new Set<number>();
    const secondaryKeys = new Set<number>();
    const pPositions: number[] = [];
    const sPositions: number[] = [];

    for (const n of state.notes) {
      if (n.primary) pPositions.push(Math.round(n.pos * 2));
      if (n.secondary) sPositions.push(Math.round(n.pos * 2));
    }

    pPositions.sort((a, b) => a - b);
    sPositions.sort((a, b) => a - b);

    for (let i = 1; i < pPositions.length; i++) {
      if (pPositions[i] - pPositions[i - 1] < 2) {
        primaryKeys.add(pPositions[i - 1]);
        primaryKeys.add(pPositions[i]);
      }
    }
    for (let i = 1; i < sPositions.length; i++) {
      if (sPositions[i] - sPositions[i - 1] < 2) {
        secondaryKeys.add(sPositions[i - 1]);
        secondaryKeys.add(sPositions[i]);
      }
    }

    return {
      primaryKeys,
      secondaryKeys,
      count: primaryKeys.size + secondaryKeys.size,
    };
  }, [state.notes]);

  // Shopping list & stats
  const summary = useMemo(() => {
    const counts: Record<TileId, number> = {
      do: 0,
      re: 0,
      mi: 0,
      fa: 0,
      so: 0,
      la: 0,
      ti: 0,
      do_high: 0,
    };
    let chordCount = 0;
    for (const n of state.notes) {
      if (n.primary) counts[n.primary] = (counts[n.primary] ?? 0) + 1;
      if (n.secondary) counts[n.secondary] = (counts[n.secondary] ?? 0) + 1;
      if (n.primary && n.secondary) chordCount += 1;
    }
    let totalTiles = 0;
    let totalBuy = 0;
    let totalSell = 0;
    for (const tile of data.tiles) {
      const c = counts[tile.id] ?? 0;
      totalTiles += c;
      totalBuy += c * tile.buyDough;
      totalSell += c * tile.sellDough;
    }
    return {
      counts,
      totalTiles,
      totalBuy,
      totalSell,
      chordCount,
    };
  }, [state.notes, data.tiles]);

  const baseSpeed = state.mode === 'run' ? data.runSpeedTilesPerSec : data.walkSpeedTilesPerSec;
  const effectiveSpeed = baseSpeed * state.tempoMultiplier;
  const totalDurationSec = effectiveSpeed > 0 ? state.length / effectiveSpeed : 0;
  const approxBpm = Math.round(effectiveSpeed * 60);

  // History helper
  const makeSnapshot = (st: ComposerState): HistorySnapshot => ({
    notes: st.notes.map((n) => ({ ...n })),
    length: st.length,
    dualTrack: st.dualTrack,
    halfStep: st.halfStep,
    title: st.title,
    activePresetId: st.activePresetId,
    hasUserEdits: st.hasUserEdits,
  });

  const commitChange = useCallback((updater: (prev: ComposerState) => ComposerState) => {
    setState((prev) => {
      const next = updater(prev);
      setPast((h) => [...h.slice(-(MAX_HISTORY - 1)), makeSnapshot(prev)]);
      setFuture([]);
      return next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setPast((prevPast) => {
      if (prevPast.length === 0) return prevPast;
      const snapshot = prevPast[prevPast.length - 1];
      setFuture((prevFuture) => [makeSnapshot(stateRef.current), ...prevFuture.slice(0, MAX_HISTORY - 1)]);
      setState((curr) => ({
        ...curr,
        ...snapshot,
      }));
      return prevPast.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;
      const snapshot = prevFuture[0];
      setPast((prevPast) => [...prevPast.slice(-(MAX_HISTORY - 1)), makeSnapshot(stateRef.current)]);
      setState((curr) => ({
        ...curr,
        ...snapshot,
      }));
      return prevFuture.slice(1);
    });
  }, []);

  // Preview a tile sound
  const previewTile = useCallback((id: TileId) => {
    const def = tileById.get(id);
    if (!def) return;
    synthRef.current?.unlock();
    synthRef.current?.playNote(def.frequencyHz, 0.95);
  }, [tileById]);

  // Trigger all notes at a given snapped position
  const triggerAtPos = useCallback(
    (pos: number, notes: SongNote[], dualTrack: boolean) => {
      const key = Math.round(pos * 2);
      const found = notes.find((n) => Math.round(n.pos * 2) === key);
      if (!found) return;
      const freqs: number[] = [];
      if (found.primary) {
        const def = tileById.get(found.primary);
        if (def) freqs.push(def.frequencyHz);
      }
      if (dualTrack && found.secondary) {
        const def = tileById.get(found.secondary);
        if (def) freqs.push(def.frequencyHz);
      }
      if (freqs.length > 0) {
        synthRef.current?.playChord(freqs);
        setActiveNoteKey(`${key}`);
        if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current);
        pulseTimerRef.current = window.setTimeout(() => setActiveNoteKey(null), 160);
      }
    },
    [tileById]
  );

  // Place / toggle / erase a note at (pos, row)
  const applyBrushAt = useCallback(
    (pos: number, row: TrackRow, chosenBrush: BrushId, toggleSame = true) => {
      const snapped = snapHalf(pos);
      const posKey = Math.round(snapped * 2);
      setCursorPos(snapped);
      setCursorRow(row);

      if (chosenBrush === 'eraser') {
        commitChange((prev) => {
          const nextNotes: SongNote[] = [];
          let changed = false;
          for (const n of prev.notes) {
            if (Math.round(n.pos * 2) === posKey) {
              const updated: SongNote = { ...n };
              if (row === 'primary' && updated.primary) {
                delete updated.primary;
                changed = true;
              } else if (row === 'secondary' && updated.secondary) {
                delete updated.secondary;
                changed = true;
              }
              if (updated.primary || updated.secondary) {
                nextNotes.push(updated);
              }
            } else {
              nextNotes.push(n);
            }
          }
          if (!changed) return prev;
          return { ...prev, notes: nextNotes, hasUserEdits: true, activePresetId: null };
        });
        return;
      }

      previewTile(chosenBrush);
      commitChange((prev) => {
        const exists = prev.notes.find((n) => Math.round(n.pos * 2) === posKey);
        const others = prev.notes.filter((n) => Math.round(n.pos * 2) !== posKey);
        const updated: SongNote = exists ? { ...exists } : { pos: snapped };

        if (row === 'primary') {
          if (toggleSame && updated.primary === chosenBrush) {
            delete updated.primary;
          } else {
            updated.primary = chosenBrush;
          }
        } else {
          if (toggleSame && updated.secondary === chosenBrush) {
            delete updated.secondary;
          } else {
            updated.secondary = chosenBrush;
          }
        }

        const nextNotes = updated.primary || updated.secondary ? [...others, updated] : others;
        return {
          ...prev,
          notes: normalizeNotes(nextNotes, prev.length),
          hasUserEdits: true,
          activePresetId: null,
        };
      });
    },
    [commitChange, previewTile]
  );

  // Playback engine (smooth requestAnimationFrame loop)
  const stopPlayback = useCallback((resetPosition = false) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setIsPlaying(false);
    setActiveNoteKey(null);
    if (resetPosition) {
      playheadRef.current = 0;
      setPlayheadPos(0);
    }
  }, []);

  const startPlayback = useCallback(() => {
    synthRef.current?.unlock();
    const st = stateRef.current;
    let startPos = playheadRef.current;
    if (startPos >= st.length - 0.05) {
      startPos = 0;
      playheadRef.current = 0;
      setPlayheadPos(0);
    }

    // Trigger note exactly at starting position
    const snappedStart = Math.round(startPos * 2) / 2;
    if (Math.abs(startPos - snappedStart) < 0.06) {
      triggerAtPos(snappedStart, st.notes, st.dualTrack);
    }

    setIsPlaying(true);
    lastFrameRef.current = performance.now();

    const tick = (now: number) => {
      const curr = stateRef.current;
      const dtSec = Math.min(0.1, Math.max(0, (now - lastFrameRef.current) / 1000));
      lastFrameRef.current = now;

      const speedBase = curr.mode === 'run' ? data.runSpeedTilesPerSec : data.walkSpeedTilesPerSec;
      const tilesPerSec = speedBase * curr.tempoMultiplier;
      const prevPos = playheadRef.current;
      let nextPos = prevPos + dtSec * tilesPerSec;

      // Trigger all notes whose pos is in (prevPos, nextPos]
      for (const note of curr.notes) {
        if (note.pos > prevPos && note.pos <= nextPos) {
          triggerAtPos(note.pos, curr.notes, curr.dualTrack);
        }
      }

      if (nextPos >= curr.length) {
        if (loopRef.current) {
          const wrapped = nextPos % curr.length;
          // Trigger notes from [0, wrapped]
          for (const note of curr.notes) {
            if (note.pos >= 0 && note.pos <= wrapped) {
              triggerAtPos(note.pos, curr.notes, curr.dualTrack);
            }
          }
          nextPos = wrapped;
          if (scrollWrapRef.current) {
            scrollWrapRef.current.scrollLeft = 0;
          }
        } else {
          playheadRef.current = curr.length;
          setPlayheadPos(curr.length);
          setIsPlaying(false);
          rafRef.current = null;
          return;
        }
      }

      playheadRef.current = nextPos;
      setPlayheadPos(nextPos);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [data.runSpeedTilesPerSec, data.walkSpeedTilesPerSec, triggerAtPos]);

  const togglePlayback = useCallback(() => {
    if (isPlaying) {
      stopPlayback(false);
    } else {
      startPlayback();
    }
  }, [isPlaying, startPlayback, stopPlayback]);

  // Keep playhead gently in view during playback
  const cellWidthPx = state.halfStep ? 42 : 48;
  useEffect(() => {
    if (!isPlaying || !scrollWrapRef.current) return;
    const container = scrollWrapRef.current;
    const pxPerTile = state.halfStep ? cellWidthPx * 2 : cellWidthPx;
    const playheadX = playheadPos * pxPerTile;
    const viewLeft = container.scrollLeft;
    const viewRight = viewLeft + container.clientWidth - 96;
    if (playheadX > viewRight || playheadX < viewLeft) {
      container.scrollLeft = Math.max(0, playheadX - container.clientWidth * 0.25);
    }
  }, [isPlaying, playheadPos, state.halfStep, cellWidthPx]);

  // Jump playhead to a specific step
  const handleJumpTo = useCallback(
    (pos: number) => {
      const snapped = snapHalf(Math.max(0, Math.min(state.length - 0.5, pos)));
      playheadRef.current = snapped;
      setPlayheadPos(snapped);
      setCursorPos(snapped);
    },
    [state.length]
  );

  // Preset loading with gentle inline confirm if unsaved edits exist
  const applyPreset = useCallback(
    (preset: MusicTilesData['presets'][number]) => {
      stopPlayback(true);
      const next = buildStateFromPreset(data, preset, locale);
      commitChange(() => next);
      setCursorPos(0);
      setCursorRow('primary');
      setPendingPresetId(null);
      showToast(s.presetLoaded(tText(preset.name, locale)));
    },
    [commitChange, data, locale, s, showToast, stopPlayback]
  );

  const handlePresetClick = useCallback(
    (preset: MusicTilesData['presets'][number]) => {
      if (state.hasUserEdits && state.notes.length > 0 && state.activePresetId !== preset.id) {
        setPendingPresetId(preset.id);
        return;
      }
      applyPreset(preset);
    },
    [applyPreset, state.activePresetId, state.hasUserEdits, state.notes.length]
  );

  // Clear canvas (with immediate Undo toast)
  const handleClear = useCallback(() => {
    stopPlayback(true);
    if (state.notes.length === 0) return;
    commitChange((prev) => ({
      ...prev,
      notes: [],
      hasUserEdits: true,
      activePresetId: null,
    }));
    showToast(s.clearedToast, true);
  }, [commitChange, s.clearedToast, showToast, state.notes.length, stopPlayback]);

  // Volume & Mute handlers
  const handleVolumeChange = useCallback((nextVol: number) => {
    setVolume(nextVol);
    synthRef.current?.setVolume(nextVol);
    if (nextVol > 0 && muted) {
      setMuted(false);
      synthRef.current?.setMuted(false);
    }
  }, [muted]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      synthRef.current?.setMuted(next);
      return next;
    });
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key;
      const lower = key.toLowerCase();

      // Undo / Redo
      if ((e.ctrlKey || e.metaKey) && lower === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && lower === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (key === ' ') {
        e.preventDefault();
        togglePlayback();
        return;
      }
      if (key === 'Escape') {
        e.preventDefault();
        stopPlayback(true);
        setPendingPresetId(null);
        return;
      }
      if (key === 'ArrowRight') {
        e.preventDefault();
        const inc = stateRef.current.halfStep ? 0.5 : 1.0;
        setCursorPos((p) => snapHalf(Math.min(stateRef.current.length - inc, p + inc)));
        return;
      }
      if (key === 'ArrowLeft') {
        e.preventDefault();
        const inc = stateRef.current.halfStep ? 0.5 : 1.0;
        setCursorPos((p) => snapHalf(Math.max(0, p - inc)));
        return;
      }
      if (key === 'ArrowUp' || key === 'ArrowDown') {
        if (!stateRef.current.dualTrack) return;
        e.preventDefault();
        setCursorRow((r) => (r === 'primary' ? 'secondary' : 'primary'));
        return;
      }
      if (key === 'Delete' || key === 'Backspace') {
        e.preventDefault();
        applyBrushAt(cursorPos, cursorRow, 'eraser', false);
        return;
      }
      if (key === '0' || lower === 'e') {
        e.preventDefault();
        setBrush('eraser');
        return;
      }
      if (/^[1-8]$/.test(key)) {
        const idx = Number(key);
        const def = tileByIndex.get(idx);
        if (def) {
          e.preventDefault();
          setBrush(def.id);
          applyBrushAt(cursorPos, cursorRow, def.id, false);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [applyBrushAt, cursorPos, cursorRow, handleRedo, handleUndo, stopPlayback, tileByIndex, togglePlayback]);

  // Length change
  const handleLengthChange = useCallback(
    (nextLen: number) => {
      const clamped = Math.max(MIN_SONG_LENGTH, Math.min(MAX_SONG_LENGTH, nextLen));
      commitChange((prev) => ({
        ...prev,
        length: clamped,
        notes: normalizeNotes(prev.notes, clamped),
        hasUserEdits: true,
      }));
      if (cursorPos >= clamped) {
        setCursorPos(clamped - 1);
      }
      if (playheadRef.current >= clamped) {
        playheadRef.current = 0;
        setPlayheadPos(0);
      }
    },
    [commitChange, cursorPos]
  );

  // Copy Share Link
  const handleCopyShareLink = useCallback(async () => {
    const token = encodeSongToHash({
      version: 1,
      title: state.title,
      mode: state.mode,
      tempoMultiplier: state.tempoMultiplier,
      dualTrack: state.dualTrack,
      halfStep: state.halfStep,
      length: state.length,
      notes: state.notes,
    });
    if (!token || typeof window === 'undefined') {
      showToast(s.toastCopyFail);
      return;
    }
    const url = `${window.location.origin}${window.location.pathname}#song=${token}`;
    try {
      window.history.replaceState(null, '', `#song=${token}`);
    } catch {
      // Ignore history restriction
    }
    const ok = await copyTextSafely(url);
    showToast(ok ? s.toastLinkOk : s.toastCopyFail);
  }, [s.toastCopyFail, s.toastLinkOk, showToast, state]);

  // Copy Text Layout
  const handleCopyTextLayout = useCallback(async () => {
    const modeLabel = state.mode === 'run' ? s.speedRun : s.speedWalk;
    const lines: string[] = [
      `=== ${s.textHeader} ===`,
      state.title ? `${s.titleLabel}: ${state.title}` : '',
      `${s.bpHeaderMeta(modeLabel, state.tempoMultiplier.toFixed(2), totalDurationSec.toFixed(2))} | ${state.length} tiles`,
      '',
    ].filter((line, i) => i !== 1 || line !== '');

    if (state.notes.length === 0) {
      lines.push(s.textEmpty);
    } else {
      for (const n of state.notes) {
        const pTile = n.primary ? tileById.get(n.primary) : undefined;
        const secTile = n.secondary ? tileById.get(n.secondary) : undefined;
        const pStr = pTile ? `${pTile.jianpu} ${tText(pTile.solfege, locale)} (${pTile.pitch})` : '—';
        if (state.dualTrack) {
          const sStr = secTile
            ? `${secTile.jianpu} ${tText(secTile.solfege, locale)} (${secTile.pitch})`
            : '—';
          lines.push(
            `${s.textStep} ${formatStepPos(n.pos).padStart(4, ' ')} | ${s.textPrimary}: ${pStr} | ${s.textSecondary}: ${sStr}`
          );
        } else {
          lines.push(`${s.textStep} ${formatStepPos(n.pos).padStart(4, ' ')} | ${pStr}`);
        }
      }
    }

    lines.push('');
    lines.push(`${s.shoppingTitle}:`);
    for (const tile of data.tiles) {
      const c = summary.counts[tile.id] ?? 0;
      if (c > 0) {
        lines.push(`- ${tile.jianpu} ${tText(tile.solfege, locale)} (${tText(tile.colorName, locale)}) × ${c} = ${c * tile.buyDough} ${s.doughUnit}`);
      }
    }
    lines.push(`${s.totalTiles}: ${summary.totalTiles} | ${s.totalBuy}: ${summary.totalBuy} ${s.doughUnit}`);
    lines.push('');
    lines.push('nalo.cafe/tools/music-tiles/');

    const ok = await copyTextSafely(lines.join('\n'));
    showToast(ok ? s.toastTextOk : s.toastCopyFail);
  }, [
    data.tiles,
    locale,
    s,
    showToast,
    state,
    summary,
    tileById,
    totalDurationSec,
  ]);

  // Export crisp 2× Retina Blueprint PNG completely offline
  const handleExportPng = useCallback(() => {
    if (typeof document === 'undefined') return;
    try {
      const scale = 2;
      const slotsPerRow = 16;
      const inc = state.halfStep ? 0.5 : 1.0;
      const totalSlots = Math.round(state.length / inc);
      const numBands = Math.max(1, Math.ceil(totalSlots / slotsPerRow));

      const padX = 36;
      const cellW = 54;
      const cellGap = 6;
      const cellH = 58;
      const labelColW = state.dualTrack ? 68 : 54;
      const rulerH = 24;
      const trackGap = 8;
      const bandBodyH = state.dualTrack ? cellH * 2 + trackGap : cellH;
      const bandH = rulerH + bandBodyH + 26;

      const contentW = labelColW + slotsPerRow * cellW + (slotsPerRow - 1) * cellGap;
      const canvasW = padX * 2 + contentW;
      const headerH = 98;
      const footerH = 104;
      const canvasH = headerH + numBands * bandH + footerH;

      const canvas = document.createElement('canvas');
      canvas.width = canvasW * scale;
      canvas.height = canvasH * scale;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        showToast(s.toastPngFail);
        return;
      }
      ctx.scale(scale, scale);

      const fontSans = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif';

      // Cozy cream background
      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(0, 0, canvasW, canvasH);

      // Outer subtle border
      ctx.strokeStyle = 'rgba(90, 62, 54, 0.18)';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, 10, 10, canvasW - 20, canvasH - 20, 16);
      ctx.stroke();

      // Header
      ctx.fillStyle = '#4A3730';
      ctx.font = `700 22px ${fontSans}`;
      ctx.textBaseline = 'top';
      ctx.fillText(state.title.trim() || s.titlePlaceholder, padX, 28);

      const modeLabel = state.mode === 'run' ? s.speedRun : s.speedWalk;
      ctx.fillStyle = '#765F55';
      ctx.font = `500 13px ${fontSans}`;
      ctx.fillText(
        `${s.bpHeaderMeta(modeLabel, state.tempoMultiplier.toFixed(2), totalDurationSec.toFixed(2))} · ${state.length} ${locale === 'en' ? 'tiles' : '格'} · ${state.halfStep ? s.halfTile : s.wholeTile}`,
        padX,
        60
      );

      // Legend badge on right
      ctx.textAlign = 'right';
      ctx.fillStyle = '#C9762E';
      ctx.font = `600 12px ${fontSans}`;
      ctx.fillText(state.dualTrack ? s.bpColLegend : s.bpSingleLegend, canvasW - padX, 34);
      if (overlaps.count > 0) {
        ctx.fillStyle = '#B45309';
        ctx.fillText(s.bpOverlapNote, canvasW - padX, 58);
      }
      ctx.textAlign = 'left';

      // Divider
      ctx.strokeStyle = 'rgba(90, 62, 54, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX, headerH - 12);
      ctx.lineTo(canvasW - padX, headerH - 12);
      ctx.stroke();

      // Render bands
      for (let b = 0; b < numBands; b++) {
        const yBand = headerH + b * bandH;
        const startSlot = b * slotsPerRow;
        const endSlot = Math.min(totalSlots, startSlot + slotsPerRow);

        // Row labels
        ctx.fillStyle = '#765F55';
        ctx.font = `600 12px ${fontSans}`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(s.primaryRow, padX + labelColW - 12, yBand + rulerH + cellH / 2);
        if (state.dualTrack) {
          ctx.fillText(s.secondaryRow, padX + labelColW - 12, yBand + rulerH + cellH + trackGap + cellH / 2);
        }

        // Slots
        for (let slot = startSlot; slot < endSlot; slot++) {
          const colIdx = slot - startSlot;
          const pos = snapHalf(slot * inc);
          const posKey = Math.round(pos * 2);
          const x = padX + labelColW + colIdx * (cellW + cellGap);

          // Step label
          const isBarStart = Math.floor(pos) % 4 === 0 && Number.isInteger(pos);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.fillStyle = isBarStart ? '#4A3730' : '#8C766C';
          ctx.font = `${isBarStart ? 700 : 500} 11px ${fontSans}`;
          ctx.fillText(formatStepPos(pos), x + cellW / 2, yBand + rulerH - 5);

          const note = noteMap.get(posKey);
          const rows: TrackRow[] = state.dualTrack ? ['primary', 'secondary'] : ['primary'];
          rows.forEach((row, rIdx) => {
            const y = yBand + rulerH + rIdx * (cellH + trackGap);
            const tileId = row === 'primary' ? note?.primary : note?.secondary;
            const tile = tileId ? tileById.get(tileId) : undefined;
            const isOverlap =
              row === 'primary' ? overlaps.primaryKeys.has(posKey) : overlaps.secondaryKeys.has(posKey);

            if (tile) {
              ctx.fillStyle = tile.hex;
              drawRoundedRect(ctx, x, y, cellW, cellH, 10);
              ctx.fill();

              ctx.strokeStyle = isOverlap ? '#D97706' : 'rgba(90, 62, 54, 0.25)';
              ctx.lineWidth = isOverlap ? 2.5 : 1.25;
              if (isOverlap) ctx.setLineDash([4, 3]);
              drawRoundedRect(ctx, x, y, cellW, cellH, 10);
              ctx.stroke();
              ctx.setLineDash([]);

              ctx.fillStyle = tile.textHex;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.font = `700 20px ${fontSans}`;
              ctx.fillText(tile.jianpu, x + cellW / 2, y + 22);
              ctx.font = `600 10px ${fontSans}`;
              ctx.fillText(`${tText(tile.solfege, locale)} · ${tile.pitch}`, x + cellW / 2, y + 44);
            } else {
              ctx.fillStyle = '#F5EDE0';
              drawRoundedRect(ctx, x, y, cellW, cellH, 10);
              ctx.fill();
              ctx.strokeStyle = 'rgba(90, 62, 54, 0.12)';
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          });
        }
      }

      // Footer divider
      const footerY = headerH + numBands * bandH + 6;
      ctx.strokeStyle = 'rgba(90, 62, 54, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX, footerY);
      ctx.lineTo(canvasW - padX, footerY);
      ctx.stroke();

      // Shopping list chips
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      let chipX = padX;
      const chipY = footerY + 28;
      for (const tile of data.tiles) {
        const c = summary.counts[tile.id] ?? 0;
        const label = `${tile.jianpu} ${tText(tile.solfege, locale)} ×${c}`;
        ctx.font = `600 12px ${fontSans}`;
        const chipW = Math.max(76, ctx.measureText(label).width + 32);

        ctx.fillStyle = c > 0 ? '#FBE9C8' : '#F3ECE2';
        drawRoundedRect(ctx, chipX, chipY - 14, chipW, 28, 14);
        ctx.fill();

        // Color dot
        ctx.fillStyle = tile.hex;
        ctx.beginPath();
        ctx.arc(chipX + 14, chipY, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(90, 62, 54, 0.25)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = c > 0 ? '#4A3730' : '#9B8980';
        ctx.fillText(label, chipX + 26, chipY + 1);
        chipX += chipW + 8;
      }

      // Summary line
      ctx.fillStyle = '#4A3730';
      ctx.font = `700 13px ${fontSans}`;
      ctx.fillText(
        `${s.totalTiles}: ${summary.totalTiles}   |   ${s.totalBuy}: ${summary.totalBuy} ${s.doughUnit}`,
        padX,
        footerY + 74
      );

      // Brand watermark
      ctx.textAlign = 'right';
      ctx.fillStyle = '#8C766C';
      ctx.font = `600 12px ${fontSans}`;
      ctx.fillText(s.bpFooterBrand, canvasW - padX, footerY + 74);

      const safeSlug = (state.title || 'blueprint')
        .toLowerCase()
        .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 32) || 'blueprint';

      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `nalo-music-${safeSlug}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast(s.toastPngOk);
    } catch {
      showToast(s.toastPngFail);
    }
  }, [
    data.tiles,
    locale,
    noteMap,
    overlaps,
    s,
    showToast,
    state,
    summary,
    tileById,
    totalDurationSec,
  ]);

  const activeBrushTile = brush !== 'eraser' ? tileById.get(brush) : undefined;
  const pendingPreset = pendingPresetId ? data.presets.find((p) => p.id === pendingPresetId) : undefined;
  const pxPerTile = state.halfStep ? cellWidthPx * 2 : cellWidthPx;
  const playheadOffsetPx = playheadPos * pxPerTile;

  return (
    <div class="mtc-root not-content" role="region" aria-label={s.paletteLabel}>
      {/* Top Row: Title, Presets & History */}
      <div class="mtc-card mtc-top-bar">
        <div class="mtc-title-group">
          <label class="mtc-sr-only" for="mtc-song-title">
            {s.titleLabel}
          </label>
          <input
            id="mtc-song-title"
            class="mtc-title-input"
            type="text"
            maxLength={40}
            value={state.title}
            placeholder={s.titlePlaceholder}
            onInput={(e) => {
              const val = (e.currentTarget as HTMLInputElement).value;
              setState((prev) => ({ ...prev, title: val, hasUserEdits: true }));
            }}
          />
          <div class="mtc-history-actions">
            <button
              type="button"
              class="mtc-btn mtc-btn-ghost"
              disabled={past.length === 0}
              onClick={handleUndo}
              title={`${s.undo} (Ctrl+Z)`}
            >
              <Undo2 size={15} aria-hidden="true" />
              <span>{s.undo}</span>
            </button>
            <button
              type="button"
              class="mtc-btn mtc-btn-ghost"
              disabled={future.length === 0}
              onClick={handleRedo}
              title={`${s.redo} (Ctrl+Y)`}
            >
              <Redo2 size={15} aria-hidden="true" />
              <span>{s.redo}</span>
            </button>
            <button
              type="button"
              class="mtc-btn mtc-btn-danger-ghost"
              disabled={state.notes.length === 0}
              onClick={handleClear}
            >
              <Trash2 size={15} aria-hidden="true" />
              <span>{s.clear}</span>
            </button>
          </div>
        </div>

        {data.presets.length > 0 && (
          <div class="mtc-presets-row">
            <span class="mtc-meta-label">{s.presets}:</span>
            <div class="mtc-preset-pills">
              {data.presets.map((preset) => {
                const isActive = state.activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    class={`mtc-pill ${isActive ? 'is-active' : ''}`}
                    onClick={() => handlePresetClick(preset)}
                    title={tText(preset.description, locale)}
                  >
                    {tText(preset.name, locale)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {pendingPreset && (
          <div class="mtc-inline-confirm" role="alert">
            <span>
              {s.confirmReplace} <strong>{tText(pendingPreset.name, locale)}</strong>?
            </span>
            <div class="mtc-confirm-btns">
              <button
                type="button"
                class="mtc-btn mtc-btn-primary"
                onClick={() => applyPreset(pendingPreset)}
              >
                {s.confirmLoad}
              </button>
              <button
                type="button"
                class="mtc-btn mtc-btn-ghost"
                onClick={() => setPendingPresetId(null)}
              >
                {s.cancel}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Music Tile Palette */}
      <div class="mtc-card mtc-palette-card">
        <div class="mtc-palette-header">
          <span class="mtc-meta-label">{s.paletteLabel}</span>
          {activeBrushTile ? (
            <span class="mtc-brush-info">
              {s.selectedTilePrefix}: <strong>{tText(activeBrushTile.solfege, locale)}</strong> ·{' '}
              {tText(activeBrushTile.colorName, locale)} · {activeBrushTile.buyDough} {s.doughUnit} ·{' '}
              {activeBrushTile.size}
            </span>
          ) : (
            <span class="mtc-brush-info">
              {s.selectedTilePrefix}: <strong>{s.eraser}</strong>
            </span>
          )}
        </div>

        <div class="mtc-palette-grid">
          {data.tiles.map((tile) => {
            const active = brush === tile.id;
            return (
              <button
                key={tile.id}
                type="button"
                class={`mtc-swatch ${active ? 'is-selected' : ''}`}
                style={{
                  backgroundColor: tile.hex,
                  color: tile.textHex,
                }}
                aria-pressed={active}
                onClick={() => {
                  setBrush(tile.id);
                  previewTile(tile.id);
                }}
                title={`${tile.index}. ${tText(tile.solfege, locale)} (${tile.pitch}) · ${tText(tile.colorName, locale)} · ${tile.buyDough} ${s.doughUnit}`}
              >
                <span class="mtc-swatch-key">{tile.index}</span>
                <span class="mtc-swatch-jianpu">{tile.jianpu}</span>
                <span class="mtc-swatch-solfege">{tText(tile.solfege, locale)}</span>
                <span class="mtc-swatch-pitch">{tile.pitch}</span>
              </button>
            );
          })}

          <button
            type="button"
            class={`mtc-swatch mtc-swatch-eraser ${brush === 'eraser' ? 'is-selected' : ''}`}
            aria-pressed={brush === 'eraser'}
            onClick={() => setBrush('eraser')}
            title={`${s.eraser} (0 / E)`}
          >
            <span class="mtc-swatch-key">0</span>
            <span class="mtc-swatch-jianpu" aria-hidden="true">
              <Eraser size={19} />
            </span>
            <span class="mtc-swatch-solfege">{s.eraser}</span>
            <span class="mtc-swatch-pitch">E</span>
          </button>
        </div>
      </div>

      {/* Transport & Mode Controls */}
      <div class="mtc-card mtc-controls-card">
        <div class="mtc-control-group">
          <button
            type="button"
            class={`mtc-btn mtc-btn-play ${isPlaying ? 'is-playing' : ''}`}
            onClick={togglePlayback}
          >
            {isPlaying ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            <span>{isPlaying ? s.pause : s.play}</span>
          </button>
          <button
            type="button"
            class="mtc-btn mtc-btn-ghost"
            onClick={() => stopPlayback(true)}
            title={`${s.stop} (Esc)`}
          >
            <Square size={14} aria-hidden="true" />
            <span>{s.stop}</span>
          </button>
          <button
            type="button"
            class={`mtc-btn mtc-btn-toggle ${loop ? 'is-on' : ''}`}
            aria-pressed={loop}
            onClick={() => setLoop((v) => !v)}
          >
            <Repeat size={14} aria-hidden="true" />
            <span>{s.loop}</span>
          </button>
        </div>

        {/* Speed Mode: Walk vs Run */}
        <div class="mtc-control-group">
          <div class="mtc-segmented" role="group" aria-label={s.summaryRate}>
            <button
              type="button"
              class={`mtc-seg-btn ${state.mode === 'walk' ? 'is-active' : ''}`}
              aria-pressed={state.mode === 'walk'}
              onClick={() => setState((prev) => ({ ...prev, mode: 'walk' }))}
            >
              {s.speedWalk} ({data.walkSecondsPer20Tiles}s)
            </button>
            <button
              type="button"
              class={`mtc-seg-btn ${state.mode === 'run' ? 'is-active' : ''}`}
              aria-pressed={state.mode === 'run'}
              onClick={() => setState((prev) => ({ ...prev, mode: 'run' }))}
            >
              {s.speedRun} ({data.runSecondsPer20Tiles}s)
            </button>
          </div>

          <div class="mtc-tempo-wrap">
            <label for="mtc-tempo-range" class="mtc-mini-label">
              {s.tempoLabel}: <strong>{state.tempoMultiplier.toFixed(2)}×</strong> (~{approxBpm} BPM)
            </label>
            <input
              id="mtc-tempo-range"
              type="range"
              min={MIN_TEMPO_MULT}
              max={MAX_TEMPO_MULT}
              step={0.05}
              value={state.tempoMultiplier}
              onInput={(e) => {
                const v = parseFloat((e.currentTarget as HTMLInputElement).value);
                if (Number.isFinite(v)) {
                  setState((prev) => ({ ...prev, tempoMultiplier: v }));
                }
              }}
            />
            {Math.abs(state.tempoMultiplier - 1.0) > 0.01 && (
              <button
                type="button"
                class="mtc-link-btn"
                onClick={() => setState((prev) => ({ ...prev, tempoMultiplier: 1.0 }))}
              >
                {s.resetSpeed}
              </button>
            )}
          </div>
        </div>

        {/* Layout & Spacing */}
        <div class="mtc-control-group">
          <div class="mtc-segmented" role="group" aria-label={s.trackMode}>
            <button
              type="button"
              class={`mtc-seg-btn ${!state.dualTrack ? 'is-active' : ''}`}
              aria-pressed={!state.dualTrack}
              onClick={() => {
                commitChange((prev) => ({ ...prev, dualTrack: false }));
                setCursorRow('primary');
              }}
            >
              {s.singleRow}
            </button>
            <button
              type="button"
              class={`mtc-seg-btn ${state.dualTrack ? 'is-active' : ''}`}
              aria-pressed={state.dualTrack}
              onClick={() => commitChange((prev) => ({ ...prev, dualTrack: true }))}
            >
              {s.dualColumn}
            </button>
          </div>

          <div class="mtc-segmented" role="group" aria-label={s.spacing}>
            <button
              type="button"
              class={`mtc-seg-btn ${!state.halfStep ? 'is-active' : ''}`}
              aria-pressed={!state.halfStep}
              onClick={() => {
                commitChange((prev) => ({ ...prev, halfStep: false }));
                setCursorPos((p) => Math.floor(p));
              }}
            >
              {s.wholeTile}
            </button>
            <button
              type="button"
              class={`mtc-seg-btn ${state.halfStep ? 'is-active' : ''}`}
              aria-pressed={state.halfStep}
              onClick={() => commitChange((prev) => ({ ...prev, halfStep: true }))}
            >
              {s.halfTile}
            </button>
          </div>
        </div>

        {/* Length & Volume */}
        <div class="mtc-control-group">
          <div class="mtc-length-wrap">
            <label for="mtc-length-select" class="mtc-mini-label">
              {s.lengthLabel}
            </label>
            <select
              id="mtc-length-select"
              class="mtc-select"
              value={state.length}
              onChange={(e) => {
                const v = parseInt((e.currentTarget as HTMLSelectElement).value, 10);
                if (Number.isFinite(v)) handleLengthChange(v);
              }}
            >
              {LENGTH_OPTIONS.map((len) => (
                <option key={len} value={len}>
                  {len} {locale === 'en' ? 'tiles' : '格'}
                </option>
              ))}
            </select>
            {state.length < MAX_SONG_LENGTH && (
              <button
                type="button"
                class="mtc-btn mtc-btn-ghost mtc-btn-compact"
                onClick={() => handleLengthChange(Math.min(MAX_SONG_LENGTH, state.length + 8))}
              >
                {s.addSteps}
              </button>
            )}
          </div>

          <div class="mtc-vol-wrap">
            <button
              type="button"
              class="mtc-btn mtc-btn-ghost mtc-btn-compact"
              onClick={handleToggleMute}
              aria-label={muted ? s.unmute : s.mute}
              title={muted ? s.unmute : s.mute}
            >
              {muted || volume === 0 ? (
                <VolumeX size={16} aria-hidden="true" />
              ) : volume < 0.45 ? (
                <Volume1 size={16} aria-hidden="true" />
              ) : (
                <Volume2 size={16} aria-hidden="true" />
              )}
            </button>
            <input
              type="range"
              class="mtc-vol-slider"
              aria-label={s.volume}
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onInput={(e) => {
                const v = parseFloat((e.currentTarget as HTMLInputElement).value);
                if (Number.isFinite(v)) handleVolumeChange(v);
              }}
            />
          </div>
        </div>
      </div>

      {/* Friendly Seam Tip & Warnings */}
      {state.dualTrack && <div class="mtc-tip-banner">{s.seamTip}</div>}

      {hasHiddenHalfNotes && (
        <div class="mtc-warn-banner" role="status">
          <span>{s.halfHiddenNote}</span>
          <button
            type="button"
            class="mtc-btn mtc-btn-ghost mtc-btn-compact"
            onClick={() => commitChange((prev) => ({ ...prev, halfStep: true }))}
          >
            {s.halfTile}
          </button>
        </div>
      )}

      {overlaps.count > 0 && (
        <div class="mtc-warn-banner" role="alert">
          <span class="mtc-inline-icon">
            <AlertTriangle size={16} aria-hidden="true" />
            <span>{s.overlapWarn(overlaps.count)}</span>
          </span>
        </div>
      )}

      {/* Timeline Grid */}
      <div class="mtc-card mtc-timeline-card">
        <div class="mtc-timeline-meta">
          <div class="mtc-stat-pills">
            <span class="mtc-stat">
              {s.summaryNotes}: <strong>{summary.totalTiles}</strong>
            </span>
            {state.dualTrack && (
              <span class="mtc-stat">
                {s.summaryChords}: <strong>{summary.chordCount}</strong>
              </span>
            )}
            <span class="mtc-stat">
              {s.summaryDuration}: <strong>{totalDurationSec.toFixed(2)}{s.secShort}</strong>
            </span>
            <span class="mtc-stat">
              {s.summaryRate}: <strong>{effectiveSpeed.toFixed(2)} {s.tilesPerSec}</strong>
            </span>
          </div>
          <span class="mtc-meta-hint">{s.stepHint}</span>
        </div>

        <div class="mtc-grid-shell">
          {/* Sticky Row Labels */}
          <div class="mtc-row-labels" aria-hidden="true">
            <div class="mtc-ruler-corner" />
            <div class={`mtc-row-label ${cursorRow === 'primary' ? 'is-cursor' : ''}`}>
              {s.primaryRow}
            </div>
            {state.dualTrack && (
              <div class={`mtc-row-label ${cursorRow === 'secondary' ? 'is-cursor' : ''}`}>
                {s.secondaryRow}
              </div>
            )}
          </div>

          {/* Scrollable Track Area */}
          <div class="mtc-scroll-area" ref={scrollWrapRef}>
            <div
              class="mtc-track-inner"
              style={{
                width: `${stepPositions.length * cellWidthPx}px`,
              }}
            >
              {/* Playhead Line */}
              <div
                class={`mtc-playhead ${isPlaying ? 'is-running' : ''}`}
                style={{ transform: `translateX(${playheadOffsetPx}px)` }}
                aria-hidden="true"
              />

              {/* Ruler */}
              <div class="mtc-ruler-row">
                {stepPositions.map((pos) => {
                  const isMajor = Number.isInteger(pos) && pos % 4 === 0;
                  const isHalf = !Number.isInteger(pos);
                  return (
                    <button
                      key={`r-${pos}`}
                      type="button"
                      class={`mtc-ruler-cell ${isMajor ? 'is-major' : ''} ${isHalf ? 'is-half' : ''}`}
                      style={{ width: `${cellWidthPx}px` }}
                      onClick={() => handleJumpTo(pos)}
                      title={`${s.textStep} ${formatStepPos(pos)}`}
                    >
                      {formatStepPos(pos)}
                    </button>
                  );
                })}
              </div>

              {/* Primary Row */}
              <div class="mtc-lane-row" role="row">
                {stepPositions.map((pos) => {
                  const posKey = Math.round(pos * 2);
                  const note = noteMap.get(posKey);
                  const tile = note?.primary ? tileById.get(note.primary) : undefined;
                  const isCursor = cursorRow === 'primary' && Math.round(cursorPos * 2) === posKey;
                  const isOverlap = overlaps.primaryKeys.has(posKey);
                  const isActivePulse = activeNoteKey === `${posKey}`;
                  const isMajor = Number.isInteger(pos) && pos % 4 === 0;
                  return (
                    <button
                      key={`p-${posKey}`}
                      type="button"
                      class={`mtc-cell ${tile ? 'has-tile' : ''} ${isCursor ? 'is-cursor' : ''} ${isOverlap ? 'is-overlap' : ''} ${isActivePulse && tile ? 'is-hit' : ''} ${isMajor ? 'is-major-left' : ''}`}
                      style={{
                        width: `${cellWidthPx}px`,
                        ...(tile ? { backgroundColor: tile.hex, color: tile.textHex } : {}),
                      }}
                      onClick={() => applyBrushAt(pos, 'primary', brush, true)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        applyBrushAt(pos, 'primary', 'eraser', false);
                      }}
                      aria-label={`${s.primaryRow} ${formatStepPos(pos)}${tile ? ` ${tText(tile.solfege, locale)}` : ''}`}
                      title={
                        isOverlap
                          ? s.overlapBadgeTitle
                          : tile
                            ? `${tText(tile.solfege, locale)} (${tile.pitch}) · ${formatStepPos(pos)}`
                            : `${s.primaryRow} ${formatStepPos(pos)}`
                      }
                    >
                      {tile ? (
                        <>
                          <span class="mtc-cell-jianpu">{tile.jianpu}</span>
                          <span class="mtc-cell-sub">{tText(tile.solfege, locale)}</span>
                          {isOverlap && <span class="mtc-overlap-dot" aria-hidden="true">!</span>}
                        </>
                      ) : (
                        <span class="mtc-cell-dot" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Dual Column Seam Divider */}
              {state.dualTrack && <div class="mtc-seam-divider" aria-hidden="true" />}

              {/* Secondary Row */}
              {state.dualTrack && (
                <div class="mtc-lane-row" role="row">
                  {stepPositions.map((pos) => {
                    const posKey = Math.round(pos * 2);
                    const note = noteMap.get(posKey);
                    const tile = note?.secondary ? tileById.get(note.secondary) : undefined;
                    const isCursor = cursorRow === 'secondary' && Math.round(cursorPos * 2) === posKey;
                    const isOverlap = overlaps.secondaryKeys.has(posKey);
                    const isActivePulse = activeNoteKey === `${posKey}`;
                    const isMajor = Number.isInteger(pos) && pos % 4 === 0;
                    return (
                      <button
                        key={`s-${posKey}`}
                        type="button"
                        class={`mtc-cell ${tile ? 'has-tile' : ''} ${isCursor ? 'is-cursor' : ''} ${isOverlap ? 'is-overlap' : ''} ${isActivePulse && tile ? 'is-hit' : ''} ${isMajor ? 'is-major-left' : ''}`}
                        style={{
                          width: `${cellWidthPx}px`,
                          ...(tile ? { backgroundColor: tile.hex, color: tile.textHex } : {}),
                        }}
                        onClick={() => applyBrushAt(pos, 'secondary', brush, true)}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          applyBrushAt(pos, 'secondary', 'eraser', false);
                        }}
                        aria-label={`${s.secondaryRow} ${formatStepPos(pos)}${tile ? ` ${tText(tile.solfege, locale)}` : ''}`}
                        title={
                          isOverlap
                            ? s.overlapBadgeTitle
                            : tile
                              ? `${tText(tile.solfege, locale)} (${tile.pitch}) · ${formatStepPos(pos)}`
                              : `${s.secondaryRow} ${formatStepPos(pos)}`
                        }
                      >
                        {tile ? (
                          <>
                            <span class="mtc-cell-jianpu">{tile.jianpu}</span>
                            <span class="mtc-cell-sub">{tText(tile.solfege, locale)}</span>
                            {isOverlap && <span class="mtc-overlap-dot" aria-hidden="true">!</span>}
                          </>
                        ) : (
                          <span class="mtc-cell-dot" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {state.notes.length === 0 && <p class="mtc-empty-hint">{s.emptyHint}</p>}

        {/* Compact Keyboard Legend */}
        <div class="mtc-shortcuts" aria-label={s.shortcutsTitle}>
          <span class="mtc-shortcuts-label">{s.shortcutsTitle}:</span>
          {s.shortcuts.map((item) => (
            <span key={item.keys} class="mtc-shortcut-item">
              <kbd>{item.keys}</kbd> {item.label}
            </span>
          ))}
        </div>
      </div>

      {/* Exports Row */}
      <div class="mtc-card mtc-exports-card">
        <button type="button" class="mtc-btn mtc-btn-primary" onClick={handleExportPng}>
          <ImageIcon size={16} aria-hidden="true" />
          <span>{s.exportPng}</span>
        </button>
        <button type="button" class="mtc-btn mtc-btn-secondary" onClick={handleCopyTextLayout}>
          <Copy size={16} aria-hidden="true" />
          <span>{s.exportText}</span>
        </button>
        <button type="button" class="mtc-btn mtc-btn-secondary" onClick={handleCopyShareLink}>
          <Link2 size={16} aria-hidden="true" />
          <span>{s.exportLink}</span>
        </button>
      </div>

      {/* Shopping List (full width, clean aligned 4-column desktop grid) */}
      <div class="mtc-card mtc-shop-card">
        <div class="mtc-section-head">
          <h3>{s.shoppingTitle}</h3>
          <span class="mtc-shop-totals">
            {s.totalTiles}: <strong>{summary.totalTiles}</strong> · {s.totalBuy}:{' '}
            <strong>{summary.totalBuy}</strong> {s.doughUnit} · {s.sellRef}:{' '}
            <strong>{summary.totalSell}</strong> {s.doughUnit}
          </span>
        </div>

        <div class="mtc-shop-list">
          {data.tiles.map((tile) => {
            const count = summary.counts[tile.id] ?? 0;
            return (
              <div key={tile.id} class={`mtc-shop-item ${count > 0 ? 'is-needed' : ''}`}>
                <img
                  class="mtc-shop-tile-img"
                  src={`/game-assets/items/music-tile-${tile.id.replace('_', '-')}.png`}
                  alt=""
                  width="32"
                  height="32"
                  loading="lazy"
                  aria-hidden="true"
                />
                <span class="mtc-shop-name">
                  <span class="mtc-shop-title">
                    <strong>{tile.jianpu}</strong> {tText(tile.solfege, locale)}
                  </span>
                  <small>{tText(tile.colorName, locale)}</small>
                </span>
                <span class="mtc-shop-qty">
                  <strong>× {count}</strong>
                  <small>{count * tile.buyDough} {s.doughUnit}</small>
                </span>
              </div>
            );
          })}
        </div>

        <div class="mtc-acq-box">
          <strong>{s.acquisitionTitle}</strong>
          <p>
            • {tText(data.acquisition.beatBoogie.window, locale)}
            {locale === 'en'
              ? ` (daily cap: ${data.acquisition.beatBoogie.jellyCap} Bazaar Jellies): `
              : `（每日上限 ${data.acquisition.beatBoogie.jellyCap} 街乐果冻）：`}
            {tText(data.acquisition.beatBoogie.description, locale)}
          </p>
          <p>
            • {tText(data.acquisition.magicWheel.npc, locale)}:{' '}
            {tText(data.acquisition.magicWheel.description, locale)}
          </p>
        </div>
      </div>

      {/* Gentle Toast */}
      {toast && (
        <div class="mtc-toast" role="status" aria-live="polite">
          <span>{toast.text}</span>
          {toast.undoable && (
            <button
              type="button"
              class="mtc-toast-undo"
              onClick={() => {
                handleUndo();
                setToast(null);
              }}
            >
              {s.undo}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
