import {ID,identify} from "./rules.mjs";
import media from "./media-data.mjs";
import {render} from "./media-recipes.mjs";

const lab="g14-pokemon-5e", setting="moveMedia";
const enabled=()=>game.world.id===lab && game.user.isGM && game.user.id===game.users.activeGM?.id &&
  game.settings.get(ID,setting) && game.version==="14.371" && game.system.version==="6.1.2" &&
  game.modules.get("pokemon5e")?.version==="0.13.0" && game.modules.get("dnd5e-combat")?.version==="0.306.0";
const resolve=uuid=>typeof uuid==="string"?fromUuidSync(uuid,{strict:false}):null;
const rivals=["autoanimations","boss-loot-assets-premium"];

export async function freeChannel(act,modules){
  const das=modules.get("darsh-animations");
  if(!das?.active)return !rivals.some(id=>modules.get(id)?.active);
  if(das.version!=="0.19.0"||!das.api?.describe)return false;
  // describe() uses the main activity. Never extrapolate from another activity.
  const acts=Array.from(act.item.system.activities);
  const main=acts.find(a=>a.target?.template?.type&&a.type!=="attack")??
    acts.find(a=>["attack","save","heal","damage"].includes(a.type));
  if(main?.id!==act.id)return false;
  const owner=await das.api.describe({item:act.item});
  if(owner?.identifier!==act.item.system.identifier||owner.error)return false;
  if(rivals.some(id=>modules.get(id)?.active)){
    const check=await das.api.aaResolve?.({item:act.item.uuid,activity:act.id,isTemplate:!!act.target?.template?.type});
    if(!check||check.error||check.blfx!==false||check.plays!==false||check.kind!==null||
      (modules.get("autoanimations")?.active&&!check.active))return false;
  }
  if(owner.by===null)return true;
  // DAS 0.19 describe reports the JB2A recipe even when its strike renderer is off.
  if(owner.by!=="jb2a")return false;
  const sources=das.api.sources?.();
  return sources?.domains?.strikes===false || sources?.off?.includes("jb2a")===true;
}

export function verdict(r,act){
  if(!r?.id||r.step!=="done"||r.cancelled||r.canceled||r.error||!r.plan||!act?.id)return;
  const item=act.item,rule=identify(item),entry=rule?.acts[act.id];
  if(!entry||entry.power||entry.type!==act.type||r.source!==item.actor.uuid)return;
  const key=media[item.system.identifier]?.[act.id];
  if(!key||key==="-")return;
  const targets=new Map();
  for(const t of r.targets??[]){
    if(!t.token||!t.actor||t.unaffected||t.hit===false||t.cancelled||t.error)continue;
    if(act.type==="attack"&&(!r.plan.attack||t.hit!==true))continue;
    if(act.type==="save"&&(!r.plan.save||t.save?.success!==false))continue;
    if(act.type==="heal"&&(!r.plan.heal||!(t.damage?.applied<0)))continue;
    if(r.plan.attack&&t.hit!==true||r.plan.heal&&act.type!=="heal")continue;
    targets.set(t.token,t.actor);
  }
  if(targets.size)return {key,targets};
}

export function listener(play=render){
  const seen=new Set(),pending=new Map();
  return async r=>{
    try{
      if(!r?.id)return;
      if(r.step==="undone"||r.cancelled||r.canceled||r.error)pending.delete(r.id);
      if(!enabled()||seen.has(r.id)||!canvas.ready)return;
      if(r.step==="undone"||r.step==="done"||r.cancelled||r.canceled||r.error){
        seen.add(r.id);
        if(seen.size>2048)seen.delete(seen.values().next().value);
      }else return;
      const act=resolve(r.activity),decision=verdict(r,act);
      if(!decision)return;
      const scene=canvas.scene,actor=act.item.actor;
      const speaker=game.messages.get(r.attack?.messageId??r.carrier)?.speaker;
      const candidates=speaker?.token ? [speaker.scene===scene.id&&scene.tokens.get(speaker.token)?.object] :
        actor.getActiveTokens(false,false).filter(t=>t.scene===scene);
      const source=candidates[0];
      if(candidates.length!==1||source?.actor?.uuid!==r.source||source.document.hidden)return;
      const targets=[];
      for(const [uuid,id] of decision.targets){
        const token=resolve(uuid)?.object;
        if(token?.scene===scene&&token.actor?.uuid===id&&!token.document.hidden)targets.push(token);
      }
      if(!targets.length)return;
      const id=r.id, stamp=Date.now();
      pending.set(id,stamp);
      try{
        if(!await freeChannel(act,game.modules)||pending.get(id)!==stamp||Date.now()-stamp>2000||
          !enabled()||canvas.scene!==scene||!canvas.ready)return;
      }finally{pending.delete(id);}
      await play(decision.key,source,targets);
    }catch(e){console.warn(ID,"Mídia ignorada",e?.message);}
  };
}

const demos={"Ember":"ember","Flamethrower":"flame","Thunderbolt":"bolt","Water Gun":"water",
  "Vine Whip":"vine","Tackle":"tackle","Sleep Powder":"sleep","Poison Powder":"poison",
  "Synthesis":"heal","Confuse Ray":"confuse","Skull Bash":"bash","Take Down":"slam"};

function previewMenu(){
  return class extends foundry.applications.api.ApplicationV2 {
    static DEFAULT_OPTIONS={window:{title:"Pokémon • Prévia local"},position:{width:360}};
    async _renderHTML(){
      const box=document.createElement("div");
      box.innerHTML="<p>Selecione dois tokens. Apenas você verá e ouvirá a prévia. Use somente mídia licenciada para sua mesa.</p>";
      for(const [name,key] of Object.entries(demos)){
        const button=document.createElement("button");
        button.textContent=name;
        button.type="button";
        button.onclick=async()=>{
          const [source,target]=canvas.tokens.controlled;
          if(!source||(!target&&key!=="heal"))return ui.notifications.warn("Selecione dois tokens.");
          try{
            const n=await render(key,source,[key==="heal"?source:target],{local:true});
            if(!n)ui.notifications.warn("Sem mídia local compatível.");
          }catch{ui.notifications.warn("Prévia indisponível.");}
        };
        box.append(button);
      }
      return box;
    }
    _replaceHTML(html,content){content.replaceChildren(html);}
  };
}

export function registerMedia(){
  Hooks.once("init",()=>{
    if(game.world.id!==lab)return;
    game.settings.register(ID,setting,{name:"Golpes • completar mídia ausente (G14)",
      hint:"Somente quando o DAS não assumir o golpe. Habilite apenas com licenças adequadas à mesa.",
      scope:"world",type:Boolean,default:false,config:true});
    game.settings.registerMenu(ID,"previewMedia",{name:"Golpes Pokémon",label:"Prévia local dos 12 golpes",
      icon:"fa-solid fa-play",type:previewMenu(),restricted:true});
  });
  Hooks.once("ready",()=>{
    if(game.world.id!==lab||!game.user.isGM)return;
    const handle=listener();
    Hooks.on("dnd5e-combat.resolution",r=>{void handle(r);});
  });
}
