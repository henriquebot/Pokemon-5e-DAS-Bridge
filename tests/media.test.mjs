import test from "node:test";
import assert from "node:assert/strict";
import catalog from "../scripts/catalog.mjs";
import data from "../scripts/media-data.mjs";
import {recipes,installed,render} from "../scripts/media-recipes.mjs";
import {verdict,freeChannel,listener,registerMedia} from "../scripts/media.mjs";

function fixture(k="ember",id=Object.keys(data[k]).find(a=>data[k][a]!=="-")){
  const rule=catalog[k],actor={uuid:"A"},raw={};
  const item={type:"weapon",actor,uuid:"A.I",name:"Renomeado",_stats:{compendiumSource:"Compendium.pokemon5e.pokemon_moves.Item."+rule.id},
    system:{identifier:k,type:{value:"pokemon"},activities:[]},_source:{system:{activities:raw}}};
  for(const [aid,{type}] of Object.entries(rule.acts)){
    raw[aid]={_id:aid,type};
    item.system.activities.push({id:aid,item,type});
  }
  const act=item.system.activities.find(a=>a.id===id);
  const t={actor:"B",token:"T",hit:act.type==="attack"?true:null,save:{success:false},damage:{applied:-2}};
  const r={id:"1",activity:"act",source:"A",step:"done",plan:{[act.type]:true},targets:[t]};
  return {act,item,r,t};
}

test("all pairs, auxiliary activities and family gates",()=>{
  assert.deepEqual(Object.keys(data).sort(),Object.keys(catalog).sort());
  let count=0,mapped=0;
  for(const [k,m] of Object.entries(catalog)){
    assert.deepEqual(Object.keys(data[k]).sort(),Object.keys(m.acts).sort());
    for(const id of Object.keys(m.acts)){
      const {act,r}=fixture(k,id),key=data[k][id];
      count++;
      if(key!=="-"){assert.ok(recipes[key]);mapped++;}
      assert.equal(verdict(r,act)?.key,key==="-"?undefined:key,k);
    }
  }
  assert.equal(count,916);assert.equal(mapped,856);
});
test("ordinary, wrong origin, wrong activity, miss, cancel, immune, heal at cap, saved",()=>{
  for(const change of [
    f=>f.item.type="spell",f=>f.item._stats.compendiumSource="other",f=>f.act.id="other",
    f=>f.act.type="heal",f=>f.r.source="C",f=>f.t.hit=false,f=>delete f.t.hit,
    f=>f.t.unaffected=true,f=>f.r.step="undone",f=>f.r.cancelled=true,f=>f.r.error=true
  ]){const f=fixture();change(f);assert.equal(verdict(f.r,f.act),undefined);}
  for(const key of ["sleep-powder","poison-powder","flamethrower"]){
    const {r,t,act}=fixture(key);t.save.success=true;assert.ok(!verdict(r,act));
    delete t.save;assert.ok(!verdict(r,act));
  }
  const {act,t,r}=fixture("synthesis");t.damage.applied=0;assert.ok(!verdict(r,act));
});
const db={entryExists:()=>true,getEntry:id=>({getAllFiles:()=>["modules/pack/"+id+(id.startsWith("psfx")?".ogg":".webm")]})};
function mock(){
  const sections=[],plays=[];
  class Sequence{
    section(kind){const s={kind};sections.push(s);
      return new Proxy(s,{get:(t,k)=>function(...a){t[k]=a;return this;}});
    }
    effect(){return this.section("effect");}
    sound(){return this.section("sound");}
    play(opts){plays.push(opts);}
  }
  return {Sequence,sections,plays,db};
}
test("one sequence, local preview, finite effects and one sound per phase",async()=>{
  for(const [key,list] of Object.entries(recipes)){
    const m=mock();
    await render(key,"source",["a","b"],{...m,local:true});
    assert.deepEqual(m.plays,[{local:true}]);
    assert.equal(m.sections.filter(s=>s.kind==="sound").length,list.filter(p=>p.sound.length).length);
    if(key==="flame")assert.equal(m.sections.filter(s=>s.kind==="effect").length,1);
    if(key==="water")assert.deepEqual(m.sections[0].atLocation,["source"]);
  }
});
test("missing, remote, mixed, fallback",async()=>{
  const m=mock();
  assert.equal(await render("ember","s",["t"],{...m,db:null}),0);
  assert.ok(!installed({entryExists:()=>true,getEntry:()=>[{getAllFiles:()=>["modules/x/a.webm","https://example.org/a.webm"]}]},"x"));
  await render("flame","s",["t"],{...m,db:{...db,entryExists:id=>id.startsWith("jb2a")}});
  assert.deepEqual(m.sections[0].file,["jb2a.burning_hands.01.orange"]);
});
test("DAS, AA and BLFX get priority, unknown version fails closed",async()=>{
  const {act}=fixture();
  const api={describe:()=>({identifier:"ember",by:null}),aaResolve:()=>({active:true,blfx:false,kind:null,plays:false})};
  const mods=new Map([["autoanimations",{active:true}]]);
  assert.equal(await freeChannel(act,mods),false);
  mods.set("darsh-animations",{active:true,version:"0.19.0",api});
  assert.equal(await freeChannel(act,mods),true);
  for(const by of ["aa","blfx","jb2a","none","area",undefined]){
    api.describe=()=>({identifier:"ember",by});assert.equal(await freeChannel(act,mods),false);
  }
  api.describe=()=>({identifier:"ember",by:null});
  api.aaResolve=()=>({active:true,kind:"default",plays:false,blfx:false});
  assert.equal(await freeChannel(act,mods),false);
  mods.get("darsh-animations").version="next";assert.equal(await freeChannel(act,mods),false);
});
test("G14 only, single active GM, dedup before await, failed provider isolated",async()=>{
  const {r,t,act,item}=fixture(),scene={id:"x"},source={actor:item.actor,document:{},scene};
  globalThis.canvas={ready:true,scene};
  globalThis.game={version:"14.371",world:{id:"other"},user:{id:"g",isGM:true},users:{activeGM:{id:"g"}},
    system:{version:"6.1.2"},modules:new Map([["pokemon5e",{version:"0.13.0"}],["dnd5e-combat",{version:"0.306.0"}]]),
    messages:new Map(),settings:{get:()=>true}};
  globalThis.fromUuidSync=id=>id==="act"?act:{object:{actor:{uuid:"B"},document:{},scene}};
  item.actor.getActiveTokens=()=>[source];
  const hooks={};globalThis.Hooks={once:(k,f)=>hooks[k]=f,on:()=>assert.fail()};
  registerMedia();hooks.init();hooks.ready();
  let calls=0;
  const handle=listener(async(k,s,targets)=>{calls++;assert.equal(targets.length,1);throw Error("offline");});
  r.targets.push(t);
  const before=structuredClone(r);
  await handle(r);game.world.id="g14-pokemon-5e";game.user.id="second";await handle(r);
  game.user.id="g";game.settings.get=()=>false;await handle(r);assert.equal(calls,0);
  game.settings.get=()=>true;await Promise.all([handle(r),handle(r)]);
  assert.equal(calls,1);assert.deepEqual(r,before);
  await handle({...r,id:"2",step:"undone"});await handle({...r,id:"2"});assert.equal(calls,1);
});
test("undo while DAS ownership is pending suppresses the effect",async()=>{
  const {act,r,item}=fixture(),scene={id:"s"};
  globalThis.canvas={ready:true,scene};
  let release;
  const api={describe:()=>new Promise(resolve=>{release=resolve;})};
  globalThis.game={version:"14.371",world:{id:"g14-pokemon-5e"},user:{id:"g",isGM:true},users:{activeGM:{id:"g"}},
    system:{version:"6.1.2"},modules:new Map([["pokemon5e",{version:"0.13.0"}],["dnd5e-combat",{version:"0.306.0"}],
      ["darsh-animations",{active:true,version:"0.19.0",api}]]),messages:new Map(),settings:{get:()=>true}};
  globalThis.fromUuidSync=id=>id==="act"?act:{object:{actor:{uuid:"B"},document:{},scene}};
  item.actor.getActiveTokens=()=>[{actor:item.actor,document:{},scene}];
  let calls=0;
  const handle=listener(()=>calls++);
  const playing=handle(r);
  await handle({...r,step:"undone"});
  release({identifier:"ember",by:null});await playing;
  assert.equal(calls,0);
});

import {registerMoves,scopedStrikes,moveKeys,strikeFor} from "../scripts/das-media.mjs";
test("DAS receives all 800 identifiers including the four different Ivysaur effects",()=>{
  const items=Object.keys(data).map(k=>fixture(k).item);
  const table=scopedStrikes(items);
  assert.equal(Object.keys(table).length,800);
  const seen=new Set();
  for(const [id,recipe] of Object.entries(table)){
    assert.ok(["shot","onTarget","heal"].includes(recipe.kind));
    assert.ok(recipe.animation.length && recipe.animation.every(x=>x.startsWith("jb2a.")));
    assert.ok((recipe.sound??recipe.castSound).startsWith("psfx."));
    assert.equal(recipe, strikeFor(moveKeys.get(id)));
    const key=id.replace(/[^a-z0-9]/g,"");
    assert.ok(!seen.has(key));seen.add(key);
    for(const [aid,a] of Object.entries(catalog[id].acts)){
      if(a.power||!a.type)assert.equal(data[id][aid],"-");
      else assert.equal(strikeFor(data[id][aid]),recipe);
    }
  }
  assert.equal(new Set(["vine-whip","take-down","growl","razor-leaf"].map(id=>table[id].animation[0])).size,4);
  assert.equal(table["razor-leaf"].kind,"shot");
});
test("do not override custom choices, unrelated names, or different origins",()=>{
  const {item}=fixture("vine-whip");
  assert.deepEqual(scopedStrikes([item],{"vine-whip":{none:true}}),{});
  assert.deepEqual(scopedStrikes([item,{name:"Vine Whip",system:{identifier:"custom"}}]),{});
  item._stats.compendiumSource="Compendium.other";
  assert.deepEqual(scopedStrikes([item]),{});
});
test("default on in G14, register through DAS on player too, remove on opt out",()=>{
  const {item}=fixture("razor-leaf");
  const events={},calls=[];
  let option;
  const api={register:(id,table)=>{calls.push(table.strikes);return {errors:[]}},unregister:()=>calls.push(null)};
  globalThis.canvas={};
  globalThis.Hooks={once:(k,f)=>events[k]=f,on:()=>{}};
  globalThis.foundry={applications:{api:{ApplicationV2:class {}}}};
  globalThis.game={user:{isGM:false},world:{id:"g14-pokemon-5e"},items:[],actors:[{items:[item]}],
    settings:{register:(_id,_key,opts)=>option=opts,registerMenu(){},get:()=>option.default},
    modules:new Map([["darsh-animations",{active:true,version:"0.19.0",api}]])};
  registerMedia();events.init();events.ready();
  assert.equal(option.default,true);assert.equal(calls[0]["razor-leaf"].kind,"shot");
  game.settings.get=()=>false;option.onChange(false);assert.equal(calls.at(-1),null);
  game.settings.get=()=>true;option.onChange(true);assert.equal(calls.length,3);
  assert.equal(registerMoves({...game,modules:new Map()}),undefined);
});
