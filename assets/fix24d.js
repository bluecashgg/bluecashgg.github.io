/* BLUE CASH fix24d (24/12, sobre a fix24b) — carregar DEPOIS de fix24b.js.
   - Foguinho das 5 fichas padrão: posição/tamanho individuais medidos na arte
     (Hello na 1ª bolinha, maior e mais baixo; Kaneki pra direita e maior;
     Kuromi GIF pra direita alinhado no centro; Hollow desce um pouco;
     Kuromi Dark desce e aumenta). Asset original fogo-ponto-crop, 2 cores.
   - Chama ao redor animada de verdade: assets/fx/chama-externa-<cor>.webp
     (animado, cor do tema) rodeando 100% do card, atrás da arte.
   - Comprar = cai na conta (bc_owned + bc_conta_itens + equipar) e registra
     log (bc_money_logs_local + fila bc_logs_pendentes; tenta a RPC
     bc_loja_comprar do Supabase, que grava money_logs p/ #logs-dinheiro-site).
   - Limitadas GIF (Hello/Kaneki/Kuromi): estoque 3 de 3, com selo no card.
   - Banners premium limitados SÓ Hello Kitty Pink, Kuromi Chaos e Sae
     Maestro; o resto é RARA, ordenado limitada > rara e preço acompanhando.
   - Entradas SÓ Hello Kitty Dark, Glitch Fatal, Raio Elétrico, Supernova
     Dourada e Tempestade Violeta; efeito por cima das infos, velocidade
     normal (animação nativa), curto: aparece, some e só volta depois.
     As outras entradas saem da loja e ficam em bc_desativados_app (app).
   - Especialidade no testar com aura própria (cor/degradê dela, não da ficha).
   - Redes com selo ATUALIZADO; Diário Blue e Blue Apostas com selo EM BREVE.
   - Preview da ficha dinâmico ANTES de testar (card e modal): foto, nome,
     idade, função, especialidade, BC e foguinhos pelos atributos reais do
     jogador (players_public/players_age; sem login, exemplo). */
(function(){'use strict';
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function lsGet(k,d){try{var v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function meObj(){try{return (typeof me!=='undefined'&&me)?me:null}catch(e){return null}}
var cat=window.BC_LOJA4_CAT||{};

/* ================= catálogo ================= */
function findIn(c,id){for(var m in c)for(var k in c[m]){var f=(c[m][k]||[]).filter(function(x){return x.id===id})[0];if(f)return{it:f,mode:m,cat:k}}return null}
function findItem(id){return findIn(cat,id)}
var desativados=lsGet('bc_desativados_app',[]);
function desativar(it,motivo){
 if(!desativados.some(function(x){return x.id===it.id}))
  desativados.push({id:it.id,nome:it.n,preco:it.p,descricao:it.d,img:it.img,ativo:false,motivo:motivo||'fix24d'});
}
/* fichas padrão: limitadas GIF com estoque 3/3 */
var ESTOQUE_GIF={'f-hello':3,'f-kaneki':3,'f-kuromi-gif':3};
function ownedIds(){return lsGet('bc_owned',[])}
function restam(it){
 if(!it||ESTOQUE_GIF[it.id]==null)return null;
 var compradas=lsGet('bc_conta_itens',[]).filter(function(x){return x.id===it.id}).length;
 if(!compradas&&ownedIds().indexOf(it.id)>=0)compradas=1;
 return Math.max(0,ESTOQUE_GIF[it.id]-compradas);
}
if(cat.premium&&cat.premium.ficha&&!cat.premium.ficha.some(function(x){return x.id==='f-uruma-v5'}))cat.premium.ficha.push({id:'f-uruma-v5',n:'Ficha Uruma Shun Vingança em Tinta',p:'R$ 39,90',r:'limitada',gif:1,img:'assets/ficha-uruma-v5-limpa.jpg',d:'Uruma Shun em tinta, vermelho e branco, com a sua foto e os seus atributos.'});
if(cat.premium&&cat.premium.ficha)cat.premium.ficha.forEach(function(it){
 if(ESTOQUE_GIF[it.id]!=null){it.r='limitada';it.gif=1;it.estoqueTotal=ESTOQUE_GIF[it.id]}
});
/* banners: limitados só os 3; resto rara; hierarquia na ordem e no preço */
var BANNER_LIMITADOS=['hello-kitty-pink','kuromi-chaos','sae-maestro'];
function patchBanners(list){
 (list||[]).forEach(function(it){
  var chave=norm(it.id+' '+it.n+' '+(it.img||''));
  var lim=BANNER_LIMITADOS.some(function(k){return chave.indexOf(k)>=0});
  if(lim){it.r='limitada';it.p='R$ 9,90';if(/hello|kuromi/.test(chave))it.gif=1;else delete it.gif}
  else if(it.r==='limitada'){it.r='rara';if(it.p==='R$ 9,90')it.p='R$ 8,90'}
 });
 var ordem={limitada:0,rara:1};
 (list||[]).sort(function(a,b){
  var d=(ordem[a.r]==null?2:ordem[a.r])-(ordem[b.r]==null?2:ordem[b.r]);if(d)return d;
  var pa=parseFloat(String(a.p).replace(/[^\d,]/g,'').replace(',','.'))||0;
  var pb=parseFloat(String(b.p).replace(/[^\d,]/g,'').replace(',','.'))||0;
  if(pb!==pa)return pb-pa;
  return BANNER_LIMITADOS.findIndex(function(k){return norm(a.id+a.n).indexOf(k)>=0})
       - BANNER_LIMITADOS.findIndex(function(k){return norm(b.id+b.n).indexOf(k)>=0});
 });
 return list;
}
if(cat.premium)cat.premium.banner=patchBanners((cat.premium.banner||[]).filter(function(it){return !/onda[12]\//.test(it.img||'')}));
/* entradas: só as 5 (premium e pontos); resto desativado p/ o app */
var ENTRADAS_OK=['entrada-v2-hello-kitty-dark','entrada-v2-glitch-fatal','entrada-v2-raio-eletrico','entrada-v2-supernova-dourada','entrada-v2-tempestade-violeta'];
['premium','pontos'].forEach(function(mode){
 if(!cat[mode]||!cat[mode].entrada)return;
 var keep=[];
 cat[mode].entrada.forEach(function(it){
  if(mode==='premium'&&ENTRADAS_OK.indexOf(it.id)>=0)keep.push(it);
  else desativar(it,'entrada fora da lista fix24d');
 });
 keep.sort(function(a,b){return ENTRADAS_OK.indexOf(a.id)-ENTRADAS_OK.indexOf(b.id)});
 cat[mode].entrada=keep;
});
/* mesmo recorte no catálogo GFX embutido (outras visões não mostram o resto) */
if(window.BC_GFX_CATALOG&&window.BC_GFX_CATALOG.premium){
 patchBanners(window.BC_GFX_CATALOG.premium.banner);
 window.BC_GFX_CATALOG.premium.entrada=(window.BC_GFX_CATALOG.premium.entrada||[])
  .filter(function(it){return ENTRADAS_OK.indexOf(it.id)>=0});
 if(window.BC_GFX_CATALOG.pontos)window.BC_GFX_CATALOG.pontos.entrada=[];
}
/* pontos banner: a fix24b queria manter 3, mas os ids pb-* não batem com
   os banner-pontos-* do merge e a categoria zerava; restaura os 3 mantidos */
if(cat.pontos&&!(cat.pontos.banner||[]).length){
 cat.pontos.banner=[
  {id:'pb-arena',n:'Banner Arena Azul',p:'1.200 PTS',r:'rara',img:'banners/perfil/banner-arena-azul-pontos.webp',d:'Azul de arena no topo do perfil, clima de confronto.'},
  {id:'pb-chama',n:'Banner Chama Roxa',p:'2.000 PTS',r:'epica',img:'banners/perfil/banner-chama-roxa-pontos.webp',d:'Roxo intenso no topo do perfil, presença que não passa batido.'},
  {id:'pb-arena-s1',n:'Banner Arena S1',p:'3.000 PTS',r:'lendaria',img:'banners/perfil/banner-arena-s1.webp',d:'Arena da Temporada 1 no seu perfil, marco de quem estava desde o início.'}];
}
lsSet('bc_desativados_app',desativados);
/* especialidades: toda uma tem 2ª cor p/ aura própria */
var ESP_COL2={'Monstro':'#FF8A1F','Relâmpago':'#FF8A1F','Fantasma':'#38E1FF','Caçador':'#38E1FF',
 'Muralha':'#1FAE6B','Headshot':'#B26BFF','Rushador':'#FF2E9E','EASY GAME':'#38E1FF','Predador':'#FF8A1F',
 'IMPERADOR':'#FF2D55','Lenda Viva':'#FF8A1F','2QN':'#FF8A1F','EGO SUPREMO':'#38E1FF','XITADO':'#B26BFF',
 'XIT PURO':'#FF3B6B','BLATANDO TUDO':'#38E1FF','A Origem':'#B26BFF','Cristal Real':'#38E1FF'};
['premium','pontos'].forEach(function(mode){
 ((cat[mode]||{}).especialidade||[]).forEach(function(it){
  if(!it.col2)it.col2=ESP_COL2[it.n]||it.col||'#38E1FF';
 });
});
function espPorNome(n){
 var f=null;['premium','pontos'].forEach(function(m){
  ((cat[m]||{}).especialidade||[]).forEach(function(x){
   if(norm(x.n)===norm(n))f=x;});
 });return f;
}
window.BC_LOJA_COUNTS={};['premium','pontos'].forEach(function(m){
 if(!cat[m])return;window.BC_LOJA_COUNTS[m]={};
 Object.keys(cat[m]).forEach(function(c){window.BC_LOJA_COUNTS[m][c]=(cat[m][c]||[]).length});
});

/* ================= dados do jogador (preview dinâmico) ================= */
var player=null,playerPromise=null;
function playerFallback(){
 var m=meObj(),esp='';try{esp=localStorage.getItem('bc_especialidade_equip')||''}catch(e){}
 var attrs=[1,1,1,1,1],keys=['velocidade','sensi','movimentacao','posicionamento','defesa'];
 var s=lsGet('bc_attr_points',null);
 if(s)keys.forEach(function(k,i){if(s[k]!=null)attrs[i]=Math.max(1,Math.min(5,+s[k]||1))});
 return{nome:(m&&(m.display_name||m.nick))||'SEU NOME',
  foto:(m&&(m.avatar_url||m.photo_url))||'',
  bc:(m&&m.bc_number!=null)?String(m.bc_number).padStart(3,'0'):'000',
  idade:(m&&m.age)||'—',funcao:(m&&m.status)||'BLUE CASH',
  esp:esp||(m&&m.function)||'MONSTRO',attrs:attrs,exemplo:!m};
}
function loadPlayer(){
 if(playerPromise)return playerPromise;
 playerPromise=(async function(){
  var base=playerFallback(),m=meObj();
  try{
   if(m&&m.bc_number!=null&&typeof api==='function'){
    var r=await api('/rest/v1/players_public?select=*&bc_number=eq.'+m.bc_number);
    var p=r&&r.ok&&Array.isArray(r.d)?r.d[0]:null;
    if(p){
     base.nome=p.nick||base.nome;base.foto=p.photo_url||base.foto;
     base.funcao=p.status||base.funcao;
     if(!localStorage.getItem('bc_especialidade_equip'))base.esp=p.function||base.esp;
     base.attrs=[p.speed,p.sensi,p.movement,p.positioning,p.defense]
      .map(function(v){return Math.max(1,Math.min(5,+v||1))});
     base.exemplo=false;
     var ra=await api('/rest/v1/players_age?select=bc_number,age&bc_number=eq.'+m.bc_number);
     if(ra&&ra.ok&&Array.isArray(ra.d)&&ra.d[0]&&ra.d[0].age)base.idade=ra.d[0].age;
    }
   }
  }catch(e){}
  player=base;window.BC_F24D_PLAYER=base;run();
  return base;
 })();
 return playerPromise;
}
function getPlayer(){return player||playerFallback()}

/* ================= layouts das fichas (medidos na arte) ================= */
/* foto/nome/idade/funcao:[x,y] esp:[cx,cy,largura] num:[x,y] dx/dy: centros
   das bolinhas; fogoW: largura do foguinho; fogoY: translateY (menos = mais
   pra baixo); chama: cor da chama externa animada. */
var LAYOUTS={
 hello:{foto:[57.6,6.1,37.5,40.0],nome:[19.9,33.2],idade:[19.9,39.7],funcao:[22.8,45.4],
  esp:[29.5,53.6,44.7],num:[69.5,55.2],numSize:8.2,dx:[40.2,49.9,59.6,69.3,79.0],dy:[64.6,71.0,77.4,83.7,90.1],
  fogoW:3.9,fogoY:-70,chama:'rosa',
  filtro:'hue-rotate(305deg) saturate(1.9) brightness(1.15) drop-shadow(0 0 3px #fff) drop-shadow(0 0 6px #FF5FA2)'},
 kaneki:{foto:[55.3,6.7,39.5,41.0],nome:[17.1,33.2],idade:[17.1,39.7],funcao:[19.1,45.4],
  esp:[28.5,53.6,44.7],num:[68.8,55.2],numSize:8.2,dx:[41.5,50.8,60.1,69.4,78.7],dy:[64.8,71.3,77.8,84.3,90.8],
  fogoW:3.8,fogoY:-78,chama:'branco',
  filtro:'grayscale(.85) brightness(2.1) contrast(1.25) drop-shadow(0 0 3px #FF2D2D) drop-shadow(0 0 7px rgba(255,45,45,.9))'},
 kuromi:{foto:[57.6,6.1,37.5,40.0],nome:[19.9,33.2],idade:[19.9,39.7],funcao:[22.8,45.4],
  esp:[29.5,53.6,44.7],num:[69.5,55.2],numSize:8.2,dx:[40.2,49.9,59.6,69.3,79.0],dy:[64.6,71.0,77.4,83.7,90.1],
  fogoW:3.4,fogoY:-80,chama:'roxo',
  filtro:'hue-rotate(275deg) saturate(1.9) brightness(1.1) drop-shadow(0 0 3px #FF8AC6) drop-shadow(0 0 7px #8B5CFF)'},
 hollow:{foto:[57.6,9.9,39.4,41.1],nome:[18.5,29.0],idade:[18.5,35.5],funcao:[20.9,41.9],
  esp:[27.9,55.0,44.7],num:[73.8,56.9],dx:[39.9,49.3,58.6,67.9,77.3],dy:[65.7,71.5,77.4,83.2,89.2],
  fogoW:3.3,fogoY:-76,chama:'preto',
  filtro:'grayscale(1) brightness(.3) contrast(1.5) drop-shadow(0 0 4px #fff) drop-shadow(0 0 8px rgba(255,255,255,.95)) drop-shadow(0 0 12px rgba(140,120,255,.85))'},
 'kuromi-dark':{foto:[58.9,12.9,34.6,35.7],nome:[18.5,30.3],idade:[18.5,36.8],funcao:[22.0,43.1],
  esp:[28.3,54.2,44.7],num:[70.5,57.8],numSize:8.2,dx:[38.8,47.6,56.7,66.0,75.2],dy:[66.6,72.6,78.3,84.0,90.0],
  fogoW:3.9,fogoY:-70,chama:'roxo',
  filtro:'hue-rotate(245deg) saturate(1.6) brightness(.75) drop-shadow(0 0 3px #000) drop-shadow(0 0 7px #8B5CFF)'},
 uruma:{foto:[3.9,3.9,28.3,28.3],nome:[24.4,53.2],idade:[24.4,60.1],funcao:[24.5,65.9],esp:[31.7,74.6,55.1],num:[79.2,74.9],numSize:5.2,dx:[47.8,56.9,66.0,75.1,84.3],dy:[82.2,86.0,89.8,93.6,97.4],fogoW:5.0,fogoY:-84,chama:'branco',filtro:'hue-rotate(330deg) saturate(1.8) brightness(1.05) drop-shadow(0 0 3px #fff) drop-shadow(0 0 7px #FF2D55)'},
 padrao:{foto:[55.3,6.7,39.5,41.0],nome:[17.1,25.8],idade:[17.1,32.3],funcao:[19.1,38.9],
  esp:[28.5,51.4,44.7],num:[70.0,55.6],dx:[38.2,47.6,57.0,66.6,76.2],dy:[65.0,71.8,78.5,85.3,92.1],
  fogoW:3.3,fogoY:-80,chama:'azul',
  filtro:'hue-rotate(195deg) saturate(1.6) drop-shadow(0 0 3px #fff) drop-shadow(0 0 6px #2E7BFF)'}
};
function fichaKey(host,img){
 var src=(img&&img.getAttribute('src')||'').split('?')[0];
 var card=host.closest('.bc-l4-card');var nome=card?(card.querySelector('.bc-l4-name')||{}).textContent||'':'';
 var modalBox=host.closest('#modc');var titulo=modalBox?(modalBox.querySelector('h2')||{}).textContent||'':'';
 var chave=norm(src+' '+nome+' '+titulo);
 if(/kuromi dark|ficha-template-kuromi/.test(chave))return'kuromi-dark';
 if(/uruma/.test(chave))return'uruma';
 if(/hello/.test(chave))return'hello';
 if(/kaneki/.test(chave))return'kaneki';
 if(/kuromi/.test(chave))return'kuromi';
 if(/hollow|hallow/.test(chave))return'hollow';
 if(/ficha-template\.webp/.test(src))return'padrao';
 return null;
}

/* ================= CSS ================= */
var css=document.createElement('style');css.id='bc-fix24d-css';
css.textContent=[
 '.bc-l4-media,.bc-l4-testwrap{container-type:inline-size}',
 /* chama animada ao redor: sem border-image estático, webp animado da cor */
 '.bc-f24d-chama-wrap{position:absolute;inset:-7%;z-index:0;pointer-events:none;overflow:visible}',
 '.bc-f24d-chama-wrap img{width:100%;height:100%;object-fit:fill;display:block;mix-blend-mode:screen;opacity:.96}',
 '.bc-f24d-chama-preto img{filter:drop-shadow(0 0 6px rgba(255,255,255,.85)) drop-shadow(0 0 14px rgba(140,120,255,.8))}',
 '.bc-f24d-chama-kuromi-dark img{filter:brightness(.82) drop-shadow(0 0 8px rgba(255,92,168,.65))}',
 '.bc-l4-media.bc-f24d-has-chama,.bc-l4-testwrap.bc-f24d-has-chama{overflow:visible!important}',
 '.bc-l4-media.bc-f24d-has-chama{margin:22px 16px 26px}',
 '.bc-l4-testwrap.bc-f24d-has-chama{margin:22px auto 26px;max-width:min(480px,86%)}',
 '#modc{overflow-x:clip}',
 '.bc-l4-media.bc-f24d-has-chama>img.main,.bc-l4-testwrap.bc-f24d-has-chama>img.base{position:relative;z-index:1;border-radius:14px}',
 /* infos dinâmicas + foguinho */
 '.bc-f24d-info{position:absolute;z-index:5;pointer-events:none;color:#fff;font-family:Rajdhani,"Segoe UI",sans-serif;font-weight:700;line-height:1;white-space:nowrap;text-shadow:0 1px 3px rgba(0,0,0,.9);transform:translateY(-50%)}',
 '.bc-f24d-esp{position:absolute;z-index:5;pointer-events:none;display:flex;align-items:center;justify-content:center;text-align:center;transform:translateY(-50%);font-family:Archivo,Rajdhani,sans-serif;font-weight:900;letter-spacing:.03em;line-height:1.02;white-space:nowrap}',
 '.bc-f24d-esp-aura{position:absolute;z-index:4;pointer-events:none;transform:translateY(-50%);border-radius:999px;filter:blur(6px);animation:bcF24dAura 2.2s ease-in-out infinite alternate}',
 '@keyframes bcF24dAura{from{opacity:.55;transform:translateY(-50%) scale(.96)}to{opacity:.95;transform:translateY(-50%) scale(1.05)}}',
 '@keyframes bcF24dAuraCanvas{from{box-shadow:0 0 0 2px var(--f24d-aura,#38E1FF),0 0 26px var(--f24d-aura,#38E1FF),0 0 56px var(--f24d-aura2,#B26BFF)}to{box-shadow:0 0 0 2px var(--f24d-aura,#38E1FF),0 0 46px var(--f24d-aura,#38E1FF),0 0 96px var(--f24d-aura2,#B26BFF)}}',
 '.bc-f24d-flames{position:absolute;inset:0;z-index:6;pointer-events:none}',
 '.bc-f24d-fogo{position:absolute;pointer-events:none}',
 /* entrada por cima das infos, selo e marca acima dela */
 '.bc-l4-media img.entrada-gif,.bc-l4-testwrap img.ov{z-index:8!important;transition:opacity .35s ease}',
 '.bc-l4-media .bc-l4-seal{z-index:9!important}',
 '.bc-l4-testwrap .bc-l4-wm{z-index:10!important}',
 '.bc-f24d-entrada-off{opacity:0!important}',
 /* estoque limitada + hierarquia banner */
 '.bc-f24d-stock{position:absolute;right:10px;top:46px;z-index:9;padding:5px 10px;border-radius:999px;font:900 10.5px var(--font-mono,monospace);letter-spacing:.08em;color:#1a1000;background:linear-gradient(90deg,#FFC21A,#FFE08A 55%,#FFC21A);border:1px solid rgba(255,255,255,.6);box-shadow:0 4px 16px rgba(0,0,0,.45)}',
 '.bc-f24d-limitada{box-shadow:0 0 0 2px rgba(255,194,26,.75),0 0 34px rgba(255,194,26,.4),0 18px 44px rgba(0,0,0,.5)!important}',
 /* selos menu */
 '.bc-f24d-badge{display:inline-block;margin-left:8px;padding:2px 8px;border-radius:99px;font:900 9.5px var(--font-mono,monospace);letter-spacing:.09em;vertical-align:middle;white-space:nowrap}',
 '.bc-f24d-badge-atualizado{color:#04160b;background:linear-gradient(90deg,#39E58C,#8FE3B0)}',
 '.bc-f24d-badge-breve{color:#1a1205;background:linear-gradient(90deg,#FFC21A,#FF8A1F)}',
 '@media(max-width:680px){.bc-l4-media.bc-f24d-has-chama{margin:14px 8px 16px}.bc-f24d-stock{font-size:9px;padding:4px 7px;white-space:nowrap;top:42px}}',
 '@media(prefers-reduced-motion:reduce){.bc-f24d-esp-aura{animation:none}}'
].join('\n');document.head.appendChild(css);

/* ================= preview dinâmico + foguinho + chama ================= */
function espCores(nomeEsp){
 var it=espPorNome(nomeEsp);
 return{col:(it&&it.col)||'#38E1FF',col2:(it&&it.col2)||(it&&it.col)||'#B26BFF'};
}
function decorate(host){
 if(!host||host.classList.contains('banner'))return;
 if(host.querySelector('.bc-l4-framebox'))return; /* moldura: sem ficha */
 if(host.classList.contains('bc-l4-media')&&host.querySelector('.bc-l4-espbox'))return; /* card esp */
 var img=host.querySelector('img.main,img.base');
 if(!img)return;
 var key=fichaKey(host,img);if(!key)return;
 var L=LAYOUTS[key],u=getPlayer();
 /* especialidade testada manda no nome/aura da caixa */
 var espNome=u.esp,modalBox=host.closest('#modc');
 if(host.hasAttribute('data-n23esp')&&modalBox){
  var h2=modalBox.querySelector('h2');if(h2&&h2.textContent.trim())espNome=h2.textContent.trim();
 }
 var sig=key+'|'+u.nome+'|'+u.idade+'|'+u.funcao+'|'+espNome+'|'+u.bc+'|'+u.attrs.join(',')+'|'+u.foto;
 if(host.dataset.f24dSig===sig&&host.querySelector('.bc-f24d-flames')){
  /* camadas antigas podem decorar depois: tira duplicado e reposiciona a foto */
  host.querySelectorAll('.bc-fx23-outer,.bc-n23-outer,.bc-n23-flames,.bc-fx23-ov,.bc-fx23-esp,.bc-n23-esp-nome')
   .forEach(function(n){n.remove()});
  var ft=host.querySelector('.bc-l4-foto');
  if(ft)ft.style.cssText='position:absolute;z-index:3;object-fit:cover;border-radius:4%;left:'+L.foto[0]+'%;top:'+L.foto[1]+'%;width:'+L.foto[2]+'%;height:'+L.foto[3]+'%';
  return;
 }
 host.dataset.f24dSig=sig;host.dataset.f24dFicha=key;
 /* chama animada ao redor (substitui o outer estático antigo) */
 host.querySelectorAll('.bc-fx23-outer,.bc-n23-outer').forEach(function(n){n.remove()});
 var chama=host.querySelector('.bc-f24d-chama-wrap');
 if(!chama){
  chama=document.createElement('div');
  chama.className='bc-f24d-chama-wrap bc-f24d-chama-'+L.chama+(key==='kuromi-dark'?' bc-f24d-chama-kuromi-dark':'');
  chama.setAttribute('aria-hidden','true');
  chama.innerHTML='<img src="assets/fx/chama-externa-'+L.chama+'.webp" alt="" draggable="false">';
  host.insertBefore(chama,host.firstChild);
 }
 host.classList.add('bc-f24d-has-chama');
 /* foto do jogador na janela da ficha */
 var foto=host.querySelector('.bc-l4-foto');
 if(u.foto&&!foto){
  foto=document.createElement('img');foto.className='bc-l4-foto';foto.alt='Sua foto';foto.loading='lazy';
  host.appendChild(foto);
 }
 if(foto){
  if(u.foto&&foto.getAttribute('src')!==u.foto)foto.src=u.foto;
  foto.style.cssText='position:absolute;z-index:3;object-fit:cover;border-radius:4%;left:'+L.foto[0]+'%;top:'+L.foto[1]+'%;width:'+L.foto[2]+'%;height:'+L.foto[3]+'%';
 }
 /* infos: remove as antigas (bc-fichas) e põe as dinâmicas */
 host.querySelectorAll('.bc-fx23-ov,.bc-fx23-esp,.bc-n23-esp-nome,.bc-f24d-info,.bc-f24d-esp,.bc-f24d-esp-aura').forEach(function(n){n.remove()});
 var espBox=host.querySelector('.bc-l4-espbox');if(espBox)espBox.style.display='none';
 var cores=espCores(espNome);
 function ov(txt,pos,size,extra){
  return '<div class="bc-f24d-info" style="left:'+pos[0]+'%;top:'+pos[1]+'%;font-size:'+size+'cqw;'+(extra||'')+'">'+esc(txt)+'</div>';
 }
 var w=L.esp[2],fs=Math.min(4.4,((w-9)*0.92)/(Math.max(6,espNome.length)*0.68));
 var h=ov(u.nome,L.nome,3.6)+ov(u.idade,L.idade,3.6)+ov(u.funcao,L.funcao,3.4)
  +ov(u.bc,L.num,L.numSize||5.2,'font-weight:900')
  +'<div class="bc-f24d-esp-aura" aria-hidden="true" style="left:'+(L.esp[0]-w/2)+'%;top:'+L.esp[1]+'%;width:'+w+'%;height:9%;background:radial-gradient(ellipse at center,'+cores.col+'cc 0%,'+cores.col2+'66 45%,transparent 72%)"></div>'
  +'<div class="bc-f24d-esp" style="left:'+(L.esp[0]-w/2)+'%;top:'+L.esp[1]+'%;width:'+w+'%;font-size:'+fs+'cqw;color:'+cores.col+';background:rgba(3,4,12,.88);border-radius:2.2cqw;padding:1.6cqw 0;text-shadow:0 0 1.8cqw '+cores.col+',0 0 4cqw '+cores.col2+'">'+esc(String(espNome).toUpperCase())+'</div>';
 host.insertAdjacentHTML('beforeend',h);
 /* foguinhos pelos atributos reais, posição individual da ficha */
 host.querySelectorAll('.bc-n23-flames,.bc-f24d-flames').forEach(function(n){n.remove()});
 var fh='<div class="bc-f24d-flames" aria-hidden="true">';
 for(var ri=0;ri<5;ri++)for(var i=0;i<u.attrs[ri];i++)
  fh+='<img class="bc-f24d-fogo" src="assets/fx/fogo-ponto-crop.webp" alt="" draggable="false" style="left:'+L.dx[i]+'%;top:'+L.dy[ri]+'%;width:'+L.fogoW+'%;transform:translate(-50%,'+L.fogoY+'%);filter:'+L.filtro+'">';
 host.insertAdjacentHTML('beforeend',fh+'</div>');
}
/* aura própria também no contorno do testar especialidade */
function auraTestar(){
 document.querySelectorAll('[data-n23esp]').forEach(function(host){
  var modalBox=host.closest('#modc');if(!modalBox)return;
  var h2=modalBox.querySelector('h2');if(!h2)return;
  var cores=espCores(h2.textContent.trim());
  host.style.boxShadow='0 0 0 2px '+cores.col+',0 0 34px '+cores.col+',0 0 70px '+cores.col2;
 });
 /* fluxo real da aba Especialidade: ficha em canvas (#bc-esp-test-ficha) */
 document.querySelectorAll('#bc-esp-test-ficha,#bc-esp-eq-ficha').forEach(function(host){
  var modalBox=host.closest('#modc');if(!modalBox)return;
  var h2=modalBox.querySelector('h2');if(!h2)return;
  var nomeEsp=h2.textContent.trim(),cores=espCores(nomeEsp);
  var real=(window.BC_ESPECIALIDADES||[]).filter(function(x){return norm(x.name)===norm(nomeEsp)})[0];
  if(real&&real.col)cores.col=real.col;
  if(host.dataset.f24dAura===nomeEsp)return;host.dataset.f24dAura=nomeEsp;
  host.style.position='relative';host.style.borderRadius='16px';
  host.style.background='radial-gradient(ellipse at 50% 62%,'+cores.col+'55 0%,'+cores.col2+'2e 42%,transparent 72%)';
  host.style.boxShadow='0 0 0 2px '+cores.col+',0 0 38px '+cores.col+',0 0 84px '+cores.col2;
  host.style.animation='bcF24dAuraCanvas 2.2s ease-in-out infinite alternate';
  host.style.setProperty('--f24d-aura',cores.col);
  host.style.setProperty('--f24d-aura2',cores.col2);
 });
}

/* ================= entradas: por cima, normal, curta ================= */
var ENTRADA_MS=1600,ENTRADA_PAUSA=2800;
function entradaCycle(img){
 if(!img||img.dataset.f24dCycle)return;
 img.dataset.f24dCycle='1';
 var src=(img.getAttribute('src')||img.dataset.src||'').split('?')[0];
 if(!src)return;
 function play(){
  if(!document.contains(img)){img.dataset.f24dCycle='';return}
  img.classList.remove('bc-f24d-entrada-off','f24-fade');
  img.src=src+'?r='+Date.now();
  setTimeout(function(){
   if(!document.contains(img))return;
   img.classList.add('bc-f24d-entrada-off');
   setTimeout(play,ENTRADA_PAUSA);
  },ENTRADA_MS);
 }
 /* card: só roda perto da tela; modal: roda já */
 if(img.classList.contains('entrada-gif')&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){
   if(es[0].isIntersecting){io.disconnect();play()}
  },{rootMargin:'300px'});io.observe(img);
 }else play();
}
function entradas(){
 document.querySelectorAll('.bc-l4-media img.entrada-gif').forEach(entradaCycle);
 document.querySelectorAll('[data-f24-entrada] img.ov').forEach(function(ov){
  /* o play() da loja-fix24c troca o src no replay: rearma o fade curto */
  if(ov.dataset.f24dOv)return;ov.dataset.f24dOv='1';
  var timer=null;
  function arm(){
   clearTimeout(timer);ov.classList.remove('bc-f24d-entrada-off');
   timer=setTimeout(function(){ov.classList.add('bc-f24d-entrada-off')},ENTRADA_MS);
  }
  new MutationObserver(function(muts){
   if(muts.some(function(m){return m.attributeName==='src'}))arm();
  }).observe(ov,{attributes:true,attributeFilter:['src']});
  arm();
 });
}

/* ================= estoque + hierarquia no card ================= */
function cardsLoja(){
 document.querySelectorAll('.bc-l4-card').forEach(function(card){
  var btn=card.querySelector('[data-l4buy],[data-l4test]');
  var id=btn&&(btn.dataset.l4buy||btn.dataset.l4test);if(!id)return;
  var f=findItem(id);if(!f)return;
  if(f.cat==='banner'&&f.it.r==='limitada')card.classList.add('bc-f24d-limitada');
  var r=restam(f.it),media=card.querySelector('.bc-l4-media');
  if(r==null||!media)return;
  var pill=media.querySelector('.bc-f24d-stock');
  if(!pill){pill=document.createElement('span');pill.className='bc-f24d-stock';media.appendChild(pill)}
  var txt=r>0?('RESTAM '+r+' DE '+ESTOQUE_GIF[f.it.id]):'ESGOTADA';
  if(pill.textContent!==txt)pill.textContent=txt;
 });
}

/* ================= selos: Redes / Diário / Blue Apostas ================= */
function selo(el,texto,cls){
 if(!el||el.querySelector('.bc-f24d-badge'))return;
 var s=document.createElement('span');s.className='bc-f24d-badge '+cls;s.textContent=texto;
 el.appendChild(s);
}
function selos(){
 document.querySelectorAll('.bc-nav-item[data-go="socials"],.mrow[data-go="socials"]')
  .forEach(function(el){selo(el,'ATUALIZADO','bc-f24d-badge-atualizado')});
 document.querySelectorAll('.bc-nav-item[data-go="ligas"],.mrow[data-go="ligas"],.bc-nav-item[data-go="apostas"],.mrow[data-go="apostas"]')
  .forEach(function(el){selo(el,'EM BREVE','bc-f24d-badge-breve')});
 /* página: EM PRODUÇÃO (fix24b) vira EM BREVE */
 document.querySelectorAll('.bc-prod-badge').forEach(function(b){
  if(b.textContent!=='EM BREVE')b.textContent='EM BREVE';
  b.classList.add('bc-f24d-badge-breve');
 });
 document.querySelectorAll('.bc-prod-banner').forEach(function(d){
  if(d.dataset.f24d)return;d.dataset.f24d='1';
  d.innerHTML='<b>EM BREVE. </b> Estamos montando tudo com calma pra abrir do jeito certo. Por enquanto dá pra conhecer as regras e os termos — a abertura oficial vai ser anunciada no Discord da BLUE CASH.';
 });
 /* banner da página de Redes */
 document.querySelectorAll('.bc-banner[data-page="socials"] .bc-kicker').forEach(function(k){
  if(k.parentNode&&!k.parentNode.querySelector('.bc-f24d-badge'))
   selo(k.parentNode,'ATUALIZADO','bc-f24d-badge-atualizado');
 });
}

/* ================= comprar: conta + log ================= */
function precoCents(p){
 var m=String(p||'').match(/R\$\s*([\d.]+),(\d{2})/);
 return m?parseInt(m[1].replace(/\./g,''),10)*100+parseInt(m[2],10):null;
}
function precoPontos(p){
 var m=String(p||'').match(/([\d.]+)\s*PTS/i);
 return m?parseInt(m[1].replace(/\./g,''),10):null;
}
function equipar(f){
 try{
  if(f.cat==='ficha'){localStorage.setItem('bc_ficha_equip',f.it.id);localStorage.setItem('bc_ficha_equip_img',f.it.img||'')}
  if(f.cat==='banner'){
   var mine=lsGet('bc_my_banners',[]);if(mine.indexOf(f.it.id)<0)mine.push(f.it.id);
   lsSet('bc_my_banners',mine);localStorage.setItem('bc_banner_equip_img',f.it.img||'');
  }
  if(f.cat==='entrada')localStorage.setItem('bc_entrada_equip',f.it.id);
  if(f.cat==='moldura'){localStorage.setItem('bc_moldura_equip',f.it.id);localStorage.setItem('bc_moldura_equip_img',f.it.img||'')}
  if(f.cat==='especialidade'){localStorage.setItem('bc_especialidade_equip',f.it.n);if(player)player.esp=f.it.n}
 }catch(e){}
}
function registrarLog(f){
 var m=meObj(),u=getPlayer();
 var log={id:'loja-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),
  tipo:f.mode==='pontos'?'resgate_loja':'compra_loja',
  bc_number:(m&&m.bc_number!=null)?m.bc_number:null,usuario:u.nome,
  item_id:f.it.id,item_nome:f.it.n,categoria:f.cat,modo:f.mode,
  valor:f.it.p,valor_cents:precoCents(f.it.p),pontos:precoPontos(f.it.p),
  quando:new Date().toISOString(),origem:'site',sincronizado:false};
 var logs=lsGet('bc_money_logs_local',[]);logs.push(log);
 lsSet('bc_money_logs_local',logs.slice(-200));
 var pend=lsGet('bc_logs_pendentes',[]);pend.push(log);lsSet('bc_logs_pendentes',pend.slice(-200));
 /* servidor: RPC grava loja_compras + money_logs (bot posta em
    #logs-dinheiro-site). Sem a RPC aplicada, o log fica na fila local. */
 var preview=location.protocol==='file:'||localStorage.getItem('bc_mock_official')==='1';
 if(!preview&&m&&m.bc_number!=null&&typeof api==='function'){
  api('/rest/v1/rpc/bc_loja_comprar',{m:'POST',json:{p_item_id:f.it.id,p_categoria:f.cat,p_modo:f.mode}})
   .then(function(r){
    if(r&&r.ok){
     var p2=lsGet('bc_logs_pendentes',[]).filter(function(x){return x.id!==log.id});
     lsSet('bc_logs_pendentes',p2);
     var l2=lsGet('bc_money_logs_local',[]);l2.forEach(function(x){if(x.id===log.id)x.sincronizado=true});
     lsSet('bc_money_logs_local',l2);
    }
   }).catch(function(){});
 }
 return log;
}
/* especialidade (aba própria): confirmar compra / equipar grátis também
   cai na conta e registra log, sem bloquear o fluxo original */
window.addEventListener('click',function(e){
 var conf=e.target.closest&&e.target.closest('[data-bc-esp-confirm]');
 var eq=e.target.closest&&e.target.closest('[data-bc-esp-equip]');
 var btn=conf||eq;if(!btn||btn.dataset.f24dLog)return;
 var id=conf?conf.dataset.bcEspConfirm:eq.dataset.bcEspEquip;
 var esp=(window.BC_ESPECIALIDADES||[]).filter(function(x){return x.id===id})[0];
 if(!esp)return;
 var m=meObj();
 var official=localStorage.getItem('bc_mock_official')==='1'||(m&&m.bc_number!=null&&!m.banned);
 if(!official)return;
 if(lsGet('bc_conta_itens',[]).some(function(x){return x.id===esp.id}))return;
 btn.dataset.f24dLog='1';
 var precos={padrao:'GRÁTIS',comum:'R$ 4,90',rara:'R$ 7,90',epica:'R$ 9,90',lendaria:'R$ 14,90',mitica:'R$ 24,90'};
 var preco=esp.price||precos[esp.rar]||'GRÁTIS';
 var conta=lsGet('bc_conta_itens',[]);
 conta.push({id:esp.id,nome:esp.name,categoria:'especialidade',modo:'premium',preco:preco,quando:new Date().toISOString()});
 lsSet('bc_conta_itens',conta);
 registrarLog({it:{id:esp.id,n:esp.name,p:preco},cat:'especialidade',mode:'premium'});
 if(player&&(conf&&conf.dataset.bcEspEquipnow||eq))player.esp=esp.name;
},true);
window.addEventListener('click',function(e){
 var bb=e.target.closest&&e.target.closest('[data-l4buy]');if(!bb)return;
 var f=findItem(bb.dataset.l4buy);if(!f)return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 if(bb.dataset.f24dBusy)return;bb.dataset.f24dBusy='1';
 var m=meObj();
 var official=localStorage.getItem('bc_mock_official')==='1'||(m&&m.bc_number!=null&&!m.banned);
 if(!official){
  delete bb.dataset.f24dBusy;
  if(typeof modal==='function')modal('<div style="text-align:center"><span class="bc-kicker gold">SÓ JOGADOR OFICIAL</span><h2 style="margin:8px 0 6px">'+esc(f.it.n)+' é só pra jogador aprovado</h2><p class="so" style="margin:0 auto 14px;max-width:440px;line-height:1.6">Loja premium, loja de pontos e BLUE PASS são exclusivos de quem foi aprovado na Seleção Azul.</p><button type="button" class="bc-btn" onclick="closeM()">Fechar</button></div>');
  return;
 }
 if(ownedIds().indexOf(f.it.id)>=0){
  delete bb.dataset.f24dBusy;
  if(typeof toast==='function')toast(f.it.n+' já está na sua conta.');
  return;
 }
 var r=restam(f.it);
 if(r!=null&&r<=0){
  delete bb.dataset.f24dBusy;
  if(typeof modal==='function')modal('<div style="text-align:center"><span class="bc-kicker gold">LIMITADA ESGOTADA</span><h2 style="margin:8px 0 6px">'+esc(f.it.n)+' esgotou</h2><p class="so" style="margin:0 auto 14px;max-width:440px;line-height:1.6">Eram só '+ESTOQUE_GIF[f.it.id]+' unidades dessa ficha limitada em GIF.</p><button type="button" class="bc-btn" onclick="closeM()">Fechar</button></div>');
  return;
 }
 /* conta: posse + registro na conta + equipar */
 var o=ownedIds();o.push(f.it.id);lsSet('bc_owned',o);
 var conta=lsGet('bc_conta_itens',[]);
 conta.push({id:f.it.id,nome:f.it.n,categoria:f.cat,modo:f.mode,preco:f.it.p,quando:new Date().toISOString()});
 lsSet('bc_conta_itens',conta);
 equipar(f);
 registrarLog(f);
 if(typeof closeM==='function')closeM();
 if(typeof toast==='function')toast(f.it.n+' caiu direto na sua conta! Compra registrada no log.');
 if(typeof show==='function')show();
 run();
},true);

/* ================= run / observer ================= */
var t=null;
function run(){
 try{
  /* login pode terminar depois do script: recarrega os dados do jogador */
  var m=meObj();
  if(m&&m.bc_number!=null&&(!player||player.exemplo)){playerPromise=null;player=null;loadPlayer()}
  document.querySelectorAll('.bc-l4-media,.bc-l4-testwrap').forEach(decorate);
  auraTestar();entradas();cardsLoja();selos();
 }catch(e){}
}
new MutationObserver(function(){clearTimeout(t);t=setTimeout(run,80)})
 .observe(document.body,{childList:true,subtree:true});
loadPlayer();
run();setTimeout(run,500);setTimeout(run,1500);
window.BC_FIX24D={layouts:LAYOUTS,entradasOk:ENTRADAS_OK,bannerLimitados:BANNER_LIMITADOS,
 estoqueGif:ESTOQUE_GIF,restam:restam,player:getPlayer,run:run};
})();
