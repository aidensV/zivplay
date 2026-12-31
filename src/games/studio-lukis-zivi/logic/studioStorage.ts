/* ZivPlay — Studio Lukis Zivi: penyimpanan autosave ringkas & tervalidasi */
import {
  ART_THEMES,
  ART_THEME_ORDER,
  BADGE_LIST,
  BRUSH_SIZES,
  FRAME_STYLES,
  STAGES_PER_THEME,
  STAMP_LIST,
  STICKER_LIST,
  STUDIO_PALETTE
} from './studioData';
import {
  CANVAS_H,
  CANVAS_W,
  MAX_POINTS_PER_STROKE,
  MAX_STAMPS_PER_ART,
  MAX_STICKERS_PER_ART,
  MAX_STROKES_PER_ART,
  createEmptyArtwork,
  createInitialStudioProgress,
  getStudioStageTargetActions,
  getTotalStudioMeaningfulActions
} from './studioRules';
import type {
  ArtThemeId,
  CompactStamp,
  CompactSticker,
  CompactStroke,
  SavedArtwork,
  StudioProgressState,
  StudioScreen
} from './types';

export const STUDIO_STORAGE_KEY = 'zivplay:studio-lukis-zivi:v1';

const VALID_SCREENS = new Set<StudioScreen>([
  'intro',
  'themes',
  'gallery',
  'play',
  'art-complete',
  'complete'
]);
const VALID_THEMES = new Set<ArtThemeId>(ART_THEME_ORDER);
const VALID_STAGE_KEYS = new Set<string>(
  ART_THEMES.flatMap((t) => Array.from({ length: STAGES_PER_THEME }, (_, s) => `${t.id}:${s}`))
);

function getStorage(explicit?: Storage | null): Storage | null {
  if (explicit !== undefined) return explicit;
  try {
    if (typeof window === 'undefined' || !('localStorage' in window)) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function clampInt(raw: unknown, min: number, max: number): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return min;
  return Math.max(min, Math.min(max, Math.round(raw)));
}

function sanitizeArtwork(raw: unknown, fallbackThemeId: ArtThemeId): SavedArtwork {
  if (!raw || typeof raw !== 'object') return createEmptyArtwork(fallbackThemeId, 0);
  const obj = raw as Record<string, unknown>;
  const themeId =
    typeof obj.themeId === 'string' && VALID_THEMES.has(obj.themeId as ArtThemeId)
      ? (obj.themeId as ArtThemeId)
      : fallbackThemeId;

  const fills: Record<number, number> = {};
  if (obj.fills && typeof obj.fills === 'object') {
    for (const [k, v] of Object.entries(obj.fills as Record<string, unknown>)) {
      const r = Number(k);
      if (Number.isInteger(r) && r >= 0 && r <= 5 && typeof v === 'number' && Number.isFinite(v)) {
        fills[r] = clampInt(v, 0, STUDIO_PALETTE.length - 1);
      }
    }
  }

  const strokes: CompactStroke[] = [];
  if (Array.isArray(obj.strokes)) {
    for (let i = 0; i < obj.strokes.length && strokes.length < MAX_STROKES_PER_ART; i += 1) {
      const s = obj.strokes[i];
      if (!s || typeof s !== 'object') continue;
      const so = s as Record<string, unknown>;
      if (!Array.isArray(so.p) || so.p.length < 4) continue;
      const pts: number[] = [];
      const maxFlat = MAX_POINTS_PER_STROKE * 2;
      for (let j = 0; j + 1 < so.p.length && pts.length < maxFlat; j += 2) {
        pts.push(clampInt(so.p[j], 0, CANVAS_W), clampInt(so.p[j + 1], 0, CANVAS_H));
      }
      if (pts.length >= 4) {
        strokes.push({
          c: clampInt(so.c, 0, STUDIO_PALETTE.length - 1),
          w: clampInt(so.w, 0, BRUSH_SIZES.length - 1),
          p: pts
        });
      }
    }
  }

  const stamps: CompactStamp[] = [];
  if (Array.isArray(obj.stamps)) {
    for (let i = 0; i < obj.stamps.length && stamps.length < MAX_STAMPS_PER_ART; i += 1) {
      const entry = obj.stamps[i];
      if (!Array.isArray(entry) || entry.length < 5) continue;
      stamps.push([
        clampInt(entry[0], 0, STAMP_LIST.length - 1),
        clampInt(entry[1], 0, STUDIO_PALETTE.length - 1),
        clampInt(entry[2], 6, 94),
        clampInt(entry[3], 6, 94),
        clampInt(entry[4], -45, 45)
      ]);
    }
  }

  const stickers: CompactSticker[] = [];
  if (Array.isArray(obj.stickers)) {
    for (let i = 0; i < obj.stickers.length && stickers.length < MAX_STICKERS_PER_ART; i += 1) {
      const entry = obj.stickers[i];
      if (!Array.isArray(entry) || entry.length < 4) continue;
      stickers.push([
        clampInt(entry[0], 0, STICKER_LIST.length - 1),
        clampInt(entry[1], 8, 92),
        clampInt(entry[2], 8, 92),
        clampInt(entry[3], 0, 2)
      ]);
    }
  }

  const badgeIdx =
    typeof obj.badgeIdx === 'number' && Number.isFinite(obj.badgeIdx)
      ? clampInt(obj.badgeIdx, 0, BADGE_LIST.length - 1)
      : null;

  return {
    themeId,
    fills,
    strokes,
    stamps,
    stickers,
    frameIdx: clampInt(obj.frameIdx, 0, FRAME_STYLES.length - 1),
    badgeIdx,
    savedAt: typeof obj.savedAt === 'number' && Number.isFinite(obj.savedAt) ? obj.savedAt : 0,
    editCount: clampInt(obj.editCount, 0, 999)
  };
}

function sanitizeThemes(raw: unknown): ArtThemeId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<ArtThemeId>();
  const out: ArtThemeId[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && VALID_THEMES.has(item as ArtThemeId) && !seen.has(item as ArtThemeId)) {
      seen.add(item as ArtThemeId);
      out.push(item as ArtThemeId);
    }
  }
  return out;
}

function sanitizeStageKeys(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && VALID_STAGE_KEYS.has(item) && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

function sanitizeGallery(raw: unknown): Partial<Record<ArtThemeId, SavedArtwork>> {
  if (!raw || typeof raw !== 'object') return {};
  const obj = raw as Record<string, unknown>;
  const out: Partial<Record<ArtThemeId, SavedArtwork>> = {};
  for (const themeId of ART_THEME_ORDER) {
    if (!obj[themeId]) continue;
    out[themeId] = sanitizeArtwork(obj[themeId], themeId);
  }
  return out;
}

function sanitizeStringList(raw: unknown, maxLen: number): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && item.length > 0 && item.length <= 64 && !seen.has(item)) {
      seen.add(item);
      out.push(item);
      if (out.length >= maxLen) break;
    }
  }
  return out;
}

export function parseStudioProgress(rawJson: string | null): StudioProgressState | null {
  if (!rawJson) return null;
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') return null;
    const obj = parsed as Record<string, unknown>;
    if (obj.version !== 1) return null;

    const base = createInitialStudioProgress(0);
    const screen =
      typeof obj.screen === 'string' && VALID_SCREENS.has(obj.screen as StudioScreen)
        ? (obj.screen as StudioScreen)
        : 'intro';
    const themeIndex = clampInt(obj.themeIndex, 0, ART_THEMES.length - 1);
    const stageIndex = clampInt(obj.stageIndex, 0, STAGES_PER_THEME - 1);
    const maxActions = getStudioStageTargetActions(themeIndex, stageIndex);
    const stageCompletedIds = sanitizeStringList(obj.stageCompletedIds, maxActions);

    return {
      ...base,
      version: 1,
      screen,
      themeIndex,
      stageIndex,
      draft: sanitizeArtwork(obj.draft, ART_THEMES[themeIndex].id),
      undoStack: [], // Undo stack bersifat sesi agar localStorage tetap super ringkas!
      selectedColorIdx: clampInt(obj.selectedColorIdx, 0, STUDIO_PALETTE.length - 1),
      selectedBrushIdx: clampInt(obj.selectedBrushIdx, 0, BRUSH_SIZES.length - 1),
      selectedStampIdx: clampInt(obj.selectedStampIdx, 0, STAMP_LIST.length - 1),
      selectedStickerIdx: clampInt(obj.selectedStickerIdx, 0, STICKER_LIST.length - 1),
      stageStep: Math.min(maxActions, Math.max(clampInt(obj.stageStep, 0, maxActions), stageCompletedIds.length)),
      stageCompletedIds,
      completedThemes: sanitizeThemes(obj.completedThemes),
      completedStages: sanitizeStageKeys(obj.completedStages),
      gallery: sanitizeGallery(obj.gallery),
      totalActionsCompleted: clampInt(obj.totalActionsCompleted, 0, getTotalStudioMeaningfulActions()),
      completedOnce: obj.completedOnce === true,
      playthroughCount: clampInt(obj.playthroughCount, 0, 999),
      updatedAt: typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt) ? obj.updatedAt : 0
    };
  } catch {
    return null;
  }
}

export function loadStudioProgress(explicitStorage?: Storage | null): StudioProgressState | null {
  const storage = getStorage(explicitStorage);
  if (!storage) return null;
  try {
    return parseStudioProgress(storage.getItem(STUDIO_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveStudioProgress(
  state: StudioProgressState,
  explicitStorage?: Storage | null
): boolean {
  const storage = getStorage(explicitStorage);
  if (!storage) return false;
  try {
    // Jangan simpan undoStack ke localStorage agar ukuran tetap super efisien
    const payload: StudioProgressState = { ...state, version: 1, undoStack: [] };
    storage.setItem(STUDIO_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearStudioProgress(explicitStorage?: Storage | null): boolean {
  const storage = getStorage(explicitStorage);
  if (!storage) return false;
  try {
    storage.removeItem(STUDIO_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
