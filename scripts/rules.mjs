import catalog from "./catalog.mjs";
import {capacity,feats} from "./progression.mjs";
export const ID="pokemon-das-bridge";
export function identify(item) {
  const s=item?.system, actor=item?.actor;
  if (!actor || item.type!=="weapon" || s?.type?.value!=="pokemon") return;
  const rule=catalog[s.identifier];
  if (!rule?.acts) return;
  const origin=item._stats?.compendiumSource;
  if (origin ? origin!=="Compendium.pokemon5e.pokemon_moves.Item."+rule.id :
      !actor._stats?.compendiumSource?.startsWith("Compendium.pokemon5e.")) return;
  const acts=Object.values(item._source.system.activities??{});
  if (acts.length && acts.every(a=>rule.acts[a._id]?.type===(a.type??"")) &&
    Object.entries(rule.acts).every(([id,a])=>!a.type || acts.some(b=>b._id===id))) return rule;
}
export function rangeFix(item,id,rule) {
  const raw=item._source.system, a=raw.activities[id], ft=rule?.ft;
  if (ft && a?.attack?.type?.value==="ranged" && a.range?.override && a.range.units==="ft" &&
    Number(a.range.value)===ft && !raw.range?.value && !raw.range?.long && !raw.properties?.includes("thr") &&
    (!raw.range?.units || raw.range.units==="ft")) return ft;
}
export function primary(item,rule) {
  const acts=Array.from(item.system.activities);
  if (!acts.some(a=>rule.acts[a.id]?.power)) return;
  const real=acts.filter(a=>!rule.acts[a.id]?.power && a.type);
  if (real.length===1 && real[0].canUse) return real[0];
}
export function slotsFor(actor) {
  const extra=Array.from(actor?.items??[]).filter(i=>i.system?.identifier==="extra-move" &&
    [feats.extra,"aUCaH4j9atwTTDsR"].some(id=>i._stats?.compendiumSource==="Compendium.pokemon5e.pokemon_features.Item."+id)).length;
  return capacity(extra);
}
export function plan(items) {
  const slots=slotsFor(items[0]?.actor);
  const regular=items.filter(i=>i.system.identifier!=="struggle");
  return items.filter(i=>!i.system.equipped && !i.flags?.[ID]?.manual &&
    (i.system.identifier==="struggle" || regular.length<=slots));
}
