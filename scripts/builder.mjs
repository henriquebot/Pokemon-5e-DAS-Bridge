import {ID,identify} from "./rules.mjs";
import {species,stats,hitPoints,progress,eligible,random,feats} from "./progression.mjs";
import {describe,rank} from "./recommend.mjs";
const pack=key=>game.packs.get("pokemon5e."+key);
const folders={nature:"6fgjB8lVPFdWwb9W",feat:"pxsWeOtqt975XpgF"};
const held=["2sb0JzFLnYQC0DH4","OUUaDNqJBefzzo44"];
const values=x=>Object.values(x??{});
const check=(ok,message)=>{if(!ok)throw Error(message);};
const version=()=>game.modules.get("pokemon5e").version;
export async function searchIndex(){
  check(version()==="0.13.0","Confira a versão do Pokémon 5e. Índice revisado para 0.13.0.");
  const index=await pack("pokedex_bestiary").getIndex({fields:["system.details.biography.public"]});
  return Array.from(index,row=>{
    const {min,sr,types,number}=species(row.system.details.biography.public);
    return {id:row._id,name:row.name,min,sr,number,types:types.map(t=>t.name)};
  }).sort((a,b)=>a.number-b.number||a.name.localeCompare(b.name));
}
async function resolve(key,ids){
  const source=pack(key);
  const docs=await Promise.all([...new Set(ids)].filter(id=>source.index.has(id)).map(id=>source.getDocument(id).catch(()=>null)));
  return docs.filter(Boolean).map(doc=>({...doc.toObject(),_stats:{compendiumSource:doc.uuid}}));
}
export async function loadForm(id){
  const doc=await pack("pokedex_bestiary").getDocument(id);
  check(doc?.type==="npc"&&version()==="0.13.0","Espécie indisponível.");
  const raw=doc.toObject(), meta=species(raw.system.details.biography.public);
  const index=await pack("pokemon_features").getIndex({fields:["folder"]});
  const [features,moves,gear]=await Promise.all([
    resolve("pokemon_features",[...meta.options.map(o=>o.id),...Array.from(index).filter(r=>Object.values(folders).includes(r.folder)).map(r=>r._id)]),
    resolve("pokemon_moves",meta.moves.filter(x=>Number.isFinite(x.level)).map(x=>x.id)),
    resolve("items_and_consumables",held)
  ]);
  const options=meta.options.map(o=>({...o,doc:features.find(f=>f._id===o.id),hidden:/hidden/i.test(o.name)}));
  const list=key=>features.filter(f=>f.folder===folders[key]).sort((a,b)=>a.name.localeCompare(b.name,"en",{numeric:true}));
  return {raw,meta,uuid:doc.uuid,options,natures:list("nature"),talents:list("feat"),moves,
    gear:gear.filter(i=>i.type==="equipment"&&i.system.type.value==="trinket"),stabVersion:game.settings.get("pokemon5e","stabVersion")};
}
const priority={Físico:["str","dex"],Especial:["int","wis","cha"],Defensor:["con","dex"],Controle:["cha","wis"],Suporte:["wis","con"]};
function weights(profile,scores,moves){
  return Object.fromEntries(stats.map(k=>[k,2+(priority[profile]?.includes(k)?6:0)+
    Math.min(4,moves.filter(m=>m.powers.includes(k)).length)+(k==="con"?1:0)+scores[k]/20]));
}
function effects(items){
  const delta={};
  for(const item of items)for(const effect of item.effects??[]){
    if(effect.disabled||!effect.transfer)continue;
    for(const c of effect.system?.changes??[])if(c.type==="add"&&Number.isFinite(+c.value))delta[c.key]=(delta[c.key]??0)+Number(c.value);
  }
  return delta;
}
export function preview(form,state){
  const {raw,meta,options,natures,talents,moves,gear,stabVersion,uuid}=form;
  const {level,seed,profile,origin}=state;
  check(seed&&["Selvagem","Treinador","Inicial"].includes(origin),"Informe a semente e a origem.");
  const data=structuredClone(raw),sys=data.system,cl=data.items.find(i=>i.type==="class")?.system;
  check(cl?.levels===meta.min&&meta.hp===sys.attributes.hp.value,"Nível ou PV de origem divergentes.");
  check(origin!=="Inicial"||(meta.stage===1&&meta.sr<=.5&&level===meta.min),"Inicial exige primeira forma, SR até ½ e nível mínimo.");
  const rows=eligible(meta.moves,meta.min,level), candidates=rows.map(r=>moves.find(m=>m._id===r.id)).filter(Boolean).map(describe).filter(Boolean);
  const alerts=rows.filter(r=>!candidates.some(m=>m.id===r.id)).map(r=>"Referência indisponível · "+r.name);
  for(const m of candidates.filter(m=>m.blocked))alerts.push(m.name+" · bloqueado pelo DAS, disponível apenas para inclusão manual.");
  for(const o of options)if(!o.doc)alerts.push("Habilidade indisponível · "+o.name);
  const choose=(list,key)=>state[key]?list.find(i=>i._id===state[key]):list[Math.floor(random(seed,key)*list.length)];
  const normal=options.filter(o=>o.doc&&!o.hidden).map(o=>o.doc);
  const nature=choose(natures,"nature"), ability=choose(normal,"ability");
  check(nature&&ability,"Selecione uma natureza e uma habilidade válidas.");
  const scores=Object.fromEntries(stats.map(k=>[k,sys.abilities[k].value]));
  const preferred=weights(profile,scores,candidates);
  const choices=structuredClone(state.choices??{});
  // A defensive build can invest its first milestone in a verified native AC bonus.
  const first=4*(Math.floor(meta.min/4)+1);
  if(profile==="Defensor"&&first<=level&&!choices[first]&&!values(choices).some(c=>c.feat===feats.armor)&&talents.some(t=>t._id===feats.armor)){
    choices[first]={feat:feats.armor};
    alerts.push("Defensor · AC Up sugere +2 CA no nível "+first+". Altere em Melhorias.");
  }
  const p=progress({...meta,scores},level,choices,preferred);
  const features=[nature,ability];
  for(const id of p.taken){
    const talent=talents.find(t=>t._id===id);
    check(talent,"Talento sem política revisada.");
    if(!Object.values(feats).includes(id))alerts.push(talent.name+" · confira os efeitos de combate na mesa.");
    features.push(talent);
    if(id===feats.hidden){
      const hidden=options.find(o=>o.hidden&&o.doc);
      check(hidden,"A forma não oferece habilidade oculta válida.");
      features.push(hidden.doc);
    }
  }
  const extras=state.gear??[];
  check(!extras.length||origin==="Treinador","Equipamento inicial exclusivo de treinador.");
  check(new Set(extras).size===extras.length&&extras.length<=1+Number(p.taken.includes(feats.dual)),"Revise os espaços de item.");
  for(const id of extras){
    const item=gear.find(g=>g._id===id);
    check(item,"Item inválido.");
    features.push({...item,system:{...item.system,equipped:true,quantity:1}});
  }
  const delta=effects(features);
  const final=Object.fromEntries(stats.map(k=>[k,p.scores[k]+(delta["system.abilities."+k+".value"]??0)]));
  const advance=values(cl.advancement).find(a=>a.type==="HitPoints");
  const model={min:meta.min,die:Number(cl.hd.denomination?.slice(1)),base:sys.attributes.hp.max,history:advance?.value,thin:raw._id==="wda33oJLYQ4PuVpY"};
  check(hitPoints(model,meta.min,scores.con).total===meta.hp,"A soma de PV da classe diverge da ficha.");
  const hp=hitPoints(model,level,final.con);
  if(advance)advance.value=hp.values;
  cl.levels=level;
  if(!model.thin)sys.attributes.hp.formula=level+"d"+model.die;
  sys.attributes.hp.value=hp.total;
  for(const k of stats)sys.abilities[k].value=p.scores[k];
  const gifted=values(p.milestones).find(x=>x.feat===feats.gifted);
  if(gifted)sys.abilities[gifted.bonus].max=Math.max(22,sys.abilities[gifted.bonus].max??0);
  const types=data.items.filter(i=>i.system.type?.subtype==="type").map(i=>i.system.identifier.replace(/-type$/,""));
  const {chosen,pool}=rank(candidates,{level,types,profile,stabVersion,seed,scores:final,power:state.power},p.slots,state.locks);
  if(chosen.length<p.slots)alerts.push("Criação com "+(p.slots-chosen.length)+" vaga(s) livre(s).");
  if(chosen.some(m=>m.blocked))alerts.push("Golpe bloqueado mantido por escolha manual.");
  const struggle=data.items.find(i=>i.type==="weapon"&&i.system.identifier==="struggle");
  data.items=data.items.filter(i=>!(i.type==="weapon"&&i.system.type.value==="pokemon")&&i.system.type?.subtype!=="ability");
  const equipment=chosen.map(m=>{
    const item=structuredClone(moves.find(i=>i._id===m.id));
    const a=item.system.activities[m.activity];
    if(m.attr&&a?.attack)a.attack.ability=m.attr;
    if(m.attr&&a?.save?.dc)a.save.dc.calculation=m.attr;
    const cast=values(item.system.activities).find(x=>x.type==="cast");
    if(m.attr&&cast?.spell)cast.spell.ability=m.attr;
    // Initialize the same formula the provider would write on its next Item update.
    if(m.nativeFormula&&!m.blocked){
      const target=a?.damage?.parts?.[0]?.custom??a?.healing?.custom;
      if(target?.enabled)target.formula=["attack","save"].includes(a.type)?m.nativeFormula:m.nativeFormula.replace("@mod",String(m.bonus));
      else if(a?.roll?.formula)a.roll.formula=m.nativeFormula.replace("@mod",String(m.bonus));
    }
    return item;
  });
  if(struggle)equipment.push(struggle);
  for(const i of equipment){
    i.system.equipped=state.auto;
    i.system.uses.spent=0;
    if(state.auto)i.flags={...i.flags,[ID]:{previous:false,applied:true}};
  }
  for(const i of [...features,...equipment]){
    const copy=structuredClone(i);
    if(data.items.some(x=>x._id===copy._id))delete copy._id;
    copy.folder=null;
    data.items.push(copy);
  }
  data.name=state.nickname?.trim()||raw.name;
  data.prototypeToken.name=data.name;
  const customPortrait=typeof state.customPortrait==="string"?state.customPortrait.trim():"";
  if(customPortrait)data.img=customPortrait;
  if(state.portrait)data.prototypeToken.texture.src=customPortrait||raw.img;
  data.folder=state.folder||null;
  delete data._id;
  delete data.ownership;
  data._stats={compendiumSource:uuid};
  data.flags??={};
  data.flags[ID]={schema:1,form:uuid,origin,initial:meta.min,level,seed,profile,sex:state.sex??"",auto:state.auto,
    nature:nature._id,ability:ability._id,locks:state.locks??[],power:state.power??{},milestones:p.milestones,gains:hp.gains,evolutions:[]};
  return {data,chosen,pool,alerts,final,p,hp:hp.total,ac:sys.attributes.ac.flat+(delta["system.attributes.ac.flat"]??0),nature,ability,rows};
}
export function permission(){
  check(game.user.isGM&&Actor.canUserCreate(game.user),"Apenas um mestre autorizado pode criar atores.");
}
const pending=new WeakSet();
export async function create(form,state,shown){
  permission();
  check(!pending.has(shown),"Criação já iniciada.");
  pending.add(shown);
  try{
    const latest=await loadForm(form.raw._id);
    const next=preview(latest,state);
    check(JSON.stringify(next.data)===JSON.stringify(shown.data),"Fontes ou escolhas mudaram. Reabra a prévia.");
    permission();
    check(!state.folder||game.folders.get(state.folder)?.type==="Actor","Pasta indisponível.");
    const actor=await Actor.create(next.data,{renderSheet:false,keepEmbeddedIds:true});
    check(actor,"Criação interrompida pelo sistema.");
    const actual=actor.items.filter(identify);
    const ok=actor.system.attributes.hp.max===next.hp&&actor.system.attributes.hp.value===next.hp&&
      stats.every(k=>actor.system.abilities[k].value===next.final[k])&&
      actual.length===next.chosen.length+Number(form.raw.items.some(i=>i.system.identifier==="struggle"))&&
      actor.items.find(i=>i.type==="class")?.system.levels===state.level&&
      next.chosen.every(m=>actual.some(i=>i.system.identifier===m.key&&!i.system.uses.spent&&i.system.equipped===state.auto));
    if(!ok)ui.notifications.error("Ator criado com divergência de PV, nível ou golpes. Revise a ficha antes do combate.",{permanent:true});
    return actor;
  }catch(error){pending.delete(shown);throw error;}
}
