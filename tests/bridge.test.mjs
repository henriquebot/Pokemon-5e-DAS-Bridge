import test from "node:test";
import assert from "node:assert/strict";
import catalog from "../scripts/catalog.mjs";
import {ID,identify,rangeFix,plan,primary} from "../scripts/rules.mjs";
import {hud,registerUse} from "../scripts/use.mjs";
import {correction,reach} from "../scripts/targeting.mjs";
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

test("nove modalidades revisadas preservam edições do mestre",()=>{
  for(const [key,ft,kind] of [
    ["vine-whip",15,"reach"],["shadow-sneak",15,"reach"],["fire-lash",10,"melee"],
    ["lunge",15,"melee"],["volt-tackle",15,"melee"],["bitter-malice",60,"ranged"],
    ["confuse-ray",40,"ranged"],["gastro-acid",20,"ranged"],["pyro-ball",60,"ranged"]
  ]){
    const item=fixture(key),a=item.system.activities.find(a=>a.type==="attack");
    a.item=item;
    const raw=item._source.system,src=raw.activities[a.id],r=catalog[key].acts[a.id];
    if(kind==="reach"){raw.range.reach=ft;src.range.override=false;}
    else src.range.value=ft;
    if(kind==="ranged")src.attack.type.value="";
    const before=structuredClone(raw);
    prepare(a);
    assert.equal(a.attack.type.value,kind==="ranged"?"ranged":"melee",key);
    assert.equal(item.system.range[kind==="ranged"?"value":"reach"],ft,key);
    assert.deepEqual(raw,before);
    raw.range.long=90;
    assert.equal(correction(item,a.id,r),undefined);
    delete raw.range.long;
    if(kind==="reach")raw.range.reach++;else src.range.value++;
    assert.equal(correction(item,a.id,r),undefined);
  }
});

test("conversão métrica e unidade desconhecida",()=>{
  const item=fixture("worry-seed"),a=item.system.activities[0],r=catalog["worry-seed"].acts[a.id];
  a.item=item;
  assert.equal(reach(a,r,{units:"m",distance:1.5},{ft:1,m:10/3}),6);
  assert.equal(reach(a,r,{units:"hex",distance:1},{}),null);
});

test("consumo revalida elevação, identidade, duplicata, PP, reserva e posse",()=>{
  const i=fixture("worry-seed"),a=i.system.activities[0],t={document:{uuid:"t"},actor:{uuid:"a"},visible:true};
  const d={actor:"a",token:"t"},targets=[d],msg={data:{system:{targets}}};
  i.id="move"; i.system.uses={spent:0}; a.item=i;
  const current={...i,isOwner:true,system:{...i.system,uses:{spent:0}}};
  i.actor.items.set(i.id,current);
  a.getUsageToken=()=>({object:{actor:i.actor,checkCollision:()=>false}});
  let vertical=6;
  globalThis.game={modules:{get:()=>({api:{gap:()=>({cells:3,vertical})}})},user:{targets:new Set([t])}};
  globalThis.canvas={tokens:{placeables:[t]},scene:{grid:{units:"ft",distance:5}}};
  const check=expected=>assert.equal(consume(a,{},msg),expected);
  check(undefined);
  vertical=7;check(false);vertical=0;
  targets.push(d);check(false);targets.pop();
  d.actor="other";check(false);d.actor="a";
  current.system.uses.spent++;check(false);current.system.uses.spent--;
  current.system.equipped=false;check(false);current.system.equipped=true;
  current.isOwner=false;check(false);current.isOwner=true;check(undefined);
  i.actor.items.clear();check(false);
});

test("HUD bloqueia acesso indevido e referência antiga, despacha cura uma vez",async()=>{
  const item=fixture("synthesis"),actor=item.actor,ref="Item.move",calls=[];
  let handler,decorate,resolved=item;
  const bar={registerUseHandler:(_,fn)=>handler=fn,registerDecorator:(_,fn)=>decorate=fn,
    resolve:()=>({item:resolved}),use:async path=>calls.push(path)};
  globalThis.game={modules:{get:()=>({api:{ext:{bar}}})}};
  hud();
  const click=()=>handler({item,actor,ref});
  item.isOwner=true;actor.isOwner=false;
  assert.equal(await click(),true);
  actor.isOwner=true;resolved=fixture("synthesis");await click();
  resolved=item;item.system.equipped=false;await click();
  assert.equal(decorate({item}).badges[0].text,"R");
  assert.deepEqual(calls,[]);
  item.system.equipped=true;
  const path=ref+".Activity."+item.system.activities.find(a=>a.type==="heal").id;
  assert.equal(await click(),true);
  assert.equal(await handler({item,actor,ref:path}),false);
  assert.deepEqual(calls,[path]);
});

