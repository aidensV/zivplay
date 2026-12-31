/* ZivPlay — Laut Zivi: generator 5 aktivitas deterministik & aturan progres (336 aksi) */
import {
  ALL_COLLECTIBLES,
  CREATURE_ORDER,
  STAGES_PER_ZONE,
  ZONES,
  createSeededRng,
  getStageMode,
  getZoneByIndex,
  isCreatureItem,
  makeStageKey,
  shuffleSeeded
} from './oceanData';
import type {
  CareObjectSpec,
  CareStageData,
  CareTargetKind,
  CareToolId,
  CleanStageData,
  GardenItemId,
  GardenPlacedItem,
  GardenStageData,
  GuideNodeSpec,
  GuideStageData,
  HidingSpotKind,
  OceanProgressState,
  OceanProgressSummary,
  OceanStageData,
  PeekSpotSpec,
  PeekStageData,
  SeaCreatureId,
  TrashBinId,
  TrashItemSpec,
  TrashKind
} from './types';

export const MAX_GARDEN_ITEMS = 32;

/** Estimasi realistis anak 4 tahun prabaca bermain santai tanpa timer */
export const SECONDS_PER_ACTION_FAST = 5.5;
export const SECONDS_PER_ACTION_TYPICAL = 6.5;
export const SECONDS_PER_ACTION_SLOW = 7.1;

/**
 * Jumlah aksi bermakna (5 atau 6) per lokasi & tahap.
 * Total 12 lokasi × 5 tahap = 60 babak:
 * - Lokasi 0..1: 5+5+5+5+6 = 26 × 2 = 52
 * - Lokasi 2..7: 6+5+6+5+6 = 28 × 6 = 168
 * - Lokasi 8..11: 6+6+6+5+6 = 29 × 4 = 116
 * TOTAL EXACT = 336 aksi (30.8 – 39.8 menit aktif)
 */
export function getStageTargetActions(zoneIndex: number, stageIndex: number): 5 | 6 {
  if (stageIndex === 4) return 6;
  if (zoneIndex <= 1) return 5;
  if (zoneIndex <= 7) return stageIndex % 2 === 0 ? 6 : 5;
  return stageIndex === 3 ? 5 : 6;
}

export function getTotalMeaningfulActions(): number {
  let total = 0;
  for (let z = 0; z < ZONES.length; z += 1) {
    for (let s = 0; s < STAGES_PER_ZONE; s += 1) {
      total += getStageTargetActions(z, s);
    }
  }
  return total;
}

export function estimateActivePlayMinutes(totalActions: number): {
  fast: number;
  typical: number;
  slow: number;
} {
  return {
    fast: Number(((totalActions * SECONDS_PER_ACTION_FAST) / 60).toFixed(1)),
    typical: Number(((totalActions * SECONDS_PER_ACTION_TYPICAL) / 60).toFixed(1)),
    slow: Number(((totalActions * SECONDS_PER_ACTION_SLOW) / 60).toFixed(1))
  };
}

const HIDING_KINDS: HidingSpotKind[] = [
  'coral-pink',
  'coral-gold',
  'kelp-bush',
  'giant-shell',
  'rock-arch',
  'anemone-puff',
  'amphora',
  'pearl-rock'
];

/** Posisi spasial aman (3 baris selang-seling, nol tumpang tindih di mobile & landscape pendek) */
const PEEK_SLOTS: ReadonlyArray<{ xPct: number; yPct: number; scale: number }> = [
  { xPct: 20, yPct: 20, scale: 0.94 },
  { xPct: 50, yPct: 18, scale: 0.94 },
  { xPct: 80, yPct: 20, scale: 0.94 },
  { xPct: 13, yPct: 51, scale: 0.96 },
  { xPct: 44, yPct: 50, scale: 0.96 },
  { xPct: 74, yPct: 51, scale: 0.96 },
  { xPct: 26, yPct: 82, scale: 0.98 },
  { xPct: 58, yPct: 82, scale: 0.98 },
  { xPct: 87, yPct: 80, scale: 0.96 }
];

function buildPeekStage(zoneIndex: number, count: 5 | 6): PeekStageData {
  const rng = createSeededRng(2309 + zoneIndex * 149);
  const zone = getZoneByIndex(zoneIndex);

  const slotCount = count === 6 ? 9 : 8;
  const chosenSlots = shuffleSeeded(PEEK_SLOTS.slice(0, slotCount), rng);
  const hiddenSlotIndices = new Set(
    shuffleSeeded(
      Array.from({ length: slotCount }, (_, i) => i),
      rng
    ).slice(0, count)
  );

  // Hewan utama wilayah selalu muncul paling tidak sekali, lainnya dari daftar hewan
  const otherCreatures = shuffleSeeded(
    CREATURE_ORDER.filter((id) => id !== zone.rewardCreature),
    rng
  );
  const creatureQueue: SeaCreatureId[] = shuffleSeeded(
    [zone.rewardCreature, ...otherCreatures.slice(0, count - 1)],
    rng
  );

  let cCursor = 0;
  const spots: PeekSpotSpec[] = chosenSlots.map((slot, idx) => {
    const hasCreature = hiddenSlotIndices.has(idx);
    const creature = hasCreature ? creatureQueue[cCursor++] ?? zone.rewardCreature : null;
    const kind = HIDING_KINDS[(zoneIndex + idx) % HIDING_KINDS.length];
    return {
      spotId: `pk-${zoneIndex}-${idx}`,
      kind,
      xPct: slot.xPct,
      yPct: slot.yPct,
      scale: slot.scale,
      creature
    };
  });

  const targetIds = spots.filter((s) => s.creature !== null).map((s) => s.spotId);
  return {
    mode: 'peek',
    spots,
    targetIds,
    targetCount: targetIds.length
  };
}

const TRASH_BY_BIN: Record<TrashBinId, TrashKind[]> = {
  plastic: ['bottle', 'bag', 'cup'],
  metal: ['can', 'tin'],
  glass: ['jar']
};

const TRASH_SLOTS: ReadonlyArray<{ xPct: number; yPct: number }> = [
  { xPct: 16, yPct: 30 },
  { xPct: 40, yPct: 24 },
  { xPct: 64, yPct: 28 },
  { xPct: 84, yPct: 34 },
  { xPct: 26, yPct: 58 },
  { xPct: 52, yPct: 54 },
  { xPct: 76, yPct: 58 }
];

function buildCleanStage(zoneIndex: number, count: 5 | 6): CleanStageData {
  const rng = createSeededRng(4111 + zoneIndex * 197);
  const zone = getZoneByIndex(zoneIndex);
  const bins = zone.binIds;
  const slots = shuffleSeeded(TRASH_SLOTS, rng).slice(0, count);

  const items: TrashItemSpec[] = slots.map((slot, idx) => {
    // Pastikan semua wadah aktif terpakai secara seimbang
    const binId = bins[idx % bins.length];
    const kindList = TRASH_BY_BIN[binId];
    const kind = kindList[(zoneIndex + idx) % kindList.length];
    return {
      itemId: `tr-${zoneIndex}-${idx}`,
      kind,
      binId,
      xPct: slot.xPct,
      yPct: slot.yPct,
      rotation: Math.round((rng() * 34 - 17) * 10) / 10
    };
  });

  return {
    mode: 'clean',
    items,
    bins: [...bins]
  };
}

const HOME_KINDS: GuideStageData['homeKind'][] = [
  'anemone',
  'shell',
  'kelp',
  'castle',
  'lantern'
];

function buildGuideStage(zoneIndex: number, count: 5 | 6): GuideStageData {
  const zone = getZoneByIndex(zoneIndex);
  const pathCount = count;
  const waveDir = zoneIndex % 2 === 0 ? 1 : -1;
  const nodes: GuideNodeSpec[] = [];
  const pathNodeIds: string[] = [];

  // Susun simpul jalur pulang berliku dari kiri (x~20) ke kanan (x~80)
  for (let i = 0; i < pathCount; i += 1) {
    const t = i / Math.max(1, pathCount - 1);
    const xPct = Math.round(18 + t * 62);
    const waveOffset =
      Math.sin(t * Math.PI * (zoneIndex % 3 === 0 ? 1.5 : 2)) * (zoneIndex < 2 ? 14 : 20) * waveDir;
    const yPct = Math.round(Math.max(24, Math.min(76, 50 + waveOffset)));
    const nodeId = `gn-${zoneIndex}-p${i}`;
    pathNodeIds.push(nodeId);
    nodes.push({
      nodeId,
      xPct,
      yPct,
      isPath: true,
      stepIndex: i
    });
  }

  // Tambahkan 2–3 simpul batu karang pengalih yang tidak menghalangi tap target
  const decoyCount = zoneIndex < 2 ? 2 : 3;
  for (let d = 0; d < decoyCount; d += 1) {
    const refIdx = Math.min(pathCount - 1, 1 + d * 2);
    const ref = nodes[refIdx];
    const pushUp = ref.yPct > 50;
    const xPct = Math.max(18, Math.min(82, ref.xPct + (d % 2 === 0 ? 4 : -4)));
    const yPct = pushUp ? Math.max(18, ref.yPct - 30) : Math.min(82, ref.yPct + 30);
    nodes.push({
      nodeId: `gn-${zoneIndex}-d${d}`,
      xPct,
      yPct,
      isPath: false,
      stepIndex: -1
    });
  }

  return {
    mode: 'guide',
    animal: zone.guideAnimal,
    nodes,
    pathNodeIds,
    homeKind: HOME_KINDS[zoneIndex % HOME_KINDS.length]
  };
}

const TOOL_TARGET_KIND: Record<CareToolId, CareTargetKind> = {
  bubble: 'sleepy-fish',
  sponge: 'muddy-shell',
  feed: 'coral-bud',
  light: 'dim-lantern'
};

const CARE_SLOTS: ReadonlyArray<{ xPct: number; yPct: number }> = [
  { xPct: 16, yPct: 36 },
  { xPct: 40, yPct: 28 },
  { xPct: 64, yPct: 34 },
  { xPct: 84, yPct: 42 },
  { xPct: 28, yPct: 66 },
  { xPct: 58, yPct: 66 }
];

function buildCareStage(zoneIndex: number, count: 5 | 6): CareStageData {
  const rng = createSeededRng(7331 + zoneIndex * 223);
  const zone = getZoneByIndex(zoneIndex);
  const tools = zone.careTools;
  const slots = shuffleSeeded(CARE_SLOTS, rng).slice(0, count);

  const objects: CareObjectSpec[] = slots.map((slot, idx) => {
    const requiredTool = tools[idx % tools.length];
    const kind = TOOL_TARGET_KIND[requiredTool];
    const creatureHint = CREATURE_ORDER[(zoneIndex + idx) % CREATURE_ORDER.length];
    return {
      objId: `cr-${zoneIndex}-${idx}`,
      kind,
      requiredTool,
      creatureHint,
      xPct: slot.xPct,
      yPct: slot.yPct
    };
  });

  return {
    mode: 'care',
    tools: [...tools],
    objects
  };
}

function buildGardenStage(zoneIndex: number, count: 5 | 6): GardenStageData {
  const zone = getZoneByIndex(zoneIndex);
  return {
    mode: 'garden',
    targetActions: count,
    rewardCreature: zone.rewardCreature,
    rewardDecor: zone.rewardDecor,
    suggestedTheme: zone.gardenTheme
  };
}

export function buildStageData(zoneIndex: number, stageIndex: number): OceanStageData {
  const z = Math.max(0, Math.min(ZONES.length - 1, Math.floor(zoneIndex)));
  const s = Math.max(0, Math.min(STAGES_PER_ZONE - 1, Math.floor(stageIndex)));
  const count = getStageTargetActions(z, s);
  const mode = getStageMode(s);
  switch (mode) {
    case 'peek':
      return buildPeekStage(z, count);
    case 'clean':
      return buildCleanStage(z, count);
    case 'guide':
      return buildGuideStage(z, count);
    case 'care':
      return buildCareStage(z, count);
    case 'garden':
      return buildGardenStage(z, count);
  }
}

export function clampGardenPoint(xPct: number, yPct: number): { xPct: number; yPct: number } {
  return {
    xPct: Math.round(Math.max(10, Math.min(90, xPct)) * 10) / 10,
    yPct: Math.round(Math.max(18, Math.min(86, yPct)) * 10) / 10
  };
}

export function createStarterGardenItems(): GardenPlacedItem[] {
  return [
    { uid: 'starter-fan', itemId: 'fan-coral', kind: 'decor', xPct: 20, yPct: 78, scale: 1.04, flipX: false },
    { uid: 'starter-kelp', itemId: 'kelp', kind: 'decor', xPct: 82, yPct: 76, scale: 1.08, flipX: true },
    { uid: 'starter-fish', itemId: 'clownfish', kind: 'creature', xPct: 38, yPct: 44, scale: 1, flipX: false }
  ];
}

export function createInitialOceanProgress(now = Date.now()): OceanProgressState {
  const starterDiscovered: GardenItemId[] = ['clownfish', 'fan-coral', 'kelp'];
  return {
    version: 1,
    screen: 'intro',
    zoneIndex: 0,
    stageIndex: 0,
    stageStep: 0,
    stageCompletedIds: [],
    completedZones: [],
    completedStages: [],
    discoveredItems: starterDiscovered,
    gardenItems: createStarterGardenItems(),
    gardenTheme: 'turquoise',
    gardenActionsInStage: 0,
    selectedGardenItem: 'clownfish',
    totalActionsCompleted: 0,
    gentleMissStreak: 0,
    completedOnce: false,
    playthroughCount: 0,
    updatedAt: now
  };
}

export function unlockZoneRewards(
  discovered: GardenItemId[],
  zoneIndex: number
): GardenItemId[] {
  const zone = getZoneByIndex(zoneIndex);
  const next = [...discovered];
  for (const item of [zone.rewardCreature, zone.rewardDecor]) {
    if (!next.includes(item)) {
      next.push(item);
    }
  }
  return next;
}

export function isZoneUnlocked(state: OceanProgressState, zoneIndex: number): boolean {
  if (zoneIndex <= 0) return true;
  if (state.completedOnce) return true;
  const prevZone = ZONES[zoneIndex - 1];
  return (
    state.completedZones.includes(prevZone.id) ||
    state.completedZones.includes(ZONES[zoneIndex].id) ||
    zoneIndex <= state.zoneIndex
  );
}

/** Hitung ulang total aksi tersimpan secara akurat dari stage yang selesai + aksi aktif */
export function recalculateTotalActions(state: OceanProgressState): number {
  let total = 0;
  for (const key of state.completedStages) {
    const [zId, sRaw] = key.split(':');
    const zIdx = ZONES.findIndex((z) => z.id === zId);
    const sIdx = Number(sRaw);
    if (zIdx >= 0 && Number.isInteger(sIdx) && sIdx >= 0 && sIdx < STAGES_PER_ZONE) {
      total += getStageTargetActions(zIdx, sIdx);
    }
  }
  const activeKey = makeStageKey(getZoneByIndex(state.zoneIndex).id, state.stageIndex);
  if (state.screen === 'play' && !state.completedStages.includes(activeKey)) {
    const maxActions = getStageTargetActions(state.zoneIndex, state.stageIndex);
    total += Math.min(maxActions, Math.max(0, state.stageStep));
  }
  return Math.min(getTotalMeaningfulActions(), total);
}

/** Catat 1 aksi bermakna pada tahap saat ini dan majukan progres bila selesai */
export function recordStageAction(
  prev: OceanProgressState,
  actionId: string,
  now = Date.now()
): { state: OceanProgressState; stageCompleted: boolean; zoneCompleted: boolean; gameCompleted: boolean } {
  const zone = getZoneByIndex(prev.zoneIndex);
  const stageKey = makeStageKey(zone.id, prev.stageIndex);
  const target = getStageTargetActions(prev.zoneIndex, prev.stageIndex);

  if (prev.stageCompletedIds.includes(actionId)) {
    return { state: prev, stageCompleted: false, zoneCompleted: false, gameCompleted: false };
  }

  const nextCompletedIds = [...prev.stageCompletedIds, actionId].slice(0, target);
  const nextStep = Math.min(target, nextCompletedIds.length);
  const stageCompleted = nextStep >= target;

  let nextState: OceanProgressState = {
    ...prev,
    stageStep: nextStep,
    stageCompletedIds: nextCompletedIds,
    gentleMissStreak: 0,
    updatedAt: now
  };

  if (!stageCompleted) {
    nextState.totalActionsCompleted = recalculateTotalActions(nextState);
    return { state: nextState, stageCompleted: false, zoneCompleted: false, gameCompleted: false };
  }

  const nextCompletedStages = prev.completedStages.includes(stageKey)
    ? prev.completedStages
    : [...prev.completedStages, stageKey];

  const isLastStageInZone = prev.stageIndex >= STAGES_PER_ZONE - 1;
  const nextDiscovered = isLastStageInZone
    ? unlockZoneRewards(prev.discoveredItems, prev.zoneIndex)
    : prev.discoveredItems;

  if (!isLastStageInZone) {
    // Saat masuk ke tahap Taman Karang (index 4), langsung buka hadiah wilayah agar anak bisa menatanya!
    const enteringGarden = prev.stageIndex + 1 === STAGES_PER_ZONE - 1;
    const rewardDiscovered = enteringGarden
      ? unlockZoneRewards(nextDiscovered, prev.zoneIndex)
      : nextDiscovered;

    nextState = {
      ...nextState,
      stageIndex: prev.stageIndex + 1,
      stageStep: 0,
      stageCompletedIds: [],
      gardenActionsInStage: 0,
      discoveredItems: rewardDiscovered,
      selectedGardenItem: enteringGarden ? zone.rewardCreature : prev.selectedGardenItem,
      gardenTheme: enteringGarden ? zone.gardenTheme : prev.gardenTheme,
      completedStages: nextCompletedStages,
      screen: 'play'
    };
    nextState.totalActionsCompleted = recalculateTotalActions(nextState);
    return { state: nextState, stageCompleted: true, zoneCompleted: false, gameCompleted: false };
  }

  // Tahap Taman Karang selesai -> Wilayah selesai!
  const nextCompletedZones = prev.completedZones.includes(zone.id)
    ? prev.completedZones
    : [...prev.completedZones, zone.id];

  const allZonesDone = nextCompletedZones.length >= ZONES.length;

  nextState = {
    ...nextState,
    completedStages: nextCompletedStages,
    completedZones: nextCompletedZones,
    discoveredItems: nextDiscovered,
    stageStep: target,
    screen: allZonesDone && prev.zoneIndex === ZONES.length - 1 ? 'complete' : 'zone-complete',
    completedOnce: prev.completedOnce || allZonesDone,
    playthroughCount:
      allZonesDone && !prev.completedOnce ? prev.playthroughCount + 1 : prev.playthroughCount
  };
  nextState.totalActionsCompleted = recalculateTotalActions(nextState);

  return {
    state: nextState,
    stageCompleted: true,
    zoneCompleted: true,
    gameCompleted: allZonesDone && prev.zoneIndex === ZONES.length - 1
  };
}

export function advanceFromZoneComplete(
  prev: OceanProgressState,
  now = Date.now()
): OceanProgressState {
  const nextZoneIndex = prev.zoneIndex + 1;
  if (nextZoneIndex >= ZONES.length) {
    return {
      ...prev,
      screen: 'complete',
      completedOnce: true,
      updatedAt: now
    };
  }
  return {
    ...prev,
    screen: 'play',
    zoneIndex: nextZoneIndex,
    stageIndex: 0,
    stageStep: 0,
    stageCompletedIds: [],
    gardenActionsInStage: 0,
    gentleMissStreak: 0,
    updatedAt: now
  };
}

export function startZone(
  prev: OceanProgressState,
  zoneIndex: number,
  now = Date.now()
): OceanProgressState {
  const clamped = Math.max(0, Math.min(ZONES.length - 1, Math.floor(zoneIndex)));
  const zone = getZoneByIndex(clamped);
  // Bila zona sedang berjalan belum selesai, lanjutkan tahapnya; bila sudah selesai atau baru, mulai dari tahap 0
  const resumingSame =
    prev.zoneIndex === clamped &&
    prev.stageStep < getStageTargetActions(clamped, prev.stageIndex) &&
    !prev.completedZones.includes(zone.id);

  const stageIndex = resumingSame ? prev.stageIndex : 0;
  return {
    ...prev,
    screen: 'play',
    zoneIndex: clamped,
    stageIndex,
    stageStep: resumingSame ? prev.stageStep : 0,
    stageCompletedIds: resumingSame ? prev.stageCompletedIds : [],
    gardenActionsInStage: resumingSame ? prev.gardenActionsInStage : 0,
    gentleMissStreak: 0,
    updatedAt: now
  };
}

export function placeItemInGarden(
  prev: OceanProgressState,
  itemId: GardenItemId,
  xPct: number,
  yPct: number,
  now = Date.now()
): OceanProgressState {
  const pt = clampGardenPoint(xPct, yPct);
  const uid = `gi-${now.toString(36)}-${prev.gardenItems.length}-${Math.round(pt.xPct)}`;
  const entry: GardenPlacedItem = {
    uid,
    itemId,
    kind: isCreatureItem(itemId) ? 'creature' : 'decor',
    xPct: pt.xPct,
    yPct: pt.yPct,
    scale: isCreatureItem(itemId) ? 1.0 : 1.05,
    flipX: pt.xPct > 55
  };
  const items = [...prev.gardenItems, entry];
  const trimmed = items.length > MAX_GARDEN_ITEMS ? items.slice(items.length - MAX_GARDEN_ITEMS) : items;
  return {
    ...prev,
    gardenItems: trimmed,
    selectedGardenItem: itemId,
    updatedAt: now
  };
}

export function moveGardenItem(
  prev: OceanProgressState,
  uid: string,
  xPct: number,
  yPct: number,
  now = Date.now()
): OceanProgressState {
  const pt = clampGardenPoint(xPct, yPct);
  return {
    ...prev,
    gardenItems: prev.gardenItems.map((item) =>
      item.uid === uid ? { ...item, xPct: pt.xPct, yPct: pt.yPct, flipX: pt.xPct > item.xPct ? false : pt.xPct < item.xPct ? true : item.flipX } : item
    ),
    updatedAt: now
  };
}

export function removeGardenItem(
  prev: OceanProgressState,
  uid: string,
  now = Date.now()
): OceanProgressState {
  return {
    ...prev,
    gardenItems: prev.gardenItems.filter((item) => item.uid !== uid),
    updatedAt: now
  };
}

export function summarizeOceanProgress(state: OceanProgressState): OceanProgressSummary {
  const totalTargetActions = getTotalMeaningfulActions();
  const totalStages = ZONES.length * STAGES_PER_ZONE;
  const totalActionsCompleted = Math.min(totalTargetActions, Math.max(0, state.totalActionsCompleted));
  const completedZoneCount = state.completedZones.length;
  const completedStageCount = state.completedStages.length;
  const hasInProgress =
    !state.completedOnce &&
    (completedZoneCount > 0 || completedStageCount > 0 || state.stageStep > 0 || state.totalActionsCompleted > 0);
  const percent =
    totalTargetActions > 0
      ? Math.round((totalActionsCompleted / totalTargetActions) * 100)
      : 0;

  return {
    completedZoneCount,
    totalZones: ZONES.length,
    completedStageCount,
    totalStages,
    discoveredCount: state.discoveredItems.length,
    totalCollectibles: ALL_COLLECTIBLES.length,
    totalActionsCompleted,
    totalTargetActions,
    currentZoneNumber: Math.min(ZONES.length, state.zoneIndex + 1),
    currentStageNumber: Math.min(STAGES_PER_ZONE, state.stageIndex + 1),
    percent,
    hasInProgress,
    completedOnce: state.completedOnce
  };
}
