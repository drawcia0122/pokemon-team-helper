import type { PokemonEntry, TypeName } from "@/types/pokemon";

export const CHAMPIONS_RANKING_SOURCE = "https://championsbattledata.com/api_guide";
export type ChampionsFormat = "Singles" | "Doubles";
export type ChampionsRanking = { updatedAt: string; ranks: ReadonlyMap<string, number> };

export function showdownKey(slug: string) {
  return slug.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function parseChampionsRanking(payload: unknown, season: string, format: ChampionsFormat): ChampionsRanking | null {
  if (!payload || typeof payload !== "object") return null;
  const raw = payload as Record<string, unknown>;
  if (raw.season !== season || raw.format !== format || typeof raw.generatedAt !== "string" ||
      !Number.isFinite(Date.parse(raw.generatedAt)) || !Array.isArray(raw.rankings)) return null;
  const ranks = new Map<string, number>();
  const positions = new Set<number>();
  for (const row of raw.rankings) {
    if (!row || typeof row.showdownId !== "string" || !/^[a-z0-9]+$/.test(row.showdownId) ||
        !Number.isSafeInteger(row.position) || row.position < 1 ||
        ranks.has(row.showdownId) || positions.has(row.position)) return null;
    ranks.set(row.showdownId, row.position);
    positions.add(row.position);
  }
  if (ranks.size < 20 || !positions.has(1) || raw.total !== ranks.size) return null;
  return { updatedAt: raw.generatedAt, ranks };
}

// Rank, not an adoption percentage: use a bounded bonus from the best
// registered opponent of each type. This does not infer move sets.
export function rankingTypeWeights(ranking: ChampionsRanking | null, available: PokemonEntry[]) {
  const weights = new Map<TypeName, number>();
  if (!ranking) return weights;
  for (const pokemon of available) {
    const position = ranking.ranks.get(showdownKey(pokemon.slug)) ?? Infinity;
    if (position > 30 || pokemon.formKind === "mega") continue;
    const weight = 1 + (31 - position) / 60;
    for (const type of pokemon.types) weights.set(type, Math.max(weight, weights.get(type) ?? 1));
  }
  return weights;
}
