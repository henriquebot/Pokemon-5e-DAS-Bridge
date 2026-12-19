import {test} from "node:test";
import assert from "node:assert/strict";
import {species,normalize,eligible,progress,hitPoints,feats,limit,capacity,stats} from "../scripts/progression.mjs";
import {average,chance,expected,rank,project} from "../scripts/recommend.mjs";
import {permission,create,preview} from "../scripts/builder.mjs";
const scores=Object.fromEntries(stats.map(s=>[s,12]));
const model={min:1,scores,family:3,sr:.5,die:6,history:{1:"max"},base:10};
test("01 • acentos, fração, UUID terminal e seções de aprendizado",()=>{
  assert.equal(normalize("Flabébé"),"flabebe");
  const move=id=>"@UUID[Compendium.pokemon5e.pokemon_moves.Item."+id+"]{Teste}";
  const m=species("<b>#42</b> Min Level: 5. Species Rating (SR): ½. Evolution: 2 / 3. Starting: "+move("a")+move("a")+" Level 5: "+move("b")+" TMs: "+move("c")+" Egg: "+move("d")+" @UUID[Compendium.pokemon5e.pokedex_bestiary.Actor.foo.Item.bar]");
  assert.deepEqual([m.number,m.min,m.sr,m.family,m.moves.length],[42,5,.5,3,5]);
  assert.equal(eligible(m.moves,5,5).length,1);
  assert.deepEqual(eligible(m.moves,5,6).map(x=>x.id).sort(),["a","b"]);
});
test("02 • fotografia no mínimo e incremento",()=>{
  const ivy={...model,min:5,die:8,base:12,history:{1:"max",2:"avg",3:"avg",4:"avg",5:"avg"}};
  assert.throws(()=>progress(ivy,4));
  assert.deepEqual(progress(ivy,5).milestones,{});
  assert.deepEqual([5,6].map(l=>hitPoints(ivy,l,12).total),[45,51]);
});
test("03–05 • média, CON retroativa e Paper Thin",()=>{
  assert.deepEqual([1,4].map(l=>hitPoints(model,l,12).total),[17,32]);
  const p=progress(model,4,{4:{points:{con:2}}});
  assert.equal(hitPoints(model,4,p.scores.con).total,36);
  assert.equal(hitPoints({...model,thin:true},20,30).total,1);
  assert.equal(hitPoints({...model,history:{1:3}},4,1).total,14);
});
test("06 • marcos, nível inválido, limites e custo",()=>{
  for(let family=1;family<=3;family++)assert.equal(progress({...model,family},4).milestones[4].budget,5-family);
  for(const l of [0,1.5,21,NaN])assert.throws(()=>progress(model,l));
  assert.deepEqual([limit(16,20),limit(20,14),limit(20,15)],[20,22,30]);
  assert.equal(progress(model,4,{4:{feat:feats.armor}}).milestones[4].budget,0);
  assert.throws(()=>progress(model,4,{4:{feat:feats.gifted}}));
  assert.throws(()=>progress(model,4,{4:{points:{str:1}}}));
});
const ctx={level:5,types:["grass"],stabVersion:"2024",profile:"Equilibrado",seed:"mesa",scores};
const move={id:"a",powers:["str"],kind:"attack",formula:"@scale + @stab.grass",scale:["1d6","2d6"],role:"Dano",type:"grass",pp:15,range:30,confidence:1};
test("07 • única opção, bloqueado só por escolha explícita",()=>{
  assert.equal(rank([move],ctx,4).chosen.length,1);
  const blocked={...move,blocked:true};
  assert.equal(rank([blocked],ctx,4).chosen.length,0);
  assert.equal(rank([blocked],ctx,4,["a"]).chosen.length,1);
});
test("08 • dano, chance, residual e STAB sem duplicar MOVE",()=>{
  assert.equal(chance("attack",5,15),.55);
  assert.equal(chance("save",13,2),.5);
  assert.equal(expected(10,.5,.5),7.5);
  assert.equal(average("2d6 + 1",7,0),8);
  assert.equal(average("1d6 + @mod",-2,0),1.5);
  assert.equal(average("alert(1)",0,0),0);
  assert.equal(project(move,ctx).nativeFormula,"2d6 + @prof");
  assert.equal(project(move,{...ctx,stabVersion:"2018"}).stab,1);
});
test("09 • ordem estável, diversidade e trava entre perfis",()=>{
  const pool=[move,{...move,id:"b"},{...move,id:"c",type:"fire",formula:"@scale + @stab.fire"}];
  const pick=(list,profile)=>rank(list,{...ctx,profile},2,["b"]).chosen.map(x=>x.id);
  assert.deepEqual(pick(pool,"Equilibrado"),["b","c"]);
  assert.deepEqual(pick(pool,"Aleatório"),pick([...pool].reverse(),"Aleatório"));
  assert.throws(()=>rank(pool,ctx,2,["missing"]));
});
test("11 • permissão conferida antes de carregar documentos",async()=>{
  globalThis.game={user:{isGM:false}};
  await assert.rejects(create({}, {}, {}),/mestre/);
  game.user.isGM=true;
  globalThis.Actor={canUserCreate:()=>false};
  assert.throws(permission,/mestre/);
});
test("13 • limites de Extra Move",()=>{
  assert.deepEqual([0,1,2,3].map(capacity),[4,5,6,6]);
  const m={feat:feats.extra};
  assert.equal(progress(model,8,{4:m,8:m}).slots,6);
  assert.throws(()=>progress(model,12,{4:m,8:m,12:m}));
});

test("Retrato manual mantém o token original, salvo quando solicitado",()=>{
  const raw={name:"Bulbasaur",img:"original.webp",prototypeToken:{texture:{src:"sprite.webp"}},system:{
    abilities:Object.fromEntries(stats.map(key=>[key,{value:12}])),
    attributes:{hp:{max:7,value:7},ac:{flat:10}}
  },items:[{type:"class",system:{levels:1,hd:{denomination:"d6"},advancement:[{type:"HitPoints",value:{1:"max"}}]}}]};
  const feature={_id:"feature",name:"Padrão"};
  const form={raw,meta:{min:1,hp:14,stage:1,sr:.5,family:3,moves:[]},options:[{doc:feature}],natures:[feature],talents:[],moves:[],gear:[],uuid:"Actor.fixture"};
  raw.system.attributes.hp.value=14;
  const state={level:1,seed:"teste",origin:"Selvagem",profile:"Equilibrado",auto:false};
  const appearance=s=>{const {data}=preview(form,{...state,...s});return [data.img,data.prototypeToken.texture.src];};
  assert.deepEqual(appearance({}),["original.webp","sprite.webp"]);
  assert.deepEqual(appearance({customPortrait:" novo.webp "}),["novo.webp","sprite.webp"]);
  assert.deepEqual(appearance({customPortrait:"novo.webp",portrait:true}),["novo.webp","novo.webp"]);
  assert.deepEqual(appearance({customPortrait:" ",portrait:true}),["original.webp","original.webp"]);
  assert.equal(raw.img,"original.webp");
});
