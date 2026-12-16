import {rangeFix} from "./rules.mjs";

// Verified against pokemon5e 0.13.0. Dual-mode, charge and teleport are separate policies.
const modes=new Map([
  ["9dCJSdSY5aQItulI",["reach",15]],["89zMzxJMqAhjS0Ne",["reach",15]],
  ["YYjoUIsLmYpno7UF",["melee",10]],["hWmcQpR6mGWpOmBv",["melee",15]],
  ["cn8DJJlFHb01YqL9",["melee",15]],
  ["qTPybM85IZOOV80J",["ranged",60]],["rdSEG4PVPYcuaOrq",["ranged",40]],
  ["gt5hkmWb41VHmEQJ",["ranged",20]],["gPSZctvcAasDkjAv",["ranged",60]]
]);
export function correction(item,id,rule){
  const ft=rangeFix(item,id,rule);
  if(ft)return {mode:"ranged",ft};
  const reviewed=modes.get(id);
  if(!reviewed)return;
  const [kind,distance]=reviewed,raw=item._source.system,weapon=raw.range,act=raw.activities[id];
  if(!weapon||weapon.long||weapon.value||raw.properties?.includes("thr")||
    (weapon.units&&weapon.units!=="ft")||act?.type!=="attack")return;
  const mode=act.attack?.type?.value;
  if(kind==="reach"){
    if(mode!=="ranged"||act.range.override||weapon.reach!==distance)return;
  }else if((kind==="ranged"?mode!=="":mode!=="ranged")||weapon.reach||
    !act.range.override||act.range.units!=="ft"||Number(act.range.value)!==distance)return;
  return {mode:kind==="ranged"?"ranged":"melee",ft:distance};
}

// DAS gap() incorporates the two tokens' footprints, scene diagonals and elevation.
export function reach(a,rule,grid,factors){
  const fix=correction(a.item,a.id,rule);
  const weapon=a.item.system.range;
  const attack=a.type==="attack";
  const ranged=a.attack?.type?.value==="ranged";
  const units=fix||rule.distance?"ft":(attack?weapon.units:a.range.units);
  if(units==="touch")return 1;
  const length=fix?.ft??rule.distance??(attack?(ranged?weapon.long||weapon.value:weapon.reach):a.range.value);
  if(!length)return attack?1:null;
  const ratio=units===grid.units?1:factors?.[units]/factors?.[grid.units];
  const cells=Number(length)*ratio/grid.distance;
  return Number.isFinite(cells)&&cells>0?Math.max(1,Math.floor(cells+1e-6)):null;
}

export function refusal(a,rule,origin,descriptors,sceneTokens,selected,grid,core){
  if(!origin||!descriptors.length)return "Selecione um alvo válido.";
  const affects=a.target.affects;
  const single=rule.intent==="single"||(!affects.choice&&Number(affects.count||1)===1);
  if((single&&descriptors.length!==1)||new Set(descriptors.map(d=>d.token)).size!==descriptors.length)
    return "Confira a quantidade de alvos.";
  const cells=reach(a,rule,grid,core.unitFactors);
  if(cells===null)return "Alcance ou unidade da cena sem conversão segura.";
  for(const d of descriptors){
    const t=sceneTokens.find(x=>x.document.uuid===d.token);
    if(!t?.actor||!t.visible||!selected.has(t)||t.actor.uuid!==d.actor)return "Alvo inválido ou alterado.";
    if(t===origin&&(a.type==="attack"||["worry-seed","forests-curse","mimic"].includes(a.item.system.identifier)))
      return "Escolha outra criatura.";
    const relation=origin.document?.disposition*t.document.disposition;
    if((affects.type==="enemy"&&(t===origin||relation===1))||(affects.type==="ally"&&relation===-1))
      return "A disposição do alvo é incompatível.";
    const gap=core.gap?.(origin,t);
    if(!Number.isFinite(gap?.cells)||gap.cells>cells||gap.vertical>cells||
      (t!==origin&&origin.checkCollision(t.center,{type:"sight",mode:"any"})))
      return "Alvo fora do alcance ou bloqueado.";
  }
}
