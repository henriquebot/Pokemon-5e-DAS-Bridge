// Node 24. Arguments: local arrays of plain Actors (with embedded items), features and moves.
import fs from "node:fs";
import assert from "node:assert/strict";
import {edges,evolutionData} from "../scripts/evolution.mjs";
import {forecast} from "../scripts/career.mjs";
import {species,hitPoints,stats} from "../scripts/progression.mjs";

const packs=new Map();
for(const [i,key] of ["pokedex_bestiary","pokemon_features","pokemon_moves"].entries()){
  const data=JSON.parse(fs.readFileSync(process.argv[2+i],"utf8"));
  const index=new Map(data.map(v=>[v._id,{...v,id:v._id,uuid:"Compendium.pokemon5e."+key+".Actor."+v._id,toObject:()=>v}]));
  packs.set("pokemon5e."+key,{index,getIndex:async()=>index,getDocument:async id=>index.get(id)});
}
let total=0,eligible=0,count=0,branch=0,fail=0,completed=0;
const pool=new Map();
for(const doc of packs.get("pokemon5e.pokedex_bestiary").index.values()){
  if(doc.type!=="npc")continue;
  const html=doc.system.details.biography.public;
  const state={form:species(html)};
  total++;
  const result=await evolutionData({items:[]},doc,packs,state,pool);
  const n=state.form.edges?.length??0;
  for(const e of state.form.edges??[]){
    const f=result.forms.get(e.to),level=Math.max(e.level,f.min,state.form.min+1);
    const die=Number(doc.items.find(i=>i.type==="class").system.hd.denomination.slice(1));
    const trial={level:level-1,die,base:10,history:{1:"max"},scores:Object.fromEntries(stats.map(k=>[k,10])),
      moves:[],taken:[],milestones:{},evolutions:[],items:e.item?{[e.item]:1}:{},form:{...state.form,id:doc.uuid,die}};
    const hp=hitPoints({...trial,min:1},trial.level,10);
    trial.hp={value:hp.total-1,max:hp.total,temp:4};
    trial.history=hp.values;
    let left=e.points;
    const points=Object.fromEntries(stats.map(k=>{const amount=Math.min(4,left);left-=amount;return [k,amount];}));
    const p=forecast(trial,level,{[level]:{evolve:{to:e.to,points,ability:f.normal[0][0],item:e.item,confirmed:true}}},result.forms);
    assert.equal(p.state.hp.max-p.state.hp.value,1);
    assert.equal(p.state.hp.temp,4);
    assert.equal(p.state.form.id,e.to);
    assert.equal(p.state.evolutions.length,1);
    assert.equal(p.costs.length,Number(!!e.item));
    completed++;
  }
  if(n)eligible++;
  if(n>1)branch++;
  count+=n;
  fail+=edges(html).length-n;
}
console.log({total,eligible,count,branch,fail,completed});
assert.equal(total,1140);
assert.equal(completed,433);
