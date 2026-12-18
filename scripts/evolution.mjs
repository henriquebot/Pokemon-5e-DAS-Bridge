import {typeSummary} from "./battle-preview.mjs";
import {text,species,stats,feats} from "./progression.mjs";
import {projectForm} from "./career.mjs";
import {describe} from "./recommend.mjs";

const stones={
  Water:"wc1LOGuJOiu6b2Dm",Fire:"pq7lO2DaetUBlVbe",Thunder:"1h0cl9r0Re2NW1ql",
  Leaf:"6PagyJBzpVgS4AQi",Ice:"1onk0xzPl5bm9IuZ",Moon:"qLa6bNT27YCiAXUp",
  Sun:"CaNIzXVgxWp3tHAW",Dusk:"xjYWByc3BqJtBxV2",Shiny:"6OeVP3LUs36MqiwZ",
  Dawn:"43u844ikPBJPL1Pp",Alola:"CwyL0CJk91VdDZkf"
};
const conditions=new Map([
  [" and with a loyalty of +2 or above","Lealdade +2 ou maior"],
  [" and during night time","Noite"],[" and during day time","Dia"],
  [", with a loyalty of +2 or above and during day time","Lealdade +2 ou maior e dia"],
  [", with a loyalty of +2 or above and during night time","Lealdade +2 ou maior e noite"],
  [", with a loyalty of +2 or above and while knowing a fairy type move","Lealdade +2 ou maior e golpe Fada conhecido"]
]);
export function edges(html){
  const raw=text(html).split(/Evolution\s*:/i)[1]?.split(/Moves\s*:/i)[0]??"";
  const found=[];
  const pattern=/can evolve into @UUID\[(Compendium\.pokemon5e\.pokedex_bestiary\.Actor\.[a-zA-Z0-9]{16})\]\{[^}]+\} at level (\d+) or above([^.]*?)\. When it evolves, its health increases by double its level and it gains (\d+) points to add to its ability scores\./g;
  for(const [,to,level,req,points] of raw.matchAll(pattern)){
    const stone=req.match(/^ and using the (\w+) Stone item$/)?.[1];
    const item=Object.hasOwn(stones,stone)?stones[stone]:undefined;
    const condition=conditions.get(req);
    if((req&&!item&&!condition)||+level<1||+level>20||+points>24)continue;
    found.push({to,level:+level,points:+points,condition,item,stone,reviewed:true});
  }
  return found.filter(e=>found.filter(r=>r.to===e.to).length===1);
}

export async function evolutionData(actor,doc,packs,state,pool){
  const forms=new Map(),items={},missing=[];
  const featurePack=packs.get("pokemon5e.pokemon_features");
  const candidates=edges(doc.system.details.biography.public);
  if(!candidates.length)return {forms,missing};
  const index=await featurePack?.getIndex().catch(()=>null);
  for(const item of actor.items){
    const origin=item._stats?.compendiumSource;
    const id=origin?.split(".").at(-1);
    if(Object.values(stones).includes(id)&&origin==="Compendium.pokemon5e.items_and_consumables.Item."+id&&
      Number.isSafeInteger(item.system.quantity)&&item.system.quantity>0)items[id]=(items[id]??0)+item.system.quantity;
  }
  state.items=items;
  async function load(parent,links){
    parent.edges=[];
    for(const e of links){
      try{
        const target=await packs.get("pokemon5e.pokedex_bestiary").getDocument(e.to.split(".").at(-1));
        if(target?.uuid!==e.to||target.type!=="npc"||target.id==="wda33oJLYQ4PuVpY")throw Error();
        const html=target.system.details.biography.public,meta=species(html);
        const cl=Array.from(target.items).filter(i=>i.type==="class");
        const die=Number(cl[0]?.system.hd?.denomination?.slice(1));
        if(cl.length!==1||cl[0].system.levels!==meta.min||![4,6,8,10,12,20].includes(die)||
          meta.stage!==parent.stage+1||meta.family!==parent.family||meta.stage>meta.family||!Number.isFinite(meta.sr))throw Error();
        const options=meta.options.filter(o=>o.kind==="Item"&&index?.has(o.id));
        const rows=hidden=>options.filter(o=>/hidden/i.test(o.name)===hidden).map(o=>[o.id,index.get(o.id).name]);
        const normal=rows(false),hidden=rows(true);
        if(!normal.length)throw Error();
        const moves=[],source=meta.moves.filter(m=>Number.isInteger(m.level));
        const ids=[...new Set(source.map(m=>m.id))].filter(id=>!pool.has(id));
        for(let start=0;start<ids.length;start+=8){
          await Promise.all(ids.slice(start,start+8).map(async id=>{
            try{
              const obj=await packs.get("pokemon5e.pokemon_moves").getDocument(id);
              const row=describe(obj.toObject());
              pool.set(id,row?.id===id?row:null);
            }catch{pool.set(id,null);}
          }));
        }
        for(const m of source){
          const row=pool.get(m.id);
          if(row&&!row.blocked&&row.key!=="struggle")moves.push({id:m.id,level:m.level,name:row.name});
        }
        const form={id:e.to,name:target.name,defenses:typeSummary(meta.types),min:meta.min,stage:meta.stage,family:meta.family,sr:meta.sr,die,moves,
          normal,hiddenRows:hidden,abilities:normal.map(x=>x[0]),hidden:hidden.map(x=>x[0])};
        forms.set(e.to,form);parent.edges.push(e);
        if(meta.stage<meta.family)await load(form,edges(html));
      }catch{missing.push(e.to);}
    }
  }
  await load(state.form,candidates);
  return {forms,missing};
}

export function evolutionControls({s,n,c,forms,row,select,node,update,labels}){
  const possible=s.form.edges?.filter(e=>forms.has(e.to))??[];
  if(!possible.length&&!c.evolve)return s;
  const area=node("div",row);area.className="career-evolution";
  const options=[["","Manter a forma"]];
  for(const e of possible){
    const f=forms.get(e.to),min=Math.max(e.level,f.min);
    const reason=n<min?"nível "+min:e.item&&!s.items?.[e.item]?"falta "+e.stone+" Stone":null;
    if(reason)node("small",area,f.name+" • "+reason);
    else options.push([e.to,f.name+(e.item?" • "+e.stone+" Stone":"")]);
  }
  const menu=select(area,"Evolução",options,c.evolve?.to??"");
  menu.onchange=()=>{
    const edge=possible.find(e=>e.to===menu.value);
    delete c.evolve;
    if(edge){
      const f=forms.get(edge.to),points={};
      let left=edge.points;
      for(let pass=0;pass<4;pass++)for(const k of stats)if(left&&s.scores[k]+(points[k]??0)<20){
        points[k]=(points[k]??0)+1;left--;
      }
      c.evolve={to:edge.to,item:edge.item,points,ability:f.abilities.includes(s.ability)?s.ability:f.abilities[0],
        hidden:f.hidden.includes(s.hidden)?s.hidden:f.hidden[0]};
    }
    update();
  };
  if(!c.evolve)return s;
  const change=c.evolve,edge=possible.find(e=>e.to===change.to),f=forms.get(change.to);
  if(!edge||!f||!options.some(([id])=>id===change.to))throw Error("Reveja a evolução escolhida.");
  node("strong",area,"+"+2*n+" PV • d"+f.die+" • "+edge.points+" pontos evolutivos");
  if(edge.item)node("small",area,"Custo simulado • 1 "+edge.stone+" Stone da ficha");
  if(edge.condition){
    const confirm=select(area,edge.condition,[["","Pendente"],["yes","Confirmado para simulação"]],change.confirmed?"yes":"");
    confirm.onchange=()=>{change.confirmed=confirm.value==="yes";update();};
  }
  for(const [key,label,entries] of [["ability","Habilidade",f.normal],["hidden","Oculta",f.hiddenRows]]){
    if(key==="hidden"&&!s.taken.includes(feats.hidden))continue;
    const input=select(area,label,entries,change[key]);
    input.onchange=()=>{change[key]=input.value;update();};
  }
  for(const line of f.defenses??[])node("small",area,line);
  const bar=node("div",area);bar.className="career-points";
  for(const [i,k] of stats.entries()){
    const limit=Math.max(0,Math.min(4,20-s.scores[k]));
    const input=select(bar,labels[i]+" "+s.scores[k],Array.from({length:limit+1},(_,j)=>[j,"+"+j]),change.points[k]??0);
    input.onchange=()=>{change.points[k]=Number(input.value);update();};
  }
  node("small",area,"Saldo evolutivo • "+(edge.points-Object.values(change.points).reduce((a,b)=>a+b,0)));
  return projectForm(s,n,change,forms);
}
