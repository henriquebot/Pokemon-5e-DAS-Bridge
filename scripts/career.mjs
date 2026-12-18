// G3/G4: pure forecast. No hooks, imports of documents, item payments or writes.
import {stats,progress,eligible,hitPoints,feats,capacity} from "./progression.mjs";

function requireThat(condition,message){
  if(!condition)throw new Error(message);
}
const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
const dieOK=d=>[4,6,8,10,12,20].includes(d);
const slots=state=>capacity(state.taken.filter(f=>f===feats.extra).length);
const count=state=>state.moves.filter(m=>!m.struggle).length;
const hpAt=s=>hitPoints({...s,min:s.level},s.level,s.scores.con);

function transform(s,next,choice,forms,costs){
  const edge=s.form.edges?.find(e=>e.to===choice.to);
  const form=forms.get(choice.to);
  requireThat(edge&&form&&form.id===choice.to&&edge.to!==s.form.id&&edge.reviewed===true&&
    integer(edge.level,1,next)&&integer(form.min,1,next)&&dieOK(form.die)&&
    integer(s.form.stage,1,2)&&s.form.family===form.family&&form.stage===s.form.stage+1&&form.stage<=form.family&&
    !s.thin&&!form.thin&&!s.evolutions.some(e=>e.from===edge.to||e.level===next),
    "Evolução indisponível ou especial.");
  requireThat(!edge.condition||choice.confirmed===true,"Falta confirmar a condição da evolução.");
  if(edge.item){

    requireThat(choice.item===edge.item&&integer(s.items?.[edge.item],1,Number.MAX_SAFE_INTEGER),
      "Item de evolução ausente ou insuficiente.");
    s.items[edge.item]--; // projected inventory only
    costs.push({id:edge.item,level:next,quantity:1});
  }
  const points=choice.points??{};
  requireThat(!choice.feat&&integer(edge.points,0,24)&&Object.values(points).reduce((a,b)=>a+b,0)===edge.points,
    "Distribua o orçamento evolutivo separadamente.");
  for(const [key,n] of Object.entries(points)){
    requireThat(stats.includes(key)&&integer(n,0,4)&&(!n||s.scores[key]+n<=20),"Limite de atributo na evolução.");
    s.scores[key]+=n;
  }
  const ability=choice.ability??s.ability;
  requireThat(form.abilities?.includes(ability),"Escolha habilidade da nova forma.");
  s.ability=ability;
  if(s.taken.includes(feats.hidden)){
    const hidden=choice.hidden??s.hidden;
    requireThat(form.hidden?.includes(hidden),"Revise a habilidade oculta.");
    s.hidden=hidden;
  }
  // Freeze pre-evolution rolls, without CON, before changing the die.
  for(let i=1;i<=s.level;i++){
    if(s.history[i]==="max")s.history[i]=s.die;
    if(s.history[i]==="avg")s.history[i]=s.die/2+1;
  }
  const evolution={level:next,from:s.form.id,to:form.id,points:{...points},hp:2*next};
  s.evolutions.push(evolution);
  s.base+=evolution.hp;
  s.die=form.die;
  s.form=structuredClone(form);
  return evolution;
}

function learn(s,choices){
  const allowed=new Set(eligible(s.form.moves,s.form.min,s.level).filter(m=>!m.blocked&&
    Number.isInteger(m.level)&&m.level>=0&&!m.struggle).map(m=>m.id));
  requireThat(Array.isArray(choices)&&choices.filter(c=>c.forget).length<=1,"Apenas uma troca por nível.");
  const known=new Set(s.moves.map(m=>m.id));
  const inherited=new Set(known);
  for(const {id,forget} of choices){
    requireThat(id&&allowed.has(id)&&!known.has(id),"Golpe repetido ou sem origem válida.");
    if(forget){
      const index=s.moves.findIndex(m=>m.id===forget&&!m.struggle);
      requireThat(index>=0&&inherited.has(forget),"Golpe não pode ser esquecido.");
      s.moves.splice(index,1);
    }
    requireThat(count(s)<slots(s),"Sem vaga para golpe.");
    s.moves.push({id,spent:0});
    known.add(id);
  }
}

export function forecast(snapshot,target,choices={},forms=new Map()){
  const s=structuredClone(snapshot),steps=[],costs=[];
  requireThat(integer(s.level,1,20)&&integer(target,s.level,20)&&s.form?.id&&
    integer(s.form.min,1,s.level)&&s.die===s.form.die&&dieOK(s.die)&&
    stats.every(k=>integer(s.scores[k],1,30))&&Number.isFinite(s.base),"Ficha ou nível inválido.");
  requireThat(Array.isArray(s.taken)&&s.milestones&&Array.isArray(s.evolutions)&&s.history&&Array.isArray(s.moves),
    "Histórico anterior desconhecido. Revise antes de prosseguir.");
  requireThat(integer(s.hp.value,0,s.hp.max)&&hpAt(s).total===s.hp.max,"PV ou histórico divergente.");
  requireThat(Object.keys(choices).every(k=>String(+k)===k&&integer(+k,s.level+1,target)),
    "Escolha fora da progressão solicitada.");
  requireThat(count(s)<=slots(s)&&new Set(s.moves.map(m=>m.id)).size===s.moves.length,"Revise golpes excedentes ou duplicados.");
  for(let n=s.level+1;n<=target;n++){
    const c=choices[n]??{},old=s.hp.max;
    requireThat(!s.milestones[n]&&!s.evolutions.some(e=>e.level===n)&&s.history[n]===undefined,"Histórico já registrado.");
    requireThat(!c.milestone||n%4===0,"Sem marco neste nível.");
    if(s.deferredUntil===n)delete s.deferredUntil;
    if(c.defer){
      requireThat(!c.evolve&&s.form.edges?.some(e=>e.reviewed&&e.level<=n),"Não é possível adiar.");
      s.deferredUntil=n===20?null:n+1;
    }
    if(c.evolve)delete s.deferredUntil;
    const evolution=c.evolve?transform(s,n,c.evolve,forms,costs):null;
    const p=progress({...s.form,min:s.level,scores:s.scores},n,{[n]:c.milestone},c.weights,s.taken);
    const milestone=p.milestones[n];
    if(milestone?.feat===feats.hidden){
      requireThat(s.form.hidden?.includes(c.hidden),"Escolha uma habilidade oculta válida.");
      s.hidden=c.hidden;
    }
    if(milestone)s.milestones[n]=structuredClone(milestone);
    s.level=n;
    s.scores=p.scores;
    s.taken=p.taken;
    if(!s.thin)s.history[n]="avg";
    const hp=hpAt(s);
    s.gains=hp.gains;
    s.hp.max=hp.total;
    if(s.hp.value>0)s.hp.value=Math.max(0,s.hp.value+hp.total-old);
    const moves=structuredClone(c.moves??[]).sort((a,b)=>Number(!!b.forget)-Number(!!a.forget));
    learn(s,moves);
    steps.push({level:n,evolution,milestone,moves,slots:slots(s),max:s.hp.max,gain:s.hp.max-old,
      damageTier:[5,10,17].includes(n),candidates:c.defer||evolution?[]:(s.form.edges??[]).filter(e=>e.reviewed&&e.level<=n).map(e=>e.to)});
  }
  return {state:s,steps,costs};
}

// Intermediate state for the milestone UI only. forecast validates the original snapshot again.
export function projectForm(state,level,choice,forms){
  const projected=structuredClone(state);
  requireThat(level===state.level+1&&level<=20,"Nível evolutivo inválido.");
  transform(projected,level,choice,forms,[]);
  projected.hp.max=hpAt(projected).total;
  return projected;
}
