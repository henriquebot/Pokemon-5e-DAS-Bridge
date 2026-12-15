// Run via await import(...) from a private local test client or paste the body in G14.
// Read-only smoke checks. Nothing is written to a world or compendium.
if(location.origin!=="http://localhost:30014"||game.world.id!=="g14-pokemon-5e"||!game.user.isGM)throw Error("Somente G14 local");
const {searchIndex,loadForm,preview}=await import("/modules/pokemon-das-bridge/scripts/builder.mjs");
const initial=[game.actors.size,game.messages.size];
const index=await searchIndex();
const check=(test,label)=>{if(!test)throw Error(label);};
check(index.length===1140,"Versão da Pokédex");
const load=name=>loadForm(index.find(x=>x.name===name).id);
const run=(f,level,overrides={})=>preview(f,{level,seed:"g14",profile:"Equilibrado",origin:"Selvagem",auto:true,
  nature:f.natures.find(n=>n.name.endsWith("Hardy"))._id,...overrides});
const ivy=await load("Ivysaur"),bulb=await load("Bulbasaur");
let refused=false;
try{run(ivy,4);}catch{refused=true;}
check(refused&&run(ivy,5).hp===45&&run(ivy,6).hp===51,"Ivysaur");
check(run(bulb,1).hp===17&&run(bulb,4,{choices:{4:{points:{str:2}}}}).hp===32,"Bulbasaur");
check(run(bulb,4,{choices:{4:{points:{con:2}}}}).hp===36,"CON");
check(run(bulb,4,{profile:"Defensor"}).ac===15,"Defensor");
check(run(await load("Shedinja"),20).hp===1,"Paper Thin");
check(run(await load("Ditto"),1).chosen.length===0,"Transform");
check(run(await load("Magikarp"),1).chosen.length===1,"Splash");
const scov=await load("Scovillain");
check(run(scov,scov.meta.min).alerts.some(s=>s.includes("Spicy Extract")),"Item.undefined");
check(game.actors.size===initial[0]&&game.messages.size===initial[1],"Prévia com gravação");
console.info("G14 • prévias aprovadas");
