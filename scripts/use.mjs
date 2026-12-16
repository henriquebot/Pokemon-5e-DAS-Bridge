import {identify,primary,ID} from "./rules.mjs";
import {correction,refusal} from "./targeting.mjs";
const core=()=>game.modules.get("dnd5e-combat")?.api;
function deny(reason) { ui.notifications.warn("Pokémon DAS · "+reason); return false; }
function prepare(a) {
  const item=a.item, rule=identify(item)?.acts[a.id];
  if(!rule) return;
  if(item.isOwner===false||item.actor.isOwner===false)return deny("Sem permissão para usar este golpe.");
  if (!item.system.equipped && item.system.identifier!=="struggle") return deny("Golpe em reserva.");
  if(rule.intent && rule.intent!=="single") return deny("Destino especial ainda sem validação automática. Uso interrompido sem gastar PP.");
  // D&D 6.1.2 passes an embedded clone here. Never modify the owned Item.
  if(item===item.actor.items.get(item.id)) return deny("Uso sem cópia temporária.");
  if(rule.intent==="single"){
    if(a.range.units!=="ft" || Number(a.range.value)!==rule.distance || a.target.template?.type ||
      !["",undefined,null,"creature"].includes(a.target.affects.type)) return deny("Destino personalizado. Confira o golpe.");
    a.target.affects.type="creature";
  }
  const fix=correction(item,a.id,rule);
  if(fix){
    if(a.attack?.type)a.attack.type.value=fix.mode;
    Object.assign(item.system.range,{units:"ft",[fix.mode==="ranged"?"value":"reach"]:fix.ft});
  }
}
function validate(a,usage,message) {
  const item=a.item, rule=identify(item)?.acts[a.id];
  if(!rule) return;
  const current=item.actor.items.get(item.id);
  if(item.id && (!current || identify(current)?.acts[a.id]!==rule || !current.isOwner || current.actor!==item.actor ||
    current.system.uses?.spent!==item.system.uses?.spent ||
    (!current.system.equipped && current.system.identifier!=="struggle"))) return deny("Golpe alterado ou em reserva.");
  if(rule.intent && rule.intent!=="single") return false;
  if(!rule.intent && (a.target.template?.type || a.activation?.type==="reaction" ||
    (a.type!=="attack" && (a.range.units==="self" || !["creature","ally","enemy","willing"].includes(a.target.affects.type))))) return;
  const tokens=item.actor.getActiveTokens();
  const origin=a.getUsageToken?.()?.object ?? (tokens.length===1 ? tokens[0] : null);
  const targets=message?.data?.system?.targets??[];
  if(!targets.length)return deny("Selecione um alvo válido.");
  if(canvas.ready===false)return deny("Aguarde a cena carregar.");
  if(origin?.actor&&origin.actor!==item.actor)return deny("Selecione o token de origem.");
  const reason=refusal(a,rule,origin,targets,canvas.tokens.placeables,game.user.targets,canvas.scene.grid,core());
  if(reason)return deny(reason);
}
export function registerUse(){
  Hooks.on("dnd5e.preUseActivity",prepare);
  Hooks.on("dnd5e.preActivityConsumption",validate);
}
export function hud(){
  const bar=game.modules.get("darsh-dnd-ui")?.api?.ext?.bar;
  if(!bar?.registerUseHandler || !bar.use || !bar.resolve) return;
  bar.registerUseHandler(ID+".moves",async({actor,ref,item,event})=>{
    const rule=identify(item);
    if(!rule)return false;
    if(!actor?.isOwner || !item.isOwner || actor!==item.actor || bar.resolve(ref)?.item!==item){
      deny("Sem permissão ou atalho desatualizado.");return true;
    }
    if(!item.system.equipped && item.system.identifier!=="struggle"){deny("Golpe em reserva.");return true;}
    if(ref.includes(".Activity.")) return false;
    const a=primary(item,rule);
    if(!a) return false;
    await bar.use(ref+".Activity."+a.id,{event});
    return true;
  },{order:-50});
  bar.registerDecorator?.(ID+".status",({item,activity})=>{
    const rule=identify(item);
    if(!rule) return;
    const ft=correction(item,activity?.id,rule.acts[activity?.id])?.ft;
    const reserve=!item.system.equipped&&item.system.identifier!=="struggle";
    return {badges:reserve?[{text:"R",tooltip:"Reserva · equipe na ficha"}]:[],tooltip:[item.system.identifier==="struggle"?"Struggle · extra":item.system.equipped?"Ativo":"Reserva",...(ft?[ft+" ft"]:[])]};
  });
}
