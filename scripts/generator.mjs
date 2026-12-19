import {searchIndex,loadForm,preview,create,permission} from "./builder.mjs";
import {normalize,stats,feats,eligible,talents24} from "./progression.mjs";
import {value} from "./recommend.mjs";
const esc=v=>foundry.utils.escapeHTML(String(v??""));
const labels={str:"FOR",dex:"DES",con:"CON",int:"INT",wis:"SAB",cha:"CAR"};
const profiles=["Equilibrado","Físico","Especial","Defensor","Controle","Suporte","Aleatório"];
const seed=()=>foundry.utils.randomID(8);
const option=(id,name,selected,disabled=false)=>'<option value="'+esc(id)+'" '+(selected===id?'selected ':'')+(disabled?'disabled':'')+'>'+esc(name)+'</option>';
const select=(key,label,items,current)=>'<label>'+esc(label)+'<select data-key="'+key+'">'+items.map(x=>Array.isArray(x)?option(...x.slice(0,2),current,x[2]):option(x,x,current)).join("")+'</select></label>';
const field=(key,label,v,extra="")=>'<label>'+label+'<input data-key="'+key+'" value="'+esc(v)+'" '+extra+'></label>';
const button=(key,label,extra="")=>'<button type="button" data-op="'+key+'" '+extra+'>'+label+'</button>';
const status=m=>m.blocked?"⛔ Bloqueado":m.confidence===1?"✓ Fluxo testado":m.confidence?"◐ Sem teste em mesa":"⚠ Requer intervenção";
const stringifyTypes=x=>x.types.join(" · ");
const named=arr=>arr.map(x=>[x._id,x.name]);
const initial=()=>({origin:"Selvagem",profile:"Equilibrado",level:1,seed:seed(),auto:true,choices:{},locks:[],power:{},gear:[]});
export function registerBuilder(){
  class Builder extends foundry.applications.api.ApplicationV2 {
    static DEFAULT_OPTIONS={id:"pokemon-das-builder",classes:["pdb-builder"],window:{title:"Criar Pokémon",icon:"fa-solid fa-paw",resizable:true},position:{width:970,height:735}};
    state=initial();
    page="list";
    request=0;
    index=[];
    async _renderHTML(){return document.createElement("div");}
    _replaceHTML(node,content){
      node.className="pdb-shell";
      content.replaceChildren(node);
      this.root=node;
      node.addEventListener("click",event=>this.click(event.target.closest("[data-op]")));
      node.addEventListener("input",e=>{if(e.target.dataset.filter)this.filter();});
      node.addEventListener("change",e=>this.change(e.target));
      this.setup();
    }
    async setup(){
      this.root.innerHTML="<p role='status'>Lendo a Pokédex local…</p>";
      try{
        this.index=await searchIndex();
        const types=[...new Set(this.index.flatMap(r=>r.types))].sort();
        this.root.innerHTML='<aside><small>POKÉDEX &nbsp; / &nbsp; ESPÉCIES</small><input data-filter="name" aria-label="Pesquisar" placeholder="Nome, forma ou #número"><div class="pdb-grid"><select data-filter="type" aria-label="Tipo">'+option("","Tipos")+types.map(t=>option(t,t)).join("")+'</select><input data-filter="sr" type="number" min="0" step="any" placeholder="SR ≤" aria-label="SR máximo"><input data-filter="min" type="number" min="1" max="20" placeholder="Nív. ≤" aria-label="Nível mínimo até"></div><small data-count></small><nav></nav></aside><article></article><footer></footer>';
        this.filter();
        this.draw();
        this.root.querySelector("input").focus();
      }catch(e){this.root.textContent=e.message;}
    }
    filter(){
      const q=k=>this.root.querySelector('[data-filter="'+k+'"]').value;
      const name=normalize(q("name")).replace(/^#/,"");
      const results=this.index.filter(x=>(normalize(x.name).includes(name)||x.number===Number(name))&&(!q("type")||x.types.includes(q("type")))&&(!q("sr")||x.sr<=+q("sr"))&&(!q("min")||x.min<=+q("min")));
      this.root.querySelector("[data-count]").textContent=results.length+" formas";
      this.root.querySelector("nav").innerHTML=results.map(x=>button("pick",'<small>#'+x.number+'</small> '+esc(x.name)+'<small>'+esc(stringifyTypes(x))+' · Nív. '+x.min+'</small>','data-id="'+esc(x.id)+'"')).join("");
    }
    async click(btn){
      if(!btn||this.busy)return;
      const {op,id}=btn.dataset,s=this.state;
      if(op==="cancel")return this.close();
      if(op==="back"){this.request++;this.root.dataset.page="list";this.root.querySelector("input").focus();return;}
      if(op==="pick"){
        const ticket=++this.request;
        for(const el of this.root.querySelectorAll("nav button"))el.setAttribute("aria-pressed",String(el===btn));
        this.sourceForm=null;
        this.state=initial();
        this.root.dataset.page="detail";
        this.draw("Carregando a forma…");
        try{
          const form=await loadForm(id);
          if(ticket!==this.request)return;
          this.sourceForm=form;
          this.state.level=form.meta.min;
          this.draw();
          this.root.querySelector('[data-key="level"]')?.focus();
        }catch(e){if(ticket===this.request)this.draw(e.message);}
        return;
      }
      if(op==="save"&&this.shown){
        this.busy=true;
        this.root.inert=true;
        try{
          const actor=await create(this.sourceForm,structuredClone(s),this.shown);
          if(actor){await this.close();actor.sheet.render(true);}
        }catch(e){ui.notifications.error(e.message);}
        finally{this.busy=false;this.root.inert=false;}
        return;
      }
      if(op==="pick-portrait"){
        const Picker=foundry.applications.apps.FilePicker.implementation;
        new Picker({type:"image",current:s.customPortrait||this.sourceForm?.raw.img||"",callback:path=>{
          if(this.state!==s||!this.root?.isConnected||this.root.dataset.page!=="detail"||this.busy)return;
          s.customPortrait=typeof path==="string"?path.trim():"";
          this.draw();
          this.root.querySelector('[data-op="pick-portrait"]')?.focus();
        }}).render({force:true});
        return;
      }
      if(op==="clear-portrait")delete s.customPortrait;
      if(op==="reroll")s.seed=seed();
      if(op==="lock")s.locks=s.locks.includes(id)?s.locks.filter(x=>x!==id):[...s.locks,id];
      if(op==="unlock"){s.locks=[];s.choices={};s.power={};s.gear=[];delete s.nature;delete s.ability;}
      if(op==="reset")delete s.choices[id];
      this.draw();
    }
    change(el){
      const key=el.dataset.key;
      if(!key||this.busy)return;
      if(["nickname","folder","sex","portrait","auto"].includes(key)){
        this.state[key]=el.type==="checkbox"?el.checked:el.value;
        try{this.shown=preview(this.sourceForm,this.state);}catch{this.draw();}
        return;
      }
      const [group,id,stat]=key.split(":"),s=this.state,v=el.value;
      if(group==="swap"){
        if(!v)return;
        s.locks=s.locks.filter(x=>x!==id).concat(v);
      }else if(group==="feat")s.choices[id]={feat:v};
      else if(group==="bonus")s.choices[id].bonus=v;
      else if(group==="point"){
        const c=s.choices[id]??={};
        c.points??={...this.shown?.p.milestones[id]?.points};
        c.points[stat]=Number(v);
      }else if(group==="power")s.power[id]=v;
      else if(group==="gear")s.gear=[...this.root.querySelectorAll('[data-key="gear"]:checked')].map(x=>x.value);
      else s[key]=el.type==="checkbox"?el.checked:el.type==="number"?Number(v):v;
      if(key==="origin"&&v!=="Treinador")s.gear=[];
      this.draw();
    }
    draw(message){
      const f=this.sourceForm,s=this.state,article=this.root.querySelector("article"),foot=this.root.querySelector("footer");
      const scroll=article.scrollTop;
      const open=[...article.querySelectorAll("details[open]")].map(x=>x.dataset.section);
      this.shown=null;
      if(!f)article.innerHTML='<h2>Seu próximo Pokémon</h2><p role="status">'+esc(message||"Pesquise uma espécie à esquerda e selecione uma forma para começar.")+'</p>';
      else {
        let error="";
        try{this.shown=preview(f,s);}catch(e){error=e.message;}
        const v=this.shown,meta=f.meta;
        const featOptions=(k,choice)=>{
          const options=f.talents.map(t=>[t._id,t.name,!talents24[t._id]||(t._id===feats.gifted&&k<10)]);
          const allowed=talents24[choice.feat]??[];
          return select("feat:"+k,"Atributos ou talento · custo 2",[["","Atributos"],...options],choice.feat||"")+
            (allowed.length?select("bonus:"+k,"Bônus do talento +1",allowed.map(a=>[a,labels[a]]),choice.bonus??allowed[0]):"");
        };
        const title='<header><img alt="" src="'+esc(v?.data.img??f.raw.img)+'"><div><small>#'+meta.number+' · '+esc(meta.types.map(t=>t.name).join(" / "))+'</small><h2>'+esc(f.raw.name)+'</h2>SR '+meta.sr+' · Nível mínimo '+meta.min+' · Estágio '+meta.stage+'/'+meta.family+'</div></header>';
        const main=field("level","Nível",s.level,'type="number" min="'+meta.min+'" max="20"')+select("origin","Origem",["Selvagem","Treinador","Inicial"],s.origin)+select("profile","Perfil",profiles,s.profile);
        const options=select("nature","Natureza",[["","Automática · d100"],...named(f.natures)],s.nature||"")+select("ability","Habilidade",[["","Automática"],...f.options.filter(o=>o.doc&&!o.hidden).map(o=>[o.id,o.name])],s.ability||"");
        const gear=s.origin==="Treinador"?f.gear.map(g=>'<label><input type="checkbox" data-key="gear" value="'+g._id+'" '+(s.gear.includes(g._id)?"checked":"")+'>'+esc(g.name)+' · '+(g.name==="Leftovers"?"sustentação":"golpes de luta")+' · cópia do compêndio, efeito a conferir</label>').join(""):"";
        const extra=field("nickname","Apelido",s.nickname,'maxlength="70"')+select("folder","Pasta",[["","Sem pasta"],...game.folders.filter(x=>x.type==="Actor").map(x=>[x.id,x.name])],s.folder||"")+select("sex","Sexo",["Não definido","Fêmea","Macho","Sem sexo"],s.sex)+field("seed","Semente",s.seed)+button("reroll","Sortear novamente")+'<label><input type="checkbox" data-key="portrait" '+(s.portrait?"checked":"")+'>Retrato como token</label>';
        const detail=(k,title,body)=>'<details data-section="'+k+'" '+(open.includes(k)?"open":"")+'><summary>'+title+'</summary>'+body+'</details>';
        let milestones="";
        for(let k=meta.min+1;k<=s.level&&k<=20;k++)if(k%4===0){
          const choice=s.choices[k]??v?.p.milestones[k]??{},points=choice.points??v?.p.milestones[k]?.points??{};
          const budget=5-meta.family-(choice.feat?2:0);
          milestones+='<div class="pdb-row"><b>Nível '+k+' · saldo '+(budget-Object.values(points).reduce((a,b)=>a+b,0))+'</b>'+featOptions(k,choice)+'<div class="pdb-stats">'+stats.map(a=>field("point:"+k+":"+a,labels[a],points[a]??0,'type="number" min="0" max="'+budget+'"')).join("")+'</div>'+button("reset","Recalcular marco",'data-id="'+k+'"')+'</div>';
        }
        article.innerHTML=title+'<div class="pdb-grid">'+main+'</div>'+(error?'<p class="pdb-alert" role="alert">'+esc(error)+'</p>':this.summary(v))+
          '<div class="pdb-grid">'+options+'</div>'+detail("personal","Identidade, sorteio e equipamento",'<div class="pdb-grid">'+extra+'</div><div class="pdb-grid">'+button("pick-portrait","Escolher retrato")+(s.customPortrait?button("clear-portrait","Restaurar retrato original"):"")+'</div>'+gear)+
          (milestones?detail("points","Melhorias por nível",milestones+"Talentos sem política validada ficam indisponíveis."):"")+
          (v?this.moves(v):"")+detail("source","Fontes e restrições",esc(meta.evolution)+'<p>TM e ovo exigem origem comprovada. As faixas da espécie só entram após o nível mínimo.</p>'+meta.moves.filter(x=>!eligible(meta.moves,meta.min,s.level).some(y=>y.id===x.id)).map(x=>esc(x.name+" · "+x.section)).join(", "))+
          '<label><input data-key="auto" type="checkbox" '+(s.auto?"checked":"")+'>Equipar e sincronizar na HUD</label>'+button("unlock","Restaurar sugestões");
      }
      article.scrollTop=scroll;
      foot.innerHTML=button("back","Voltar")+'<span aria-live="polite">'+(this.shown?this.shown.chosen.length+"/"+this.shown.p.slots+" golpes · "+this.shown.alerts.length+" alertas":"Prévia sem gravação")+'</span>'+button("cancel","Cancelar")+button("save","Criar Pokémon",this.shown?"":"disabled");
    }
    summary(v){
      return '<div class="pdb-vitals"><strong>'+v.hp+' PV</strong><strong>CA '+v.ac+'</strong>'+esc(v.nature.name+" · "+v.ability.name)+'</div><div class="pdb-stats">'+stats.map(k=>'<div>'+labels[k]+' <b>'+v.final[k]+'</b></div>').join("")+'</div>'+v.alerts.map(a=>'<p class="pdb-alert">'+esc(a)+'</p>').join("");
    }
    moves(v){
      const row=m=>{
        const id=m?.id??"",rest=v.chosen.filter(x=>x!==m);
        const alternatives=v.pool.filter(x=>!v.chosen.includes(x)).sort((a,b)=>value([...rest,b])-value([...rest,a]));
        return '<div class="pdb-row">'+(m?'<b>'+esc(m.name)+'</b> · '+esc(m.type)+' · '+esc(m.role)+' · '+esc(v.rows.find(r=>r.id===id)?.section.replace("Starting","Inicial").replace("Level","Nível"))+' · '+m.pp+' PP · '+(m.range?m.range+" ft":"—")+' · patamar '+m.tier+' · '+esc(m.dice||"sem escala")+'<br>'+status(m)+' · '+esc(m.reason)+'<div class="pdb-grid">'+
          (m.powers.length?select("power:"+id,"Poder",m.powers.map(k=>[k,labels[k]]),m.attr):"")+button("lock",this.state.locks.includes(id)?"Destravar":"Travar",'data-id="'+id+'"')+'</div>':"")+
          select("swap:"+id,m?"Trocar · substitui "+m.role:"Adicionar manualmente",[["","Escolher golpe"],...alternatives.map(x=>[x.id,x.name+" · "+v.rows.find(r=>r.id===x.id)?.section.replace("Starting","Inicial").replace("Level","Nível")+" · "+status(x)])],"")+'</div>';
      };
      return '<h3>Golpes recomendados</h3>'+v.chosen.map(row).join("")+(v.chosen.length<v.p.slots&&v.pool.length>v.chosen.length?row(null):"");
    }
  }
  Hooks.on("renderActorDirectory",(_app,html)=>{
    if(!game.user.isGM||html.querySelector(".pdb-open"))return;
    const btn=document.createElement("button");
    btn.type="button";btn.className="pdb-open";btn.textContent="Criar Pokémon";
    btn.onclick=()=>{permission();new Builder().render({force:true});};
    (html.querySelector(".directory-header")??html).prepend(btn);
  });
}
