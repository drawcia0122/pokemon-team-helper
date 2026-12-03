import { canRecommendMegaCandidate } from "@/lib/advisorMegaRecommendation";
import type { AdvisorSwapAction } from "@/lib/advisorSwapSimulator";
import { isThreatPokemonCandidate } from "@/lib/teamThreats";
import { getAllTypes, getMultiplier, getPokemonBySlug, resolveTeamSlot } from "@/lib/typeChart";
import type { PokemonEntry, TeamSlot, TypeName } from "@/types/pokemon";

const types = getAllTypes().map((type) => type.nameEn);

function matchups(values: TypeName[]) {
  return types.map((type) => getMultiplier(type, values));
}

function pressure(rows: number[][]) {
  return types.map((type, i) => {
    const weaknesses = rows.filter((row) => row[i] > 1).length;
    const resists = rows.filter((row) => row[i] < 1).length;
    const immunity = rows.some((row) => row[i] === 0);
    const severe = rows.filter((row) => row[i] >= 4).length;
    // Give credit for extra switch-ins only where the team is weak to the
    // attack type. An exposure already covered by another member costs less.
    const score = weaknesses === 0 ? 0 : Math.max(0,
      2 * weaknesses + severe - Math.min(weaknesses, resists) * 2 +
      (resists === 0 ? 4 : 0) - (immunity ? 1 : 0)
    );
    return { type, score, resists };
  });
}

export type AdvisorTypeFallbackCandidate = {
  pokemon: PokemonEntry;
  action: AdvisorSwapAction;
  improvements: TypeName[];
  tradeoffs: TypeName[];
  improvesOverall: boolean;
};

export function getAdvisorTypeFallback(
  team: TeamSlot[],
  availablePokemon: PokemonEntry[],
  weights: ReadonlyMap<TypeName, number> = new Map()
): AdvisorTypeFallbackCandidate[] {
  const members = team.flatMap((slot) => {
    const member = resolveTeamSlot(slot);
    return member ? [{ slot, member, chart: matchups(member.types) }] : [];
  });
  const pokemon = team.flatMap((slot) =>
    slot.mode === "pokemon" ? getPokemonBySlug(slot.pokemonSlug) ?? [] : []
  );
  if (!members.length) return [];
  const before = pressure(members.map(({ chart }) => chart));
  const usedSpecies = new Set(pokemon.map((entry) => entry.speciesId));
  const megaCount = pokemon.filter((entry) => entry.formKind === "mega").length;
  const removalOptions = team.length < 6 ? [null] : members;
  const bySpecies = new Map<number, AdvisorTypeFallbackCandidate & { score: number }>();
  for (const entry of availablePokemon) {
    if (!isThreatPokemonCandidate(entry) || usedSpecies.has(entry.speciesId)) continue;
    const chart = matchups(entry.types);
    for (const removed of removalOptions) {
      if (!canRecommendMegaCandidate({
        currentTeamSize: pokemon.length,
        currentMegaCount: megaCount,
        candidateIsMega: entry.formKind === "mega",
        actionKind: removed ? "replace" : "add",
        removedSlotContainsPokemon: removed?.slot.mode === "pokemon",
        removedPokemonIsMega: removed?.slot.mode === "pokemon" &&
          getPokemonBySlug(removed.slot.pokemonSlug)?.formKind === "mega"
      })) continue;
      const remaining = members.filter((member) => member !== removed);
      const after = pressure([...remaining.map((member) => member.chart), chart]);
      const deltas = after.map((row, i) => ({ type: row.type, value: before[i].score - row.score }));
      const improvements = deltas.filter(({ value }) => value > 0).sort((a, b) => b.value - a.value);
      const tradeoffs = deltas.filter(({ value }) => value < 0).sort((a, b) => a.value - b.value);
      // A weakness resisted by existing teammates is a reciprocal fit, not
      // a newly uncovered weakness. Count it only for additions.
      const reciprocal = removed ? 0 : before.filter((row, i) => chart[i] > 1 && row.resists > 0).length;
      const net = deltas.reduce((total, { value, type }) => total + value * (weights.get(type) ?? 1), 0);
      const improvesOverall = net > 0 && improvements.length > 0;
      const score = net + reciprocal;
      const previous = bySpecies.get(entry.speciesId);
      if (previous && (Number(previous.improvesOverall) > Number(improvesOverall) ||
          (previous.improvesOverall === improvesOverall && previous.score >= score))) continue;
      bySpecies.set(entry.speciesId, {
        pokemon: entry,
        action: removed ? {
          kind: "replace", removedSlotId: removed.slot.id, removedLabel: removed.member.label
        } : { kind: "add", removedSlotId: null, removedLabel: null },
        improvements: improvements.map(({ type }) => type),
        tradeoffs: tradeoffs.map(({ type }) => type),
        improvesOverall,
        score
      });
    }
  }
  const ranked = [...bySpecies.values()].sort((a, b) =>
    Number(b.improvesOverall) - Number(a.improvesOverall) || b.score - a.score || a.tradeoffs.length - b.tradeoffs.length ||
    bulk(b.pokemon) - bulk(a.pokemon) || a.pokemon.id - b.pokemon.id
  );
  // A preview should compare different combinations rather than six
  // equivalents with the same typing or exclusively Mega Evolution picks.
  const preview: AdvisorTypeFallbackCandidate[] = [];
  const selectedTypes = new Set<string>();
  let megaPreviews = 0;
  const hasImprovement = ranked.some((candidate) => candidate.improvesOverall);
  for (const candidate of ranked) {
    if (hasImprovement && !candidate.improvesOverall) break;
    const typing = [...candidate.pokemon.types].sort().join("/");
    const isMega = candidate.pokemon.formKind === "mega";
    if (selectedTypes.has(typing) || (isMega && megaPreviews >= 2)) continue;
    preview.push(candidate);
    selectedTypes.add(typing);
    if (isMega) megaPreviews += 1;
    if (preview.length === 6) break;
  }
  return preview;
}

function bulk(pokemon: PokemonEntry): number {
  const stats = pokemon.baseStats;
  return stats ? stats.hp + stats.defense + stats.specialDefense : 0;
}
