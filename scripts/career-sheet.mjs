import {typeSummary} from "./battle-preview.mjs";
import {evolutionControls,evolutionData} from "./evolution.mjs";
import {ID,identify} from "./rules.mjs";
import {stats,species,eligible,hitPoints,feats,talents24,progress} from "./progression.mjs";
import {forecast} from "./career.mjs";
import {describe} from "./recommend.mjs";

const origin=/^Compendium\.pokemon5e\.pokedex_bestiary\.Actor\.([a-zA-Z0-9]{16})$/;
const labels=["FOR","DES","CON","INT","SAB","CAR"];
function check(ok,msg){if(!ok)throw Error(msg);}

export function supports(actor){
  const f=actor?.flags?.[ID];
  return !!(actor?.isOwner&&!actor.pack&&actor.type==="npc"&&f?.schema===1&&
    origin.test(f.form)&&f.form===actor._stats?.compendiumSource&&Number.isInteger(f.level)&&
    f.level>0&&f.level<20&&f.evolutions?.length===0);
}

// Use the original form for learnsets, never the editable biography or nickname.
export function snapshot(actor,doc,pool){
  check(supports(actor),"A ficha não tem histórico compatível ou você perdeu acesso.");
  const f=structuredClone(actor.flags[ID]);
  check(doc?.uuid===f.form&&doc.type==="npc","Confira a origem da forma.");
  const meta=species(doc.system.details.biography.public);
  const classes=Array.from(actor.items).filter(i=>i.type==="class");
  const cl=classes[0]?.toObject().system;
  const die=Number(cl?.hd?.denomination?.slice(1));
  check(classes.length===1&&cl.levels===f.level&&meta.min===f.initial&&f.level>=f.initial&&
    [1,2,3].includes(meta.family)&&Number.isFinite(meta.sr),"O nível ou a espécie diverge do histórico.");
  const gains=Object.values(cl.advancement??{}).filter(a=>a.type==="HitPoints");
  const thin=doc.id==="wda33oJLYQ4PuVpY";
  check(thin||gains.length===1,"Confira a progressão de PV da classe.");
  const scores=Object.fromEntries(stats.map(k=>[k,actor.system.abilities[k].value]));
  const {value,max,temp}=actor.system.attributes.hp;
  const base=actor._source.system.attributes.hp.max;
  const milestones=f.milestones;
  check(milestones&&Object.keys(milestones).every(k=>+k>f.initial&&+k<=f.level&&+k%4===0),"Histórico de marcos inválido.");
  for(let i=f.initial+1;i<=f.level;i++)if(i%4===0)check(milestones[i],"Falta o marco do nível "+i+".");
  const taken=Object.values(milestones).map(m=>m.feat).filter(Boolean);
  const moves=[];
  for(const item of actor.items){
    if(item.type!=="weapon"||item.system.type?.value!=="pokemon")continue;
    const rule=identify(item);
    check(rule,"Há um golpe sem origem ou atividade reconhecida.");
    moves.push({id:rule.id,name:item.name,struggle:item.system.identifier==="struggle",spent:item.system.uses?.spent??0});
  }
  const form={id:f.form,defenses:typeSummary(meta.types),stage:meta.stage,family:meta.family,min:meta.min,sr:meta.sr,die,moves:[]};
  for(const m of meta.moves){
    const resolved=pool.get(m.id);
    if(Number.isInteger(m.level)&&resolved&&!resolved.blocked&&resolved.key!=="struggle")
      form.moves.push({id:m.id,name:resolved.name,level:m.level});
  }
  const s={uuid:actor.uuid,level:f.level,scores,hp:{value,max,temp:temp??0},base,history:structuredClone(gains[0]?.value??{}),
    milestones,evolutions:[],taken,form,die,thin,moves,ability:f.ability,gains:f.gains};
  const calculated=hitPoints({...s,min:s.level},s.level,scores.con);
  check(Object.entries(calculated.gains).every(([k,n])=>n===f.gains?.[k]),"Ganhos de PV alterados. Revise CON e efeitos temporários.");
  forecast(s,s.level);
  return s;
}

// Names come from the installed pack. Eligibility uses the same rules as G1/G2.
export async function featureIndex(pack,meta){
  const talents=[],hidden=[];
  try{
    const index=await pack.getIndex({fields:["folder"]});
    const options=new Set(meta.options.filter(o=>o.kind==="Item"&&/hidden/i.test(o.name)).map(o=>o.id));
    for(const row of index){
      if(!row.name)continue;
      if(row.folder==="pxsWeOtqt975XpgF"&&Object.hasOwn(talents24,row._id))
        talents.push([row._id,row.name]);
      if(options.has(row._id))hidden.push([row._id,row.name]);
    }
  }catch{return {talents:[],hidden:[]};}
  return {talents:talents.sort((a,b)=>a[1].localeCompare(b[1],"pt-BR")),hidden};
}

export function availableTalents(s,n,talents){
  const options=[];
  if(n!==s.level+1||n%4!==0)return options;
  for(const [feat,name] of talents){
    if(!Object.hasOwn(talents24,feat)||feat===feats.hidden&&!s.form.hidden?.length)continue;
    const attrs=talents24[feat];
    const bonuses=(attrs.length?attrs:[undefined]).filter(bonus=>{
      try{
        progress({...s.form,min:s.level,scores:s.scores},n,{[n]:{feat,bonus}},{},s.taken);
        return true;
      }catch{return false;}
    });
    if(bonuses.length)options.push({feat,name,bonuses});
  }
  return options;
}

export async function readSheet(actor,packs){
  check(supports(actor),"Prévia indisponível para esta ficha.");
  const uuid=actor.flags[ID].form;
  const doc=await packs.get("pokemon5e.pokedex_bestiary")?.getDocument(origin.exec(uuid)[1]);
  check(doc?.uuid===uuid,"Forma indisponível no compêndio.");
  const meta=species(doc.system.details.biography.public);
  const pack=packs.get("pokemon5e.pokemon_moves"),pool=new Map();
  const ids=new Set(meta.moves.filter(m=>Number.isInteger(m.level)).map(m=>m.id));
  await Promise.all([...ids].map(async id=>{
    try{
      const move=await pack?.getDocument(id);
      const row=move&&describe(move.toObject());
      if(row?.id===id)pool.set(id,row);
    }catch{ /* A missing move must not prevent the HP preview. */ }
  }));
  const {talents,hidden}=await featureIndex(packs.get("pokemon5e.pokemon_features"),meta);
  const state=snapshot(actor,doc,pool);
  state.form.hidden=hidden.map(([id])=>id);
  const {forms,missing}=await evolutionData(actor,doc,packs,state,pool);
  check(supports(actor)&&actor.flags[ID].form===uuid,"Reabra a ficha para atualizar a prévia.");
  return {state,talents,hidden,forms,missing,omitted:ids.size-new Set(state.form.moves.map(m=>m.id)).size};
}

export function drawPreview(root,{state:start,omitted,talents=[],hidden=[],forms=new Map(),missing=[]}){
  const node=(tag,parent,text)=>{
    const n=document.createElement(tag);
    if(text!==undefined)n.textContent=text;
    parent.append(n);return n;
  };
  const select=(parent,label,options,selected)=>{
    const wrapper=node("label",parent,label);
    const input=node("select",wrapper);
    for(const [value,name] of options)node("option",input,name).value=value;
    input.value=String(selected);return input;
  };
  root.replaceChildren();
  const head=node("div",root);head.className="career-head";
  const level=select(head,"Nível final",Array.from({length:20-start.level},(_,i)=>{
    const n=start.level+i+1;return [n,start.level+" → "+n];
  }),start.level+1);
  const summary=node("strong",head);
  const reset=node("button",head,"Restaurar sugestões");reset.type="button";
  node("small",root,"Somente prévia • Trocar o talento recalcula os pontos do marco. Sem gravação ou uso de itens.");
  if(start.form.defenses?.length){
    const info=node("details",root);node("summary",info,"Defesas de origem • apenas tipagem");
    for(const line of start.form.defenses)node("div",info,line);
  }
  if(!talents.length)node("small",root,"Catálogo de talentos indisponível. Simulação apenas com atributos.");
  if(missing.length)node("small",root,"Formas não resolvidas na prévia • "+missing.length);
  if(omitted)node("p",root,omitted+" referência(s) indisponível(is) ou bloqueada(s) fora da seleção.");
  const status=node("p",root);status.setAttribute("role","status");
  const list=node("div",root);list.className="career-steps";
  const choices={};
  function update(){
    const scroll=list.scrollTop;
    list.replaceChildren();summary.textContent="";status.textContent="";
    let prior=start;
    for(let n=start.level+1;n<=+level.value;n++){
      const row=node("section",list),c=choices[n]??={};
      const title=node("strong",row,"Nível "+n);
      let s;
      try{s=evolutionControls({s:prior,n,c,forms,row,node,select,update,labels});}
      catch(e){
        status.textContent="Nível "+n+" • "+e.message;
        const clear=node("button",row,"Rever evolução");clear.type="button";
        clear.onclick=()=>{delete c.evolve;update();};
        list.scrollTop=scroll;return;
      }
      const hiddenOptions=s.form.hiddenRows??hidden;
      if(n%4===0){
        const feat=c.milestone?.feat;
        const options=availableTalents(s,n,talents);
        const active=options.find(o=>o.feat===feat);
        if(talents.length){
          const fields=node("div",row);fields.className="career-moves career-talents";
          const menu=select(fields,"Talento • custo de 2 pontos",[["","Somente atributos"],
            ...options.map(o=>[o.feat,o.name])],feat??"");
          menu.onchange=()=>{
            const selected=options.find(o=>o.feat===menu.value);
            c.milestone=selected?{feat:selected.feat,bonus:selected.bonuses[0]}:undefined;
            c.hidden=selected?.feat===feats.hidden?hiddenOptions[0]?.[0]:undefined;
            update();
          };
          if(feat&&(!active||!active.bonuses.includes(c.milestone.bonus))){
            status.textContent="Nível "+n+" • A escolha anterior ficou inválida. Revise o talento.";
            const clear=node("button",row,"Retirar talento");clear.type="button";
            clear.onclick=()=>{delete c.milestone;delete c.hidden;update();};
            list.scrollTop=scroll;return;
          }
          if(active?.bonuses[0]){
            const bonus=select(fields,"Atributo +1",active.bonuses.map(k=>[k,labels[stats.indexOf(k)]]),c.milestone.bonus);
            bonus.onchange=()=>{c.milestone={feat,bonus:bonus.value};update();};
          }
          if(feat===feats.hidden){
            const ability=select(fields,"Habilidade oculta",hiddenOptions,c.hidden);
            ability.onchange=()=>{c.hidden=ability.value;update();};
          }
          if(feat===feats.armor)node("small",row,"AC Up • confira o bônus de CA na ficha após a aquisição.");
          if(feat===feats.dual)node("small",row,"Ambidextrous • permite um segundo item. Nenhum item equipado.");
        }
        const budget=5-s.form.family-(feat?2:0);
        const bar=node("div",row);bar.className="career-points";
        let suggestion;
        try{
          const milestone=feat?{feat,bonus:c.milestone.bonus}:undefined;
          suggestion=progress({...s.form,min:s.level,scores:s.scores},n,{[n]:milestone},{},s.taken).milestones[n].points;
        }catch(e){status.textContent="Nível "+n+" • "+e.message;list.scrollTop=scroll;return;}
        const delta=c.milestone?.points??suggestion;
        const available=budget-Object.values(delta).reduce((sum,x)=>sum+x,0);
        node("small",row,(c.milestone?.points?"Manual":"Sugestão")+" • "+budget+" pontos • saldo "+available);
        if(budget)for(const [i,k] of stats.entries()){
          const input=select(bar,labels[i]+" "+s.scores[k],Array.from({length:budget+1},(_,j)=>[j,"+"+j]),delta[k]??0);
          input.onchange=()=>{c.milestone={...c.milestone,points:{...delta,[k]:+input.value}};update();};
        }
      }
      const known=s.moves.filter(m=>!m.struggle);
      const options=eligible(s.form.moves,s.form.min,n).filter(m=>!s.moves.some(x=>x.id===m.id));
      const names=new Map(s.form.moves.map(m=>[m.id,m.name]));
      const current=c.moves?.[0];
      if(options.length){
        const fields=node("div",row);fields.className="career-moves";
        const add=select(fields,"Aprender",[["","Manter golpes"],...options.map(m=>[m.id,m.name])],current?.id??"");
        add.onchange=()=>{c.moves=add.value?[{id:add.value}]:[];update();};
        if(current){
          const drop=select(fields,"Substituir",[["","Usar vaga"],...known.map(m=>[m.id,(m.name??names.get(m.id))+" • "+m.spent+" PP gastos"])],current.forget??"");
          drop.onchange=()=>{current.forget=drop.value;update();};
        }
      }
      try{
        const result=forecast(prior,n,{[n]:c},forms),step=result.steps[0];
        prior=result.state;s=prior;
        title.textContent+=" • "+step.max+" PV (+"+step.gain+") • "+s.moves.filter(m=>!m.struggle).length+"/"+step.slots+" golpes"+(step.damageTier?" • revisar dano":"");
      }catch(e){
        status.textContent="Nível "+n+" • "+e.message;
        const clear=node("button",row,"Refazer este nível");clear.type="button";
        clear.onclick=()=>{delete choices[n];update();};
        list.scrollTop=scroll;return;
      }
    }
    const s=prior;
    summary.textContent="PV "+start.hp.value+"/"+start.hp.max+" → "+s.hp.value+"/"+s.hp.max+" • "+s.hp.temp+" temporários";
    status.textContent=stats.map((k,i)=>labels[i]+" "+s.scores[k]).join("   ·   ");
    list.scrollTop=scroll;
  }
  level.onchange=update;
  reset.onclick=()=>{for(const n of Object.keys(choices))delete choices[n];update();};
  update();
}

export function registerCareer(){
  if(game.world.id!=="g14-pokemon-5e"||game.system.version!=="6.1.2"||game.modules.get("pokemon5e")?.version!=="0.13.0")return;
  class Career extends foundry.applications.api.ApplicationV2 {
    static DEFAULT_OPTIONS={window:{title:"Pokémon • Simular subida de nível",resizable:true},position:{width:610,height:540}};
    async _renderHTML(){
      const root=document.createElement("div");root.className="pdb-career";
      try{drawPreview(root,await readSheet(this.partner,game.packs));}
      catch(e){root.textContent="Prévia indisponível. "+e.message;}
      return root;
    }
    _replaceHTML(node,content){content.replaceChildren(node);}
  }
  Hooks.on("getHeaderControlsBaseActorSheet",(app,controls)=>{
    if(!supports(app.document)||controls.some(c=>c.action==="pdbCareer"))return;
    controls.push({action:"pdbCareer",label:"Simular subida de nível",icon:"fa-solid fa-arrow-trend-up",
      onClick:()=>{const dialog=new Career();dialog.partner=app.document;dialog.render({force:true});}});
  });
}
