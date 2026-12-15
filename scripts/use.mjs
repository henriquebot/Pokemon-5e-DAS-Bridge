import {identify,rangeFix,primary,ID} from "./rules.mjs";
const core=()=>game.modules.get("dnd5e-combat")?.api;
function deny(reason) { ui.notifications.warn("Pokémon DAS · "+reason); return false; }
function prepare(a) {
  const item=a.item, rule=identify(item)?.acts[a.id];
  if(!rule) return;
  if (!item.system.equipped && item.system.identifier!=="struggle") return deny("Golpe em reserva.");
  if(rule.intent && rule.intent!=="single") return deny("Destino especial ainda sem validação automática. Uso interrompido sem gastar PP.");
  // D&D 6.1.2 passes an embedded clone here. Never modify the owned Item.
  if(item===item.actor.items.get(item.id)) return deny("Uso sem cópia temporária.");
  if(rule.intent==="single"){
    if(a.range.units!=="ft" || Number(a.range.value)!==rule.distance || a.target.template?.type ||
      !["",undefined,null,"creature"].includes(a.target.affects.type)) return deny("Destino personalizado. Confira o golpe.");
    a.target.affects.type="creature";
  }
  const ft=rangeFix(item,a.id,rule);
  if(ft) Object.assign(item.system.range,{units:"ft",value:ft});
}
function validate(a,usage,message) {
  const item=a.item, rule=identify(item)?.acts[a.id];
  if(!rule) return;
  const current=item.actor.items.get(item.id);
  if(item.id && (!current || !identify(current) || !current.isOwner ||
    (!current.system.equipped && current.system.identifier!=="struggle"))) return deny("Golpe alterado ou em reserva.");
  if(rule.intent && rule.intent!=="single") return false;
  if(!rule.intent && (a.target.template?.type || a.activation?.type==="reaction" ||
    (a.type!=="attack" && (a.range.units==="self" || a.target.affects.type!=="creature")))) return;
  const tokens=item.actor.getActiveTokens();
  const origin=a.getUsageToken?.()?.object ?? (tokens.length===1 ? tokens[0] : null);
  const targets=message?.data?.system?.targets??[];
  if(!origin || !targets.length || (rule.intent && targets.length!==1)) return deny("Selecione um alvo válido.");
  const ft=rangeFix(item,a.id,rule) ?? rule.distance ?? (a.type==="attack" ?
    (a.attack?.type?.value==="ranged" ? item.system.range.long||item.system.range.value : item.system.range.reach) : a.range.value);
  for(const descriptor of targets){
    const t=canvas.tokens.placeables.find(x=>x.document.uuid===descriptor.token);
    if(!t?.actor || !t.visible || !game.user.targets.has(t) || t.actor.uuid!==descriptor.actor ||
      (t===origin && (a.type==="attack" || ["worry-seed","forests-curse","mimic"].includes(item.system.identifier)))) return deny("Alvo inválido ou alterado.");
    const gap=core().gap(origin,t);
    if(!gap || (ft && canvas.scene.grid.units==="ft" && gap.cells*canvas.scene.grid.distance>Number(ft)) ||
      (t!==origin && origin.checkCollision(t.center,{type:"sight",mode:"any"}))) return deny("Alvo fora do alcance ou bloqueado.");
  }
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
    if(!rule || !actor.isOwner || actor!==item.actor || bar.resolve(ref)?.item!==item) return false;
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
    const ft=rangeFix(item,activity?.id,rule.acts[activity?.id]);
    return {tooltip:[item.system.identifier==="struggle"?"Struggle · extra":item.system.equipped?"Ativo":"Reserva",...(ft?[ft+" ft"]:[])]};
  });
}
