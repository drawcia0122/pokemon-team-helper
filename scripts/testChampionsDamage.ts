import { deepStrictEqual, equal, ok } from "node:assert/strict";
import { calculateChampionsDamage, CHAMPIONS_MOVES, DAMAGE_ITEMS, M_D_ITEMS, type DamageOptions } from "../lib/championsDamage";
import { getPokemonBySlug } from "../lib/typeChart";

const hit = (a: string,b: string,m: string,o: DamageOptions = {}) => {
  const attacker=getPokemonBySlug(a);
  const defender=getPokemonBySlug(b);
  const move=CHAMPIONS_MOVES.find(x=>x.name===m);
  ok(attacker && defender && move);
  const r=calculateChampionsDamage(attacker,defender,move,o);
  ok(r);
  return r;
};
const triple = (r: ReturnType<typeof hit>) => [r.min,r.max,r.koRolls];
const eq=(o: DamageOptions={}) => hit("garchomp","heatran","じしん",o);

// Lv 50 neutral SP 0: 150 Atk vs 126 Def, 166 HP. Base 54, ground ×4, STAB ×1.5.
deepStrictEqual(eq().rolls,[268,276,276,280,288,288,292,292,300,300,304,304,312,312,316,324]);
deepStrictEqual(triple(eq({defenseItem:"シュカのみ"})),[134,162,0]);
deepStrictEqual(triple(eq({defenseItem:"シュカのみ",attackItem:"こだわりハチマキ"})),[204,240,16]);
deepStrictEqual(triple(eq({defenseItem:"シュカのみ",attackItem:"こだわりメガネ"})),[134,162,0]);
deepStrictEqual(triple(eq({defenseItem:"きあいのタスキ"})),[165,165,0]);
deepStrictEqual(triple(eq({defenseItem:"ふうせん"})),[0,0,0]);
deepStrictEqual(triple(eq({defenseItem:"とつげきチョッキ"})),triple(eq()));
ok(eq({spread:true}).max < eq().min);
equal(eq({hpSP:32}).hp,198);
ok(eq({attackSP:32,attackNature:1}).min > eq().min);
ok(eq({burn:true}).max < eq().min);
equal(eq({attackStage:-2,defenseStage:2,critical:true}).max,eq({critical:true}).max);
const meteor=(o: DamageOptions={})=>hit("latios","heatran","りゅうせいぐん",o);
deepStrictEqual(triple(meteor()),[44,52,0]);
deepStrictEqual(triple(meteor({attackItem:"こだわりメガネ"})),[66,78,0]);
deepStrictEqual(triple(meteor({defenseItem:"とつげきチョッキ"})),[29,35,0]);
equal(hit("latios","heatran","サイコショック",{defenseItem:"とつげきチョッキ"}).max,hit("latios","heatran","サイコショック").max);
equal(hit("garchomp","latios","じしん",{ability:"levitate"}).max,0);
equal(hit("garchomp","heatran-mega","じしん",{defenseItem:"ふうせん"}).max,hit("garchomp","heatran-mega","じしん").max);
equal(hit("garchomp","charizard","じしん",{attackItem:"いのちのたま"}).max,0);
ok(eq({attackItem:"たつじんのおび"}).max>eq().max);
ok(eq({attackItem:"いのちのたま"}).max>eq().max);
equal(M_D_ITEMS.items.length,178);
equal(new Set(M_D_ITEMS.items).size,178);
ok(DAMAGE_ITEMS.every(item=>M_D_ITEMS.items.includes(item)));
console.log("[ok] M-D damage rolls, KO thresholds, item conditions and official item catalog");
