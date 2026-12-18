// Pure preflight only. Never infer distance, side, form or participation from a name.
import {definitions} from "./condition-data.mjs";
import {canonical,reason} from "./condition-rules.mjs";

const ids={
  "flower-veil":"yeeL7rUpu6X90rqD",
  "pastel-veil":"Bpza6QSxHHXHIXUj",
  "shields-down":"fp6gzJnbluP4YPzO",
  "sweet-veil":"eovJfdQRwRPSsoq6"
};

export function protection(condition,provider){
  const id=canonical(condition),def=definitions[id];
  if(!def||!provider)return false;
  const {key,origin,self,ally,distanceFt,activeCombatant,meteor,grass}=provider;
  if(!Object.hasOwn(ids,key)||origin!=="Compendium.pokemon5e.pokemon_features.Item."+ids[key])return false;
  const near=Number.isFinite(distanceFt)&&distanceFt>=0&&distanceFt<=15;
  const friend=self===false&&ally===true;
  switch(key){
    case "sweet-veil":return id==="pk5easleep"&&(self===true||friend&&near);
    case "flower-veil":return friend&&near&&grass===true;
    case "pastel-veil":return id==="pk5epoisoned"&&activeCombatant===true&&(self===true||friend);
    case "shields-down":return self===true&&meteor===true&&!def.volatile;
  }
}

export function previewCondition(condition,state={},providers=[]){
  const id=canonical(condition);
  const block=reason(id,state);
  if(block)return {block};
  const active=providers.find(p=>protection(id,p));
  return active?{block:"Imunidade",key:active.key}:{block:""};
}
