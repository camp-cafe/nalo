/**
 * Zero-dependency Web Audio synthesizer & compact URL-safe song codec
 * for the nalo.cafe Music Tile Composer.
 *
 * All browser APIs are guarded for SSR compatibility.
 */

import type { MusicTileDef } from '../../data/types';

export type TileId = MusicTileDef['id'];

export interface SongNote {
  /** Position in tile units (supports integers and .5 half-tile steps) */
  pos: number;
  primary?: TileId;
  secondary?: TileId;
}

export interface SerializedSong {
  version: 1;
  title?: string;
  mode: 'walk' | 'run';
  tempoMultiplier: number;
  dualTrack: boolean;
  halfStep: boolean;
  length: number;
  notes: SongNote[];
}

const TILE_ID_BY_INDEX: Record<number, TileId> = {
  1: 'do',
  2: 're',
  3: 'mi',
  4: 'fa',
  5: 'so',
  6: 'la',
  7: 'ti',
  8: 'do_high',
};

const INDEX_BY_TILE_ID: Record<TileId, number> = {
  do: 1,
  re: 2,
  mi: 3,
  fa: 4,
  so: 5,
  la: 6,
  ti: 7,
  do_high: 8,
};

export const MIN_SONG_LENGTH = 8;
export const MAX_SONG_LENGTH = 96;
export const MIN_TEMPO_MULT = 0.3;
export const MAX_TEMPO_MULT = 2.0;

/** Snap a tile position to the nearest 0.5 step without float drift */
export function snapHalf(pos: number): number {
  return Math.round(pos * 2) / 2;
}

/** Format a position number cleanly (e.g., 2 -> "2", 2.5 -> "2.5") */
export function formatStepPos(pos: number): string {
  const snapped = snapHalf(pos);
  return Number.isInteger(snapped) ? String(snapped) : snapped.toFixed(1);
}

/**
 * Check if two AudioContext constructor variants exist in the browser.
 */
function getAudioContextCtor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

/**
 * Cozy stone/marimba-like Web Audio synthesizer.
 * Uses a fundamental sine + gentle 2nd harmonic + tiny wooden tap transient
 * through a soft lowpass filter and dynamics compressor.
 */
export class MusicTileSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private volume = 0.65;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor = getAudioContextCtor();
      if (!Ctor) return null;
      try {
        const ctx = new Ctor();
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -14;
        compressor.knee.value = 18;
        compressor.ratio.value = 4;
        compressor.attack.value = 0.005;
        compressor.release.value = 0.14;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 2800;
        filter.Q.value = 0.7;

        const masterGain = ctx.createGain();
        masterGain.gain.value = this.muted ? 0 : this.volume;

        filter.connect(compressor);
        compressor.connect(masterGain);
        masterGain.connect(ctx.destination);

        this.ctx = ctx;
        this.compressor = compressor;
        this.filter = filter;
        this.masterGain = masterGain;
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Ignore resume rejection until next user gesture
      });
    }
    return this.ctx;
  }

  /** Explicitly unlock audio on a user gesture */
  unlock(): void {
    this.ensureContext();
  }

  setVolume(value: number): void {
    const clamped = Math.max(0, Math.min(1, value));
    this.volume = clamped;
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.015);
    }
  }

  getVolume(): number {
    return this.volume;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.015);
    }
  }

  getMuted(): boolean {
    return this.muted;
  }

  playNote(frequencyHz: number, velocity = 1.0): void {
    if (this.muted || this.volume <= 0.001) return;
    if (!Number.isFinite(frequencyHz) || frequencyHz <= 20) return;

    const ctx = this.ensureContext();
    if (!ctx || !this.filter) return;

    const now = ctx.currentTime;
    const vel = Math.max(0.1, Math.min(1.0, velocity));

    // Per-note gain envelope (warm percussive stone-marimba feel)
    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.42 * vel, now + 0.009);
    noteGain.gain.exponentialRampToValueAtTime(0.16 * vel, now + 0.085);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);

    // 1. Fundamental sine — warm round core
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(frequencyHz, now);

    // 2. Soft 2nd harmonic — subtle marimba overtone, decays faster
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(frequencyHz * 2, now);
    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.linearRampToValueAtTime(0.13 * vel, now + 0.006);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);

    // 3. Delicate 3rd-harmonic click for gentle tile attack
    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(frequencyHz * 3, now);
    const tapGain = ctx.createGain();
    tapGain.gain.setValueAtTime(0.0001, now);
    tapGain.gain.linearRampToValueAtTime(0.035 * vel, now + 0.003);
    tapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    // Gentle per-note brightness scaling so high Do' stays mellow
    const noteFilter = ctx.createBiquadFilter();
    noteFilter.type = 'lowpass';
    noteFilter.frequency.setValueAtTime(Math.min(frequencyHz * 4.8, 3200), now);
    noteFilter.Q.setValueAtTime(0.6, now);

    osc1.connect(noteGain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(noteGain);
    osc3.connect(tapGain);
    tapGain.connect(noteGain);

    noteGain.connect(noteFilter);
    noteFilter.connect(this.filter);

    const stopAt = now + 0.56;
    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    osc3.stop(now + 0.06);
  }

  playChord(frequencies: number[]): void {
    if (frequencies.length === 0) return;
    const velocity = frequencies.length > 1 ? 0.78 : 1.0;
    for (const freq of frequencies) {
      this.playNote(freq, velocity);
    }
  }

  dispose(): void {
    if (this.ctx) {
      void this.ctx.close().catch(() => {
        // Ignore close error
      });
      this.ctx = null;
      this.masterGain = null;
      this.compressor = null;
      this.filter = null;
    }
  }
}

/* ============================================
 * Compact URL-safe hash codec (#song=v1.<b64>)
 * ============================================ */

interface CompactSongPayload {
  v: 1;
  m: 'w' | 'r';
  tm: number;
  d: 0 | 1;
  h: 0 | 1;
  l: number;
  t?: string;
  /** Array of [pos * 2, primaryIndex (0=none, 1..8), secondaryIndex?] */
  n: Array<[number, number, number?]>;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(input: string): Uint8Array | null {
  if (!/^[A-Za-z0-9\-_]+$/.test(input)) return null;
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((input.length + 3) % 4);
  try {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, value));
}

/**
 * Clean & sort notes array, merging duplicates at the exact same snapped position.
 */
export function normalizeNotes(notes: SongNote[], maxLength = MAX_SONG_LENGTH): SongNote[] {
  const byKey = new Map<number, SongNote>();
  for (const raw of notes) {
    if (!raw || typeof raw.pos !== 'number' || !Number.isFinite(raw.pos)) continue;
    const posDouble = Math.round(raw.pos * 2);
    if (posDouble < 0 || posDouble >= maxLength * 2) continue;
    const primary = raw.primary && INDEX_BY_TILE_ID[raw.primary] ? raw.primary : undefined;
    const secondary = raw.secondary && INDEX_BY_TILE_ID[raw.secondary] ? raw.secondary : undefined;
    if (!primary && !secondary) continue;
    const existing = byKey.get(posDouble);
    if (existing) {
      byKey.set(posDouble, {
        pos: posDouble / 2,
        primary: primary ?? existing.primary,
        secondary: secondary ?? existing.secondary,
      });
    } else {
      byKey.set(posDouble, {
        pos: posDouble / 2,
        ...(primary ? { primary } : {}),
        ...(secondary ? { secondary } : {}),
      });
    }
  }
  return Array.from(byKey.values()).sort((a, b) => a.pos - b.pos);
}

/**
 * Encode a song into a compact URL-safe token (`v1.<base64url>`).
 */
export function encodeSongToHash(song: SerializedSong): string {
  const length = Math.round(clampNumber(song.length, MIN_SONG_LENGTH, MAX_SONG_LENGTH, 16));
  const tempoMultiplier = Math.round(clampNumber(song.tempoMultiplier, MIN_TEMPO_MULT, MAX_TEMPO_MULT, 1) * 100) / 100;
  const normalized = normalizeNotes(song.notes, length);

  const n: CompactSongPayload['n'] = [];
  for (const note of normalized) {
    const posDouble = Math.round(note.pos * 2);
    const pIdx = note.primary ? INDEX_BY_TILE_ID[note.primary] : 0;
    const sIdx = note.secondary ? INDEX_BY_TILE_ID[note.secondary] : 0;
    if (pIdx === 0 && sIdx === 0) continue;
    if (sIdx > 0) {
      n.push([posDouble, pIdx, sIdx]);
    } else {
      n.push([posDouble, pIdx]);
    }
  }

  const payload: CompactSongPayload = {
    v: 1,
    m: song.mode === 'run' ? 'r' : 'w',
    tm: tempoMultiplier,
    d: song.dualTrack ? 1 : 0,
    h: song.halfStep ? 1 : 0,
    l: length,
    ...(song.title && song.title.trim() ? { t: song.title.trim().slice(0, 40) } : {}),
    n,
  };

  try {
    const json = JSON.stringify(payload);
    const encoder = new TextEncoder();
    const bytes = encoder.encode(json);
    return `v1.${bytesToBase64Url(bytes)}`;
  } catch {
    return '';
  }
}

/**
 * Decode & strictly validate a song token (`v1.<base64url>`).
 * Returns `null` if the string is malformed or fails validation.
 */
export function decodeSongFromHash(token: string): SerializedSong | null {
  if (!token || typeof token !== 'string') return null;
  const trimmed = token.trim();
  if (!trimmed.startsWith('v1.') || trimmed.length > 8192) return null;

  const bytes = base64UrlToBytes(trimmed.slice(3));
  if (!bytes) return null;

  let parsed: unknown;
  try {
    const decoder = new TextDecoder('utf-8', { fatal: true });
    parsed = JSON.parse(decoder.decode(bytes));
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== 'object') return null;
  const obj = parsed as Partial<CompactSongPayload>;
  if (obj.v !== 1) return null;
  if (obj.m !== 'w' && obj.m !== 'r') return null;
  if (!Array.isArray(obj.n) || obj.n.length > MAX_SONG_LENGTH * 2) return null;

  const length = Math.round(clampNumber(obj.l, MIN_SONG_LENGTH, MAX_SONG_LENGTH, 16));
  const tempoMultiplier = clampNumber(obj.tm, MIN_TEMPO_MULT, MAX_TEMPO_MULT, 1.0);
  const dualTrack = obj.d === 1;
  const halfStep = obj.h === 1;
  const title = typeof obj.t === 'string' ? obj.t.slice(0, 40) : undefined;

  const notes: SongNote[] = [];
  for (const entry of obj.n) {
    if (!Array.isArray(entry) || entry.length < 2 || entry.length > 3) continue;
    const [posDouble, pIdx, sIdx] = entry;
    if (typeof posDouble !== 'number' || !Number.isInteger(posDouble)) continue;
    if (posDouble < 0 || posDouble >= MAX_SONG_LENGTH * 2) continue;

    const primary = typeof pIdx === 'number' && pIdx >= 1 && pIdx <= 8 ? TILE_ID_BY_INDEX[pIdx] : undefined;
    const secondary = typeof sIdx === 'number' && sIdx >= 1 && sIdx <= 8 ? TILE_ID_BY_INDEX[sIdx] : undefined;
    if (!primary && !secondary) continue;

    notes.push({
      pos: posDouble / 2,
      ...(primary ? { primary } : {}),
      ...(secondary ? { secondary } : {}),
    });
  }

  return {
    version: 1,
    ...(title ? { title } : {}),
    mode: obj.m === 'r' ? 'run' : 'walk',
    tempoMultiplier,
    dualTrack,
    halfStep,
    length,
    notes: normalizeNotes(notes, length),
  };
}

/** Extract `#song=...` token from `window.location.hash` safely */
export function readSongTokenFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash;
  if (!hash || hash.length < 7) return null;
  const raw = hash.startsWith('#') ? hash.slice(1) : hash;
  const params = new URLSearchParams(raw);
  const token = params.get('song');
  return token && token.length > 0 ? token : null;
}

/** Copy text to clipboard with graceful fallback for older browsers */
export async function copyTextSafely(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
