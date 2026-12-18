// Offline projections only. No hooks, clocks, random rolls or document writes.
import catalog from "./catalog.mjs";
import {types} from "./defense-data.mjs";
import {definitions} from "./condition-data.mjs";
import {canonical} from "./condition-rules.mjs";

export const featureIds={
  "air-lock": "iThom71pXpQFYC2P",
  "blaze": "GcskT8zR9ym4UDoS",
  "chlorophyll": "YNuAw1qVZrWcx104",
  "cloud-nine": "exJPsjCgK106Se98",
  "dry-skin": "RbkyUaSEbBu9U2rU",
  "early-bird": "e4KYRxbAOrwp1T8Z",
  "flare-boost": "B9Zo65CmksHShUnd",
  "grass-pelt": "ytVa8sJayNyq58nf",
  "guts": "CGE6ZKWnqMFumiC3",
  "hydration": "qLjsCs29SYv8kXsn",
  "ice-body": "BovBjpYBHLLRUn7B",
  "leaf-guard": "RkGYL3H2wTRYNt98",
  "marvel-scale": "Ro6b32Axlj5fM7fJ",
  "overcoat": "YvpTGP2nYEqreqnj",
  "overgrow": "VJuG1bFwDX3GBNTg",
  "quick-feet": "NjCqGA1cN1l3znbj",
  "rain-dish": "RZsFEJ1ayucAK9SW",
  "sand-rush": "g1zE6V7V7rhXiZtu",
  "sand-veil": "8NUs77BDpBIMLYlh",
  "serene-grace": "YXD2xXiKdm3wIDTh",
  "slush-rush": "3EwC7nS8r21rMCXI",
  "snow-cloak": "DTEWX6KsRu8d7yof",
  "solar-power": "vHr0xi0h9LIdblU6",
  "surge-surfer": "ccd7lISAMDbN6xXB",
  "swarm": "izMJCcTLsmPixSMf",
  "swift-swim": "4BP7rLtzWTRKFmgk",
  "torrent": "SLnNEthzwO1v3Vy5"
};

function verified(f){
  return f && Object.hasOwn(featureIds,f.key) &&
    f.origin==="Compendium.pokemon5e.pokemon_features.Item."+featureIds[f.key];
}

export const durations={
  "sunny-day":[5,"round"],"rain-dance":[5,"round"],hail:[5,"round"],sandstorm:[5,"round"],
  "electric-terrain":[3,"turn"],"grassy-terrain":[3,"turn"],"misty-terrain":[3,"turn"],
  "psychic-terrain":[3,"round"]
};

function active(f){
  if(!f||!Object.hasOwn(durations,f.key)||f.done!==true||f.error||f.cancelled||f.canceled)return;
  const move=catalog[f.key], [limit,unit]=durations[f.key];
  if(f.origin!=="Compendium.pokemon5e.pokemon_moves.Item."+move.id||
     move.acts[f.activity]?.type!=="utility"||f.unit!==unit||
     !Number.isInteger(f.elapsed)||f.elapsed<0||f.elapsed>=limit)return;
  if(f.key==="psychic-terrain"&&f.casterTurnEnded!==true)return;
  if(!["sunny-day","rain-dance"].includes(f.key)&&f.inside!==true)return;
  return f.key;
}

const positive=n=>Number.isSafeInteger(n)&&n>0;
const die=(n,max)=>positive(n)&&n<=max;

// One snapshot per subject. Caller supplies resolved weather/terrain and own-turn events.
export function project(s){
  const {features=[],combatants=[],statuses=[],event,prof,weather,terrain}=s;
  const known=new Set(features.filter(verified).map(f=>f.key));
  const has=k=>known.has(k);
  const muted=[...features,...combatants].some(f=>verified(f)&&f.activeCombatant===true&&
    ["air-lock","cloud-nine"].includes(f.key));
  const w=active(weather), land=active(terrain);
  const sun=w==="sunny-day",rain=w==="rain-dance",hail=w==="hail",sand=w==="sandstorm";
  const desert=sand||s.desert===true, cold=hail||s.arctic===true;
  const end=event==="end",start=event==="start";
  const grounded=s.grounded===true;
  const result={ac:0,speedFactor:1,extraFeet:0,damageBonus:0,saveDC:has("serene-grace")?1:0,
    stabFactor:1,flags:[],ticks:[],ends:[]};
  const {flags,ticks,ends}=result;
  const tick=(source,amount)=>{if(positive(prof))ticks.push({source,amount})};
  if(!muted){
    if(sun&&has("chlorophyll")||rain&&has("swift-swim")||desert&&has("sand-rush")||
       cold&&has("slush-rush"))result.speedFactor=2;
    if(desert&&has("sand-veil")||(cold||s.snow===true)&&has("snow-cloak"))result.ac+=2;
    if(sun&&has("solar-power"))result.damageBonus+=2;
    if(end&&rain&&has("rain-dish"))tick("rain-dish",prof);
    if(end&&(hail||s.snow===true)&&has("ice-body"))tick("ice-body",prof);
    if(end&&(sun||rain)&&has("dry-skin"))tick("dry-skin",sun?-prof:prof);
    if(sun&&has("leaf-guard")||rain&&has("hydration"))flags.push("status-guard");
  }
  if(s.inWater===true&&has("hydration")&&!flags.includes("status-guard"))flags.push("status-guard");

  // One damage event per field instance, subject and own turn. Replay passes previous keys back.
  if((hail||sand)&&(start||event==="enter")&&s.ownTurn===true&&
    [s.turnId,s.actorId,weather.instance].every(x=>typeof x==="string"&&x.length)&&
    Array.isArray(s.types)&&s.types.length>=1&&s.types.length<=2&&s.types.every(t=>Object.hasOwn(types,t))&&
    positive(weather.level)&&weather.level<=20){
    const exempt=hail?["ice"]:["rock","ground","steel"];
    const immune=!muted&&(has("overcoat")||(hail?has("snow-cloak")||has("slush-rush"):has("sand-veil")||has("sand-rush")));
    const id=JSON.stringify([weather.instance,s.actorId,s.turnId]);
    if(!immune&&!s.types.some(t=>exempt.includes(t))&&!s.seen?.includes(id))
      ticks.push({source:w,id,type:hail?"ice":"rock",amount:-Math.ceil(weather.level/2)});
  }

  if(land==="grassy-terrain"){
    if(end)tick(land,prof);
    if(has("grass-pelt"))result.ac++;
  }
  if(land==="electric-terrain"){
    if(start&&has("surge-surfer"))result.speedFactor=2;
    if(grounded)flags.push("prevent-sleep");
  }
  if(grounded&&land==="misty-terrain")flags.push("prevent-new-status","dragon-resistance");
  if(grounded&&land==="psychic-terrain")flags.push("no-bonus-action");
  if(event==="activate"&&["electric","grass","psychic"].includes(s.moveType)&&
    land===(s.moveType==="grass"?"grassy":s.moveType)+"-terrain")flags.push("optional-double-move");

  if(positive(s.hp)&&positive(s.maxHp)&&s.hp*4<=s.maxHp&&["blaze","overgrow","swarm","torrent"].some(has))
    result.stabFactor=2;
  const states=new Set(statuses.map(canonical).filter(id=>Object.hasOwn(definitions,id)));
  if(states.size&&!flags.includes("status-guard")){
    if(has("quick-feet"))result.extraFeet=15;
    if(has("marvel-scale"))result.ac+=2;
    if(states.has("pk5eburned")){
      if(start)tick("burn",-prof);
      if(!has("guts"))flags.push("lower-damage");
      if(has("flare-boost")&&positive(prof))result.damageBonus+=prof;
    }
    if(states.has("pk5epoisoned")){
      if(end)tick("poison",-prof);
      if(!has("guts"))flags.push("disadvantage-attack-check");
    }
    if(states.has("pk5eflinched"))flags.push("disadvantage-attack-check-save","target-save-advantage");
    if(states.has("pk5easleep")){
      if(has("early-bird"))flags.push("wake-advantage");
      if((end||event==="targeted")&&die(s.wake,20)&&s.wake>=11)ends.push("pk5easleep");
      else flags.push("incapacitated","restrained","disadvantage-save");
    }
    if(states.has("pk5efrozen")){
      if(end&&positive(s.sourceProf)&&Number.isInteger(s.strSave)&&s.strSave>=10+s.sourceProf)ends.push("pk5efrozen");
      else flags.push("incapacitated","restrained");
    }
    const paralyzed=states.has("pk5eparalyzed");
    if(paralyzed){
      flags.push("half-speed","disadvantage-str-dex");
      if(s.paralysis===1)flags.push("incapacitated","restrained","forfeit-actions");
      else if(!die(s.paralysis,4))flags.push("pending-paralysis");
    }
    if(states.has("pk5econfused")){
      const check=event==="before-action"&&!flags.includes("incapacitated")&&
        !flags.includes("pending-paralysis")&&die(s.confusion,20);
      if(check&&s.confusion>=16)ends.push("pk5econfused");
      else{
        flags.push("no-reactions","half-speed");
        if(check&&s.confusion<=10){
          flags.push("drop-concentration","action-fails");
          tick("confusion",-prof);
        }
      }
    }
  }
  result.flags=[...new Set(flags)];
  return result;
}
