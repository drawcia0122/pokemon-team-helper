import officialItems from "@/data/regulations/items-m-d.json";
import { getMultiplier } from "@/lib/typeChart";
import type { PokemonEntry, TypeName } from "@/types/pokemon";

type MoveClass = "physical" | "special";
export type DamageMove = { name: string; type: TypeName; kind: MoveClass; power: number; spread?: true; hitsDefense?: true; critical?: true };
export const CHAMPIONS_MOVES: readonly DamageMove[] = [
  {name:"じしん",type:"ground",kind:"physical",power:100,spread:true},
  {name:"だいちのちから",type:"ground",kind:"special",power:90},
  {name:"10まんボルト",type:"electric",kind:"special",power:90},
  {name:"かみなり",type:"electric",kind:"special",power:110},
  {name:"ボルトチェンジ",type:"electric",kind:"special",power:70},
  {name:"ワイルドボルト",type:"electric",kind:"physical",power:90},
  {name:"インファイト",type:"fighting",kind:"physical",power:120},
  {name:"きあいだま",type:"fighting",kind:"special",power:120},
  {name:"ドレインパンチ",type:"fighting",kind:"physical",power:75},
  {name:"アイアンヘッド",type:"steel",kind:"physical",power:80},
  {name:"ゴールドラッシュ",type:"steel",kind:"special",power:120,spread:true},
  {name:"ラスターカノン",type:"steel",kind:"special",power:80},
  {name:"バレットパンチ",type:"steel",kind:"physical",power:40},
  {name:"ムーンフォース",type:"fairy",kind:"special",power:95},
  {name:"マジカルシャイン",type:"fairy",kind:"special",power:80,spread:true},
  {name:"じゃれつく",type:"fairy",kind:"physical",power:90},
  {name:"ドラゴンクロー",type:"dragon",kind:"physical",power:80},
  {name:"りゅうせいぐん",type:"dragon",kind:"special",power:130},
  {name:"りゅうのはどう",type:"dragon",kind:"special",power:85},
  {name:"しんそく",type:"normal",kind:"physical",power:80},
  {name:"ハイパーボイス",type:"normal",kind:"special",power:90,spread:true},
  {name:"れいとうビーム",type:"ice",kind:"special",power:90},
  {name:"ふぶき",type:"ice",kind:"special",power:110,spread:true},
  {name:"こおりのつぶて",type:"ice",kind:"physical",power:40},
  {name:"アイススピナー",type:"ice",kind:"physical",power:80},
  {name:"かえんほうしゃ",type:"fire",kind:"special",power:90},
  {name:"ねっぷう",type:"fire",kind:"special",power:95,spread:true},
  {name:"フレアドライブ",type:"fire",kind:"physical",power:120},
  {name:"オーバーヒート",type:"fire",kind:"special",power:130},
  {name:"なみのり",type:"water",kind:"special",power:90,spread:true},
  {name:"ハイドロポンプ",type:"water",kind:"special",power:110},
  {name:"アクアジェット",type:"water",kind:"physical",power:40},
  {name:"ウェーブタックル",type:"water",kind:"physical",power:120},
  {name:"シャドーボール",type:"ghost",kind:"special",power:80},
  {name:"かげうち",type:"ghost",kind:"physical",power:40},
  {name:"ドゲザン",type:"dark",kind:"physical",power:85},
  {name:"あくのはどう",type:"dark",kind:"special",power:80},
  {name:"ふいうち",type:"dark",kind:"physical",power:70},
  {name:"いわなだれ",type:"rock",kind:"physical",power:75,spread:true},
  {name:"ストーンエッジ",type:"rock",kind:"physical",power:100},
  {name:"パワージェム",type:"rock",kind:"special",power:80},
  {name:"ブレイブバード",type:"flying",kind:"physical",power:120},
  {name:"エアスラッシュ",type:"flying",kind:"special",power:75},
  {name:"サイコキネシス",type:"psychic",kind:"special",power:90},
  {name:"サイコショック",type:"psychic",kind:"special",power:80,hitsDefense:true},
  {name:"リーフストーム",type:"grass",kind:"special",power:130},
  {name:"エナジーボール",type:"grass",kind:"special",power:90},
  {name:"ウッドハンマー",type:"grass",kind:"physical",power:120},
  {name:"トリックフラワー",type:"grass",kind:"physical",power:70,critical:true},
  {name:"とんぼがえり",type:"bug",kind:"physical",power:70},
  {name:"むしのさざめき",type:"bug",kind:"special",power:90},
  {name:"ヘドロばくだん",type:"poison",kind:"special",power:90},
  {name:"どくづき",type:"poison",kind:"physical",power:80}
];

const boostItems: Partial<Record<TypeName,string>> = {
  normal:"シルクのスカーフ",fire:"もくたん",water:"しんぴのしずく",electric:"じしゃく",grass:"きせきのタネ",ice:"とけないこおり",
  fighting:"くろおび",poison:"どくバリ",ground:"やわらかいすな",flying:"するどいくちばし",psychic:"まがったスプーン",
  bug:"ぎんのこな",rock:"かたいいし",ghost:"のろいのおふだ",dragon:"りゅうのキバ",dark:"くろいメガネ",steel:"メタルコート",fairy:"ようせいのハネ"
};
const resistItems: Record<TypeName,string> = {
  normal:"ホズのみ",fire:"オッカのみ",water:"イトケのみ",electric:"ソクノのみ",grass:"リンドのみ",ice:"ヤチェのみ",
  fighting:"ヨプのみ",poison:"ビアーのみ",ground:"シュカのみ",flying:"バコウのみ",psychic:"ウタンのみ",bug:"タンガのみ",
  rock:"ヨロギのみ",ghost:"カシブのみ",dragon:"ハバンのみ",dark:"ナモのみ",steel:"リリバのみ",fairy:"ロゼルのみ"
};
export const ATTACK_ITEMS = ["こだわりハチマキ","こだわりメガネ","いのちのたま","たつじんのおび","ちからのハチマキ","ものしりメガネ","でんきだま","ノーマルジュエル",...Object.values(boostItems)];
export const DEFENSE_ITEMS = ["とつげきチョッキ","きあいのタスキ","ふうせん",...Object.values(resistItems)];
export const M_D_ITEMS = officialItems;
export const NO_EFFECT_ITEMS = ["こだわりスカーフ","どくどくだま","かえんだま","じゃくてんほけん","ものまねハーブ","ビビリだま","たべのこし","オボンのみ","ゴツゴツメット"];
export const DAMAGE_ITEMS = [...new Set([...ATTACK_ITEMS,...DEFENSE_ITEMS,...NO_EFFECT_ITEMS])];
export type NatureMod = -1 | 0 | 1;
export const DEFENSIVE_ABILITY_LABELS = {
  levitate: "ふゆう",
  flashfire: "もらいび",
  waterabsorb: "ちょすい",
  voltabsorb: "ちくでん",
  multiscale: "マルチスケイル",
  filter: "フィルター／ハードロック"
} as const;
export type DefensiveAbility = keyof typeof DEFENSIVE_ABILITY_LABELS;

// Only known choices are exposed for each form. Do not infer abilities from usage shares.
const AUTO_LEVITATE = new Set(["rotom", "rotom-heat", "rotom-wash", "rotom-frost", "rotom-fan", "rotom-mow", "latias", "latios"]);
const SUPPORTED_OPTIONAL: Partial<Record<string, DefensiveAbility>> = {
  heatran: "flashfire",
  vaporeon: "waterabsorb",
  jolteon: "voltabsorb",
  dragonite: "multiscale",
  "aggron-mega": "filter",
  rhyperior: "filter"
};
export function getDamageAbilityOption(slug: string): { id: DefensiveAbility; label: string; automatic: boolean } | null {
  const automatic = AUTO_LEVITATE.has(slug);
  const id = automatic ? "levitate" : SUPPORTED_OPTIONAL[slug];
  if (!id) return null;
  const label = slug === "aggron-mega" ? "フィルター" :
    slug === "rhyperior" ? "ハードロック" : DEFENSIVE_ABILITY_LABELS[id];
  return { id, label, automatic };
}
export function resolveDamageAbility(slug: string, selected?: DefensiveAbility | ""): DefensiveAbility | "" {
  const option = getDamageAbilityOption(slug);
  if (selected === undefined) return option?.automatic ? option.id : "";
  return option?.id === selected ? selected : "";
}
export type DamageOptions = {
  attackItem?: string; defenseItem?: string;
  attackSP?: number; defenseSP?: number; hpSP?: number;
  attackNature?: NatureMod; defenseNature?: NatureMod;
  attackStage?: number; defenseStage?: number;
  spread?: boolean; burn?: boolean; critical?: boolean;
  ability?: "" | DefensiveAbility;
  weather?: "" | "sun" | "rain";
};
const bounded = (n: number | undefined, lo: number, hi: number) =>
  typeof n === "number" && Number.isFinite(n) ? Math.max(lo, Math.min(hi, Math.trunc(n))) : 0;
const fixed = (value: number, modifier: number) => Math.floor((value * modifier + 2047) / 4096);
const chain = (a: number, b: number) => Math.floor((a * b + 2048) / 4096);
const staged = (stat: number, rank: number) =>
  rank >= 0 ? Math.floor(stat * (2 + rank) / 2) : Math.floor(stat * 2 / (2 - rank));
function battleStat(base: number, sp: number | undefined, nature: NatureMod = 0) {
  return Math.floor((base + 20 + bounded(sp, 0, 32)) * (10 + nature) / 10);
}

export function calculateChampionsDamage(attacker: PokemonEntry, defender: PokemonEntry, move: DamageMove, o: DamageOptions = {}) {
  if (!attacker.baseStats || !defender.baseStats) return null;
  const hp = defender.speciesId === 292 ? 1 : defender.baseStats.hp + 75 + bounded(o.hpSP, 0, 32);
  const physical = move.kind === "physical";
  const hitsDefense = physical || !!move.hitsDefense;
  const critical = move.critical || o.critical;
  const itemA = attacker.formKind === "mega" ? "" : o.attackItem;
  const itemD = defender.formKind === "mega" ? "" : o.defenseItem;
  let attackStage = bounded(o.attackStage, -6, 6);
  let defenseStage = bounded(o.defenseStage, -6, 6);
  if (critical) { attackStage = Math.max(0, attackStage); defenseStage = Math.min(0, defenseStage); }
  let attack = staged(battleStat(attacker.baseStats[physical ? "attack" : "specialAttack"], o.attackSP, o.attackNature), attackStage);
  let defense = staged(battleStat(defender.baseStats[hitsDefense ? "defense" : "specialDefense"], o.defenseSP, o.defenseNature), defenseStage);
  let power = move.power;
  let effectiveness = getMultiplier(move.type, defender.types);
  const effects: string[] = [];
  if ((itemA === "こだわりハチマキ" && physical) || (itemA === "こだわりメガネ" && !physical)) {
    attack = fixed(attack, 6144); effects.push(itemA);
  }
  if (itemA === "でんきだま" && attacker.speciesId === 25) { attack *= 2; effects.push(itemA); }
  if (itemD === "とつげきチョッキ" && !hitsDefense) { defense = fixed(defense, 6144); effects.push(itemD); }
  if (itemA && itemA === boostItems[move.type]) { power = fixed(power, 4915); effects.push(itemA); }
  if ((itemA === "ちからのハチマキ" && physical) || (itemA === "ものしりメガネ" && !physical)) {
    power = fixed(power, 4505); effects.push(itemA);
  }
  if (itemA === "ノーマルジュエル" && move.type === "normal") { power = fixed(power, 5325); effects.push(itemA); }
  if (itemD === "ふうせん" && move.type === "ground") { effectiveness = 0; effects.push(itemD); }
  if ((o.ability === "levitate" && move.type === "ground") ||
      (o.ability === "flashfire" && move.type === "fire") ||
      (o.ability === "waterabsorb" && move.type === "water") ||
      (o.ability === "voltabsorb" && move.type === "electric")) {
    effectiveness = 0; effects.push(DEFENSIVE_ABILITY_LABELS[o.ability]);
  }
  let base = Math.floor(22 * power * Math.max(1, attack) / Math.max(1, defense) / 50) + 2;
  if (move.spread && o.spread) base = fixed(base, 3072);
  if ((o.weather === "sun" && move.type === "fire") || (o.weather === "rain" && move.type === "water")) base = fixed(base, 6144);
  if ((o.weather === "sun" && move.type === "water") || (o.weather === "rain" && move.type === "fire")) base = fixed(base, 2048);
  if (critical) base = Math.floor(base * 1.5);
  let final = 4096;
  if (o.ability === "multiscale") { final = chain(final, 2048); effects.push("マルチスケイル"); }
  if (o.ability === "filter" && effectiveness > 1) { final = chain(final, 3072); effects.push("フィルター／ハードロック"); }
  if (itemA === "いのちのたま") { final = chain(final, 5324); effects.push(itemA); }
  if (itemA === "たつじんのおび" && effectiveness > 1) { final = chain(final, 4915); effects.push(itemA); }
  if (itemD && itemD === resistItems[move.type] && (effectiveness > 1 || (move.type === "normal" && effectiveness > 0))) {
    final = chain(final, 2048); effects.push(itemD);
  }
  const stab = attacker.types.includes(move.type) ? 6144 : 4096;
  const raw = Array.from({length: 16}, (_, i) => {
    if (!effectiveness) return 0;
    const typed = Math.floor(fixed(Math.floor(base * (85 + i) / 100), stab) * effectiveness);
    const afterBurn = o.burn && physical ? Math.floor(typed / 2) : typed;
    return Math.max(1, fixed(afterBurn, final));
  });
  const sash = itemD === "きあいのタスキ" && raw.some((n) => n >= hp);
  if (sash) effects.push("きあいのタスキ");
  const rolls = sash ? raw.map((n) => Math.min(n, hp - 1)) : raw;
  return { hp, rolls, min: rolls[0], max: rolls[15], koRolls: rolls.filter((n) => n >= hp).length, effects };
}
