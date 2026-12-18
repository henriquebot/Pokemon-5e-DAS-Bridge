import assert from "node:assert/strict";
import test from "node:test";
import catalog from "../scripts/catalog.mjs";
import {project,durations,featureIds} from "../scripts/field-preview.mjs";
import {special,specialKeys} from "../scripts/battle-preview.mjs";

const move=(key,type="utility")=>({key,origin:"Compendium.pokemon5e.pokemon_moves.Item."+catalog[key].id,
  activity:Object.keys(catalog[key].acts).find(id=>catalog[key].acts[id].type===type),done:true});
const field=key=>({...move(key),unit:durations[key][1],elapsed:0,inside:true,level:7,instance:"A",casterTurnEnded:true});
const feature=key=>({key,origin:"Compendium.pokemon5e.pokemon_features.Item."+featureIds[key],activeCombatant:true});
const storm={ownTurn:true,turnId:"1",actorId:"a",event:"start",types:["water"]};
const run=(keys,s)=>project({prof:3,features:keys.map(feature),...s});

test("44 ataques com origem e atividade, cancelamento e dano efetivo",()=>{
  assert.equal(new Set(specialKeys).size,44);
  for(const key of specialKeys){
    const s={...move(key,"attack"),hits:[true],checks:[4,3,3,4],applied:11};
    assert.ok(special(s),key);
    for(const bad of [{activity:"x"},{origin:"x"},{cancelled:true},{error:true},{done:false}])
      assert.equal(special({...s,...bad}),undefined);
    if(key==="oblivion-wing")assert.equal(special(s).healing,11);
    if(["head-smash","wave-crash"].includes(key))assert.equal(special(s).recoil,5);
    if(key==="population-bomb")assert.equal(special({...s,hits:Array(11).fill(true)}),undefined);
  }
});

const sun=field("sunny-day"),rain=field("rain-dance"),sand=field("sandstorm"),hail=field("hail");
const burned={statuses:["PKMNburned"]};
test("27 passivas exigem origem do pack, com supressão climática",()=>{
  const cases={
    "air-lock":{weather:rain,combatants:[]}, "cloud-nine":{weather:rain},
    chlorophyll:{weather:sun},"swift-swim":{weather:rain},"sand-rush":{weather:sand},"slush-rush":{weather:hail},
    "snow-cloak":{weather:hail},"sand-veil":{weather:sand},"solar-power":{weather:sun},
    "rain-dish":{weather:rain,event:"end"},"dry-skin":{weather:sun,event:"end"},"ice-body":{weather:hail,event:"end"},
    hydration:{weather:rain},"leaf-guard":{weather:sun},"grass-pelt":{terrain:field("grassy-terrain")},
    "surge-surfer":{terrain:field("electric-terrain"),event:"start"},overcoat:{...storm,weather:hail},
    guts:burned,"quick-feet":burned,"marvel-scale":burned,"early-bird":{statuses:["pk5easleep"]},
    "flare-boost":burned,"serene-grace":{}
  };
  for(const k of ["blaze","overgrow","torrent","swarm"])cases[k]={hp:5,maxHp:20};
  assert.deepEqual(Object.keys(cases).sort(),Object.keys(featureIds).sort());
  for(const [k,s] of Object.entries(cases)){
    const base=["air-lock","cloud-nine"].includes(k)?[feature("swift-swim")]:[];
    const check=f=>project({...s,prof:3,features:[...base,...f]});
    assert.notDeepEqual(check([feature(k)]),check([]),k);
    assert.deepEqual(check([{...feature(k),origin:"other"}]),check([]),k);
  }
  assert.equal(run(["swift-swim"],{weather:rain,combatants:[feature("air-lock")]}).speedFactor,1);
  assert.equal(run(["swift-swim"],{weather:rain,combatants:[{...feature("air-lock"),activeCombatant:false}]}).speedFactor,2);
  assert.equal(run(["blaze","torrent"],{hp:5,maxHp:20}).stabFactor,2);
  assert.equal(run(["blaze"],{hp:6,maxHp:20}).stabFactor,1);
  assert.equal(run(["dry-skin"],{weather:sun,event:"end"}).ticks[0].amount,-3);
});
test("8 campos respeitam unidade, expiração, área e ativação",()=>{
  const cases={"sunny-day":["chlorophyll"],"rain-dance":["swift-swim"],hail:[],sandstorm:[],
    "electric-terrain":[],"misty-terrain":[],"grassy-terrain":["grass-pelt"],"psychic-terrain":[]};
  for(const [k,features] of Object.entries(cases)){
    const f=field(k), slot=k.endsWith("terrain")?"terrain":"weather";
    const check=x=>run(features,{...storm,grounded:true,[slot]:x});
    assert.notDeepEqual(check({...f,elapsed:durations[k][0]-1}),check(),k);
    for(const bad of [{origin:"bad"},{activity:"bad"},{unit:"bad"},{elapsed:durations[k][0]},{cancelled:true}])
      assert.deepEqual(check({...f,...bad}),check(),k);
    if(!features.length||slot==="terrain")assert.deepEqual(check({...f,inside:false}),check());
    if(k==="psychic-terrain")assert.deepEqual(check({...f,casterTurnEnded:false}),check());
  }
  assert.deepEqual(project({terrain:field("misty-terrain")}).flags,[]);
  assert.deepEqual(run([],{terrain:field("grassy-terrain"),event:"end"}).ticks,[{source:"grassy-terrain",amount:3}]);
  for(const [k,moveType] of [["electric-terrain","electric"],["grassy-terrain","grass"],["psychic-terrain","psychic"]]){
    const terrain=field(k);
    assert.deepEqual(project({terrain,moveType,event:"activate"}).flags,["optional-double-move"]);
    assert.deepEqual(project({terrain,moveType:"fire",event:"activate"}).flags,[]);
  }
});
test("tempestade por turno, alvo e instância, com imunidades",()=>{
  for(const weather of [hail,sand]){
    const count=extra=>project({...storm,weather,...extra}).ticks;
    const [{id,amount}]=count();
    assert.equal(amount,-4);
    assert.deepEqual(count({event:"enter",seen:[id]}),[]);
    for(const extra of [{turnId:"2"},{actorId:"b"},{weather:{...weather,instance:"B"}}])
      assert.equal(count({event:"enter",seen:[id],...extra}).length,1);
    for(const extra of [{ownTurn:false},{types:[]},{types:["bad"]},{turnId:null}])assert.deepEqual(count(extra),[]);
    for(const t of weather===hail?["ice"]:["steel","ground","rock"])assert.deepEqual(count({types:["normal",t]}),[]);
  }
});
test("sete estados, ordem dos dados, cura e dano periódico",()=>{
  const state=(id,event,extra={})=>run([],{statuses:["pk5e"+id],event,...extra});
  assert.deepEqual(run(["guts"],{...burned,event:"start"}).ticks,[{source:"burn",amount:-3}]);
  assert.deepEqual(run(["guts"],burned).flags,[]);
  assert.equal(state("poisoned","end").ticks[0].amount,-3);
  assert.ok(state("flinched","start").flags.includes("target-save-advantage"));
  for(const wake of [10,11,21])assert.equal(state("asleep","targeted",{wake}).ends.length,Number(wake===11));
  for(const strSave of [12,13])assert.equal(state("frozen","end",{sourceProf:3,strSave}).ends.length,Number(strSave===13));
  const attempt=(paralysis,confusion)=>run([],{statuses:["pk5eparalyzed","pk5econfused"],event:"before-action",paralysis,confusion});
  for(const roll of [1,undefined,5])assert.deepEqual(attempt(roll,10).ticks,[]);
  assert.ok(attempt(1,10).flags.includes("forfeit-actions"));
  assert.equal(attempt(2,10).ticks[0].amount,-3);
  assert.deepEqual(attempt(2,11).ticks,[]);
  assert.deepEqual(attempt(4,16).ends,["pk5econfused"]);
});
