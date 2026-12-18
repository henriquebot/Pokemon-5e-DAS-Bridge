import test from "node:test";
import assert from "node:assert/strict";
import {supports,readSheet,registerCareer,drawPreview} from "../scripts/career-sheet.mjs";
import {ID} from "../scripts/rules.mjs";
import catalog from "../scripts/catalog.mjs";
import {stats} from "../scripts/progression.mjs";

function fixture(){
  const id="abcdefghijklmn12",uuid="Compendium.pokemon5e.pokedex_bestiary.Actor."+id;
  const link=k=>"@UUID[Compendium.pokemon5e.pokemon_moves.Item."+catalog[k].id+"]{"+k+"}";
  const doc={id,uuid,type:"npc",system:{details:{biography:{public:"Min Level: 1 Species Rating (SR): ½ Evolution: 1 / 3 Starting: "+link("tackle")+" Level 4: "+link("ember")+link("growl")+" Egg: "+link("thunderbolt")}}}};
  const cl={levels:3,hd:{denomination:"d6"},advancement:{hp:{type:"HitPoints",value:{1:"max",2:"avg",3:"avg"}}}};
  const flags={schema:1,form:uuid,level:3,initial:1,ability:"green",gains:{1:7,2:5,3:5},milestones:{},evolutions:[]};
  const actor={uuid:"Actor.a",isOwner:true,type:"npc",flags:{[ID]:flags},_stats:{compendiumSource:uuid},
    _source:{system:{attributes:{hp:{max:10}}}},system:{abilities:Object.fromEntries(stats.map(k=>[k,{value:12}])),attributes:{hp:{max:27,value:21,temp:4}}},
    items:[{type:"class",toObject:()=>({system:cl})}]};
  function move(k){
    const rule=catalog[k],activities=Object.fromEntries(Object.entries(rule.acts).map(([a,v])=>[a,{_id:a,type:v.type}]));
    const system={type:{value:"pokemon"},identifier:k,activities,uses:{spent:3},description:{value:""}};
    return {_id:rule.id,name:k,type:"weapon",system,_source:{system},_stats:{compendiumSource:"Compendium.pokemon5e.pokemon_moves.Item."+rule.id}};
  }
  actor.items.push({...move("tackle"),actor,name:"Apelido"});
  const requests=[];
  const packs=new Map([["pokemon5e.pokedex_bestiary",{getDocument:async key=>key===id?doc:null}],
    ["pokemon5e.pokemon_moves",{getDocument:async key=>{
      requests.push(key);
      if(key===catalog.growl.id)throw Error("ausente");
      return {toObject:()=>move(key===catalog.tackle.id?"tackle":"ember")};
    }}]]);
  return {actor,packs,flags,cl,requests};
}

test("leitura usa forma de origem, mantém PP e ignora apenas a referência ausente",async()=>{
  const {actor,packs,flags,requests,cl}=fixture();
  const before=structuredClone({flags,cl});
  const {state,omitted}=await readSheet(actor,packs);
  assert.equal(omitted,1);
  assert.equal(state.form.moves.length,2);
  assert.equal(state.moves[0].spent,3);
  assert.equal(state.moves[0].name,"Apelido");
  assert.equal(requests.includes(catalog.thunderbolt.id),false);
  state.history[1]=1;state.milestones[4]={};state.hp.value=1;
  assert.deepEqual({flags,cl},before);
  assert.equal(actor.system.attributes.hp.value,21);
});
test("recusa ficha convencional, sem posse, compêndio, nível máximo e forma divergente",async()=>{
  const {actor,flags}=fixture();
  for(const patch of [{type:"character"},{flags:{}},{isOwner:false},{pack:"book"},{_stats:{}}]){
    const a={...actor,...patch};
    assert.equal(supports(a),false);await assert.rejects(readSheet(a,null),/indisponível/);
  }
  flags.level=20;assert.equal(supports(actor),false);
});
test("recusa classe, histórico e máximo de PV divergentes ou perda de permissão",async()=>{
  for(const change of [f=>f.cl.levels++,f=>f.flags.gains[1]++,f=>f.actor.system.attributes.hp.max++,
    f=>f.actor.items[1]._stats.compendiumSource="other",f=>f.actor.items.push(f.actor.items[0])]){
    const f=fixture();change(f);await assert.rejects(readSheet(f.actor,f.packs));
  }
  const f=fixture(),pending=readSheet(f.actor,f.packs);
  f.actor.isOwner=false;await assert.rejects(pending,/acesso/);
});
test("menu único no G14 e ausente em outros mundos",()=>{
  let callback;
  globalThis.game={world:{id:"other"},system:{version:"6.1.2"},modules:new Map([["pokemon5e",{version:"0.13.0"}]])};
  globalThis.foundry={applications:{api:{ApplicationV2:class{}}}};
  globalThis.Hooks={on:(name,cb)=>{assert.equal(name,"getHeaderControlsBaseActorSheet");callback=cb;}};
  registerCareer();assert.equal(callback,undefined);
  game.world.id="g14-pokemon-5e";registerCareer();
  const controls=[],app={document:fixture().actor};
  callback({},controls);assert.equal(controls.length,0);
  callback(app,controls);callback(app,controls);assert.equal(controls.length,1);
});
test("interação simulada • redistribuir, trocar, restaurar e manter a fotografia",async()=>{
  class Element {
    constructor(tag){this.tag=tag;this.children=[];}
    append(child){this.children.push(child);}
    replaceChildren(){this.children=[];}
    setAttribute(k,v){this[k]=v;}
    all(){return [this,...this.children.flatMap(n=>n.all())];}
    change(v){this.value=String(v);this.onchange();}
  }
  globalThis.document={createElement:tag=>new Element(tag)};
  const {actor,packs}=fixture(),input=await readSheet(actor,packs);
  const root=new Element("root"),before=structuredClone(input);
  drawPreview(root,input);
  const first=cls=>root.all().find(e=>e.className===cls);
  const selects=cls=>first(cls).all().filter(e=>e.tag==="select");
  const status=()=>root.all().find(e=>e.role==="status").textContent;
  selects("career-head")[0].change(8);
  assert.equal(first("career-steps").children.length,5);
  const points=()=>selects("career-points");
  for(let i=0;i<6;i++)if(+points()[i].value)points()[i].change(0);
  assert.match(status(),/Distribua/);
  points()[2].change(2);
  assert.match(first("career-steps").children[0].children[0].textContent,/36 PV/);
  selects("career-moves")[0].change(catalog.ember.id);
  selects("career-moves")[1].change(catalog.tackle.id);
  assert.match(status(),/CON 14/);
  first("career-head").children.at(-1).onclick();
  assert.equal(selects("career-moves")[0].value,"");
  assert.deepEqual(input,before);
  input.talents=talentRows;
  input.state.form.hidden=["a","b"];
  input.hidden=[["a","Oculta A"],["b","Oculta B"]];
  drawPreview(root,input);
  const talentControls=()=>root.all().filter(n=>n.className==="career-moves career-talents");
  const menu=i=>talentControls()[i].all().filter(n=>n.tag==="select");
  selects("career-head")[0].change(12);
  menu(0)[0].change(feats.hidden);
  menu(0)[1].change("b");
  assert.equal(menu(0)[1].value,"b");
  menu(0)[0].change(feats.extra);
  menu(1)[0].change(feats.extra);
  assert.ok(!menu(2)[0].children.some(o=>o.value===feats.extra));
  menu(2)[0].change(feats.gifted);
  menu(2)[1].change("con");
  assert.match(status(),/CON 13/);
  assert.match(first("career-steps").children.at(-1).children[0].textContent,/1\/6 golpes/);
  first("career-head").children.at(-1).onclick();
  assert.equal(menu(0)[0].value,"");
  assert.deepEqual(input.state.taken,[]);
  input.state.form.edges=[{to:"next",level:4,points:6,condition:"Dia",reviewed:true}];
  input.forms.set("next",{id:"next",name:"Teste",min:4,sr:2,family:3,stage:2,die:8,moves:[],
    normal:[["green","Verde"]],abilities:["green"],hidden:[],hiddenRows:[]});
  drawPreview(root,input);
  selects("career-evolution")[0].change("next");
  assert.match(status(),/confirmar/);
  selects("career-evolution")[1].change("yes");
  assert.match(first("career-steps").children[0].children[0].textContent,/41 PV/);
  assert.equal(menu(0)[0].children.some(o=>o.value===feats.hidden),false);
  menu(0)[0].change(feats.extra);
  assert.match(first("career-steps").children[0].children[0].textContent,/1\/5 golpes/);
  selects("career-evolution")[0].change("");
  assert.match(first("career-steps").children[0].children[0].textContent,/32 PV/);
  assert.equal(input.state.evolutions.length,0);
});

import {featureIndex,availableTalents} from "../scripts/career-sheet.mjs";
import {feats,talents24} from "../scripts/progression.mjs";
import {forecast} from "../scripts/career.mjs";
const talentRows=Object.keys(talents24).map(id=>[id,id]);
test("18 talentos por ID, edição e habilidade oculta da forma",async()=>{
  const rows=talentRows.map(([id])=>({_id:id,name:"Talento "+id,folder:"pxsWeOtqt975XpgF"}));
  rows.push({_id:"custom",name:"Gifted",folder:"pxsWeOtqt975XpgF"},{_id:"hidden",name:"Oculta"});
  const meta={options:[{kind:"Item",name:"Hidden Ability",id:"hidden"},{kind:"Item",name:"Hidden",id:"missing"}]};
  const pack={getIndex:async()=>rows};
  const result=await featureIndex(pack,meta);
  assert.equal(result.talents.length,18);
  assert.deepEqual(result.hidden,[["hidden","Oculta"]]);
  rows[0].folder="old";
  assert.equal((await featureIndex(pack,meta)).talents.length,17);
  assert.deepEqual(await featureIndex(undefined,meta),{talents:[],hidden:[]});
});
test("Gifted, atributo no teto, pré-requisito 13 e repetição",async()=>{
  const f=fixture(),{state:s}=await readSheet(f.actor,f.packs);
  const list=()=>availableTalents(s,s.level+1,talentRows);
  const find=id=>list().find(o=>o.feat===id);
  assert.ok(!find(feats.gifted));assert.ok(!find(feats.hidden));
  assert.ok(!find("6n6MYqp1teYmucfn"));
  s.scores.int=20;s.form.hidden=["h"];
  assert.deepEqual(find("6n6MYqp1teYmucfn").bonuses,["wis"]);
  assert.ok(find(feats.hidden));
  s.level=7;assert.ok(!find(feats.gifted));
  s.level=11;s.scores.int=22;
  assert.ok(find(feats.gifted));assert.ok(!find(feats.gifted).bonuses.includes("int"));
  s.taken=[feats.gifted,feats.armor];assert.ok(!find(feats.gifted));assert.ok(!find(feats.armor));
  assert.deepEqual(availableTalents(s,13,talentRows),[]);
});
test("Extra Move abre a vaga no próprio marco e não permite sétima",async()=>{
  const f=fixture(),{state:s}=await readSheet(f.actor,f.packs);
  s.moves.push({id:"a"},{id:"b"},{id:"c"});
  s.form.moves.push({id:"e",level:4},{id:"f",level:8});
  const extra=id=>({milestone:{feat:feats.extra},moves:[{id}]});
  const p=forecast(s,11,{4:extra("e"),8:extra("f")});
  assert.equal(p.state.moves.length,6);
  assert.equal(p.steps[0].slots,5);assert.equal(p.steps[4].slots,6);
  assert.ok(!availableTalents(p.state,12,talentRows).some(o=>o.feat===feats.extra));
  assert.equal(p.state.moves[0].spent,3);
});
test("talento com CON retroativa e saldo separado em família de dois estágios",async()=>{
  const f=fixture(),{state:s}=await readSheet(f.actor,f.packs);
  s.form.family=2;s.scores.dex=13;
  const milestone={feat:"Xt2qrESSDgncSDOB",bonus:"con",points:{con:1}};
  const p=forecast(s,4,{4:{milestone}});
  assert.equal(p.state.scores.con,14);assert.equal(p.state.hp.max,36);
  assert.equal(p.steps[0].milestone.budget,1);
  assert.equal(p.state.hp.value,30);
});
