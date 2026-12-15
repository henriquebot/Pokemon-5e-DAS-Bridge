import {ID,identify,plan,slotsFor} from "./rules.mjs";
const timers=new Map();
const moves=a=>a.items.filter(identify);
export async function sync(actor,apply=false) {
  if (!actor?.isOwner) return [];
  const changes=plan(moves(actor)).map(i=>({_id:i.id,"system.equipped":true,
    ["flags."+ID+".previous"]:false,["flags."+ID+".applied"]:true}));
  if (apply && changes.length) await actor.updateEmbeddedDocuments("Item",changes,{[ID]:true});
  return changes;
}
export async function restore(actor) {
  if (!actor?.isOwner) return;
  const changes=moves(actor).filter(i=>i.flags[ID]?.applied===i.system.equipped && !i.flags[ID]?.manual)
    .map(i=>({_id:i.id,"system.equipped":i.flags[ID].previous,["flags.-="+ID]:null}));
  if(changes.length) await actor.updateEmbeddedDocuments("Item",changes,{[ID]:true});
}
export function listen() {
  function enqueue(actor,options,user) {
    if (!actor?.isOwner || options[ID] || user!==game.user.id || !actor.getFlag(ID,"auto")) return;
    clearTimeout(timers.get(actor.uuid));
    const snapshot=a=>JSON.stringify(moves(a).map(i=>[i.id,i.system.identifier,i.system.equipped]));
    let last=snapshot(actor), attempts=0;
    const settle=async()=>{
      timers.delete(actor.uuid);
      const fresh=fromUuidSync(actor.uuid);
      if(!fresh?.getFlag(ID,"auto")) return;
      const next=snapshot(fresh);
      if(next===last) return sync(fresh,true);
      last=next;
      if(++attempts<4) timers.set(actor.uuid,setTimeout(settle,350));
    };
    timers.set(actor.uuid,setTimeout(settle,550));
  }
  Hooks.on("preUpdateItem",(i,delta,opts)=>{
    if (!opts[ID] && identify(i) && typeof delta.system?.equipped==="boolean" && (i.actor.getFlag(ID,"auto") || i.flags[ID]?.applied))
      foundry.utils.setProperty(delta,"flags."+ID+".manual",true);
  });
  Hooks.on("updateItem",(i,d,o,u)=>enqueue(i.actor,o,u));
  for(const event of ["createItem","deleteItem"]) Hooks.on(event,(i,o,u)=>enqueue(i.actor,o,u));
  Hooks.on("updateActor",(a,d,o,u)=>enqueue(a,o,u));
}

export function equipmentButton(bar) {
  bar?.registerButton?.({
    id:ID+".equipment",slot:"portrait",icon:"fa-solid fa-paw",tooltip:"Golpes Pokémon · sincronizar equipamento",
    visible:actor=>!!actor?.isOwner && moves(actor).length>0,
    active:actor=>!!actor?.getFlag(ID,"auto"),
    async onClick(actor) {
      const current=moves(actor), pending=await sync(actor);
      const names=pending.map(c=>foundry.utils.escapeHTML(actor.items.get(c._id).name)).join(", ");
      const slots=slotsFor(actor);
      const crowded=current.filter(i=>i.system.identifier!=="struggle").length>slots;
      const action=await foundry.applications.api.DialogV2.wait({
        window:{title:"Pokémon DAS Bridge · equipamento"},
        content:"<p>Equipar agora: "+(names||"nenhuma mudança")+".</p><p>Sincronização por ator. Escolhas manuais são preservadas. Struggle é extra.</p>"+
          (crowded?"<p>Mais de "+slots+" golpes. Escolha os ativos na ficha.</p>":""),
        buttons:[
          {action:"enable",label:"Ativar e sincronizar"},
          {action:"disable",label:"Desligar"},
          {action:"restore",label:"Desligar e restaurar"},
          {action:"cancel",label:"Cancelar",default:true}
        ],rejectClose:false
      });
      if(!["enable","disable","restore"].includes(action)) return;
      await game.modules.get(ID).api.enable(actor,action==="enable");
      if(action==="restore") await restore(actor);
      bar.refresh?.();
    }
  });
}
