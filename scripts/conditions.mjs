import {ID,identify} from "./rules.mjs";
import {rules,definitions,previewRules} from "./condition-data.mjs";
import {decide,reason,canonical} from "./condition-rules.mjs";

const setting="applyConditions", lab="g14-pokemon-5e";
const active=()=>game.users.activeGM?.id===game.user.id;
const feats=a=>a.items.contents.filter(i=>i.type==="feat").map(i=>i.system.identifier);
const pokemon=a=>a?.items?.some(i=>i.type==="feat"&&i.system.type?.value==="pokemon"&&i.system.identifier?.endsWith("-type"));
const resolve=id=>typeof id==="string"?fromUuidSync(id,{strict:false}):null;
const info=e=>e.flags?.[ID]?.condition;
const flags=condition=>({[ID]:{condition}});
const safeName=value=>String(value??"alvo").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const log=(...args)=>console.info(ID,"• condições",...args);

function match(act,preview=false){
  const item=act?.item,key=item?.system?.identifier;
  if(act?.id && (rules[key]??(preview?previewRules[key]:null))?.act===act.id && identify(item))return key;
}

function state(a,src){
  const c=game.combat;
  return {
    current:[...a.statuses],feats:feats(a),source:feats(src),immune:[...(a.system.traits?.ci?.value??[])],
    combat:!!c?.started&&c.combatants.contents.some(b=>b.actor?.uuid===a.uuid),
    grace:c?.started?a.effects.contents.filter(e=>info(e)?.combat===c.id).map(e=>info(e)?.grace).filter(Boolean):[]
  };
}

// Serialize all writes per actor, including simultaneous area effects on linked tokens.
const locks=new Map();
function serial(a,fn){
  const chain=(locks.get(a.uuid)??Promise.resolve()).then(()=>active()&&fn()).catch(e=>console.error(ID,e));
  locks.set(a.uuid,chain);
  chain.finally(()=>{if(locks.get(a.uuid)===chain)locks.delete(a.uuid)});
  return chain;
}

async function deliver(r,t,act,key,ids,apply){
  const a=resolve(t.token)?.actor;
  if(!a||a.uuid!==t.actor||!pokemon(a))return;
  const src=act.item.actor;
  await serial(a,async()=>{
    for(const id of ids){
      const snapshot=state(a,src);
      const why=reason(id,snapshot);
      log(key,a.name,id,why||(apply?"Aplicar":"Simulação"));
      if(!apply){
        globalThis.ui?.notifications?.info?.("Simulação • "+key+" → "+safeName(a.name)+" • "+id+" • "+(why||"Aplicaria"));
      }
      if(why||!apply||!active())continue;
      const template=CONFIG.statusEffects.find(x=>x.id===id);
      if(!template)continue;
      const c=snapshot.combat?game.combat:null;
      const meta={id,combat:c?.id??null,round:c?.round,turn:c?.turn,source:src.uuid,
        prof:Number(src.system.attributes.prof),resolution:r.id};
      const data={name:game.i18n.localize(template.name??template.label??id),img:template.img??template.icon,
        origin:act.item.uuid,statuses:[id],flags:flags(meta)};
      if(id==="pk5efrozen"&&!c)data.duration={seconds:3600};
      await a.createEmbeddedDocuments("ActiveEffect",[data]);
    }
  });
}

function attach(apply){
  const handled=new Set(),pending=new Map();
  Hooks.on("dnd5e-combat.resolution",r=>{
    if(!active()||!r?.id||handled.has(r.id))return;
    const act=resolve(r.activity),key=match(act,!apply);
    if(!key||r.source!==act.item.actor?.uuid)return;
    const done=r.step==="done";
    if(apply){
      const now=Date.now();
      for(const [k,v] of pending)if(now-v.at>120000||v.id===r.id)pending.delete(k);
      if(!done&&r.step!=="undone")for(const t of r.targets??[]){
        pending.set(act.item.uuid+"|"+t.actor,{id:r.id,at:now});
      }
    }
    if(!done)return;
    handled.add(r.id);
    if(handled.size>1500)handled.delete(handled.values().next().value);
    const level=act.item.actor.flags?.[ID]?.level??act.item.actor.system.details?.level;
    for(const t of r.targets??[]){
      const ids=decide(key,r,t,level);
      if(ids.length)void deliver(r,t,act,key,ids,apply).catch(e=>console.error(ID,e));
      else {
        log(key,t.name,"Sem disparo");
        if(!apply)globalThis.ui?.notifications?.info?.("Simulação • "+key+" → "+safeName(t.name??"alvo")+" • Sem disparo");
      }
    }
  });
  if(!apply)return;
  // Ignore only a bare duplicate from the same recognized move during its DAS resolution.
  Hooks.on("preCreateActiveEffect",e=>{
    if(!active()||info(e)||!e.origin||e.changes?.length||e.statuses?.size!==1||!pokemon(e.parent))return;
    const doc=resolve(e.origin),item=doc?.item??doc,key=item?.system?.identifier,rule=rules[key];
    if(!rule||!item?.system?.activities?.get||match(item.system.activities.get(rule.act))!==key)return;
    const waiting=pending.get(item.uuid+"|"+e.parent.uuid);
    if(!waiting||Date.now()-waiting.at>120000)return;
    const id=canonical([...e.statuses][0]);
    if(rule.ids.includes(id)||(key==="thunderbolt"&&id==="pk5epoisoned"))return false;
  });
  trackTurns();
}

function trackTurns(){
  Hooks.on("deleteActiveEffect",(e,options)=>{
    const m=info(e),a=e.parent,c=game.combat;
    if(!active()||!m?.id||!c?.started||options?.bridgeCleanup||!c.combatants.some(b=>b.actor?.uuid===a?.uuid))return;
    const grace={grace:m.id,combat:c.id,round:c.round,turn:c.turn};
    void serial(a,()=>a.createEmbeddedDocuments("ActiveEffect",[
      {name:"Proteção temporária • "+e.name,img:e.img,flags:flags(grace)}
    ]));
  });
  Hooks.on("updateCombat",(c,delta)=>{
    if(!active()||!("turn" in delta||"round" in delta)||!c.started)return;
    const p=c.previous,prior=c.combatants.get(p?.combatantId)?.actor;
    const {round,turn}=c;
    if(!p||p.round>round||p.round===round&&p.turn>=turn)return;
    for(const a of new Set(c.combatants.map(b=>b.actor).filter(Boolean)))void serial(a,async()=>{
      for(const e of [...a.effects.contents]){
        const m=info(e);
        if(!m||m.combat!==c.id)continue;
        const end=a.uuid===prior?.uuid&&(p.round>m.round||p.turn>m.turn);
        if(m.grace&&end)await e.delete({bridgeCleanup:true});
        if(m.id==="pk5eflinched"&&end)await e.delete();
        if(m.id==="pk5econfused"&&(round-m.round>3||round-m.round===3&&turn>=m.turn))await e.delete();
        if(m.id==="pk5easleep"&&end){
          if((m.ends??0)>=2)await e.delete();
          else await e.setFlag(ID,"condition.ends",(m.ends??0)+1);
        }
      }
    });
  });
  Hooks.on("deleteCombat",c=>{
    if(!active())return;
    for(const a of new Set(c.combatants.map(b=>b.actor).filter(Boolean)))void serial(a,async()=>{
      for(const e of [...a.effects.contents]){
        const m=info(e);
        if(m?.combat===c.id&&(m.grace||definitions[m.id]?.volatile))await e.delete({bridgeCleanup:true});
      }
    });
  });
}

export function registerConditions(){
  Hooks.once("init",()=>{
    if(game.world.id!==lab)return;
    game.settings.register(ID,setting,{
      name:"Aplicar condições Pokémon nos alvos (G14)",
      hint:"Desmarcado, o Bridge apenas simula no console do mestre. Ative em cópias para criar efeitos após a resolução do DAS.",
      scope:"world",config:true,type:Boolean,default:false,requiresReload:true
    });
  });
  Hooks.once("ready",()=>{
    if(game.world.id!==lab||!game.user.isGM)return;
    const missing=Object.keys(definitions).filter(id=>!CONFIG.DND5E.conditionTypes?.[id]||!CONFIG.statusEffects.some(x=>x.id===id));
    if(missing.length||game.modules.get("pokemon5e")?.version!=="0.13.0"||
       !["0.305.1","0.306.0"].includes(game.modules.get("dnd5e-combat")?.version)||game.system.version!=="6.1.2"){
      console.warn(ID,"Condições inativas. Verifique versões e IDs ausentes.",missing);
      globalThis.ui?.notifications?.warn?.("Bridge • Condições inativas. Confira as versões e os IDs no console.");
      return;
    }
    const apply=game.settings.get(ID,setting);
    log(Object.keys(rules).length+(apply?0:Object.keys(previewRules).length),apply?"Aplicação ativa":"Simulação");
    attach(apply);
    if(active())globalThis.ui?.notifications?.info?.(apply?"Bridge • Condições ativas nos alvos":"Bridge • Condições em simulação");
  });
}
