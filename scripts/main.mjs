import {registerMedia} from "./media.mjs";
import {registerConditions} from "./conditions.mjs";
import {ID,identify} from "./rules.mjs";
import {registerBuilder} from "./generator.mjs";
Hooks.once("init",registerBuilder);
import {sync,restore,listen,equipmentButton} from "./equipment.mjs";
import {registerUse,hud} from "./use.mjs";
registerUse();
registerConditions();
registerMedia();
Hooks.once("ready",()=>{
  listen();
  game.modules.get(ID).api={identify,sync,restore,async enable(actor,on=true){
    await actor.setFlag(ID,"auto",on);
    if(on) return sync(actor,true);
  }};
  hud();
  equipmentButton(game.modules.get("darsh-dnd-ui")?.api?.ext?.bar);
});
import {registerSpriteSettings,applySpriteSettings} from "./sprite-settings.mjs";
Hooks.once("init",()=>registerSpriteSettings());
Hooks.once("ready",()=>applySpriteSettings());
import {registerCareer} from "./career-sheet.mjs";
Hooks.once("ready",registerCareer);
