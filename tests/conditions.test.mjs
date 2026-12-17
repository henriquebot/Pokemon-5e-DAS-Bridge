import assert from 'node:assert/strict';
import {rules,definitions} from '../scripts/condition-data.mjs';
import {decide,reason} from '../scripts/condition-rules.mjs';
const r={step:'done',plan:{save:{dc:15}},attack:{roll:{natural:20}}};
const target={save:{success:false,total:10},hit:true};
for(const [key,{gate,ids}] of Object.entries(rules)){
 assert.deepEqual(decide(key,r,target,1),ids);
 assert.deepEqual(decide(key,r,{...target,unaffected:true},1),[]);
 assert.deepEqual(decide(key,{...r,step:'awaitingRolls'},target,1),[]);
 if(typeof gate==='number'){
  assert.deepEqual(decide(key,r,{hit:true,rerolled:{natural:gate-1}},1),[]);
  assert.deepEqual(decide(key,r,{hit:true,rerolled:{natural:gate}},1),ids);
 }else if(gate==='acerto')assert.deepEqual(decide(key,r,{hit:false}),[]);
 else assert.deepEqual(decide(key,r,{save:{success:true,total:19}}),[]);
 if(gate==='margem')for(const total of [null,11])assert.deepEqual(decide(key,r,{save:{success:false,total}}),[]);
 for(const id of ids)assert.ok(definitions[id]);
}
assert.equal(decide('dizzy-punch',r,{hit:true,rerolled:{natural:17}},17).length,1);
assert.deepEqual(decide('thunderbolt',r,target),['pk5eparalyzed']);
assert.equal(decide('thunder-fang',r,target).length,2);
for(const [id,def] of Object.entries(definitions)){
 assert.equal(reason(id),'');
 for(const feat of def.immune)assert.ok(reason(id,{feats:[feat]}));
 for(const type of def.types)assert.ok(reason(id,{feats:[type+'-type']}));
 assert.ok(reason(id,{current:[id]}));assert.ok(reason(id,{grace:[id]}));
 assert.equal(!!reason(id,{combat:false}),def.volatile);
}
assert.ok(reason('pk5efrozen',{current:['PKMNburned']}));
assert.equal(reason('pk5econfused',{current:['pk5eburned']}),'');
assert.equal(reason('pk5epoisoned',{feats:['steel-type'],source:['corrosion']}),'');

import {registerConditions} from "../scripts/conditions.mjs";
import {ID} from "../scripts/rules.mjs";
import catalog from "../scripts/catalog.mjs";
import test from "node:test";
test("80 golpes com IDs canônicos e 7 condições",()=>{
  assert.equal(Object.keys(rules).length,80);
  assert.equal(Object.keys(definitions).length,7);
  for(const [key,rule] of Object.entries(rules)){
    const type=catalog[key].acts[rule.act].type;
    assert.equal(type,["margem","falha"].includes(rule.gate)?"save":"attack",key);
  }
});

function setup(apply=false,world="g14-pokemon-5e",core="0.305.1"){
  const hooks={},docs=new Map(),gm={id:"gm",isGM:true};
  globalThis.Hooks={once:(k,f)=>hooks[k]=f,on:(k,f)=>hooks[k]=f};
  globalThis.fromUuidSync=k=>docs.get(k);
  globalThis.CONFIG={statusEffects:Object.keys(definitions).map(id=>({id,name:id})),DND5E:{conditionTypes:definitions}};
  const settings={get:()=>apply,register:(id,key,opts)=>{
    assert.equal(id,ID);assert.equal(key,"applyConditions");assert.equal(opts.default,false);settings.configured=true;
  }};
  globalThis.game={user:gm,users:{activeGM:gm},system:{version:"6.1.2"},world:{id:world},
    i18n:{localize:x=>x},settings,modules:new Map([["pokemon5e",{version:"0.13.0"}],["dnd5e-combat",{version:core}]])};
  registerConditions();hooks.init();hooks.ready();
  const src={uuid:"src",items:{contents:[]},flags:{},system:{attributes:{prof:2},details:{level:1}}};
  const list=[{type:"feat",system:{identifier:"water-type",type:{value:"pokemon"}}}];
  const a={uuid:"a",items:{contents:list,some:f=>list.some(f)},system:{traits:{}},statuses:new Set(),effects:{contents:[]},
    async createEmbeddedDocuments(k,ds){
      for(const d of ds){this.effects.contents.push(d);this.statuses.add(d.statuses[0])}
    }};
  const key="sleep-powder", rule=catalog[key], id=rules[key].act;
  const item={uuid:"origin",actor:src,type:"weapon",system:{identifier:key,type:{value:"pokemon"}},
    _stats:{compendiumSource:"Compendium.pokemon5e.pokemon_moves.Item."+rule.id},
    _source:{system:{activities:Object.fromEntries(Object.entries(rule.acts).map(([i,x])=>[i,{_id:i,type:x.type}]))}}};
  const act={id,item};
  item.system.activities=new Map([[id,act]]);
  docs.set("token",{actor:a});docs.set("act",act);docs.set("origin",item);
  const run=async(id,step="done")=>{
    hooks["dnd5e-combat.resolution"]({activity:"act",source:"src",step,id,targets:[{actor:"a",token:"token",save:{success:false}}]});
    await new Promise(f=>setImmediate(f));
  };
  return {a,hooks,run,settings,item};
}
test("fora do G14 não registra configurações nem observa resoluções",()=>{
  const {hooks,settings}=setup(true,"outro");
  assert.ok(!settings.configured&&!hooks["dnd5e-combat.resolution"]);
});
test("simulação não escreve nem intercepta efeitos",async()=>{
  const {hooks,run,a}=setup();await run(1);
  assert.equal(a.effects.contents.length,0);assert.ok(!hooks.preCreateActiveEffect);
});
test("aplica uma vez por ator mesmo com eventos repetidos e protege o namespace da ficha",async()=>{
  const {run,a,hooks}=setup(true);
  const native={origin:"origin",parent:a,statuses:new Set(["pk5easleep"])};
  assert.equal(hooks.preCreateActiveEffect(native),undefined);
  await run(1,"applying");assert.equal(hooks.preCreateActiveEffect(native),false);
  await run(1);await run(1);await run(2);
  assert.equal(a.effects.contents.length,1);
  assert.equal(a.effects.contents[0].flags[ID].condition.id,"pk5easleep");
  assert.equal(hooks.preCreateActiveEffect(native),undefined);
});
test("ignora origem alheia e mestre secundário",async()=>{
  const {run,a,item}=setup(true);
  const saved=item._stats.compendiumSource;
  item._stats.compendiumSource="Compendium.outro";await run(1);
  item._stats.compendiumSource=saved;game.user={id:"outro",isGM:true};await run(2);
  assert.equal(a.effects.contents.length,0);
});

test("Core 0.306.0 mostra simulação sem gravar, inclusive para salvaguarda bem-sucedida",async()=>{
  const messages=[];
  globalThis.ui={notifications:{info:s=>messages.push(s)}};
  try {
    const {run,hooks,a}=setup(false,undefined,"0.306.0");
    await run(10);
    hooks["dnd5e-combat.resolution"]({activity:"act",source:"src",step:"done",id:11,
      targets:[{actor:"a",token:"token",name:"<teste>",save:{success:true}}]});
    assert.match(messages[0],/em simulação/);
    assert.match(messages[1],/pk5easleep.*Aplicaria/);
    assert.match(messages[2],/&lt;teste&gt;.*Sem disparo/);
    assert.equal(a.effects.contents.length,0);
  } finally {delete globalThis.ui}
});
test("versão de Core desconhecida não conecta o observador",()=>{
  assert.ok(!setup(true,undefined,"0.300.0").hooks["dnd5e-combat.resolution"]);
});
