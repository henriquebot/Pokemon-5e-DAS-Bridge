import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {definitions} from "../scripts/condition-data.mjs";
import {previewCondition,protection} from "../scripts/passive-preview.mjs";
const rows=readFileSync(new URL("../docs/catalogos/Passivas-309.csv",import.meta.url),"utf8")
  .trim().split(/\r?\n/).slice(1).map(line=>{
    const [id,,key]=line.split(",");
    return {key,origin:"Compendium.pokemon5e.pokemon_features.Item."+id,status:line.split(",").at(-1)};
  });
const byKey=key=>rows.find(r=>r.key===key);
const all=Object.keys(definitions);
const sleep="pk5easleep",poison="pk5epoisoned";
const ally={self:false,ally:true,distanceFt:15,grass:true,activeCombatant:true};
const self={self:true,meteor:true,activeCombatant:true};

test("309 × 7 com contextos próprio e aliado, origem válida e inválida",()=>{
  assert.equal(new Set(rows.map(r=>r.key)).size,309);
  assert.equal(new Set(rows.map(r=>r.origin)).size,309);
  const positives=new Set(),legacy=new Set();
  let pairs=0;
  for(const r of rows)for(const id of all){
    pairs++;
    const existing=previewCondition(id,{feats:[r.key]}).block;
    if(existing)legacy.add(r.key);
    const expected=definitions[id].immune.includes(r.key);
    assert.equal(existing,expected?"Imunidade":"");
    for(const context of [self,ally]){
      const p={...r,...context};
      if(protection(id,p))positives.add(r.key);
      assert.equal(protection(id,{...p,origin:"Actor.other.Item.copy"}),false);
    }
  }
  assert.equal(pairs,2163);
  assert.deepEqual([...legacy].sort(),rows.filter(r=>r.status==="Imunidade de entrada").map(r=>r.key).sort());
  assert.deepEqual([...positives].sort(),["flower-veil","pastel-veil","shields-down","sweet-veil"]);
});
test("Sweet Veil e Flower Veil • limite em pés, relação e tipos",()=>{
  const sweet={...byKey("sweet-veil"),...ally},flower={...byKey("flower-veil"),...ally};
  assert.ok(protection("pkmnasleep",sweet));assert.ok(protection(sleep,{...sweet,...self}));
  assert.ok(!protection(poison,sweet));
  for(const id of all)assert.ok(protection(id,flower));
  assert.ok(!protection(sleep,{...flower,grass:false}));
  assert.ok(!protection(sleep,{...flower,self:true}));
  for(const p of [sweet,flower])for(const change of [{ally:false},{self:undefined},{distanceFt:15.01},{distanceFt:null},{distanceFt:-1}]){
    assert.equal(protection(sleep,{...p,...change}),false);
  }
});
test("Pastel Veil depende do portador em combate. Corrosion só ignora o tipo",()=>{
  const p={...byKey("pastel-veil"),...ally,distanceFt:100};
  const state={source:["corrosion"],feats:["steel-type"]};
  assert.equal(previewCondition(poison,state).block,"");
  assert.equal(previewCondition(poison,state,[p,p]).key,p.key);
  assert.ok(protection(poison,{...p,self:true}));
  for(const change of [{activeCombatant:false},{ally:false},{activeCombatant:undefined}])
    assert.equal(protection(poison,{...p,...change}),false);
  assert.equal(previewCondition(poison,{...state,current:[poison]},[p]).block,"Já presente");
});
test("Shields Down depende da forma Meteoro confirmada e de condição não volátil",()=>{
  const p={...byKey("shields-down"),...self};
  for(const id of all){
    assert.equal(protection(id,p),!definitions[id].volatile);
    assert.equal(protection(id,{...p,meteor:undefined}),false);
    assert.equal(protection(id,{...p,self:false}),false);
  }
});
