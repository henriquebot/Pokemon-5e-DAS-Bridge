import {ID,identify} from "./rules.mjs";
import media from "./media-data.mjs";
import {recipes} from "./media-recipes.mjs";

const norm=value=>String(value??"").normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g,"");
const unique=a=>[...new Set(a)];
const choices=new Map();
export function strikeFor(key){
  if(choices.has(key))return choices.get(key);
  const phases=recipes[key];
  if(!phases)return;
  const fx=phases.find(p=>p.kind!=="prepare"),prep=phases.find(p=>p.kind==="prepare");
  const kind=fx.kind==="projectile"?"shot":fx.kind==="heal"?"heal":"onTarget";
  const animation=fx.visual.filter(v=>v.startsWith("jb2a."));
  // DAS handles areas and BLFX on their own channels; only JB2A keys are valid here.
  if(key==="vine")animation.unshift("jb2a.entangle.02.intro.02.green");
  if(key==="flame")animation.splice(0,animation.length,"jb2a.fireball.explosion.orange");
  if(key==="toxic")animation.push("jb2a.ranged.04.projectile.01.green");
  const fallback=kind==="shot"?"jb2a.ranged.02.projectile.01.blue":"jb2a.impact.005.orange";
  const sound=phases.flatMap(p=>p.sound).find(x=>x.startsWith("psfx."));
  const result={kind,animation:unique([...animation,fallback]),impact:false,volume:0.35,
    scale:fx.scale/1.5,noCast:!prep,...(sound?{sound}:{})};
  if(prep)Object.assign(result,{cast:prep.visual.filter(x=>x.startsWith("jb2a.")),castSound:sound});
  if(prep)delete result.sound;
  choices.set(key,result);
  return result;
}
export const moveKeys=new Map(Object.entries(media).map(([k,acts])=>[k,Object.values(acts).find(x=>x!=="-")]));

// DAS normalizes names as well as identifiers. Exclude competing non-moves from
// the local world and active scene, and never overwrite a GM's item choice.
export function scopedStrikes(items,custom={}){
  const reserved=new Set(Object.keys(custom).map(norm)), moves=new Set();
  for(const item of items){
    const k=item.system?.identifier;
    if(moveKeys.has(k)&&identify(item)){moves.add(k);continue;}
    for(const text of [k,item.name,item.flags?.babele?.originalName,item.system?.type?.baseItem])
      if(text)reserved.add(norm(text));
  }
  const strikes={};
  for(const k of moves)if(!reserved.has(norm(k)))strikes[k]=strikeFor(moveKeys.get(k));
  return strikes;
}

export function registerMoves(g=game){
  const das=g.modules.get("darsh-animations"),api=das?.api;
  if(!das?.active||das.version!=="0.19.0"||!api?.register||!api.unregister)return;
  let timer;
  function refresh(){
    try{
      if(!g.settings.get(ID,"moveMedia")){api.unregister(ID);return;}
      const actors=new Set(g.actors);
      for(const token of globalThis.canvas?.tokens?.placeables??[])if(token.actor)actors.add(token.actor);
      const items=new Set(g.items);
      for(const actor of actors)for(const i of actor.items)items.add(i);
      const strikes=scopedStrikes(items,api.itemChoices?.());
      const report=api.register(ID,{animations:{},strikes});
      if(report?.errors?.length)console.warn(ID,report.errors);
    }catch(e){console.warn(ID,"Registro de golpes no DAS",e);}
  }
  refresh();
  function schedule(){clearTimeout(timer);timer=setTimeout(refresh,100);}
  for(const name of ["canvasReady","createActor","deleteActor","createToken","deleteToken","createItem","deleteItem"])
    Hooks.on(name,schedule);
  Hooks.on("updateItem",(_i,d)=>{
    if(d.name!==undefined||d.system?.identifier!==undefined||d.system?.type!==undefined||d.flags?.babele)schedule();
  });
  return refresh;
}
