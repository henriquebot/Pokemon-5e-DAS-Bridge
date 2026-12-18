import test from "node:test";
import assert from "node:assert/strict";
import {defense,special,typeSummary} from "../scripts/battle-preview.mjs";
import {types,abilities} from "../scripts/defense-data.mjs";
import {edges,evolutionData} from "../scripts/evolution.mjs";
import {planTeam} from "../scripts/team-preview.mjs";
import catalog from "../scripts/catalog.mjs";
const passive=key=>({key,origin:"Compendium.pokemon5e.pokemon_features.Item."+abilities[key]});
const move=key=>({key,origin:"Compendium.pokemon5e.pokemon_moves.Item."+catalog[key].id,
  activity:Object.keys(catalog[key].acts)[0],done:true,hits:[true]});
test("18 tipos, 324 pares simples e 2754 mistos sem empilhar",()=>{
  const keys=Object.keys(types);
  let singles=0,doubles=0;
  for(const k of keys)for(const [i,t] of keys.entries()){
    const [,r,v,immune]=types[t];
    assert.equal(defense(k,[t]).outcome,immune.includes(k)?"imune":v.includes(k)?"vulnerável":r.includes(k)?"resistente":"normal");
    singles++;
    for(const b of keys.slice(i+1)){
      assert.deepEqual(defense(k,[t,b]),defense(k,[b,t]));doubles++;
    }
  }
  assert.deepEqual([singles,doubles],[324,2754]);
  assert.equal(defense("electric",["ground","flying"]).outcome,"imune");
  assert.equal(defense("fire",["grass","water"]).outcome,"normal");
  assert.equal(defense("fire",["grass","steel"]).outcome,"vulnerável");
  assert.throws(()=>defense("fire",["fire","fire"]));
  assert.deepEqual(typeSummary([{kind:"Item",id:"fake"}]),[]);
  assert.ok(typeSummary([{kind:"Item",id:types.water[0]}])[0].includes("Água"));
});
test("passivas por origem, Filter e proteção de crítico",()=>{
  for(const [k,a] of Object.entries({fire:"flash-fire",electric:"volt-absorb",water:"water-absorb",grass:"sap-sipper",ground:"levitate"})){
    assert.equal(defense(k,["normal"],[passive(a)]).outcome,"imune");
    assert.equal(defense(k,["normal"],[{key:a}]).outcome,"normal");
  }
  for(const a of ["battle-armor","shell-armor"])assert.ok(defense("fire",["normal"],[passive(a)]).preventExtraCritical);
  assert.equal(defense("fire",["grass"],[passive("filter")],4).outcome,"normal");
  assert.equal(defense("fire",["grass"],[passive("filter")],3).outcome,"vulnerável");
});
test("ataques independentes, sequência interrompida e d4 compartilhado",()=>{
  for(const k of ["double-hit","double-kick"]){
    assert.deepEqual(special({...move(k),hits:[false,true]}),{hits:1,remaining:0});
    assert.equal(special({...move(k),activity:"fake"}),undefined);
  }
  assert.deepEqual(special({...move("triple-kick"),hits:[true,false]}),{hits:1,remaining:0});
  assert.equal(special({...move("triple-kick"),hits:[false,true]}),undefined);
  for(const k of ["bullet-seed","fury-swipes","double-slap"]){
    assert.equal(special({...move(k),checks:[3,4,3,4,4]}).hits,5);
    assert.equal(special({...move(k),checks:[2]}).hits,1);
    assert.equal(special({...move(k),checks:[2],features:[passive("skill-link")]}).hits,2);
    assert.equal(special({...move(k),hits:[false],features:[passive("skill-link")]}).hits,0);
  }
});
test("recuo e dreno usam dano informado uma vez, sem alterar PV",()=>{
  for(const k of ["take-down","double-edge"]){
    const r={...move(k),applied:11};
    assert.equal(special(r).recoil,2);
    assert.equal(special({...r,features:[passive("rock-head")]}).recoil,0);
    assert.equal(special({...r,done:false}),undefined);
  }
  for(const k of ["absorb","mega-drain","giga-drain"]){
    assert.equal(special({...move(k),applied:11}).healing,5);
    assert.equal(special({...move(k),applied:-1}),undefined);
    assert.equal(special({...move(k),hits:[false],applied:11}),undefined);
  }
});
const team={trainer:"x",capacity:2,active:"a",revision:1,processed:[],initiative:12,action:false,movement:15,
  members:[{uuid:"a",trainer:"x",hp:5,spent:2,conditions:["burn"]},{uuid:"b",trainer:"x",hp:1}]};
const event={trainer:"x",authorized:true,id:"1",revision:1};
test("captura confirmada, reserva, repetição e concorrência",()=>{
  const e={...event,kind:"capture",success:true,target:{uuid:"c",hp:3}};
  const p=planTeam(team,e);
  assert.equal(p.members[2].reserve,true);assert.equal(team.members.length,2);
  assert.deepEqual(planTeam(p,e),p);
  assert.equal(planTeam({...team,capacity:3},e).members[2].reserve,false);
  assert.throws(()=>planTeam(p,{...e,id:"2"}),/vencida/);
  for(const patch of [{authorized:false},{success:false},{target:{uuid:"a"}},{target:{uuid:"d",trainer:"other"}}])
    assert.throws(()=>planTeam(team,{...e,...patch}));
});
test("troca preserva iniciativa, economia e fichas e bloqueia desmaiados",()=>{
  const e={...event,kind:"swap",from:"a",target:"b",confirmed:true};
  assert.deepEqual(planTeam(team,e),{...team,active:"b",revision:2,processed:["1"]});
  for(const patch of [{hp:0},{reserve:true}])
    assert.throws(()=>planTeam({...team,members:[team.members[0],{...team.members[1],...patch}]},e));
});
const id="lVOF0UOuDQyczyvR",uuid="Compendium.pokemon5e.pokedex_bestiary.Actor."+id;
const line=(req="",dest=uuid)=>"Evolution: 1 / 2. Test can evolve into @UUID["+dest+"]{Test} at level 8 or above"+req+". When it evolves, its health increases by double its level and it gains 14 points to add to its ability scores.";
test("evolução exige UUID terminal, formato revisado e requisito explícito",()=>{
  assert.equal(edges(line(" and using the Water Stone item"))[0].item,"wc1LOGuJOiu6b2Dm");
  assert.ok(edges(line(", with a loyalty of +2 or above and during night time"))[0].condition.includes("noite"));
  for(const invalid of [line(" and using the Unknown Stone item"),line("",uuid+".Item.abc"),line(" and on a Tuesday"),line()+line().slice(10)])
    assert.equal(edges(invalid).length,0);
});
test("evolução resolve classe, habilidade, tipo e pedra exclusivamente por origem",async()=>{
  const doc={system:{details:{biography:{public:line(" and using the Water Stone item")}}}};
  const target={id,uuid,name:"Destino",type:"npc",items:[{type:"class",system:{levels:5,hd:{denomination:"d10"}}}],
    system:{details:{biography:{public:"Type: @UUID[Compendium.pokemon5e.pokemon_features.Item."+types.water[0]+"]{Water} Stats Data Min Level: 5 Species Rating (SR): 2 Possible Abilities: @UUID[Compendium.pokemon5e.pokemon_features.Item.abc]{Ability} Evolution: 2 / 2."}}}};
  const packs=new Map([["pokemon5e.pokemon_features",{getIndex:async()=>new Map([["abc",{name:"A"}]])}],
    ["pokemon5e.pokedex_bestiary",{getDocument:async()=>target}]]);
  const state={form:{family:2,stage:1}};
  const actor={items:[{_stats:{compendiumSource:"Compendium.pokemon5e.items_and_consumables.Item.wc1LOGuJOiu6b2Dm"},system:{quantity:1}},{name:"Water Stone",system:{quantity:10}}]};
  const {forms}=await evolutionData(actor,doc,packs,state,new Map());
  assert.equal(forms.get(uuid).die,10);assert.equal(state.items.wc1LOGuJOiu6b2Dm,1);
  assert.deepEqual(forms.get(uuid).abilities,["abc"]);
  target.uuid="wrong";
  assert.equal((await evolutionData(actor,doc,packs,state,new Map())).forms.size,0);
});
