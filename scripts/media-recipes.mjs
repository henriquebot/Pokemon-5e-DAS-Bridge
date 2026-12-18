// Independent channels. Candidate order within a phase is priority, never layering.
const phase=(kind,visual,sound="",delay=0,scale=1.55,tint=null)=>({
  kind,visual:visual.split(" "),sound:sound.split(" ").filter(Boolean),delay,scale,tint
});
const shot=(v,s,d)=>phase("projectile",v,s,d);
const hit=(v,s,d,z,t)=>phase("impact",v,s,d,z,t);
const blunt="psfx.impacts.bludgeoning.v1", slash="psfx.impacts.slashing.v1";
const spark="jb2a.impact.005.orange", splash="jb2a.water_splash.circle.01.blue jb2a.liquid.splash.blue";
const psychic="blfx.spell.impact.damage.psychic.1.color1 jb2a.impact.004.blue";
const mindSound="psfx.impacts.magicaleffects.psychic";
const crack="jb2a.impact.ground_crack.orange.01 "+spark;
export const recipes={
  ember:[shot("jb2a.fire_bolt.orange","psfx.casting.fire.001")],
  flame:[phase("area","blfx.spell.template.cone.fire.burning_hands1.orange jb2a.burning_hands.01.orange","psfx.casting.fire.001")],
  bolt:[shot("jb2a.lightning_bolt.wide.blue jb2a.witch_bolt.blue","psfx.impacts.magicaleffects.lightning")],
  water:[phase("prepare","jb2a.cast_generic.water.02.blue","psfx.casting.water.001",0,1.1),
    shot("jb2a.ranged.02.projectile.01.blue","",180),hit(splash,"",550,1.9)],
  vine:[phase("lash","jb2a.melee_generic.slash.01.greenyellow jb2a.melee_generic.slash.01.orange",slash,0,1,"#92ef53"),
    hit("jb2a.impact.008.orange","",310,1.2,"#b8ff73")],
  tackle:[hit(spark,blunt,0,1.2)],
  sleep:[hit("jb2a.sleep.cloud.01.pink jb2a.swirling_sparkles.01.blue","psfx.1st-level-spells.sleep.v1.001",0,2)],
  poison:[hit("jb2a.template_circle.smoke.001.complete.800px.001.greenpurple jb2a.icon.poison.dark_green","psfx.cantrips.poison-spray.v1",0,1.9)],
  heal:[phase("heal","jb2a.cure_wounds.200px.green","psfx.1st-level-spells.cure-wounds.v1.001 blfx.sound.spell.cast.cure_wounds",0,2)],
  confuse:[shot("jb2a.eldritch_blast.purple","psfx.weapon-swooshes.psychic.v1.group01"),
    hit("blfx.spell.template.circle.confusion.1.color1 "+psychic,mindSound,600,1.7)],
  bash:[phase("prepare","jb2a.cast_generic.earth.01.browngreen","psfx.casting.earth.001",0,1.3),hit(crack,blunt,480,2.1)],
  slam:[hit("blfx02.area.circle.emanation.destructive_wave.01.color01 "+crack,blunt,0,2.3)],
  contact:[hit(spark,blunt,0,1.15)],
  mind:[shot("jb2a.ranged.03.projectile.01.pinkpurple jb2a.eldritch_blast.purple",mindSound)],
  shadow:[shot("jb2a.eldritch_blast.purple","psfx.ranged-magic.generic.projectile.ranged.001")],
  ice:[shot("jb2a.ray_of_frost.blue","psfx.impacts.magicaleffects.cold")],
  toxic:[shot("blfx.spell.range.ray.ray_of_sickness.1.color1 jb2a.spell_projectile.poison.greenyellow","psfx.cantrips.poison-spray.v1")]
};

// Reject even mixed groups with one URL. Sequencer selects variants on playback.
export function installed(db,id){
  try{
    if(!db?.entryExists(id))return false;
    const entries=[db.getEntry(id)].flat();
    return entries.length>0 && entries.every(entry=>{
      const paths=entry.getAllFiles();
      return paths.length>0 && paths.every(p=>typeof p==="string" &&
        /^\/?modules\/[^/]+\/.+\.(?:webm|webp|mp3|wav|ogg|m4a|flac|opus)$/i.test(p) &&
        !/[:\\]|\.\.|%2e|%2f|%5c/i.test(p));
    });
  }catch{return false;}
}

export async function render(key,source,targets,{db=globalThis.Sequencer?.Database,Sequence=globalThis.Sequence,local=false}={}){
  if(!Sequence||!source||!targets.length)return 0;
  const seq=new Sequence({moduleName:"pokemon-das-bridge"});
  let channels=0;
  for(const p of recipes[key]){
    const file=p.visual.find(id=>installed(db,id));
    const audio=p.sound.find(id=>installed(db,id));
    const directed=["projectile","lash","area"].includes(p.kind);
    const places=p.kind==="prepare"?[source]:p.kind==="area"?targets.slice(0,1):targets;
    if(file)for(const t of places){
      const fx=seq.effect().file(file).atLocation(directed?source:t).delay(p.delay);
      if(p.kind==="lash")fx.rotateTowards(t).anchor({x:0.4,y:0.5}).size(5,{gridUnits:true});
      else if(directed)fx.stretchTo(t);
      else fx.scaleToObject(p.scale);
      if(p.tint)fx.tint(p.tint);
      if(["sleep","poison","bolt"].includes(key))fx.duration(1600).fadeOut(350);
      channels++;
    }
    if(audio){
      seq.sound().file(audio).delay(p.delay).volume(0.35);
      channels++;
    }
  }
  if(channels)await seq.play({local});
  return channels;
}

// One primary visual per DAS strike. The other entries are alternatives for local packs.
const green="jb2a.ranged.04.projectile.01.green";
const wave="jb2a.thunderwave.center.blue";
const earth="jb2a.cast_generic.earth.01.browngreen";
const neutral="jb2a.ranged.02.projectile.01.yellow jb2a.ranged.02.projectile.01.blue";
const magic="psfx.ranged-magic.generic.projectile.ranged.001";
const leaves="jb2a.melee_generic.slash.01.greenyellow";
const psychicShot="jb2a.ranged.03.projectile.01.pinkpurple";
const arcane="jb2a.eldritch_blast.purple";
const pulse="jb2a.impact.011.blue";
const poisonCloud="jb2a.template_circle.smoke.001.complete.800px.001.greenpurple";
const thunder="psfx.cantrips.thunderclap.v1";
Object.assign(recipes,{
  leaf:[phase("prepare",earth,"",0,1.1),shot(green+" "+neutral,slash,180)],
  seed:[shot("jb2a.arrow.poison.green.01 "+green+" "+neutral,magic)],
  sunbeam:[shot("jb2a.disintegrate.green "+green+" "+neutral,"psfx.casting.earth.001")],
  roar:[hit(wave+" jb2a.shatter.blue "+pulse,thunder,0,2.3)],
  bite:[hit("jb2a.bite.400px.red "+spark,blunt)],
  claw:[hit("jb2a.claws.400px.red jb2a.impact.008.orange",slash)]
});
// Elemental palettes: ranged, impact, sound, aura.
const palette={
  grass:[green,leaves,"psfx.casting.earth.001",earth],
  water:["jb2a.ranged.02.projectile.01.blue",splash,"psfx.casting.water.001","jb2a.cast_generic.water.02.blue"],
  fire:["jb2a.fire_bolt.orange","jb2a.impact.fire.01.orange jb2a.fireball.explosion.orange","psfx.impacts.magicaleffects.fire","jb2a.cast_generic.fire.01.orange"],
  electric:["jb2a.lightning_bolt.wide.blue","jb2a.lightning_strike.blue","psfx.impacts.magicaleffects.lightning"],
  ice:["jb2a.ray_of_frost.blue","jb2a.impact.004.blue","psfx.impacts.magicaleffects.cold"],
  psychic:[psychicShot,"jb2a.impact.004.blue",mindSound,"jb2a.bardic_inspiration.pink"],
  ghost:[arcane,"jb2a.toll_the_dead.green.shockwave","psfx.impacts.magicaleffects.necrotic"],
  dark:["jb2a.ranged.01.projectile.01.dark_purple "+arcane,"jb2a.claws.400px.red",magic],
  poison:["jb2a.spell_projectile.poison.greenyellow "+green,poisonCloud,"psfx.cantrips.poison-spray.v1"],
  bug:["jb2a.arrow.poison.green.01 "+green,leaves,slash],
  ground:["jb2a.ranged.02.projectile.01.orange",crack,"psfx.casting.earth.001",earth],
  rock:["jb2a.ranged.02.projectile.01.orange",crack,blunt,earth],
  flying:["jb2a.ranged.02.projectile.01.white",wave,magic],
  fairy:[psychicShot,"jb2a.swirling_sparkles.01.blue jb2a.divine_smite.target.blueyellow",mindSound],
  dragon:["jb2a.scorching_ray.01.orange "+arcane,"jb2a.fireball.explosion.orange","psfx.impacts.magicaleffects.fire"],
  fighting:["jb2a.ranged.02.projectile.01.orange",spark,blunt],
  steel:["jb2a.ranged.02.projectile.01.white","jb2a.impact.007.yellow",slash],
  normal:[neutral,spark,blunt,"jb2a.swirling_sparkles.01.blue"],
  typeless:[arcane,pulse,magic]
};
for(const [element,[ray,impact,sound,aura]] of Object.entries(palette)){
  recipes["shot-"+element]=[shot(ray+" "+neutral,sound)];
  for(const [mode,scale] of [["strike",1.2],["hit",1.6],["burst",2.5],["aura",1.9]]){
    const visual=mode==="aura" && aura ? aura+" "+impact : impact;
    recipes[mode+"-"+element]=[hit(visual+" "+pulse+" "+spark,sound,0,scale)];
  }
}
