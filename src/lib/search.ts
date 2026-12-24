import type {
  CemeteryData,
  CemeteryLot,
  GraveSpaceSummary,
  GraveStatus,
  HeadstoneSummary,
  MonumentSearchMatch,
  LotSearchMatch,
  SearchMatch,
} from "../types";
import {
  formatGraveLabel,
  graveSelectionKey,
  lotSelectionKey,
  normalize,
  statusLabels,
} from "./format";

// Scoped arrays are replaced on edits. Build each index on the first nonblank
// query and let it go with its collection, without retaining past queries.
function collectionIndex<T, Row>(build: (record: T) => Row) {
  const cache = new WeakMap<T[], Row[]>();
  return (records: T[]) => {
    let rows = cache.get(records);
    if (!rows) {
      rows = records.map(build);
      cache.set(records, rows);
    }
    return rows;
  };
}

const statusText = new Map(
  Object.entries(statusLabels).map(([key, label]) => [key, normalize(label)]),
);
const graveIndex = collectionIndex((grave: GraveSpaceSummary) => {
  const label = formatGraveLabel(grave);
  return {
    grave,
    label,
    text: normalize(label),
    aliases: grave.labelAliases?.length
      ? grave.labelAliases.map((alias) => ({ alias, text: normalize(alias) }))
      : undefined,
    status: statusText.get(grave.status),
  };
});

const lotIndex = collectionIndex((lot: CemeteryLot) => {
  const label = [lot.section, lot.block, lot.id]
    .map((value) => value?.trim())
    .filter(Boolean)
    .join("-");
  return { lot, label, text: normalize(label), name: normalize(lot.name) };
});

const monumentIndex = collectionIndex((headstone: HeadstoneSummary) => ({
  headstone,
  text: normalize(headstone.headstoneId),
}));

export function searchGraves(
  { graves }: Pick<CemeteryData, "graves">,
  query: string,
  statuses: Set<GraveStatus>,
): SearchMatch[] {
  const cleaned = normalize(query);
  const matches: SearchMatch[] = [];
  if (!cleaned) {
    for (const grave of graves) {
      if (statuses.has(grave.status))
        matches.push({ grave, reasons: [statusLabels[grave.status]] });
    }
  } else {
    for (const { grave, label, text, aliases, status } of graveIndex(graves)) {
      if (!statuses.has(grave.status)) continue;
      const reasons: string[] = [];
      if (text.includes(cleaned)) reasons.push(`Grave: ${label}`);
      if (aliases) {
        for (const entry of aliases) {
          if (entry.text.includes(cleaned)) reasons.push(`Former grave label: ${entry.alias}`);
        }
      }
      if (status?.includes(cleaned)) reasons.push(`Status: ${statusLabels[grave.status]}`);
      if (reasons.length) matches.push({ grave, reasons });
    }
  }
  return matches.sort((a, b) =>
    graveSelectionKey(a.grave).localeCompare(graveSelectionKey(b.grave)),
  );
}

export function searchLots({ lots }: Pick<CemeteryData, "lots">, query: string): LotSearchMatch[] {
  const cleaned = normalize(query);
  if (!cleaned) return [];
  const matches: LotSearchMatch[] = [];
  for (const { lot, label, text, name } of lotIndex(lots)) {
    const reasons: string[] = [];
    if (text.includes(cleaned)) reasons.push(`Lot: ${label}`);
    if (name.includes(cleaned)) reasons.push(`Lot name: ${lot.name}`);
    if (reasons.length) matches.push({ lot, reasons });
  }
  return matches.sort((a, b) => lotSelectionKey(a.lot).localeCompare(lotSelectionKey(b.lot)));
}

export function indexSearchGraves(graves: GraveSpaceSummary[]) {
  return new Map(graves.map((grave) => [graveSelectionKey(grave), grave]));
}

export function searchMonuments(
  { headstones, graves }: Pick<CemeteryData, "headstones" | "graves">,
  query: string,
  statuses: Set<GraveStatus>,
  gravesByKey?: ReadonlyMap<string, GraveSpaceSummary>,
): MonumentSearchMatch[] {
  const cleaned = normalize(query);
  if (!cleaned) return [];
  const index = gravesByKey ?? indexSearchGraves(graves);
  const matches: MonumentSearchMatch[] = [];
  for (const { headstone, text } of monumentIndex(headstones)) {
    if (!text.includes(cleaned)) continue;
    const grave =
      headstone.gravesiteId === null
        ? undefined
        : index.get(
            graveSelectionKey({ cemeteryId: headstone.cemeteryId, id: headstone.gravesiteId }),
          );
    if (statuses.has(grave?.status ?? "unknown")) {
      matches.push({ headstone, reasons: [`Monument ID: ${headstone.headstoneId}`] });
    }
  }
  return matches.sort((a, b) => a.headstone.headstoneId.localeCompare(b.headstone.headstoneId));
}
