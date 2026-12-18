import {rules,definitions,previewRules} from './condition-data.mjs';
export const canonical=s=>String(s).toLowerCase().replace(/^pkmn/,'pk5e');
export function decide(key,r,t,level){
 const rule=rules[key]??previewRules[key];
 if(r.cancelled||r.canceled||r.error||t.error||t.cancelled||t.canceled)return [];
 if(previewRules[key]){
   if(rule.save){
     const save=r.plan?.save;
     if(!r.plan?.attack||t.hit!==true||save?.chained!==true||typeof r.activity!=="string"||
       !r.activity.endsWith("."+rule.act)||save.activity!==r.activity.slice(0,-rule.act.length)+rule.save)return [];
   }else if(typeof rule.gate==="number"?!r.plan?.attack:!r.plan?.save)return [];
 }
 if(!rule || r.step!=='done'||t.unaffected||t.hit===false||r.plan?.heal||r.plan?.attack&&t.hit!==true)return [];
 let gate=rule.gate;
 if(key==='dizzy-punch'&&level>=17)gate=17;
 if(gate==='falha'||gate==='margem'){
  if(t.save?.success!==false)return [];
  if(gate==='margem'&&!(Number.isFinite(r.plan?.save?.dc)&&Number.isFinite(t.save.total)&&r.plan.save.dc-t.save.total>=5))return [];
 }else{
  if(t.hit!==true)return [];
  const d=(t.rerolled??r.attack?.roll)?.natural;
  if(typeof gate==='number'&&!(Number.isInteger(d)&&d>=gate&&d<=20))return [];
 }
 return rule.ids;
}
export function reason(id,{current=[],feats=[],source=[],grace=[],immune=[],combat=true}={}){
 const def=definitions[id],has=current.map(canonical);
 if(!def)return 'ID desconhecido';
 if(def.volatile&&!combat)return 'Volátil fora de combate';
 if(has.includes(id))return 'Já presente';
 if(!def.volatile&&has.some(x=>definitions[x]?.volatile===false))return 'Outra não volátil';
 if(grace.map(canonical).includes(id))return 'Proteção após cura';
 if(immune.map(canonical).includes(id)||def.immune.some(x=>feats.includes(x)))return 'Imunidade';
 if(!(id==='pk5epoisoned'&&source.includes('corrosion'))&&def.types.some(x=>feats.includes(x+'-type')))return 'Imunidade de tipo';
 return '';
}
