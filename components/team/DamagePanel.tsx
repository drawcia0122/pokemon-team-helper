"use client";

import { useMemo, useState } from "react";
import {
  ATTACK_ITEMS, calculateChampionsDamage, CHAMPIONS_MOVES, DEFENSE_ITEMS,
  M_D_ITEMS, NO_EFFECT_ITEMS, getDamageAbilityOption, resolveDamageAbility, type DamageOptions, type DefensiveAbility, type NatureMod
} from "@/lib/championsDamage";
import { getAllTypes } from "@/lib/typeChart";
import type { PokemonEntry, TeamSlot, TypeName } from "@/types/pokemon";
import styles from "./DamagePanel.module.css";

type Result = NonNullable<ReturnType<typeof calculateChampionsDamage>>;
const types = getAllTypes();
const compare = (a: PokemonEntry,b: PokemonEntry) => a.nameJa.localeCompare(b.nameJa,"ja");
const percent = (n: number) => (Math.round(n * 1000) / 10).toFixed(1);
const range = (r: Result) => `${r.min}〜${r.max} HP（${percent(r.min/r.hp)}〜${percent(r.max/r.hp)}%）`;
const ko = (r: Result) => r.koRolls === 16 ? "確定1発" : r.koRolls ? `乱数1発 ${percent(r.koRolls/16)}%` : r.max ? "1発では倒れない" : "無効";

function ItemSelect({name,value,options,disabled,onChange}: {
  name:string;value:string;options:string[];disabled?: boolean;onChange:(v:string)=>void;
}) {
  return <label>{name}
    <select value={disabled ? "" : value} disabled={disabled} onChange={e=>onChange(e.target.value)}>
      <option value="">{disabled ? "メガストーン固定" : "なし"}</option>
      <optgroup label="この計算に対応">{options.map(x=><option key={x}>{x}</option>)}</optgroup>
      <optgroup label="初撃のダメージ量には反映なし">{NO_EFFECT_ITEMS.map(x=><option key={x}>{x}</option>)}</optgroup>
    </select>
  </label>;
}

function AbilitySelect({ name, slug, value, onChange }: {
  name: string; slug: string; value?: DefensiveAbility | ""; onChange: (value: DefensiveAbility | "") => void;
}) {
  const option = getDamageAbilityOption(slug);
  if (!option) return null;
  return <label>{name}
    <select aria-label={name} value={resolveDamageAbility(slug,value)} onChange={e=>onChange(e.target.value as DefensiveAbility | "")}>
      <option value="">考慮しない</option>
      <option value={option.id}>{option.label}{option.automatic ? "（初期値）" : ""}</option>
    </select>
  </label>;
}

export function DamagePanel({pokemon, team}: {pokemon: PokemonEntry[]; team: TeamSlot[]}) {
  const [open,setOpen]=useState(false);
  const [attackerSlug,setAttacker]=useState("");
  const [defenderSlug,setDefender]=useState("");
  const [moveIndex,setMove]=useState(0);
  const [custom,setCustom]=useState({power:80,type:"normal" as TypeName,kind:"physical" as "physical"|"special"});
  const [o,setOptions]=useState<DamageOptions>({});
  const [abilities,setAbilities]=useState<Record<string,DefensiveAbility | "">>({});
  const [teamItems,setTeamItems]=useState<Record<string,string>>({});
  const set = <K extends keyof DamageOptions,>(k:K,v:DamageOptions[K]) => setOptions(prev=>({...prev,[k]:v}));
  const choices=useMemo(()=>open ? pokemon.filter(p=>p.formSelection==="team" && p.baseStats).sort(compare) : [],[open,pokemon]);
  const map=useMemo(()=>new Map(choices.map(p=>[p.slug,p])),[choices]);
  const members=team.flatMap(slot=>{
    const p=slot.mode==="pokemon" ? map.get(slot.pokemonSlug) : undefined;
    return p ? [{p,id:slot.id}] : [];
  });
  const move=CHAMPIONS_MOVES[moveIndex] ?? {...custom,name:"手入力の技",spread:true as const};
  const attacker=map.get(attackerSlug) ?? map.get("garchomp") ?? choices[0];
  const defender=map.get(defenderSlug) ?? members[0]?.p ?? map.get("heatran") ?? choices[1];
  const duelOptions={...o, ability: defender ? resolveDamageAbility(defender.slug,abilities[defender.slug]) : undefined};
  const result=attacker&&defender ? calculateChampionsDamage(attacker,defender,move,duelOptions) : null;
  const baseline=attacker&&defender&&(o.attackItem||o.defenseItem)
    ? calculateChampionsDamage(attacker,defender,move,{...duelOptions,attackItem:"",defenseItem:""}) : null;
  const group = (name: string, selected: PokemonEntry | undefined, onChange:(s:string)=>void) => <label>{name}
    <select value={selected?.slug ?? ""} onChange={e=>onChange(e.target.value)}>
      {members.length>0 && <optgroup label="登録中のパーティ">
        {Array.from(new Map(members.map(({p})=>[p.slug,p])).values()).map(p=><option key={p.slug} value={p.slug}>{p.nameJa}</option>)}
      </optgroup>}
      <optgroup label="M-Dで使えるポケモン">{choices.filter(p=>!members.some(m=>m.p.slug===p.slug)).map(p=><option key={p.slug} value={p.slug}>{p.nameJa}</option>)}</optgroup>
    </select>
  </label>;
  return <section className={styles.panel} id="damage" aria-labelledby="damage-heading">
    <h2 id="damage-heading">ダメージ計算</h2>
    <p>持ち物で確定1発が変わるか、相手の技をパーティの誰が受けられるかを比べられます。</p>
    <button className={styles.toggle} type="button" aria-expanded={open} aria-controls="damage-body" onClick={()=>setOpen(!open)}>{open?"計算を閉じる":"ダメージ計算を開く"}</button>
    <div id="damage-body" hidden={!open}>
    {open && <>
      <p>ロトムなど一部のポケモンは特性が初期値に入ります。対応する特性は「能力ポイント・性格・場の条件」またはパーティ比較欄で切り替えられます。</p>
      <div className={styles.grid}>
        {group("攻撃するポケモン",attacker,setAttacker)}
        {group("受けるポケモン",defender,setDefender)}
        <ItemSelect name="攻撃側の持ち物" value={o.attackItem??""} options={ATTACK_ITEMS} disabled={attacker?.formKind==="mega"} onChange={v=>set("attackItem",v)}/>
        <ItemSelect name="防御側の持ち物" value={o.defenseItem??""} options={DEFENSE_ITEMS} disabled={defender?.formKind==="mega"} onChange={v=>set("defenseItem",v)}/>
        <label>攻撃技
          <select value={moveIndex} onChange={e=>setMove(Number(e.target.value))}>
            {CHAMPIONS_MOVES.map((m,i)=><option value={i} key={m.name}>{m.name}</option>)}
            <option value={-1}>その他：威力・タイプを手入力</option>
          </select>
        </label>
      </div>
      {moveIndex===-1 && <div className={styles.grid}>
        <label>タイプ<select value={custom.type} onChange={e=>setCustom({...custom,type:e.target.value as TypeName})}>{types.map(t=><option key={t.nameEn} value={t.nameEn}>{t.nameJa}</option>)}</select></label>
        <label>分類<select value={custom.kind} onChange={e=>setCustom({...custom,kind:e.target.value as typeof custom.kind})}><option value="physical">物理</option><option value="special">特殊</option></select></label>
        <label>威力<input value={custom.power} type="number" min={1} max={250} inputMode="numeric" onChange={e=>setCustom({...custom,power:Math.max(1,Math.min(250,Number(e.target.value)))})}/></label>
      </div>}
      <details className={styles.details}>
        <summary>能力ポイント・性格・場の条件</summary>
        <div className={styles.grid}>
          {([["attackSP","攻撃側：攻撃／特攻SP"],["defenseSP","防御側：防御／特防SP"],["hpSP","防御側：HPSP"],["attackStage","攻撃側の能力ランク"],["defenseStage","防御側の能力ランク"]] as const).map(([key,label])=>
          <label key={key}>{label}<select value={o[key]??0} onChange={e=>set(key,Number(e.target.value))}>
            {Array.from({length:key.endsWith("SP")?33:13},(_,i)=>key.endsWith("SP")?i:i-6).map(i=><option key={i} value={i}>{i}</option>)}
          </select></label>)}
          {([["attackNature","攻撃／特攻の性格補正"],["defenseNature","防御／特防の性格補正"]] as const).map(([key,label])=>
          <label key={key}>{label}<select value={o[key]??0} onChange={e=>set(key,Number(e.target.value) as NatureMod)}><option value={0}>補正なし</option><option value={1}>上昇</option><option value={-1}>下降</option></select></label>)}
          <label>天気<select value={o.weather??""} onChange={e=>set("weather",e.target.value as DamageOptions["weather"])}><option value="">なし</option><option value="sun">晴れ</option><option value="rain">雨</option></select></label>
          {defender && <AbilitySelect name="防御側の特性" slug={defender.slug} value={abilities[defender.slug]} onChange={v=>setAbilities(prev=>({...prev,[defender.slug]:v}))}/>}
        </div>
        <div className={styles.checks}>
          {([["burn","攻撃側がやけど"],["critical","急所"],["spread","ダブルで複数に当たる"]] as const).map(([key,label])=>
            <label key={key}><input type="checkbox" disabled={key==="spread"&&!move.spread || key==="critical"&&!!move.critical} checked={key==="critical"&&move.critical || !!o[key] && (key!=="spread"||!!move.spread)} onChange={e=>set(key,e.target.checked)}/>{label}</label>)}
        </div>
      </details>
      {result && <div className={styles.result} aria-live="polite">
        <strong>{range(result)}</strong><span>{ko(result)}</span>
        {result.effects.length>0 && <small>反映：{result.effects.join("・")}</small>}
        {baseline && <small>両者とも持ち物なし：{range(baseline)} ／ {ko(baseline)}</small>}
      </div>}
      {attacker && members.length>0 && <details className={styles.details}>
        <summary>登録パーティ全員の被ダメージを比較</summary>
        <p>同じ攻撃をHP満タンで受けた場合。各メンバーはSP 0・性格補正なし・能力ランク0で比較します。対応する特性だけが反映されます。</p>
        <ul className={styles.team}>
          {members.map(({p,id}) => {
            const r=calculateChampionsDamage(attacker,p,move,{...o,hpSP:0,defenseSP:0,defenseStage:0,defenseNature:0,ability:resolveDamageAbility(p.slug,abilities[p.slug]),defenseItem:teamItems[id]});
            return <li key={id}>
              <div><strong>{p.nameJa}</strong>{r&&<small>{range(r)} ／ {ko(r)}</small>}</div>
              <ItemSelect name={`${p.nameJa}の持ち物`} value={teamItems[id]??""} options={DEFENSE_ITEMS} disabled={p.formKind==="mega"} onChange={v=>setTeamItems(prev=>({...prev,[id]:v}))}/>
              <AbilitySelect name={`${p.nameJa}の特性`} slug={p.slug} value={abilities[p.slug]} onChange={v=>setAbilities(prev=>({...prev,[p.slug]:v}))}/>
            </li>;
          })}
        </ul>
      </details>}
      <p className={styles.notes}>M-D・Lv.50・HP満タンで、技が当たったときの初撃を16通りで試算。覚える技、特性を無効化する効果、連続技、ターン終了時の効果、一覧にない特性・場の条件は判定しません。メガは変身後の姿を選択。ここでの持ち物は試算用で、保存済み編成や補完候補の順位は変えません。</p>
      <details className={styles.details}>
        <summary>M-Dの使用可能な持ち物（公式一覧：{M_D_ITEMS.items.length}件）</summary>
        <p><a href={M_D_ITEMS.source}>ポケモン公式の一覧</a>。計算に対応する持ち物は上の選択欄に表示しています。</p>
        <ul className={styles.catalog}>{M_D_ITEMS.items.map(name=><li key={name}>{name}</li>)}</ul>
      </details>
    </>}
    </div>
  </section>;
}
