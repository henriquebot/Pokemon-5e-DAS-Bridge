export const stats=["str","dex","con","int","wis","cha"];
export const mod=n=>Math.floor((n-10)/2);
export const capacity=n=>4+Math.min(2,Math.max(0,n));
export const feats={extra:"H3POjDR1EsqjqwCU",armor:"7lbuqT1FBd0ofUqJ",hidden:"5MFAqkJwHDz88YZ4",dual:"RUX0kKvAxPUWAYim",gifted:"RwfWaHHY6fMKr5Uc"};
export const limit=(level,sr)=>level<20?20:sr>=15?30:22;
// Only 2024 features with reviewed creation requirements. Combat text remains manual.
export const talents24={
  [feats.gifted]:stats, [feats.extra]:[], [feats.armor]:[], [feats.hidden]:[], [feats.dual]:[],
  "6n6MYqp1teYmucfn":["int","wis"],"ONOR3CI4jUIDQR6K":["str","dex"],
  XrnNbq3gFJirbpRS:["cha"],Xt2qrESSDgncSDOB:["dex","con"],
  EN7E1RLK2Yhmq6lW:["dex"],TwhhF7zuySyww27O:["con"],
  "2Tm0Js0lkhSn65mu":[], "4Vka7Q3JFeA5Yqn3":[], "6Jm3ALPV5EhmSAS2":[],
  KDC6gbDvSfHYXnvH:[],WRvZqtFpLrowjyev:[],nTXLRXvrXbiqgfHV:[],Ov7HiTbqw0v6HDQw:[]
};
const requires13=["6n6MYqp1teYmucfn","ONOR3CI4jUIDQR6K","XrnNbq3gFJirbpRS","Xt2qrESSDgncSDOB"];
export const normalize=v=>String(v).normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();
export const text=html=>String(html??"").replace(/<[^>]*>|&nbsp;|\u00a0/g," ").replace(/\s+/g," ").trim();
export function random(seed,key){
  let h=2166136261;
  for(const c of seed+":"+key) h=Math.imul(h^c.charCodeAt(0),16777619);
  h=Math.imul(h^(h>>>16),0x45d9f3b);
  return ((h^(h>>>16))>>>0)/4294967296;
}
export function species(html){
  const s=text(html), stages=s.match(/Evolution\s*:\s*(\d)\s*\/\s*(\d)/i);
  const rating=s.match(/\(SR\)\s*:\s*([\d½¼⅛/]+(?:\.\d+)?)/i)?.[1];
  const [n,d=1]=String(rating).split("/");
  const sr=({"½":.5,"¼":.25,"⅛":.125})[rating]??Number(n)/Number(d);
  const links=chunk=>[...chunk.matchAll(/@UUID\[Compendium\.pokemon5e\.(\w+)\.(Item|Actor)\.(\w+)\]\s*(?:\{([^}]*)\})?/g)]
    .map(([,pack,kind,id,name])=>({pack,kind,id,name:name??id}));
  const options=links(s.split(/Possible Abilit\w*\s*:/i)[1]?.split(/Species Traits|Leveling Data|Evolution\s*:/i)[0]??"").filter(x=>x.pack==="pokemon_features");
  const types=links(s.split(/Type\s*:/i)[1]?.split(/Stats Data|Ability Scores/i)[0]??"").filter(x=>x.pack==="pokemon_features");
  const parts=s.split(/\b(Starting|Level\s+\d+|TMs?|Egg)\s*:/i);
  const moves=[];
  for(let i=1;i<parts.length;i+=2){
    const section=parts[i];
    const level=/^starting$/i.test(section)?0:Number(section.match(/\d+/)?.[0]??Infinity);
    for(const link of links(parts[i+1])) if(link.pack==="pokemon_moves") moves.push({...link,level,section});
  }
  return {number:Number(s.match(/#\s*(\d+)/)?.[1]),sr,types,options,moves,
    min:Number(s.match(/Min Level\s*:\s*(\d+)/i)?.[1]),hp:Number(s.match(/Initial Hit Points\s*:\s*(\d+)/i)?.[1]),
    stage:Number(stages?.[1]??1),family:Number(stages?.[2]??(/Evolution\s*:\s*None/i.test(s)?1:NaN)),
    evolution:s.split(/Evolution\s*:/i)[1]?.split(/Moves\s*:/i)[0]?.replace(/@UUID\[[^\]]+\]/g,"").slice(0,360)};
}
export function eligible(moves,min,level){
  return [...new Map(moves.filter(x=>!x.level || (level>min && x.level<=level)).map(x=>[x.id,x]).reverse()).values()];
}
export function hitPoints({min,die,base,history,thin},level,con){
  if(thin)return {total:1,values:{},gains:{}};
  const values={...history}, gains={};
  for(let k=1;k<=level;k++){
    if(k>min) values[k]="avg";
    const v=values[k], raw=v==="max"?die:v==="avg"?die/2+1:Number(v);
    if(!Number.isFinite(raw)||raw<=0)throw Error("Histórico de PV incompleto no nível "+k);
    gains[k]=Math.max(1,raw+mod(con));
  }
  return {total:base+Object.values(gains).reduce((a,b)=>a+b,0),values,gains};
}
export function distribute(scores,points,cap,weights){
  let best,high=-Infinity;
  function visit(i,left,delta,value){
    if(!left){if(value>high){best=delta;high=value;}return;}
    if(i===stats.length)return;
    const key=stats[i],v=scores[key];
    for(let add=0;add<=left && (!add||v+add<=cap);add++)
      visit(i+1,left-add,add?{...delta,[key]:add}:delta,value+(mod(v+add)-mod(v))*weights[key]+add*weights[key]/100);
  }
  visit(0,points,{},0);
  return best;
}
export function progress(model,level,choices={},weights={},previous=[]){
  const {min,family,sr}=model;
  if(!Number.isInteger(min)||min<1||!Number.isInteger(level)||level<min||level>20||![1,2,3].includes(family)||!Number.isFinite(sr))
    throw Error("Confira a família e o nível mínimo ("+min+"–20).");
  const scores={...model.scores}, milestones={},taken=[...previous];
  for(let k=min+1;k<=level;k++){
    if(k%4)continue;
    const {feat,points,bonus}=choices[k]??{}, cap=limit(k,sr);
    let increase;
    if(feat){
      const allowed=talents24[feat];
      if(!allowed||requires13.includes(feat)&&!allowed.some(a=>scores[a]>=13))throw Error("Pré-requisito de talento não atendido no nível "+k);
      if((feat===feats.gifted && k<10)||taken.filter(x=>x===feat).length>=(feat===feats.extra?2:1))throw Error("Talento inválido no nível "+k);
      if(allowed.length){
        increase=bonus??allowed[0];
        if(!allowed.includes(increase)||scores[increase]>=(feat===feats.gifted?22:20))throw Error("Escolha outro atributo para o talento no nível "+k);
        scores[increase]++;
      }
      taken.push(feat);
    }
    const budget=5-family-(feat?2:0);
    const delta=points??distribute(scores,budget,cap,Object.fromEntries(stats.map(s=>[s,weights[s]??1])));
    if(!delta||Object.values(delta).reduce((a,b)=>a+b,0)!==budget)throw Error("Distribua "+budget+" pontos no nível "+k);
    for(const [key,v] of Object.entries(delta)){
      if(!stats.includes(key)||!Number.isInteger(v)||v<0||(v&&scores[key]+v>cap))throw Error("Atributo fora do limite no nível "+k);
      scores[key]+=v;
    }
    milestones[k]={feat,bonus:increase,points:delta,budget,cap};
  }
  return {scores,milestones,taken,slots:capacity(taken.filter(x=>x===feats.extra).length),level};
}
