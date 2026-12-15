import test from "node:test";
import assert from "node:assert/strict";
import catalog from "../scripts/catalog.mjs";
import {ID,identify,rangeFix,plan,primary} from "../scripts/rules.mjs";
import {registerUse} from "../scripts/use.mjs";
const hooks={};
globalThis.Hooks={on:(name,fn)=>hooks[name]=fn};
globalThis.ui={notifications:{warn(){}}};
registerUse();
const prepare=hooks["dnd5e.preUseActivity"], consume=hooks["dnd5e.preActivityConsumption"];
function fixture(identifier) {
  const rule=catalog[identifier];
  const activities=Object.entries(rule.acts).map(([id,r])=>({_id:id,id,type:r.type,canUse:true,
    attack:{type:{value:"ranged"}},target:{affects:{}},range:{units:"ft",value:r.ft??r.distance,override:true}}));
  return {type:"weapon",actor:{getActiveTokens:()=>[],items:new Map(),_stats:{compendiumSource:"Compendium.pokemon5e.test.Actor.abc"}},
    flags:{},system:{identifier,type:{value:"pokemon"},activities,equipped:true,range:{}},
    _source:{system:{activities:Object.fromEntries(activities.map(a=>[a.id,structuredClone(a)])),range:{},properties:[]}}};
}
test("origem negativa e ID trocado",()=>{
  const i=fixture("growl");
  assert.ok(identify(i));
  i._stats={compendiumSource:"Compendium.dnd5e.items.Item.abc"};
  assert.equal(identify(i),undefined);
  delete i._stats;
  i._source.system.activities.S76dlqUQDu1HXMuj._id="outra";
  assert.equal(identify(i),undefined);
});
test("equipamento, reserva, excesso e Struggle",()=>{
  const items=["growl","tackle","leech-seed","sleep-powder","struggle","synthesis"].map(fixture);
  items.forEach(i=>i.system.equipped=false);
  assert.deepEqual(plan(items),[items[4]]);
  items[0].flags[ID]={manual:true};
  assert.equal(plan(items.slice(0,5)).length,4);
});
test("catálogo, exceções, mira, consumo e alcance",()=>{
  let ft=0,single=0,blocked=0,power=0;
  assert.equal(Object.keys(catalog).length,800);
  for(const [key,rule] of Object.entries(catalog)){
    const i=fixture(key);
    for(const a of i.system.activities){
      a.item=i;
      const r=rule.acts[a.id];
      if(r.power) power++;
      if(r.ft){
        ft++;
        prepare(a);
        assert.equal(i.system.range.value,r.ft);
        i._source.system.range.long=100;
        assert.equal(rangeFix(i,a.id,r),undefined);
        delete i._source.system.range.long;
      }
      if(!r.intent) continue;
      if(r.intent==="single"){
        single++;
        prepare(a);
        assert.equal(a.target.affects.type,"creature");
        a.getUsageToken=()=>({object:{}});
      } else {
        blocked++;
        assert.equal(prepare(a),false);
      }
      assert.equal(consume(a,{},{}),false);
    }
  }
  assert.deepEqual([ft,single,blocked,power],[157,33,21,49]);
});
test("Power não oculta segunda operação real",()=>{
  assert.equal(primary(fixture("synthesis"),catalog.synthesis).type,"heal");
  assert.equal(primary(fixture("diamond-storm"),catalog["diamond-storm"]),undefined);
});
test("Worry Seed revalida distância, parede e perda do alvo",()=>{
  const i=fixture("worry-seed"),a=i.system.activities[0];
  const t={document:{uuid:"t"},actor:{uuid:"a"},visible:true};
  const msg={data:{system:{targets:[{actor:"a",token:"t"}]}}};
  let cells=6,wall=false;
  a.item=i;
  a.getUsageToken=()=>({object:{checkCollision:()=>wall}});
  globalThis.game={modules:{get:()=>({api:{gap:()=>({cells})}})},user:{targets:new Set([t])}};
  globalThis.canvas={tokens:{placeables:[t]},scene:{grid:{units:"ft",distance:5}}};
  assert.equal(consume(a,{},msg),undefined);
  cells=7;
  assert.equal(consume(a,{},msg),false);
  cells=5;
  wall=true;
  assert.equal(consume(a,{},msg),false);
  wall=false;
  game.user.targets.clear();
  assert.equal(consume(a,{},msg),false);
});

