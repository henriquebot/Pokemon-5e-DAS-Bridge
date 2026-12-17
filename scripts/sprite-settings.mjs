import {ID} from "./rules.mjs";

const targets=[
  ["boss-loot-assets-premium","blfxTokenFlip","bossFlipChecked"],
  ["dnd5e-lumiere","flipTokens","lumiereFlipChecked"]
];

export function registerSpriteSettings(g=game){
  for(const [,,marker] of targets){
    for(const scope of ["world","client"]){
      g.settings.register(ID,marker+scope,{scope,config:false,type:Boolean,default:false});
    }
  }
}

export async function applySpriteSettings(g=game){
  if(!g.modules.get("dylans-animated-tokens")?.active) return;
  const s=g.settings;
  for(const [mod,key,marker] of targets){
    if(!g.modules.get(mod)?.active) continue;
    try{
      const def=s.settings.get(mod+"."+key);
      if(def?.type!==Boolean || !["world","client"].includes(def.scope)) continue;
      if(def.scope==="world" && (!g.user.isGM || g.users.activeGM?.id!==g.user.id)) continue;
      const flag=marker+def.scope;
      if(s.get(ID,flag)) continue;
      const changed=s.get(mod,key)===true;
      if(changed) await s.set(mod,key,false);
      if(s.get(mod,key)!==false) continue;
      await s.set(ID,flag,true);
      if(changed) ui.notifications.info("Pokémon DAS Bridge — Espelhamento desativado em "+mod+
        (def.requiresReload?". Recarregue a página.":"."));
    }catch(error){
      console.warn(ID,"Falha ao configurar",mod,key,error);
    }
  }
}
