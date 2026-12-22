import type {
  Burial,
  CemeteryData,
  GraveSpace,
  GraveSpaceSummary,
  Headstone,
  HeadstoneSummary,
  MediaAsset,
} from "../types";

const graveKey = (grave: Pick<GraveSpaceSummary, "cemeteryId" | "id">) =>
  `${grave.cemeteryId}:${grave.id}`;

export function replaceHeadstoneInGrave(grave: GraveSpace | undefined, saved: Headstone) {
  if (!grave) return grave;
  return {
    ...grave,
    headstones: grave.headstones.map((candidate) =>
      candidate.id === saved.id ? saved : candidate,
    ),
  };
}

export function replaceHeadstoneSummary(data: CemeteryData, saved: Headstone) {
  return {
    ...data,
    headstones: (data.headstones ?? []).map((candidate) =>
      candidate.id === saved.id
        ? {
            ...candidate,
            markerTypeCode: saved.markerType.code,
            markerType: saved.markerType.label,
            markerScopeCode: saved.markerScope.code,
            markerScope: saved.markerScope.label,
            condition: saved.condition.code,
          }
        : candidate,
    ),
  };
}

export function appendHeadstoneSummary(data: CemeteryData, summary: HeadstoneSummary) {
  const headstones = data.headstones ?? [];
  return {
    ...data,
    headstones: headstones.some((candidate) => candidate.id === summary.id)
      ? headstones.map((candidate) => (candidate.id === summary.id ? summary : candidate))
      : [...headstones, summary],
  };
}

export function replaceBurialInGrave(grave: GraveSpace | undefined, saved: Burial) {
  if (!grave) return grave;
  return {
    ...grave,
    burials: grave.burials.map((candidate) => (candidate.id === saved.id ? saved : candidate)),
  };
}

export function assignLotInMapData(
  data: CemeteryData,
  selected: GraveSpaceSummary,
  lotId: string,
  section?: string,
) {
  const selectedKey = graveKey(selected);
  return {
    ...data,
    graves: data.graves.map((grave) =>
      graveKey(grave) === selectedKey
        ? { ...grave, lot: lotId, ...(section === undefined ? {} : { section }) }
        : grave,
    ),
  };
}

export function assignLotToSelectedGrave(
  current: GraveSpaceSummary | undefined,
  selected: GraveSpaceSummary,
  lotId: string,
  section?: string,
) {
  return current && graveKey(current) === graveKey(selected)
    ? { ...current, lot: lotId, ...(section === undefined ? {} : { section }) }
    : current;
}

export function removeFeatureFromGrave(grave: GraveSpace | undefined, featureId: string) {
  if (!grave) return grave;
  return {
    ...grave,
    features: (grave.features ?? []).filter((feature) => feature.id !== featureId),
    headstones: grave.headstones.map((headstone) => ({
      ...headstone,
      features: (headstone.features ?? []).filter((feature) => feature.id !== featureId),
    })),
  };
}

export function removeFeatureFromHeadstone(headstone: Headstone | undefined, featureId: string) {
  return headstone
    ? {
        ...headstone,
        features: (headstone.features ?? []).filter((feature) => feature.id !== featureId),
      }
    : headstone;
}

export function removeMediaAsset<T extends { mediaAssets: MediaAsset[] } | undefined>(
  record: T,
  assetId: string,
): T {
  return record
    ? { ...record, mediaAssets: record.mediaAssets.filter((asset) => asset.id !== assetId) }
    : record;
}

export function moveMediaAssetInRecord<T extends { mediaAssets: MediaAsset[] } | undefined>(
  record: T,
  assetId: string,
  direction: "earlier" | "later",
): T {
  if (!record) return record;
  const mediaAssets = [...record.mediaAssets];
  const currentIndex = mediaAssets.findIndex((asset) => asset.id === assetId);
  const swapIndex = currentIndex + (direction === "earlier" ? -1 : 1);
  if (currentIndex < 0 || swapIndex < 0 || swapIndex >= mediaAssets.length) return record;
  const currentAsset = mediaAssets[currentIndex];
  const swapAsset = mediaAssets[swapIndex];
  mediaAssets[currentIndex] = { ...swapAsset, displayOrder: currentIndex };
  mediaAssets[swapIndex] = { ...currentAsset, displayOrder: swapIndex };
  return { ...record, mediaAssets };
}

export function moveMediaAssetInGrave(
  grave: GraveSpace | undefined,
  assetId: string,
  direction: "earlier" | "later",
) {
  if (!grave) return grave;
  const movedGrave = moveMediaAssetInRecord(grave, assetId, direction);
  const headstones = movedGrave.headstones.map((headstone) =>
    moveMediaAssetInRecord(headstone, assetId, direction),
  );
  return headstones.every((headstone, index) => headstone === movedGrave.headstones[index])
    ? movedGrave
    : { ...movedGrave, headstones };
}

// A save may finish after navigation. Apply it only to the record that started it.
export function updateMatchingGrave<T extends Pick<GraveSpaceSummary, "id" | "cemeteryId">>(
  current: T | undefined,
  expected: Pick<GraveSpaceSummary, "id" | "cemeteryId"> | undefined,
  update: T | undefined | ((current: T | undefined) => T | undefined),
): T | undefined {
  if (!current || !expected || graveKey(current) !== graveKey(expected)) return current;
  return typeof update === "function" ? update(current) : update;
}
