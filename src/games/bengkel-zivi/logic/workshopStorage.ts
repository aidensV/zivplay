/* ZivPlay — Bengkel Zivi: penyimpanan autosave lokal aman & tervalidasi */
import {
  PAINT_COLOR_ORDER,
  STAGES_PER_VEHICLE,
  STICKER_ORDER,
  VEHICLES,
  VEHICLE_ORDER,
  WHEEL_STYLE_ORDER
} from './workshopData';
import {
  MAX_STICKERS_PER_VEHICLE,
  clampStickerPoint,
  createInitialWorkshopProgress,
  getTotalWorkshopMeaningfulActions,
  getWorkshopStageTargetActions
} from './workshopRules';
import type {
  PaintColorId,
  PlacedSticker,
  SavedVehicleSnapshot,
  StickerId,
  VehicleId,
  WashToolId,
  WheelStyleId,
  WorkshopProgressState,
  WorkshopScreen
} from './types';

export const WORKSHOP_STORAGE_KEY = 'zivplay:bengkel-zivi:v1';

const VALID_SCREENS = new Set<WorkshopScreen>([
  'intro',
  'vehicles',
  'garage',
  'play',
  'vehicle-complete',
  'complete'
]);
const VALID_VEHICLES = new Set<VehicleId>(VEHICLE_ORDER);
const VALID_PAINTS = new Set<PaintColorId>(PAINT_COLOR_ORDER);
const VALID_WHEELS = new Set<WheelStyleId>(WHEEL_STYLE_ORDER);
const VALID_STICKERS = new Set<StickerId>(STICKER_ORDER);
const VALID_WASH_TOOLS = new Set<WashToolId>(['sponge', 'soap', 'hose']);
const VALID_STAGE_KEYS = new Set<string>(
  VEHICLES.flatMap((v) => Array.from({ length: STAGES_PER_VEHICLE }, (_, s) => `${v.id}:${s}`))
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
  return Math.max(min, Math.min(max, Math.floor(raw)));
}

function clampNum(raw: unknown, min: number, max: number, fallback: number): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return fallback;
  return Math.max(min, Math.min(max, raw));
}

function sanitizeUnique<T extends string>(raw: unknown, valid: Set<T>): T[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<T>();
  const out: T[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && valid.has(item as T) && !seen.has(item as T)) {
      seen.add(item as T);
      out.push(item as T);
    }
  }
  return out;
}

function sanitizeStrings(raw: unknown, maxLen: number): string[] {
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

function sanitizeStickers(raw: unknown): PlacedSticker[] {
  if (!Array.isArray(raw)) return [];
  const out: PlacedSticker[] = [];
  for (let i = 0; i < raw.length && out.length < MAX_STICKERS_PER_VEHICLE; i += 1) {
    const entry = raw[i];
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    if (typeof obj.sticker !== 'string' || !VALID_STICKERS.has(obj.sticker as StickerId)) continue;
    const pt = clampStickerPoint(
      clampNum(obj.xPct, 10, 90, 50),
      clampNum(obj.yPct, 10, 90, 50)
    );
    out.push({
      id: typeof obj.id === 'string' && obj.id.length > 0 ? obj.id.slice(0, 48) : `stk-${i}`,
      sticker: obj.sticker as StickerId,
      xPct: pt.xPct,
      yPct: pt.yPct,
      scale: clampNum(obj.scale, 0.7, 1.35, 1),
      rotation: clampNum(obj.rotation, -45, 45, 0)
    });
  }
  return out;
}

function sanitizeSavedVehicles(raw: unknown): Partial<Record<VehicleId, SavedVehicleSnapshot>> {
  if (!raw || typeof raw !== 'object') return {};
  const obj = raw as Record<string, unknown>;
  const out: Partial<Record<VehicleId, SavedVehicleSnapshot>> = {};
  for (const vId of VEHICLE_ORDER) {
    const entry = obj[vId];
    if (!entry || typeof entry !== 'object') continue;
    const d = entry as Record<string, unknown>;
    const def = VEHICLES.find((v) => v.id === vId)!;
    out[vId] = {
      vehicleId: vId,
      paintColor:
        typeof d.paintColor === 'string' && VALID_PAINTS.has(d.paintColor as PaintColorId)
          ? (d.paintColor as PaintColorId)
          : def.defaultPaint,
      wheelStyle:
        typeof d.wheelStyle === 'string' && VALID_WHEELS.has(d.wheelStyle as WheelStyleId)
          ? (d.wheelStyle as WheelStyleId)
          : def.defaultWheel,
      stickers: sanitizeStickers(d.stickers),
      completedAt:
        typeof d.completedAt === 'number' && Number.isFinite(d.completedAt) ? d.completedAt : 0,
      buildCount: clampInt(d.buildCount, 1, 999)
    };
  }
  return out;
}

export function parseWorkshopProgress(rawJson: string | null): WorkshopProgressState | null {
  if (!rawJson) return null;
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') return null;
    const obj = parsed as Record<string, unknown>;
    if (obj.version !== 1) return null;

    const base = createInitialWorkshopProgress(0);
    const screen =
      typeof obj.screen === 'string' && VALID_SCREENS.has(obj.screen as WorkshopScreen)
        ? (obj.screen as WorkshopScreen)
        : 'intro';
    const vehicleIndex = clampInt(obj.vehicleIndex, 0, VEHICLES.length - 1);
    const stageIndex = clampInt(obj.stageIndex, 0, STAGES_PER_VEHICLE - 1);
    const maxActions = getWorkshopStageTargetActions(vehicleIndex, stageIndex);
    const stageCompletedIds = sanitizeStrings(obj.stageCompletedIds, maxActions);
    const def = VEHICLES[vehicleIndex];

    return {
      ...base,
      version: 1,
      screen,
      vehicleIndex,
      stageIndex,
      stageStep: Math.min(maxActions, Math.max(clampInt(obj.stageStep, 0, maxActions), stageCompletedIds.length)),
      stageCompletedIds,
      selectedWheelStyle:
        typeof obj.selectedWheelStyle === 'string' && VALID_WHEELS.has(obj.selectedWheelStyle as WheelStyleId)
          ? (obj.selectedWheelStyle as WheelStyleId)
          : def.defaultWheel,
      selectedWashTool:
        typeof obj.selectedWashTool === 'string' && VALID_WASH_TOOLS.has(obj.selectedWashTool as WashToolId)
          ? (obj.selectedWashTool as WashToolId)
          : 'sponge',
      draftPaintColor:
        typeof obj.draftPaintColor === 'string' && VALID_PAINTS.has(obj.draftPaintColor as PaintColorId)
          ? (obj.draftPaintColor as PaintColorId)
          : def.defaultPaint,
      draftPaintedColors: sanitizeUnique(obj.draftPaintedColors, VALID_PAINTS),
      draftStickers: sanitizeStickers(obj.draftStickers),
      selectedSticker:
        typeof obj.selectedSticker === 'string' && VALID_STICKERS.has(obj.selectedSticker as StickerId)
          ? (obj.selectedSticker as StickerId)
          : 'star',
      completedVehicles: sanitizeUnique(obj.completedVehicles, VALID_VEHICLES),
      completedStages: sanitizeUnique(obj.completedStages, VALID_STAGE_KEYS),
      savedVehicles: sanitizeSavedVehicles(obj.savedVehicles),
      totalActionsCompleted: clampInt(obj.totalActionsCompleted, 0, getTotalWorkshopMeaningfulActions()),
      gentleMissStreak: clampInt(obj.gentleMissStreak, 0, 20),
      completedOnce: obj.completedOnce === true,
      playthroughCount: clampInt(obj.playthroughCount, 0, 999),
      updatedAt:
        typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt) ? obj.updatedAt : 0
    };
  } catch {
    return null;
  }
}

export function loadWorkshopProgress(explicitStorage?: Storage | null): WorkshopProgressState | null {
  const storage = getStorage(explicitStorage);
  if (!storage) return null;
  try {
    return parseWorkshopProgress(storage.getItem(WORKSHOP_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveWorkshopProgress(
  state: WorkshopProgressState,
  explicitStorage?: Storage | null
): boolean {
  const storage = getStorage(explicitStorage);
  if (!storage) return false;
  try {
    storage.setItem(WORKSHOP_STORAGE_KEY, JSON.stringify({ ...state, version: 1 }));
    return true;
  } catch {
    return false;
  }
}

export function clearWorkshopProgress(explicitStorage?: Storage | null): boolean {
  const storage = getStorage(explicitStorage);
  if (!storage) return false;
  try {
    storage.removeItem(WORKSHOP_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
