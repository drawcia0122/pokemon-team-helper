import appMetaData from "@/data/appMeta.json";
import pokemonData from "@/data/pokemon.json";
import {
  compareArticleRegulation,
  selectSeasonForArticleImport
} from "@/lib/articleImport";
import { getBuildArticles } from "@/lib/buildArticles";
import {
  getAvailablePokemonBySeason,
  getLatestSeasonId,
  getRegulationAvailabilitySummary,
  getRegulationForSeason,
  getRegulationDefinitions,
  getSeasonMeta,
  getSeasonDefinitions,
  getSeasonOptions,
  resolveArticleSeasonId,
  resolveStoredSeasonId,
  selectLatestSeasonDefinition
} from "@/lib/regulations";
import { getAdvisorMoveAccuracy } from "@/lib/advisorMoveQuality";
import { parseStoredTeam, serializeTeam } from "@/lib/teamStorage";
import { validateRegulationDefinitions } from "@/lib/regulationValidation";
import type { BuildArticle } from "@/types/buildArticle";
import type {
  AppMeta,
  PokemonEntry,
  SeasonDefinition,
  TeamSlot
} from "@/types/pokemon";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

const appMeta = appMetaData as AppMeta;
const articles = getBuildArticles();
const pokemon = pokemonData as PokemonEntry[];
const regulations = getRegulationDefinitions();
const july18Jst = new Date("2026-07-18T12:00:00+09:00");
const regulationBArticle = articles.find(
  (article) => article.builderSeasonId === "season-m3"
);
assert(regulationBArticle, "M-3の記事がありません");

assert(
  selectLatestSeasonDefinition(appMeta.seasons, july18Jst)?.id === "season-m4",
  "2026-07-18時点の開催中シーズンM-4を取得できません"
);
assert(
  getLatestSeasonId(july18Jst) === "season-m4",
  "最新シーズンIDがM-4ではありません"
);
assert(
  getRegulationForSeason("season-m4")?.id === "M-B" &&
    getRegulationForSeason("season-m3")?.id === "M-B" &&
    getRegulationForSeason("season-m2")?.id === "M-A" &&
    getRegulationForSeason("season-m1")?.id === "M-A",
  "M-1〜M-4とルールの対応が不正です"
);
assert(
  JSON.stringify(getSeasonDefinitions().map((season) => season.id)) ===
    JSON.stringify([9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => `season-m${n}`)),
  "シーズン一覧が新しい順ではありません"
);

assert(
  resolveStoredSeasonId(null, july18Jst) === "season-m4",
  "初回アクセス時にM-4を選択できません"
);
assert(
  resolveStoredSeasonId("season-m2", july18Jst) === "season-m2",
  "有効な保存済みM-2を復元できません"
);
assert(
  resolveStoredSeasonId("unknown-season", july18Jst) === "season-m4",
  "不正な保存済みシーズンからM-4へフォールバックできません"
);
assert(
  resolveStoredSeasonId("season1", july18Jst) === "season-m1" &&
    resolveStoredSeasonId("season2", july18Jst) === "season-m2" &&
    resolveStoredSeasonId("all", july18Jst) === "season-m3",
  "旧保存値のシーズン移行が不正です"
);
assert(
  resolveStoredSeasonId("all", july18Jst) !== "all" &&
    !appMeta.seasonIds.includes("all") &&
    getSeasonOptions().every((option) => option.id !== "all"),
  "旧互換ID all が新規保存・選択される状態です"
);

const m2Pokemon = getAvailablePokemonBySeason("season-m2");
const m3Pokemon = getAvailablePokemonBySeason("season-m3");
const m4Pokemon = getAvailablePokemonBySeason("season-m4");
assert(m2Pokemon.length === 277, "M-2の使用可能フォーム数が277件ではありません");
assert(m2Pokemon.length > 0, "M-2の使用可能ポケモンが0体です");
assert(
  m3Pokemon.length === 313 && m4Pokemon.length === 313,
  "M-3とM-4がM-Bの313フォームを共通参照していません"
);
const m4Availability = getRegulationAvailabilitySummary(
  pokemon,
  getRegulationForSeason("season-m4")
);
assert(
  m4Availability.speciesCount === 208 &&
    m4Availability.selectableFormCount === 313 &&
    m4Availability.explicitFormCount === 235 &&
    m4Availability.inheritedMegaCount === 78,
  "M-Bの208種・明示235フォーム・継承メガ78件の内訳が不正です"
);
assert(
  m4Pokemon.length < pokemon.length,
  "M-Bで全ポケモンを無条件に使用可能としています"
);
assert(
  m4Pokemon.some(
    (entry) => !m2Pokemon.some((m2Entry) => m2Entry.slug === entry.slug)
  ),
  "シーズン変更後に使用可能判定が更新されません"
);

const retainedTeam: TeamSlot[] = [
  { id: "slot-1", mode: "pokemon", pokemonSlug: "bulbasaur" }
];
const retainedTeamSnapshot = JSON.stringify(retainedTeam);
getAvailablePokemonBySeason("season-m4");
assert(
  JSON.stringify(retainedTeam) === retainedTeamSnapshot,
  "シーズン変更時に現在のパーティが自動削除されました"
);

assert(
  resolveArticleSeasonId(
    regulationBArticle.regulation,
    regulationBArticle.season,
    regulationBArticle.builderSeasonId
  ) === "season-m3",
  "記事の正式シーズンIDを解決できません"
);
const differentSeason = compareArticleRegulation(
  regulationBArticle,
  "season-m4"
);
assert(
  differentSeason.differs &&
    differentSeason.articleRegulation?.id === "M-B" &&
    differentSeason.currentRegulation?.id === "M-B" &&
    differentSeason.articleSeason?.id === "season-m3" &&
    differentSeason.currentSeason?.id === "season-m4",
  "同じM-B内のM-3記事とM-4画面のシーズン差を判定できません"
);
assert(
  selectSeasonForArticleImport(regulationBArticle, "season-m4", "article") ===
    "season-m3",
  "記事のM-3へ切り替えて取り込めません"
);
assert(
  selectSeasonForArticleImport(regulationBArticle, "season-m4", "current") ===
    "season-m4",
  "現在のM-4を維持して取り込めません"
);
assert(
  !compareArticleRegulation(regulationBArticle, "season-m3").differs,
  "同じルール・シーズンを差異ありと判定しました"
);

const unknownRuleArticle: BuildArticle = {
  ...regulationBArticle,
  id: "unknown-rule-runtime",
  regulation: "UNKNOWN"
};
assert(
  !compareArticleRegulation(unknownRuleArticle, "season-m4")
    .canSwitchToArticle,
  "未対応ルールを暗黙に変換しました"
);

const m4WithRegulationA: BuildArticle = {
  ...regulationBArticle,
  id: "m4-with-regulation-a",
  regulation: "M-A",
  season: "M-4",
  builderSeasonId: "season-m4"
};
assert(
  validateRegulationDefinitions(appMeta, regulations, [m4WithRegulationA]).some(
    (error) => error.includes("記事のルールとシーズンが矛盾しています")
  ),
  "M-4 + M-Aの記事を拒否できません"
);
const m2WithRegulationB: BuildArticle = {
  ...regulationBArticle,
  id: "m2-with-regulation-b",
  regulation: "M-B",
  season: "M-2",
  builderSeasonId: "season-m2"
};
assert(
  validateRegulationDefinitions(appMeta, regulations, [m2WithRegulationB]).some(
    (error) => error.includes("記事のルールとシーズンが矛盾しています")
  ),
  "M-2 + M-Bの記事を拒否できません"
);

const noActiveSeasonTime = new Date("2030-01-01T12:00:00+09:00");
assert(
  selectLatestSeasonDefinition(appMeta.seasons, noActiveSeasonTime)?.id ===
    "season-m9",
  "開催中がない場合に開始日が最も新しいシーズンを選択できません"
);
const seasonsWithoutDates: SeasonDefinition[] = appMeta.seasons.map(
  (season, index) => ({
    ...season,
    startAt: null,
    endAt: null,
    displayOrder: index
  })
);
assert(
  selectLatestSeasonDefinition(seasonsWithoutDates, july18Jst)?.displayOrder ===
    appMeta.seasons.length - 1,
  "日付不足時にdisplayOrderが最大のシーズンを選択できません"
);
const equalFallbackSeasons = seasonsWithoutDates.map((season) => ({
  ...season,
  displayOrder: 0
}));
assert(
  selectLatestSeasonDefinition(equalFallbackSeasons, july18Jst) ===
    equalFallbackSeasons[0],
  "最終フォールバックで定義配列の先頭を選択できません"
);

console.log("[ok] 正式シーズン・最新判定・保存移行・記事整合性を検証しました");

for (const [time, expected] of [
  ["2026-12-02T10:59:59+09:00", "season-m8"],
  ["2026-12-02T11:00:00+09:00", "season-m8"],
  ["2026-12-02T14:59:59+09:00", "season-m8"],
  ["2026-12-02T15:00:00+09:00", "season-m9"]
]) {
  assert(getLatestSeasonId(new Date(time)) === expected, `Default at ${time} should be ${expected}`);
}
assert(selectLatestSeasonDefinition(appMeta.seasons, new Date("2026-01-01")) === null, "A future season was selected");
const oldTeam: TeamSlot[] = [
  { id: "first", mode: "pokemon", pokemonSlug: "empoleon" },
  { id: "second", mode: "pokemon", pokemonSlug: "landorus-therian" }
];
assert(JSON.stringify(parseStoredTeam(serializeTeam(oldTeam))) === JSON.stringify(oldTeam), "Historical team changed");
assert(resolveStoredSeasonId("season-m4", new Date("2026-12-02T16:00:00+09:00")) === "season-m4", "Saved season changed");
const md = getAvailablePokemonBySeason("season-m9");
const mc = getAvailablePokemonBySeason("season-m8");
assert(getRegulationForSeason("season-m5")?.id === "M-B", "M-5 mapping");
for (const id of ["season-m6", "season-m7", "season-m8"]) {
  assert(getRegulationForSeason(id)?.id === "M-C", `${id} mapping`);
}
assert(mc.length === 343 && mc.filter((x) => x.formKind === "mega").length === 81, "M-C roster/count");
assert(mc.every((x) => md.some((y) => x.slug === y.slug)), "M-C roster must carry into M-D");
for (const slug of ["dondozo", "heatran-mega", "latias-mega", "greninja-battle-bond", "tatsugiri-droopy", "tatsugiri-stretchy-mega"]) {
  assert(md.some((x) => x.slug === slug && x.formSelection === "team"), `Missing selectable M-D form: ${slug}`);
  assert(!mc.some((x) => x.slug === slug) && !m4Pokemon.some((x) => x.slug === slug), `New form leaked to historical rules: ${slug}`);
}
assert(!md.some((x) => ["greninja-ash", "mewtwo", "landorus-therian"].includes(x.slug)), "Ineligible form leaked");
assert(md.filter((x) => x.formKind !== "mega").length === 288, "Official M-D entries including forms");
assert(md.filter((x) => x.formKind === "mega").length === 87, "M-D Mega entries including forms");
assert(
  md.filter((x) => x.speciesId === 931).map((x) => x.slug).sort().join(",") ===
    "squawkabilly-green-plumage,squawkabilly-yellow-plumage",
  "Official M-D Squawkabilly forms"
);
assert(!getSeasonMeta("season-m9").isProvisional && !getSeasonMeta("season-m8").isProvisional, "Verification label");
assert(appMeta.seasons.find((season) => season.id === "season-m9")?.endAt === "2027-01-06T10:59:59+09:00", "Official M-9 end");
assert(getAdvisorMoveAccuracy("rockslide") === 0.95, "Rock Slide accuracy should match December 2 patch");
assert(validateRegulationDefinitions(appMeta, regulations).length === 0, "Regulation metadata failed validation");
console.log("[ok] M-5〜M-9、切替境界、保存チーム、使用可能フォーム、いわなだれ");
