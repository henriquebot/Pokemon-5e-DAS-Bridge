import test from "node:test";
import assert from "node:assert/strict";
import {forecast} from "../scripts/career.mjs";
import {stats,feats,hitPoints} from "../scripts/progression.mjs";

function sample(level=5){
  const scores=Object.fromEntries(stats.map(k=>[k,12]));
  const form={id:"bulb",family:3,stage:1,min:1,sr:.5,die:6,
    moves:["a","b","c","d","e"].map(id=>({id,level:0})),
    edges:[{to:"ivy",reviewed:true,level:6,points:6}]};
  const model={min:1,base:10,die:6,history:{1:"max"}};
  const hp=hitPoints(model,level,12);
  return {uuid:"Actor.partner",level,scores,form,die:6,base:10,history:hp.values,gains:hp.gains,
    hp:{value:hp.total-3,max:hp.total,temp:5},milestones:{},evolutions:[],taken:[],ability:"green",
    moves:[{id:"a",spent:3},{id:"b",spent:1},{id:"struggle",struggle:true}],items:{stone:1}};
}
const ivy={id:"ivy",stage:2,min:5,family:3,sr:2,die:8,abilities:["green"],moves:[{id:"f",level:0}]};
const forms=new Map([["ivy",ivy]]);
const evolve={to:"ivy",points:{str:4,dex:2}};

test("G3 3→8, CON retroativa, dano e PP preservados, sem reaplicação",()=>{
  const s=sample(3),before=structuredClone(s);
  const {state,steps}=forecast(s,8,{4:{milestone:{points:{con:2}}},5:{moves:[{id:"c",forget:"b"}]},
    8:{milestone:{points:{str:2}}}});
  assert.deepEqual(s,before);
  assert.deepEqual(Object.keys(state.milestones),["4","8"]);
  assert.equal(steps[0].max,36);
  assert.deepEqual(state.hp,{max:60,value:57,temp:5});
  assert.deepEqual(state.moves,[s.moves[0],s.moves[2],{id:"c",spent:0}]);
  assert.deepEqual(forecast(state,8),{state,steps:[],costs:[]});
  assert.throws(()=>forecast(state,8,{4:{}}));
  assert.throws(()=>forecast(s,4,{4:{moves:[{id:"c",forget:"b"},{id:"d",forget:"a"}]}}));
});
test("G3 capacidades, repetição, limites e origem",()=>{
  const s=sample(3),extra={milestone:{feat:feats.extra}};
  const p=forecast(s,8,{4:extra,8:extra});
  assert.deepEqual(p.steps.map(x=>x.slots),[5,5,5,5,6]);
  assert.throws(()=>forecast(p.state,12,{12:extra}),/Talento/);
  assert.throws(()=>forecast(s,4,{4:{milestone:{feat:feats.gifted}}}));
  assert.throws(()=>forecast(s,4,{4:{milestone:{feat:feats.hidden}}}));
  assert.throws(()=>forecast(s,4,{4:{moves:[{id:"e",forget:"struggle"}]}}));
  s.form.moves.push({id:"egg",level:Infinity},{id:"late",level:6},{id:"blocked",level:0,blocked:true});
  for(const id of ["egg","late","blocked","a"])assert.throws(()=>forecast(s,4,{4:{moves:[{id}]}}));
});
test("G4 Bulbasaur 37 → Ivysaur 55, dado novo apenas no sexto nível",()=>{
  const s=sample(),before=structuredClone(s);
  const {state}=forecast(s,6,{6:{evolve}},forms);
  assert.deepEqual(s,before);
  assert.deepEqual(state.history,{1:6,2:4,3:4,4:4,5:4,6:"avg"});
  assert.deepEqual(state.hp,{max:55,value:52,temp:5});
  assert.equal(state.uuid,s.uuid);assert.deepEqual(state.moves,s.moves);
  assert.equal(forecast(state,7).state.hp.max,61);
  const replaced=forecast(state,7,{7:{moves:[{forget:"a",id:"f"}]}}).state;
  assert.throws(()=>forecast(replaced,8,{8:{moves:[{id:"a"}]}}));
  assert.throws(()=>forecast(sample(4),5,{5:{evolve}},forms));
  assert.throws(()=>forecast(s,6,{6:{evolve:{...evolve,points:{str:6}}}},forms));
});
test("G4 Eevee, orçamento 14 + 3, condição e custo projetado, adiamento",()=>{
  const s=sample(7);
  s.form={...s.form,id:"eevee",family:2,edges:[{to:"water",level:8,points:14,item:"stone",condition:"confirm",reviewed:true}]};
  const branches=new Map([["water",{...ivy,id:"water",family:2,abilities:["blue"]}]]);
  const change={to:"water",points:{str:4,dex:4,wis:4,cha:2},item:"stone",ability:"blue",confirmed:true};
  const plan={8:{evolve:change,milestone:{points:{int:3}}}};
  const p=forecast(s,8,plan,branches);
  assert.equal(p.state.hp.max-s.hp.max,22);
  assert.equal(p.state.milestones[8].budget,3);
  assert.equal(p.state.items.stone,0);assert.equal(s.items.stone,1);
  assert.deepEqual(p.costs,[{id:"stone",level:8,quantity:1}]);
  const delay=forecast(s,8,{8:{defer:true}},branches);
  assert.equal(delay.state.deferredUntil,9);assert.equal(delay.state.items.stone,1);
  for(const patch of [{confirmed:false},{item:"other"},{ability:"green"},{to:"unknown"}])
    assert.throws(()=>forecast(s,8,{8:{evolve:{...change,...patch}}},branches));
  assert.throws(()=>forecast({...s,items:{}},8,plan,branches));
});
test("G3 zero PV, Paper Thin e histórico divergente",()=>{
  const s=sample();s.hp.value=0;
  assert.equal(forecast(s,6).state.hp.value,0);
  assert.throws(()=>forecast({...s,history:{}},6));
  assert.throws(()=>forecast({...s,hp:{max:999,value:0}},6));
  s.thin=true;s.hp.max=1;s.history={};
  assert.deepEqual(forecast(s,20).state.hp,s.hp);
});
test("G3 equivalência entre prévia direta e incremental para dados, famílias e níveis",()=>{
  let n=0;
  for(const die of [4,6,8,10,12,20])for(const family of [1,2,3])for(const con of [3,10,13,18]){
    const s=sample(1);s.form.family=family;s.form.die=s.die=die;s.scores.con=con;
    s.hp.max=hitPoints({...s,min:1},1,con).total;s.hp.value=s.hp.max-3;
    let current=s;
    for(let level=2;level<=20;level++){
      current=forecast(current,level).state;
      assert.deepEqual(current,forecast(s,level).state);
      assert.equal(current.hp.max-current.hp.value,3);
      n++;
    }
  }
  assert.equal(n,1368);
});
test("G4 forma divergente, histórico desconhecido e segunda evolução",()=>{
  const s=sample(),second={to:"final",points:{wis:2}};
  const chain=new Map([["ivy",{...ivy,edges:[{to:"final",level:9,points:2,reviewed:true}]}],
    ["final",{...ivy,id:"final",stage:3,die:10,min:9}]]);
  assert.throws(()=>forecast(s,6,{6:{evolve}},new Map([["ivy",{...ivy,id:"other"}]])));
  assert.throws(()=>forecast({...s,taken:undefined},6),/Histórico anterior/);
  const result=forecast(s,9,{6:{evolve},8:{milestone:{points:{con:2}}},9:{evolve:second}},chain);
  assert.deepEqual(result.state.evolutions.map(e=>e.hp),[12,18]);
  assert.deepEqual(Object.values(result.state.history),[6,4,4,4,4,5,5,5,"avg"]);
  assert.equal(result.state.hp.max,10+12+18+6+4*4+5*3+6+9*2);
  assert.deepEqual(result.state.moves,s.moves);
});
