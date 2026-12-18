// Project a confirmed event onto a copy of a trainer's roster. No Actor or Token writes.
export function planTeam(team,event){
  const ids=team.members.map(m=>m.uuid);
  if(!team.trainer||!event?.id||event.authorized!==true||event.trainer!==team.trainer||
    !Number.isInteger(team.capacity)||team.capacity<1||!Number.isInteger(team.revision)||
    ids.some(id=>!id)||new Set(ids).size!==ids.length||
    team.members.some(m=>m.trainer!==team.trainer)||team.members.filter(m=>!m.reserve).length>team.capacity||
    !team.members.some(m=>!m.reserve&&m.uuid===team.active))throw Error("Equipe ou autorização inválida.");
  if(team.processed.includes(event.id))return structuredClone(team);
  if(event.revision!==team.revision)throw Error("Prévia vencida.");
  const next=structuredClone(team);
  if(event.kind==="capture"){
    if(event.success!==true||!event.target?.uuid||ids.includes(event.target.uuid)||event.target.trainer)
      throw Error("Captura não confirmada ou vínculo existente.");
    const reserve=next.members.filter(m=>!m.reserve).length>=team.capacity;
    next.members.push({...structuredClone(event.target),trainer:team.trainer,reserve});
  }else if(event.kind==="swap"){
    const incoming=next.members.find(m=>m.uuid===event.target);
    if(event.from!==team.active||event.target===team.active||!incoming||incoming.reserve||
      !Number.isFinite(incoming.hp)||incoming.hp<=0||event.confirmed!==true)
      throw Error("Troca indisponível.");
    next.active=incoming.uuid;
  }else throw Error("Operação desconhecida.");
  next.revision++;
  next.processed.push(event.id);
  return next;
}
