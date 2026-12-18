// Read-only audit. The system/DAS still owns rolls, multipliers, damage and costs.
import {types,abilities} from "./defense-data.mjs";
import catalog from "./catalog.mjs";

const has=(features,key)=>features.some(f=>f?.key===key&&
  f.origin==="Compendium.pokemon5e.pokemon_features.Item."+abilities[key]);
const immunity={ground:"levitate",fire:"flash-fire",water:"water-absorb",electric:"volt-absorb",grass:"sap-sipper"};
export function defense(attack,defenders,features=[],filterRoll){
  if(!Object.hasOwn(types,attack)||!Array.isArray(defenders)||defenders.length<1||
    defenders.length>2||new Set(defenders).size!==defenders.length||
    defenders.some(t=>!Object.hasOwn(types,t)))throw Error("Tipagem desconhecida ou duplicada.");
  const any=i=>defenders.some(t=>types[t][i].includes(attack));
  const ability=immunity[attack];
  const passive=ability&&has(features,ability)?ability:null;
  const immune=!!passive||any(3),resist=any(1),weak=any(2);
  const filtered=!immune&&weak&&!resist&&filterRoll===4&&has(features,"filter");
  const outcome=immune?"imune":resist===weak||filtered?"normal":weak?"vulnerável":"resistente";
  return {outcome,passive:filtered?"filter":passive,
    preventExtraCritical:has(features,"battle-armor")||has(features,"shell-armor")};
}

const twice=new Set(["double-hit","double-kick","dual-chop","dual-wingbeat","gear-grind","twin-beam","twineedle"]);
const three=new Set(["triple-kick","triple-dive","surging-strikes"]);
const combo=new Set(["arm-thrust","bone-rush","bullet-seed","comet-punch","double-slap","fury-attack","fury-swipes",
  "icicle-spear","pin-missile","rock-blast","spike-cannon","tail-slap","water-shuriken"]);
const quarter=new Set(["take-down","double-edge","brave-bird","flare-blitz","head-charge","submission","volt-tackle","wild-charge","wood-hammer"]);
const half=new Set(["head-smash","wave-crash"]);
const drain=new Set(["absorb","mega-drain","giga-drain","bitter-blade","drain-punch","draining-kiss","horn-leech","leech-life"]);
export const specialKeys=[...twice,...three,...combo,...quarter,...half,...drain,"population-bomb","oblivion-wing"];
export function special({key,origin,activity,done,cancelled,canceled,error,hits=[],checks=[],applied,features=[]}){
  const rule=catalog[key];
  if(done!==true||cancelled||canceled||error||!rule?.acts||rule.acts[activity]?.type!=="attack"||
    origin!=="Compendium.pokemon5e.pokemon_moves.Item."+rule.id)return;
  if(!Array.isArray(hits)||!hits.length||hits.some(h=>typeof h!=="boolean"))return;
  if(twice.has(key)||three.has(key)||key==="population-bomb"){
    const limit=twice.has(key)?2:three.has(key)?3:10;
    const stopped=key==="triple-kick"&&hits.includes(false);
    if(hits.length>limit||stopped&&hits.indexOf(false)!==hits.length-1)return;
    return {hits:hits.filter(Boolean).length,remaining:stopped?0:limit-hits.length};
  }
  if(hits.length!==1)return;
  if(combo.has(key)){
    if(!Array.isArray(checks))return;
    if(!hits[0])return {hits:0,remaining:0};
    let count=has(features,"skill-link")?2:1;
    for(const roll of checks){
      if(count===5)break;
      if(!Number.isInteger(roll)||roll<1||roll>4)return;
      if(roll<3)return {hits:count,remaining:0};
      count++;
    }
    return {hits:count,remaining:5-count};
  }
  if(!hits[0]||!Number.isSafeInteger(applied)||applied<0)return;
  if(quarter.has(key)||half.has(key))return {recoil:has(features,"rock-head")?0:Math.floor(applied/(half.has(key)?2:4))};
  if(key==="oblivion-wing")return {healing:applied};
  if(drain.has(key))return {healing:Math.floor(applied/2)};
}

const names={bug:"Inseto",dark:"Sombrio",dragon:"Dragão",electric:"Elétrico",fairy:"Fada",fighting:"Lutador",
  fire:"Fogo",flying:"Voador",ghost:"Fantasma",grass:"Planta",ground:"Terra",ice:"Gelo",normal:"Normal",
  poison:"Veneno",psychic:"Psíquico",rock:"Pedra",steel:"Aço",water:"Água"};
export function typeSummary(links){
  const keys=Object.keys(types);
  const defenders=links.map(t=>keys.find(k=>t.kind==="Item"&&types[k][0]===t.id));
  if(!defenders.length||defenders.length>2||defenders.includes(undefined)||new Set(defenders).size!==defenders.length)return [];
  const lines=["Tipos • "+defenders.map(t=>names[t]).join(" / ")];
  for(const result of ["vulnerável","resistente","imune"]){
    const list=keys.filter(k=>defense(k,defenders).outcome===result);
    if(list.length)lines.push(result+" • "+list.map(t=>names[t]).join(", "));
  }
  return lines;
}
