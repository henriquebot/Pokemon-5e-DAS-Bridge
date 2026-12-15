import {mod,random,text} from "./progression.mjs";
import catalog from "./catalog.mjs";
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
export const chance=(kind,bonus,defense)=>kind==="attack"?clamp((21+bonus-defense)/20,.05,.95):kind==="save"?clamp((bonus-defense-1)/20):1;
export const expected=(average,p,residual=0)=>average*(p+(1-p)*residual);
export function average(formula,power,stab){
  const expr=formula.replace("@mod",String(power)).replace(/@stab\.\w+/,String(stab)).replace(/\s/g,"").replace(/\+-/g,"-");
  if(!/^[+-]?\d+(?:d\d+)?(?:[+-]\d+(?:d\d+)?)*$/i.test(expr))return 0;
  return expr.match(/[+-]?\d+(?:d\d+)?/gi).reduce((sum,x)=>{
    const [n,d]=x.split(/d/i).map(Number);
    return sum+(d?n*(d+1)/2:n);
  },0);
}
const roles={"growl":"Controle","sleep-powder":"Controle","worry-seed":"Controle","protect":"Proteção","harden":"Proteção","helping-hand":"Suporte"};
const proved=new Set(["tackle","growl","leech-seed","worry-seed","synthesis"]);
export function describe(item){
  const s=item.system,key=s.identifier,rule=catalog[key];
  if(!rule||rule.id!==item._id)return null;
  const acts=Object.values(s.activities);
  if(acts.some(a=>rule.acts[a._id]?.type!==(a.type??"")))return null;
  const real=acts.filter(a=>a.type&&!rule.acts[a._id].power);
  const a=real.find(a=>![ "event","review"].includes(rule.acts[a._id].intent));
  const raw=s.unidentified?.description??"";
  const read=k=>text(raw.split('id="'+k+'"')[1]?.split("</p>")[0]?.replace(/^[^>]*>/,""));
  const formula=read("roll-formula"),scale=read("scale").split(/\s*,\s*/);
  const type=formula.match(/@stab\.(\w+)/)?.[1]??a?.damage?.parts?.[0]?.types?.[0]?.replace("pokemon_","")??"—";
  const powers=text(s.description.value).split(/Power\s*:/i)[1]?.split(".")[0]?.toLowerCase().match(/\b(str|dex|con|int|wis|cha)\b/g)??[];
  const range=Number(rule.acts[a?._id]?.ft||s.range?.value||s.range?.reach||a?.range?.value||0);
  const role=a?.type==="heal"?"Cura":roles[key]??(a?.damage?.parts?.length?"Dano":"Utilidade");
  const confidence=!a?0:proved.has(key)?1:real.length===1&&["attack","save","heal","damage"].includes(a.type)?.5:0;
  return {id:item._id,key,name:item.name,blocked:!a,kind:a?.type,role,type,scale,formula,powers,range,confidence,
    pp:Number(s.uses?.max)||0,half:a?.damage?.onSave==="half",activity:a?._id};
}
export function project(m,{scores,level,types,stabVersion,profile,seed,power={}}){
  const attr=power[m.id]??[...m.powers].sort((a,b)=>scores[b]-scores[a])[0];
  if(attr&&!m.powers.includes(attr))throw Error("Atributo de poder inválido");
  const bonus=attr?mod(scores[attr]):0, prof=2+Math.floor((level-1)/4);
  const p=chance(m.kind,m.kind==="save"?8+prof+bonus:prof+bonus,m.kind==="save"?prof:12+prof);
  const stab=types.includes(m.type)?(stabVersion==="2024"?prof:Math.floor((level+1)/4)):0;
  const tier=[1,5,10,17].filter(l=>l<=level).at(-1);
  const dice=m.scale.slice(0,[1,5,10,17].indexOf(tier)+1).filter(Boolean).at(-1)??"";
  const formula=m.formula.replace("@scale",dice);
  const damage=m.role==="Dano"?Math.max(0,expected(average(formula,bonus,stab),p,m.half?.5:0)):0;
  const utility=["Cura","Controle","Proteção","Suporte"].includes(m.role)?p:0;
  const fit={Físico:["str","dex"].includes(attr),Especial:["int","wis","cha"].includes(attr),Defensor:["Proteção","Cura"].includes(m.role),Suporte:["Cura","Suporte"].includes(m.role),Controle:m.role==="Controle"};
  const affinity=profile==="Equilibrado"?.5:fit[profile]?1:attr==="con"?.5:0;
  const nativeFormula=formula.replace(/@stab\.\w+/,stab&&stabVersion==="2024"?"@prof":String(stab));
  return {...m,attr,damage,utility,affinity,tier,dice,stab,p,nativeFormula,bonus,random:random(seed,m.id)};
}
export function value(group){
  const seen=new Set();
  let score=0;
  for(const m of group){
    score+=m.score;
    const band=m.range>=30?"far":"near";
    for(const [key,bonus] of [[m.damage&&"type"+m.type,12],[m.utility&&m.role,10],[m.range&&band,5],[m.role+m.type+band,18]]){
      if(!key)continue;
      if(bonus===18){if(seen.has(key))score-=18;}
      else if(!seen.has(key))score+=bonus;
      seen.add(key);
    }
  }
  return score;
}
export function rank(moves,ctx,slots,locks=[]){
  const pool=moves.map(m=>project(m,ctx));
  const max=Math.max(0,...pool.filter(m=>!m.blocked).map(m=>m.damage));
  const shift=["Defensor","Controle","Suporte"].includes(ctx.profile)?15:0;
  for(const m of pool){
    m.score=ctx.profile==="Aleatório"?100*m.random:
      (35-shift)*(max?m.damage/max:0)+(20+shift)*m.utility+10*clamp(m.pp/15)+
      (m.range>=30?5:m.range?2.5:0)+20*m.affinity+10*m.confidence;
    m.reason=m.blocked?"Somente escolha manual":m.utility?m.role:m.damage?"Dano esperado "+m.damage.toFixed(1):m.pp>=15?"Reserva de PP":"Opção da espécie";
  }
  const chosen=locks.map(id=>pool.find(m=>m.id===id));
  if(chosen.includes(undefined)||new Set(locks).size!==locks.length||locks.length>slots)throw Error("Revise os golpes travados para este nível.");
  const available=pool.filter(m=>!m.blocked).sort((a,b)=>a.id.localeCompare(b.id));
  const best=(group)=>{
    const options=available.filter(x=>!group.includes(x));
    const need=!group.some(m=>m.damage)&&options.some(m=>m.damage);
    return options.filter(m=>!need||m.damage).sort((a,b)=>value([...group,b])-value([...group,a]))[0];
  };
  while(chosen.length<slots){
    const next=best(chosen);
    if(!next)break;
    chosen.push(next);
  }
  for(let i=locks.length;i<chosen.length;i++){
    const rest=chosen.filter((_,j)=>j!==i),swap=best(rest);
    if(swap&&value([...rest,swap])>value(chosen))chosen[i]=swap;
  }
  return {chosen,pool};
}
