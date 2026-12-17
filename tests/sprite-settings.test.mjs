import test from "node:test";
import assert from "node:assert/strict";
import {registerSpriteSettings,applySpriteSettings} from "../scripts/sprite-settings.mjs";
const boss="boss-loot-assets-premium",lum="dnd5e-lumiere",dylan="dylans-animated-tokens";
function setup(){
  globalThis.ui={notifications:{info(){}}};
  const modules=new Map([boss,lum,dylan].map(m=>[m,{active:true}]));
  const defs=new Map(),values=new Map(),writes=[];
  const settings={settings:defs,register(m,k,d){defs.set(m+"."+k,d);values.set(m+"."+k,d.default)},
    get:(m,k)=>values.get(m+"."+k),async set(m,k,v){writes.push(m);values.set(m+"."+k,v)}};
  const g={modules,settings,user:{id:"1",isGM:true},users:{activeGM:{id:"1"}},writes,values};
  registerSpriteSettings(g);
  settings.register(boss,"blfxTokenFlip",{scope:"world",type:Boolean,default:true});
  settings.register(lum,"flipTokens",{scope:"world",type:Boolean,default:true});
  return g;
}
test("aplica uma vez e respeita edição posterior",async()=>{
  const g=setup();
  await applySpriteSettings(g);
  assert.equal(g.values.get(boss+".blfxTokenFlip"),false);
  assert.equal(g.values.get(lum+".flipTokens"),false);
  g.values.set(lum+".flipTokens",true);
  await applySpriteSettings(g);
  assert.equal(g.writes.length,4);
});
test("aguarda Dylan e módulos opcionais",async()=>{
  const g=setup();
  g.modules.get(dylan).active=false;
  await applySpriteSettings(g);assert.equal(g.writes.length,0);
  g.modules.get(dylan).active=true;g.modules.get(lum).active=false;
  g.values.set(boss+".blfxTokenFlip",false);
  await applySpriteSettings(g);assert.equal(g.writes.length,1);
  g.modules.get(lum).active=true;
  await applySpriteSettings(g);assert.equal(g.writes.length,3);
});
test("jogador só configura cliente",async()=>{
  const g=setup();g.user.isGM=false;
  g.settings.settings.get(lum+".flipTokens").scope="client";
  await applySpriteSettings(g);
  assert.equal(g.writes.length,2);assert.equal(g.writes[0],lum);
});
test("outro mestre e configuração ausente",async()=>{
  const g=setup();g.users.activeGM.id="2";
  g.settings.settings.delete(lum+".flipTokens");
  await applySpriteSettings(g);assert.equal(g.writes.length,0);
});
