import {moveKeys,strikeFor} from "../scripts/das-media.mjs";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
// Run against an existing DAS 0.19.0 module/scripts directory, without Foundry.
const root=process.argv[2];
if(!root)throw Error("Informe o caminho dos scripts de darsh-animations");
const {checkStrikes,applyAliases,chooseAction}=await import(pathToFileURL(resolve(root,"core/strikes.mjs")));
const {normalize}=await import(pathToFileURL(resolve(root,"core/aa.mjs")));
import catalog from "../scripts/catalog.mjs";
import media from "../scripts/media-data.mjs";
import assert from "node:assert/strict";
const strikes=Object.fromEntries([...moveKeys].map(([k,key])=>[k,strikeFor(key)]));
assert.deepEqual(checkStrikes(strikes),[]);
const seen=new Set();
let pairs=0;
for(const [k,recipe] of Object.entries(strikes)){
  const s=applyAliases([normalize(k)],strikes);
  assert.equal(s.own,recipe,k);
  for(const [id,a] of Object.entries(catalog[k].acts)){
    if(a.power||!a.type)continue;
    assert.equal(strikeFor(media[k][id]),recipe);
    const c=chooseAction({...s,itemType:"weapon",weaponType:"pokemon",activityType:a.type,attackType:"ranged"});
    assert.equal(c?.action,"spell",k);
    assert.equal(c.family,"spell:"+normalize(k));
    assert.ok(c.animation.length>0);
    if(["vine-whip","growl","take-down","razor-leaf"].includes(k))console.log(k,c.kind,c.animation,c.sound,c.castSound);
    seen.add(k);pairs++;
  }
}
assert.equal(seen.size,800);assert.equal(pairs,856);console.log(seen.size,pairs);
