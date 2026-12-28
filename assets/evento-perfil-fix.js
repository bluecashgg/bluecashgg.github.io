/* 25/12 urgente: coleta evento grava no servidor (RPC) + kit aparece no perfil;
   banner custom nao-oficial nao exibe; perfil visual jogo conectado. */
(function(){'use strict';
var KITS={'ficha-natal-2026':{nome:'Natal — Noite Mágica',ficha:'assets/eventos/ficha-natal-animada.gif',banner:'assets/eventos/banner-natalino-noite-magica.webp',moldura:'assets/catalogo-gfx/molduras/moldura-natal-noite-magica.webp',ids:['ficha-natal-2026','banner-natalino-noite-magica','moldura-v2-natal-noite-magica'],bannerId:'banner-natalino-noite-magica',bannerNome:'Banner Natalino — Noite Mágica',molduraId:'moldura-v2-natal-noite-magica',molduraNome:'Moldura Natal Noite Mágica',inicio:'2026-12-25T00:00:00-03:00',fim:'2027-01-05T23:59:59-03:00'},
'ficha-ano-novo-2027':{nome:'Ano Novo — Réveillon 2027',ficha:'assets/eventos/ficha-ano-novo-animada.gif',banner:'assets/eventos/banner-ano-novo-reveillon.webp',moldura:'assets/eventos/moldura-reveillon-2027.webp',ids:['ficha-ano-novo-2027','banner-ano-novo-reveillon','moldura-reveillon-2027'],bannerId:'banner-ano-novo-reveillon',bannerNome:'Banner Ano Novo — Réveillon 2027',molduraId:'moldura-reveillon-2027',molduraNome:'Moldura Réveillon 2027',inicio:'2027-01-01T00:00:00-03:00',fim:'2027-01-05T23:59:59-03:00'}};
function owned(){try{return JSON.parse(localStorage.getItem('bc_owned')||'[]')}catch(e){return[]}}
function lsGet(k,d){try{var v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function own(ids){var o=owned();ids.forEach(function(id){if(o.indexOf(id)<0)o.push(id)});lsSet('bc_owned',o)}
function grantLocal(id){var kit=KITS[id];if(!kit)return;own(kit.ids);
 var c=lsGet('bc_nv_coletadas',{});if(!c[id]){c[id]=new Date().toISOString();lsSet('bc_nv_coletadas',c)}
 var mb=lsGet('bc_my_banners',[]);if(mb.indexOf(kit.bannerId)<0){mb.push(kit.bannerId);lsSet('bc_my_banners',mb)}}
function meObj(){try{return typeof me!=='undefined'&&me&&me.bc_number!=null?me:null}catch(e){return null}}
function serverFlag(id){try{return localStorage.getItem('bc_ev_server_'+id)==='1'}catch(e){return false}}
function setServerFlag(id){try{localStorage.setItem('bc_ev_server_'+id,'1')}catch(e){}}
/* Coleta de verdade: RPC no servidor concede a ficha (player_extras.fichas);
   banner+moldura caem na coleção local e no SQL novo também no servidor.
   BUG ANTIGO: o anti-burla do index desabilitava o botão no capture e este
   handler desistia (b.disabled) — a RPC nunca era chamada e nada caía no
   perfil. Agora valida por conta própria e não depende do disabled. */
function chamarRPC(id){
 if(typeof api!=='function')return Promise.resolve({ok:false,msg:'sem api'});
 return api('/rest/v1/rpc/coletar_ficha_evento',{m:'POST',json:{p_ficha:id}}).then(function(r){
  if(r&&r.ok)return{ok:true};
  var msg=(r&&r.d&&(r.d.message||r.d.hint))||'';
  if(/já coletou|ja coletou|duplicate|unique/i.test(msg))return{ok:true,ja:true};
  return{ok:false,msg:msg||('erro '+(r&&r.s))};
 }).catch(function(){return{ok:false,msg:'sem conexão'}});
}
function parabens(id){
 var kit=KITS[id];if(!kit||typeof modal!=='function')return;
 var conf='';for(var i=0;i<36;i++){conf+='<i style="left:'+(Math.random()*100)+'%;background:'+['#FFC21A','#38E1FF','#FF5FA2','#7CFFB2','#fff'][i%5]+';animation-delay:'+(Math.random()*.7)+'s;transform:rotate('+(Math.random()*360)+'deg)"></i>'}
 modal('<div class="bc-ev-parabens"><div class="bc-ev-confetti">'+conf+'</div>'
 +'<span class="bc-kicker gold">RECOMPENSA COLETADA</span>'
 +'<h2>Parabéns! Você coletou o kit '+kit.nome+'!</h2>'
 +'<p class="so">Ficha, banner e moldura já caíram no seu perfil. Equipe quando quiser, nas abas Minhas fichas, Meus banners e Entradas e Molduras.</p>'
 +'<div class="bc-ev-parabens-kit">'
 +'<figure><img src="'+kit.ficha+'" alt=""><figcaption>FICHA</figcaption></figure>'
 +'<figure><img src="'+kit.banner+'" alt=""><figcaption>BANNER</figcaption></figure>'
 +'<figure><img class="mold" src="'+kit.moldura+'" alt=""><figcaption>MOLDURA</figcaption></figure></div>'
 +'<div class="row" style="justify-content:center;flex-wrap:wrap">'
 +'<button type="button" class="bc-btn pri" data-ev-ver-perfil="1">Ver no meu perfil</button>'
 +'<button type="button" class="bc-btn" onclick="closeM()">Continuar</button></div></div>');
}
document.addEventListener('click',function(e){
 var ver=e.target.closest&&e.target.closest('[data-ev-ver-perfil]');
 if(ver){if(typeof closeM==='function')closeM();try{tab='me';location.hash='me'}catch(x){}
  if(typeof show==='function')show();
  setTimeout(function(){var t=document.querySelector('[data-pft="ficha"]');if(t)t.click()},700);return}
 var b=e.target.closest&&e.target.closest('[data-bc-nv-coletar]');if(!b)return;
 var id=b.dataset.bcNvColetar,kit=KITS[id];if(!kit)return;
 var agora=Date.now();
 if(agora<Date.parse(kit.inicio)||agora>Date.parse(kit.fim))return; /* anti-burla avisa */
 if(!meObj())return; /* anti-burla avisa só oficial */
 e.preventDefault();e.stopImmediatePropagation();
 if(b.dataset.bcEvKitBusy)return;b.dataset.bcEvKitBusy='1';
 var jaLocal=!!lsGet('bc_nv_coletadas',{})[id];
 b.disabled=true;b.textContent='COLETANDO…';
 chamarRPC(id).then(function(r){
  delete b.dataset.bcEvKitBusy;
  if(!r.ok){b.disabled=false;b.textContent='COLETAR RECOMPENSA';
   if(typeof toast==='function')toast('Não foi possível coletar agora ('+r.msg+'). Tente de novo.');
   return}
  grantLocal(id);setServerFlag(id);
  b.disabled=true;b.textContent='RECOMPENSA JÁ COLETADA';
  parabens(id);
  if(jaLocal&&typeof toast==='function')toast('Kit confirmado no seu perfil.');
 });
},true);
/* Retroativo: quem clicou antes (coleta só local, RPC nunca chamada) não
   precisa recoletar — no próximo login a evidência local dispara a RPC e o
   kit cai no servidor/perfil sozinho. Quem já tem no servidor recebe
   banner+moldura locais de volta. */
var _syncFeito=false;
function syncRetroativo(){
 if(_syncFeito||!meObj()||typeof api!=='function')return;_syncFeito=true;
 var m=meObj();
 api('/rest/v1/player_extras?select=fichas&bc_number=eq.'+m.bc_number).then(function(r){
  var fichas=(r&&r.ok&&r.d&&r.d[0]&&r.d[0].fichas)||[];
  var mudou=false;
  Object.keys(KITS).forEach(function(id){
   if(fichas.indexOf(id)>=0){grantLocal(id);setServerFlag(id);mudou=true;return}
   var evidencia=!!lsGet('bc_nv_coletadas',{})[id]||owned().some(function(x){return KITS[id].ids.indexOf(x)>=0});
   if(!evidencia||serverFlag(id))return;
   chamarRPC(id).then(function(rr){
    if(rr.ok){grantLocal(id);setServerFlag(id);
     if(typeof toast==='function')toast('Kit '+KITS[id].nome+' confirmado no seu perfil.');
     try{if(typeof tab!=='undefined'&&(tab==='me'||tab==='events')&&typeof show==='function')show()}catch(x){}}
   });
  });
  if(mudou)try{if(typeof tab!=='undefined'&&tab==='me'&&typeof show==='function')show()}catch(x){}
 }).catch(function(){});
}
var _syncTry=0,_syncIv=setInterval(function(){_syncTry++;
 if(meObj()||_syncTry>40){clearInterval(_syncIv);syncRetroativo()}},750);
/* banner custom: so oficial da org exibe. Whitelist estrita de arquivos
   oficiais; upload antigo (storage/ficha-fotos/banner-*) nunca exibe,
   nem no topo nem na previa, mesmo com o reset do banco pendente. */
function oficial(src){src=String(src||'').split('?')[0];
 return /(^|\/)banners\/perfil\/(arquivados-futuros-passes\/)?banner-(origem|cristal-real|cofre-dourado|forja|arena-s1|ego-azul|valkyria)\.webp$/.test(src)
  ||/(^|\/)assets\/catalogo-gfx\/banners\/[a-z0-9-]+\.webp$/.test(src)
  ||/(^|\/)assets\/eventos\/banner-[a-z0-9-]+\.webp$/.test(src)}
window.BC_BANNER_OFICIAL=oficial;
function limparBanners(){
 try{var eq=localStorage.getItem('bc_banner_equip_img');if(eq&&!oficial(eq))localStorage.removeItem('bc_banner_equip_img')}catch(e){}
 document.querySelectorAll('.bc-pf-banner img,#pfBn img,#pfBnPrev img').forEach(function(im){
  var s=im.getAttribute('src')||im.currentSrc||'';
  if(s&&!oficial(s)){var box=im.closest('.bc-pf-banner');
   if(box&&box.parentElement&&box.parentElement.id==='pfBnPrev')box.parentElement.innerHTML='<div class="so">Você ainda não tem banner.</div>';
   else if(box)box.remove();var host=im.closest('#pfBn');if(host)host.innerHTML='';}});
 /* fundo inline custom tambem sai */
 document.querySelectorAll('#pfBn [style*="background"],#pfBnPrev [style*="background"],.pf [style*="background-image"],.pf-head[style*="background-image"]').forEach(function(el){
  var bg=el.style.backgroundImage||'';var m=/url\(["']?([^"')]+)/.exec(bg);
  if(m&&!oficial(m[1])&&/banner|ficha-fotos|storage/.test(m[1]))el.style.backgroundImage='none';});
}
/* kit do evento dentro das abas do perfil (Minhas fichas / Meus banners /
   Entradas e Molduras), equipável — sem seção solta fora das abas */
function kitsDoJogador(){
 var o=owned(),c=lsGet('bc_nv_coletadas',{});
 return Object.keys(KITS).filter(function(id){return c[id]||o.indexOf(id)>=0||o.indexOf(KITS[id].bannerId)>=0});
}
function injetarColecao(){
 var pf=document.querySelector('.pf');if(!pf)return;
 var proprio=!!document.getElementById('pfEdit');
 var rm=document.getElementById('pfBnRm'),prev=document.getElementById('pfBnPrev');
 if(rm){var temPrev=!!(prev&&prev.querySelector('img'));rm.style.display=temPrev?'':'none';if(rm.parentElement)rm.parentElement.style.display=temPrev?'':'none'}
 var kits=kitsDoJogador();if(!kits.length)return;
 kits.forEach(function(id){var kit=KITS[id];
  /* Minhas fichas */
  var col=document.getElementById('plcol');
  if(col&&!col.querySelector('[data-ev-kit-ficha="'+id+'"],[data-bc27-kit-ficha="'+id+'"]')&&col.textContent.indexOf('Edição Limitada')<0&&col.textContent.indexOf(kit.nome)<0){
   var vazio=col.querySelector('.so');if(vazio&&/Nenhuma ficha|Montando/.test(vazio.textContent))vazio.remove();
   var card=document.createElement('div');card.className='bc-fcol-item';card.dataset.evKitFicha=id;
   card.innerHTML='<div style="aspect-ratio:1/1;border-radius:8px;overflow:hidden;background:#05060f"><img src="'+kit.ficha+'" alt="" style="width:100%;height:100%;object-fit:cover;display:block"></div>'
    +'<small>EVENTO • EDIÇÃO LIMITADA</small><b>Ficha '+kit.nome+'</b>'
    +(proprio?'<button type="button" class="bc-btn pri" style="margin-top:8px;width:100%" data-ev-equip-ficha="'+id+'">Equipar esta ficha</button>':'');
   col.appendChild(card);
  }
  /* Meus banners */
  var paneB=pf.querySelector('.pf-pane[data-pf="banner"]');
  if(paneB&&!paneB.querySelector('[data-ev-kit-banner="'+id+'"],[data-bc27-kit-banner="'+id+'"]')){
   paneB.querySelectorAll('.bc-panel').forEach(function(x){if(/Nenhum banner ainda/.test(x.textContent))x.remove()});
   var bc=document.createElement('div');bc.className='bc-panel bc-banner-card';bc.dataset.evKitBanner=id;
   bc.innerHTML='<img src="'+kit.banner+'" alt="" loading="lazy"><div class="bd"><b style="font-size:17px">'+kit.bannerNome+'</b>'
    +'<div class="so" style="font-size:12.5px;margin-top:4px">Recompensa do evento — já é seu.</div>'
    +(proprio?'<div style="margin-top:9px"><button type="button" class="bc-btn cy" data-ev-equip-banner="'+id+'">Usar no meu perfil</button></div>':'')
    +'</div>';
   var colB=paneB.querySelector('.r3-bcol');if(colB)colB.appendChild(bc);else paneB.appendChild(bc);
  }
  /* Entradas e Molduras */
  var paneC=pf.querySelector('.pf-pane[data-pf="cosm"]');
  if(paneC&&!paneC.querySelector('[data-ev-kit-moldura="'+id+'"],[data-bc27-kit-moldura="'+id+'"]')){
   var equipada=false;try{equipada=localStorage.getItem('bc_moldura_equip')===kit.molduraId}catch(e){}
   var mc=document.createElement('div');mc.className='bc-panel';mc.dataset.evKitMoldura=id;
   mc.style.cssText='display:flex;gap:14px;align-items:center;margin-top:12px;flex-wrap:wrap';
   mc.innerHTML='<img src="'+kit.moldura+'" alt="" style="width:92px;height:92px;object-fit:contain;border-radius:12px;background:repeating-conic-gradient(#16213f 0 25%,#0b1226 0 50%) 0 0/18px 18px">'
    +'<div style="flex:1;min-width:200px"><b style="font-size:17px">'+kit.molduraNome+'</b>'
    +'<div class="so" style="font-size:12.5px;margin-top:4px">Recompensa do evento — já é sua.'+(equipada?' <b style="color:var(--ok,#7CFFB2)">Equipada.</b>':'')+'</div></div>'
    +(proprio?'<button type="button" class="bc-btn cy" data-ev-equip-moldura="'+id+'">'+(equipada?'Equipada':'Equipar moldura')+'</button>':'');
   paneC.appendChild(mc);
  }
 });
}
/* botões do cabeçalho: Editar perfil / Editar minha ficha / Sincronizar
   cargos; a seção inferior Editar minha conta sai da página e o conteúdo
   dela abre no modal Editar perfil */
function botoesPerfil(){
 var edit=document.getElementById('pfEdit');if(!edit)return;
 var sec=document.getElementById('bc-pf-editar');
 if(sec)sec.style.display='none';
 if(document.getElementById('bc-pf-acoes')||document.getElementById('bc27-acoes'))return;
 var row=document.createElement('div');row.id='bc-pf-acoes';
 row.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 2px';
 edit.parentNode.insertBefore(row,edit);row.appendChild(edit);
 edit.textContent='EDITAR MINHA FICHA';
 var bp=document.createElement('button');bp.type='button';bp.className='btn';bp.id='bc-edit-perfil';bp.textContent='EDITAR PERFIL';
 var bs=document.createElement('button');bs.type='button';bs.className='btn';bs.id='bc-sync-cargos';bs.textContent='SINCRONIZAR CARGOS';
 row.insertBefore(bp,edit);row.appendChild(bs);
 bp.onclick=function(){
  var body=document.getElementById('bc-pf-editar-body');
  if(typeof modal!=='function')return;
  modal('<div class="nts"><div class="nts-k">MEU PERFIL</div><h2>Editar perfil</h2>'
   +'<div class="so" style="margin-bottom:12px">Bio, ID do Free Fire, foto, estilo do nome e cargos.</div>'
   +'<div id="bc-edit-perfil-host"></div>'
   +'<div class="row" style="margin-top:14px"><button type="button" class="btn pri" id="bc-edit-perfil-fechar">FECHAR</button></div></div>');
  var host=document.getElementById('bc-edit-perfil-host');
  if(body&&host){body.style.display='block';host.appendChild(body)}
  var fechar=document.getElementById('bc-edit-perfil-fechar');
  if(fechar)fechar.onclick=function(){
   var sec2=document.getElementById('bc-pf-editar'),body2=document.getElementById('bc-pf-editar-body');
   if(sec2&&body2)sec2.appendChild(body2);
   if(typeof closeM==='function')closeM();
   if(typeof show==='function')show();
  };
 };
 bs.onclick=function(){
  bs.disabled=true;bs.textContent='SINCRONIZANDO…';
  var fim=function(msg){bs.disabled=false;bs.textContent='SINCRONIZAR CARGOS';
   if(typeof toast==='function')toast(msg)};
  if(typeof sync2!=='function'){fim('Não foi possível sincronizar agora.');return}
  sync2().then(function(r){
   var done=function(){fim(r&&r.ok?'Cargos sincronizados!':'Não foi possível sincronizar agora.');
    if(r&&r.ok&&typeof show==='function')setTimeout(show,600)};
   if(typeof loadMe==='function')loadMe().then(done).catch(done);else done();
  }).catch(function(){fim('Não foi possível sincronizar agora.')});
 };
}
document.addEventListener('click',function(e){
 var ef=e.target.closest&&e.target.closest('[data-ev-equip-ficha]');
 if(ef){var id=ef.dataset.evEquipFicha;ef.disabled=true;ef.textContent='EQUIPANDO…';
  chamarRPC(id).then(function(r){
   if(!r.ok){ef.disabled=false;ef.textContent='Equipar esta ficha';
    if(typeof toast==='function')toast('Não foi possível equipar agora.');return}
   grantLocal(id);setServerFlag(id);
   return api('/rest/v1/rpc/set_my_prefs',{m:'POST',json:{p_age:null,p_specialty:null,p_ficha:id,p_photo:null}});
  }).then(function(r){
   if(r&&r.ok){if(typeof toast==='function')toast('Ficha equipada!');if(typeof show==='function')show()}
   else if(r){ef.disabled=false;ef.textContent='Equipar esta ficha';
    if(typeof toast==='function')toast((r.d&&r.d.message)||'O servidor recusou equipar.')}
  }).catch(function(){ef.disabled=false;ef.textContent='Equipar esta ficha'});
  return}
 var eb=e.target.closest&&e.target.closest('[data-ev-equip-banner]');
 if(eb){var kitB=KITS[eb.dataset.evEquipBanner];if(!kitB)return;
  eb.disabled=true;eb.textContent='APLICANDO…';
  var falhou=function(msg){eb.disabled=false;eb.textContent='Usar no meu perfil';
   if(typeof toast==='function')toast(msg||'Não foi possível aplicar o banner agora.')};
  var aplicar=function(){try{localStorage.setItem('bc_banner_equip_img',kitB.banner);
    localStorage.setItem('bc_banner_equip',kitB.bannerId)}catch(x){}
   var host=document.getElementById('pfBn');
   if(host)host.innerHTML='<div class="bc-pf-banner"><img src="'+kitB.banner+'" alt=""></div>';
   var pv=document.getElementById('pfBnPrev');
   if(pv)pv.innerHTML='<div class="bc-pf-banner"><img src="'+kitB.banner+'" alt=""></div>';
   eb.disabled=false;eb.textContent='Banner em uso';
   if(typeof toast==='function')toast('Banner aplicado no seu perfil!')};
  if(typeof api==='function')api('/rest/v1/rpc/set_my_banner',{m:'POST',json:{p_path:kitB.banner}})
   .then(function(r){if(r&&r.ok)aplicar();else falhou(r&&r.d&&r.d.message)}).catch(function(){falhou()});
  else falhou();return}
 var em=e.target.closest&&e.target.closest('[data-ev-equip-moldura]');
 if(em){var kitM=KITS[em.dataset.evEquipMoldura];if(!kitM)return;
  try{localStorage.setItem('bc_moldura_equip',kitM.molduraId);
   localStorage.setItem('bc_moldura_equip_img',kitM.moldura)}catch(x){}
  if(window.bcAplicarMoldura)window.bcAplicarMoldura();
  em.textContent='Equipada';
  if(typeof toast==='function')toast('Moldura equipada no seu perfil!');
  return}
});
/* perfil jogo moderno conectado: banner+avatar+stats um bloco so */
var css=document.createElement('style');css.textContent=
'.bc-pf-banner{border-radius:22px 22px 0 0!important;border-bottom:0!important;margin-bottom:0!important}'
+'#pfBn{margin-bottom:-14px!important;line-height:0}.pf-head{margin-top:0!important}'
+'.pf-head{border-radius:0 0 22px 22px!important;margin-top:0!important;background:linear-gradient(180deg,rgba(0,140,255,.16),rgba(4,10,32,.96) 55%)!important;border:1px solid rgba(0,190,255,.35)!important;box-shadow:0 18px 50px rgba(0,90,255,.25)}'
+'.pf-head .plav{margin-top:-54px;filter:drop-shadow(0 8px 22px rgba(0,170,255,.55))}'
+'.bc-ev-colecao{margin:16px 0;padding:16px;border-radius:18px;background:linear-gradient(160deg,rgba(0,120,255,.14),rgba(4,10,32,.95));border:1px solid rgba(0,190,255,.35)}'
+'.bc-ev-colecao h3{letter-spacing:.14em;font-size:12px;color:#7fd8ff;margin:0 0 12px}'
+'.bc-ev-kit-perfil .row{display:grid;grid-template-columns:1fr 1.6fr .7fr;gap:12px}'
+'.bc-ev-kit-perfil figure{margin:0}.bc-ev-kit-perfil img{width:100%;border-radius:12px;display:block}'
+'.bc-ev-kit-perfil figcaption{text-align:center;font-size:11px;letter-spacing:.1em;opacity:.8;margin-top:6px}'
+'@media(max-width:640px){.pf-head .plav{margin-top:-38px}.bc-ev-kit-perfil .row{grid-template-columns:1fr 1fr}}';
css.textContent+=
'.pf-head{overflow:visible!important}'
+'#modc .bc-f24-profile,#modc .bc-fb-profile{width:100%;max-width:560px;margin:0 auto;box-sizing:border-box}'
+'#modc .bc-f24-profile .bc-pf-banner,#modc .bc-fb-banner{aspect-ratio:1600/420;width:100%;overflow:hidden;border-radius:16px 16px 0 0}'
+'#modc .bc-f24-profile .bc-pf-banner img,#modc .bc-fb-banner img{width:100%;height:100%;object-fit:cover;display:block}'
+'#modc .bc-fb-ficha{max-width:320px;margin:12px auto 16px}'
+'@media(max-width:680px){'
+'.pf{gap:12px}.pf-top{gap:8px}.bc-pf-banner{border-radius:16px 16px 0 0!important}'
+'.pf-head{grid-template-columns:1fr!important;text-align:center;padding:16px 14px 18px!important;gap:10px}'
+'.pf-head .plav{justify-self:center;margin-top:-40px}'
+'.pf-head .plav .lav,.pf-head .plav .lav.pl{width:84px!important;height:84px!important}'
+'.pf-id h1{font-size:clamp(24px,8vw,32px)!important;overflow-wrap:anywhere}'
+'.pf-ch{justify-content:center}.bc-edit-big{width:100%;justify-content:center}'
+'.pf-st{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px}.pf-st b{font-size:22px!important}'
+'.pf-tabs{flex-wrap:wrap!important;overflow-x:visible!important}.pf-tabs button{flex:1 1 30%;padding:10px 6px!important;font-size:11px!important}'
+'.bc-fcol{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px}'
+'.bc-banner-grid-shop,.r3-bcol{grid-template-columns:1fr!important}'
+'.bc-ev-kit-perfil .row{grid-template-columns:1fr!important}'
+'#bc-pf-editar input,#bc-pf-editar textarea,#bc-pf-editar select{width:100%!important;box-sizing:border-box}'
+'#bc-pf-editar .row{flex-wrap:wrap}'
+'#modc .bc-f24-profile .pf-head{padding:14px 12px 16px!important}'
+'#modc .bc-f24-profile .pf-st{grid-template-columns:repeat(2,minmax(0,1fr))!important}'
+'#modc .bc-fb-head{padding:12px 12px 2px}#modc .bc-fb-av{width:60px;height:60px}'
+'#modc .bc-fb-name{font-size:19px;white-space:normal;overflow-wrap:anywhere}'
+'}';
css.textContent+=
/* testar banner/moldura: modal inteiro visível e rolável, PC e mobile */
'#mod{overflow-y:auto!important;padding:12px!important;box-sizing:border-box}'
+'#mod>div{width:min(600px,calc(100vw - 24px))!important;max-width:calc(100vw - 24px)!important;max-height:calc(100dvh - 24px)!important;overflow-y:auto!important;overflow-x:hidden!important;box-sizing:border-box}'
+'#modc .bc-f24-profile,#modc .bc-fb-profile{overflow:hidden;border-radius:18px;border:1px solid rgba(76,125,255,.45);background:#070d26}'
+'#modc .bc-f24-profile .pf{display:block}'
+'#modc .bc-f24-profile .pf-head{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:14px;text-align:left}'
+'#modc .bc-f24-profile .plav{margin-top:-34px;justify-self:start}'
+'#modc .bc-f24-profile .pf-st{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}'
+'#modc .bc-f24-profile .pf-tabs{display:flex;flex-wrap:wrap;overflow-x:visible}'
+'#modc .bc-f24-profile .pf-tabs button{flex:1 1 30%}'
+'#modc .row{flex-wrap:wrap;justify-content:center}'
+'@media(max-width:680px){'
+'#modc .bc-f24-profile .pf-head{grid-template-columns:1fr!important;text-align:center!important}'
+'#modc .bc-f24-profile .plav{justify-self:center!important;margin-top:-30px}'
+'#modc .bc-f24-profile .pf-st{grid-template-columns:repeat(2,minmax(0,1fr))!important}'
+'#modc h2{overflow-wrap:anywhere}'
+'}';
css.textContent+=
'.bc-ev-parabens{position:relative;text-align:center;overflow:hidden;padding:6px 2px}'
+'.bc-ev-parabens h2{margin:10px 0 6px;font-size:clamp(24px,5vw,34px);animation:bcEvPop .55s cubic-bezier(.2,1.6,.4,1) both}'
+'.bc-ev-parabens .so{max-width:460px;margin:0 auto 14px;line-height:1.6}'
+'.bc-ev-parabens-kit{display:grid;grid-template-columns:1fr 1.5fr .8fr;gap:12px;max-width:560px;margin:0 auto 16px}'
+'.bc-ev-parabens-kit figure{margin:0;animation:bcEvPop .6s cubic-bezier(.2,1.6,.4,1) both}'
+'.bc-ev-parabens-kit figure:nth-child(2){animation-delay:.12s}.bc-ev-parabens-kit figure:nth-child(3){animation-delay:.24s}'
+'.bc-ev-parabens-kit img{width:100%;height:130px;object-fit:cover;border-radius:14px;display:block;border:1px solid rgba(255,193,26,.55);box-shadow:0 14px 34px rgba(0,0,0,.45)}'
+'.bc-ev-parabens-kit img.mold{object-fit:contain;background:repeating-conic-gradient(#16213f 0 25%,#0b1226 0 50%) 0 0/18px 18px}'
+'.bc-ev-parabens-kit figcaption{font:800 11px monospace;letter-spacing:.14em;color:#FFD76A;margin-top:7px}'
+'.bc-ev-confetti{position:absolute;inset:0;pointer-events:none;overflow:hidden}'
+'.bc-ev-confetti i{position:absolute;top:-14px;width:8px;height:13px;border-radius:2px;opacity:0;animation:bcEvConf 2.4s ease-in both}'
+'@keyframes bcEvConf{0%{opacity:0;transform:translateY(0) rotate(0)}12%{opacity:1}100%{opacity:0;transform:translateY(420px) rotate(560deg)}}'
+'@keyframes bcEvPop{from{opacity:0;transform:scale(.7) translateY(16px)}to{opacity:1;transform:scale(1) translateY(0)}}'
+'@media(max-width:640px){.bc-ev-parabens-kit{grid-template-columns:1fr 1fr}.bc-ev-parabens-kit img{height:104px}#bc-pf-acoes .btn{flex:1 1 30%}}';
css.textContent+='.bc-nv-det summary{list-style:none}.bc-nv-det summary::-webkit-details-marker{display:none}'
+'#modc .bc-fb-profile .pf{display:block;padding:0;margin:0;gap:0}'
+'#modc .bc-fb-profile .bc-pf-banner{margin:0!important;border-radius:16px 16px 0 0!important;line-height:0}'
+'#modc .bc-fb-profile .pf-head{margin:0!important;border-radius:0 0 16px 16px!important;overflow:visible}'
+'#modc .bc-fb-profile .pf-head .plav{margin-top:-34px}';
document.head.appendChild(css);
var t=null;new MutationObserver(function(){clearTimeout(t);t=setTimeout(function(){limparBanners();injetarColecao();botoesPerfil()},80)})
 .observe(document.body,{childList:true,subtree:true});
limparBanners();injetarColecao();botoesPerfil();
})();
