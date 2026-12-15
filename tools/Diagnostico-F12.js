// Executar uma vez no console do laboratório. Somente leitura, sem rede, hooks ou documentos novos.
(() => {
  if (location.origin !== "http://localhost:30014" || location.pathname !== "/game" ||
      !globalThis.game?.ready || game.world.id !== "g14-pokemon-5e" || game.world.title !== "[G14] Pokémon 5e" ||
      game.system.id !== "dnd5e" || !game.user.isGM) return "Sessão incompatível. Nenhuma coleta.";
  const list = c => Array.from(c ?? []);
  if (list(game.users).some(u => u.active && u.id !== game.user.id)) return "Outro usuário presente.";
  const modules = list(game.modules).filter(m => m.active &&
    /dnd5e-combat|darsh|pokemon|pok.ball|sequencer|blfx|boss.loot|jb2a|psfx|autoanimations|tokenmagic|das-rule/i.test(m.id+" "+m.title));
  const settings = {};
  for (const [key, cfg] of game.settings.settings) {
    if (!modules.some(m=>m.id===cfg.namespace) && cfg.namespace!=="dnd5e") continue;
    if (!/^(autoUsage|autoTarget|targeting|autoApplyDamage|stabVersion|blfxCustomAutoRecUpdates|automationLevel|autoDamage|useHands|hands|targetConfirmation)$/i.test(cfg.key)) continue;
    try {
      const value = game.settings.get(cfg.namespace,cfg.key);
      if (typeof value === "boolean" || typeof value === "number" ||
          (typeof value === "string" && /^[a-z0-9_-]{1,24}$/i.test(value))) settings[key]=value;
    } catch {}
  }
  const range = x => ({value:x?.value,reach:x?.reach,long:x?.long,units:x?.units,override:x?.override});
  const grid=canvas.scene?.grid;
  const tokens=list(canvas.tokens?.placeables).filter(t=>/^(Bulbasaur|Squirtle|Pikachu|Charmander)$/i.test(t.name)).slice(0,4).map(t=>({
    nome:t.name, x:t.document.x, y:t.document.y, altura:t.document.elevation, largura:t.document.width,
    tamanho:t.document.height, vinculado:t.document.actorLink, nivel:t.actor?.system.details.level,
    golpes:list(t.actor?.items).filter(i=>i.type==="weapon" && i.system.type?.value==="pokemon").slice(0,8).map(i=>({
      nome:i.name,id:i.system.identifier,origem:!!i._stats?.compendiumSource,equipado:i.system.equipped,
      proficiente:i.system.proficient,pp:[i.system.uses?.value,i.system.uses?.max],arma:range(i.system.range),
      atividades:list(i.system.activities).map(a=>({id:a.id,tipo:a.type,modo:a.attack?.type?.value,
        alcance:range(a.range),alvo:a.target?.affects?.type,quantidade:a.target?.affects?.count,
        area:a.target?.template?.type,prompt:a.target?.prompt,override:a.target?.override,
        custo:list(a.consumption?.targets).map(x=>x.type),cd:a.save?.dc?.value}))
    }))
  }));
  const resumo={mundo:game.world.id,foundry:game.version,dnd5e:game.system.version,
    modulos:modules.map(m=>[m.id,m.version,Object.keys(m.api??{}).filter(k=>/content|register|target|layout|range|status|sync/i.test(k))]),
    settings,grade:[grid?.distance,grid?.units,grid?.diagonals,grid?.size],tokens};
  console.log(JSON.stringify(resumo,null,2));
  return "Somente leitura concluída. Revise o resultado antes de compartilhar.";
})();
