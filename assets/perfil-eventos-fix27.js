/* 27/12 urgente Venom: kit evento no perfil (ficha certa Edição Limitada,
   sem Noite Mágica sazonal), Eventos sem overlap, Perfil limpo com
   Editar perfil | Editar minha ficha | Sincronizar cargos e sem blocos
   de baixo. Roda por último e corrige as camadas anteriores. */
(function(){'use strict';
/* arte da ficha: template antigo trazia NOITE MAGICA embutido; a ficha
   do evento e a Edicao Limitada oficial ja existente no site */
var KITS={'ficha-natal-2026':{fichaNome:'Ficha Natal — Edição Limitada',ficha:'assets/eventos/ficha-natal-animada.gif',banner:'assets/eventos/banner-natalino-noite-magica.webp',bannerId:'banner-natalino-noite-magica',bannerNome:'Banner Natalino — Noite Mágica',moldura:'assets/catalogo-gfx/molduras/moldura-natal-noite-magica.webp',molduraId:'moldura-v2-natal-noite-magica',molduraNome:'Moldura Natal Noite Mágica',inicio:'2026-12-25T00:00:00-03:00',fim:'2027-01-05T23:59:59-03:00'},
'ficha-ano-novo-2027':{fichaNome:'Ficha Ano Novo — Réveillon 2027',ficha:'assets/eventos/ficha-ano-novo-animada.gif',banner:'assets/eventos/banner-ano-novo-reveillon.webp',bannerId:'banner-ano-novo-reveillon',bannerNome:'Banner Ano Novo — Réveillon 2027',moldura:'assets/eventos/moldura-reveillon-2027.webp',molduraId:'moldura-reveillon-2027',molduraNome:'Moldura Réveillon 2027',inicio:'2027-01-01T00:00:00-03:00',fim:'2027-01-05T23:59:59-03:00'}};
function ls(k,d){try{var v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function meObj(){try{return typeof me!=='undefined'&&me&&me.bc_number!=null?me:null}catch(e){return null}}
var serverFichas=null,serverBanners=[],serverMolduras=[];
function grantLocal(id){var kit=KITS[id];if(!kit)return;
 var o=ls('bc_owned',[]);[id,kit.bannerId,kit.molduraId].forEach(function(x){if(o.indexOf(x)<0)o.push(x)});lsSet('bc_owned',o);
 var c=ls('bc_nv_coletadas',{});if(!c[id]){c[id]=new Date().toISOString();lsSet('bc_nv_coletadas',c)}
 var mb=ls('bc_my_banners',[]);if(mb.indexOf(kit.bannerId)<0){mb.push(kit.bannerId);lsSet('bc_my_banners',mb)}}
function temKit(id){var kit=KITS[id];
 if(serverFichas&&serverFichas.indexOf(id)>=0)return true;
 if(serverBanners.indexOf(kit.bannerId)>=0||serverMolduras.indexOf(kit.molduraId)>=0)return true;
 if(ls('bc_nv_coletadas',{})[id])return true;
 var o=ls('bc_owned',[]);if(o.indexOf(id)>=0||o.indexOf(kit.bannerId)>=0||o.indexOf(kit.molduraId)>=0)return true;
 /* ficha do evento visivel na colecao = kit coletado */
 var col=document.getElementById('plcol');
 if(col&&(col.textContent||'').indexOf(kit.fichaNome)>=0)return true;
 try{for(var i=0;i<localStorage.length;i++){var v=localStorage.getItem(localStorage.key(i))||'';
  if(v.indexOf(id)>=0||v.indexOf(kit.bannerId)>=0||v.indexOf(kit.molduraId)>=0)return true}}catch(e){}
 return false}
/* servidor = verdade; evidência local antiga dispara RPC retroativa */
var syncFeito=false;
function syncServidor(){
 if(syncFeito||!meObj()||typeof api!=='function')return;syncFeito=true;
 api('/rest/v1/player_extras?select=fichas,banners,molduras,banner_equip,moldura_equip&bc_number=eq.'+meObj().bc_number).then(function(r){
  if(!(r&&r.ok))return api('/rest/v1/player_extras?select=fichas&bc_number=eq.'+meObj().bc_number);
  return r}).then(function(r){
  var row=(r&&r.ok&&r.d&&r.d[0])||{};
  serverFichas=row.fichas||[];serverBanners=row.banners||[];serverMolduras=row.molduras||[];
  Object.keys(KITS).forEach(function(id){var kit=KITS[id];
   if(row.banner_equip===kit.bannerId){try{localStorage.setItem('bc_banner_equip',kit.bannerId);localStorage.setItem('bc_banner_equip_img',kit.banner)}catch(e){}
    var host=document.getElementById('pfBn');if(host&&!host.querySelector('img'))host.innerHTML='<div class="bc-pf-banner"><img src="'+kit.banner+'" alt=""></div>';
    var pv=document.getElementById('pfBnPrev');if(pv)pv.innerHTML='<div class="bc-pf-banner"><img src="'+kit.banner+'" alt=""></div>';}
   if(row.moldura_equip===kit.molduraId){try{localStorage.setItem('bc_moldura_equip',kit.molduraId);localStorage.setItem('bc_moldura_equip_img',kit.moldura)}catch(e){}}});
  aplicar();
  var mudou=false;
  Object.keys(KITS).forEach(function(id){
   if(serverFichas.indexOf(id)>=0){grantLocal(id);mudou=true;return}
   var kit=KITS[id],agora=Date.now();
   var evidencia=!!ls('bc_nv_coletadas',{})[id]||ls('bc_owned',[]).indexOf(id)>=0;
   if(evidencia&&agora>=Date.parse(kit.inicio)&&agora<=Date.parse(kit.fim)){
    api('/rest/v1/rpc/coletar_ficha_evento',{m:'POST',json:{p_ficha:id}}).then(function(rr){
     if(rr&&rr.ok){grantLocal(id);serverFichas.push(id);aplicar();
      if(typeof toast==='function')toast('Kit de evento confirmado no seu perfil.')}}).catch(function(){});
   }});
  if(mudou)aplicar();
 }).catch(function(){serverFichas=[]});
}
var syncTry=0,syncIv=setInterval(function(){syncTry++;
 if(meObj()||syncTry>60){clearInterval(syncIv);syncServidor()}},750);
/* Equipar ficha de evento (27/12 print Venom): set_my_prefs recusava
   "Essa ficha não está na sua coleção" no fluxo Editar minha ficha,
   que não chamava a coleta antes. Agora TODA chamada set_my_prefs com
   ficha de evento confirma a posse no servidor (coletar_ficha_evento
   idempotente: player_extras/event_claims) antes de equipar, e se a
   validação ainda recusar por coleção, reconfirma e tenta 1x de novo. */
if(typeof api==='function'&&!window.__bc27ApiWrap){
 window.__bc27ApiWrap=true;
 var apiOrig=api;
 window.api=function(path,opts){
  var fid=opts&&opts.json&&opts.json.p_ficha;
  if(path==='/rest/v1/rpc/set_my_prefs'&&fid&&KITS[fid]){
   return apiOrig('/rest/v1/rpc/coletar_ficha_evento',{m:'POST',json:{p_ficha:fid}})
    .then(function(rc){if(rc&&rc.ok){grantLocal(fid);
      if(serverFichas&&serverFichas.indexOf(fid)<0)serverFichas.push(fid)}
     return apiOrig(path,opts)})
    .then(function(r){
     if(r&&!r.ok&&r.d&&/cole/i.test(r.d.message||'')){
      return apiOrig('/rest/v1/rpc/coletar_ficha_evento',{m:'POST',json:{p_ficha:fid}})
       .then(function(){return apiOrig(path,opts)})}
     return r});
  }
  return apiOrig(path,opts);
 };
}

/* ---------- PERFIL ---------- */
function limparPerfil(){
 try{var _be=localStorage.getItem('bc_banner_equip')||'',_me=localStorage.getItem('bc_moldura_equip')||'';
  document.querySelectorAll('[data-bc27-equip-banner]').forEach(function(b){var k=KITS[b.dataset.bc27EquipBanner];if(k)b.textContent=_be===k.bannerId?'Banner em uso':'Usar no meu perfil'});
  document.querySelectorAll('[data-bc27-equip-moldura]').forEach(function(b){var k=KITS[b.dataset.bc27EquipMoldura];if(k)b.textContent=_me===k.molduraId?'Equipada':'Equipar moldura'});}catch(e){}
 var edit0=document.getElementById('pfEdit');var pf=(edit0&&edit0.closest('.pf'))||document.querySelector('.pf');if(!pf)return;
 var proprio=!!document.getElementById('pfEdit');
 /* blocos de baixo fora; conta só pelo botão Editar perfil */
 var sec=document.getElementById('bc-pf-editar');
 if(sec&&!document.getElementById('bc27-edit-host'))sec.style.display='none';
 var tabConta=pf.querySelector('[data-pft="conta"]');if(tabConta)tabConta.style.display='none';
 var paneConta=pf.querySelector('.pf-pane[data-pf="conta"]');if(paneConta)paneConta.style.display='none';
 /* abas com nome certo */
 var geralBtn=pf.querySelector('[data-pft="geral"]'),geralPane=pf.querySelector('.pf-pane[data-pf="geral"]');
 var geralOn=!!(geralBtn&&geralBtn.classList.contains('on'));
 if(geralBtn)geralBtn.remove();if(geralPane)geralPane.remove();
 if(geralOn){var tb=pf.querySelector('[data-pft="titulos"]'),tp=pf.querySelector('.pf-pane[data-pf="titulos"]');
  pf.querySelectorAll('[data-pft]').forEach(function(b){b.classList.toggle('on',b===tb)});
  pf.querySelectorAll('.pf-pane').forEach(function(pn){pn.classList.toggle('on',pn===tp)});}
 var rot={titulos:'1 · TÍTULOS E PRÊMIOS',ficha:proprio?'2 · MINHAS FICHAS':'2 · FICHAS',banner:proprio?'3 · MEUS BANNERS':'3 · BANNERS',cosm:'4 · ENTRADAS E MOLDURAS'};
 pf.querySelectorAll('[data-pft]').forEach(function(b){var r=rot[b.dataset.pft];if(!r)return;
  var cnt=(b.textContent.match(/\(\d+\)/)||[''])[0];var novo=r+(cnt?' '+cnt:'');
  if(b.textContent!==novo)b.textContent=novo});
 /* subtitulo duplicado nas abas (camadas proprio/publico): fica um so */
 pf.querySelectorAll('.pf-pane').forEach(function(pane){
  var hs=pane.querySelectorAll('.bc-pf-sec-h');
  for(var i=1;i<hs.length;i++)hs[i].remove();
  var subs=[].slice.call(pane.querySelectorAll('.bc-pf-sec-sub'));
  if(subs.length>1){
   var keep=subs[0];
   if(proprio){var own=subs.filter(function(s){return /você|seu|sua/i.test(s.textContent)});if(own.length)keep=own[0]}
   subs.forEach(function(s){if(s!==keep)s.remove()});
  }});
 /* kit equipável nas 3 abas */
 Object.keys(KITS).forEach(function(id){if(!temKit(id))return;var kit=KITS[id];
  if(col&&!col.querySelector('[data-bc27-kit-ficha="'+id+'"]')){
   var existente=null;
   col.querySelectorAll('.ttl,.bc-fcol-item').forEach(function(c){if((c.textContent||'').indexOf(kit.fichaNome)>=0)existente=c});
   if(existente){existente.dataset.bc27KitFicha=id;
    if(proprio&&!existente.querySelector('[data-bc27-equip-ficha]')){
     var btn=document.createElement('button');btn.type='button';btn.className='bc-btn pri bc27-equip';
     btn.dataset.bc27EquipFicha=id;btn.textContent='Equipar esta ficha';existente.appendChild(btn)}}
   else{
    var vazio=col.querySelector('.so');if(vazio&&/Montando|Nenhuma/.test(vazio.textContent))vazio.remove();
    var card=document.createElement('div');card.className='bc-fcol-item';card.dataset.bc27KitFicha=id;
    card.innerHTML='<div class="bc27-thumb"><img src="'+kit.ficha+'" alt=""></div>'
     +'<small>EVENTO • EDIÇÃO LIMITADA</small><b>'+kit.fichaNome+'</b>'
     +(proprio?'<button type="button" class="bc-btn pri bc27-equip" data-bc27-equip-ficha="'+id+'">Equipar esta ficha</button>':'');
    col.appendChild(card)}}
  pf.querySelectorAll('.pf-pane[data-pf="banner"]').forEach(function(paneB){
  if(paneB.querySelector('[data-bc27-kit-banner="'+id+'"]'))return;
   paneB.querySelectorAll('.bc-panel').forEach(function(x){if(/Nenhum banner ainda/.test(x.textContent))x.remove()});
   var bc=document.createElement('div');bc.className='bc-panel bc27-kit-banner';bc.dataset.bc27KitBanner=id;
   bc.innerHTML='<img src="'+kit.banner+'" alt="" loading="lazy"><div class="bd"><b>'+kit.bannerNome+'</b>'
    +'<div class="so">Recompensa do evento — já é seu.</div>'
    +(proprio?'<button type="button" class="bc-btn cy bc27-equip" data-bc27-equip-banner="'+id+'">Usar no meu perfil</button>':'')+'</div>';
   var colB=paneB.querySelector('.r3-bcol');if(colB){colB.querySelectorAll('.bc-panel').forEach(function(x){if(/Nenhum banner ainda|Carregando banners/.test(x.textContent))x.remove()});colB.appendChild(bc)}else paneB.appendChild(bc)});
  var paneC=pf.querySelector('.pf-pane[data-pf="cosm"]');
  if(!paneC){ /* aba Entradas e Molduras sempre existe no próprio perfil */
   var tabs=pf.querySelector('.pf-tabs');
   if(tabs&&proprio){var bt=document.createElement('button');bt.dataset.pft='cosm';bt.textContent='ENTRADAS E MOLDURAS';tabs.appendChild(bt);
    paneC=document.createElement('div');paneC.className='pf-pane';paneC.dataset.pf='cosm';
    paneC.innerHTML='<h3 class="bc-pf-sec-h">Entradas e Molduras</h3>';pf.appendChild(paneC)}}
  pf.querySelectorAll('.pf-pane[data-pf="cosm"]').forEach(function(paneC){
   if(paneC.querySelector('[data-bc27-kit-moldura="'+id+'"]'))return;
   var equipada=false;try{equipada=localStorage.getItem('bc_moldura_equip')===kit.molduraId}catch(e){}
   var mc=document.createElement('div');mc.className='bc-panel bc27-mold';mc.dataset.bc27KitMoldura=id;
   mc.innerHTML='<img src="'+kit.moldura+'" alt="">'
    +'<div class="bc27-mold-tx"><b>'+kit.molduraNome+'</b><div class="so">Recompensa do evento — já é sua.'+(equipada?' <b class="bc27-ok">Equipada.</b>':'')+'</div></div>'
    +(proprio?'<button type="button" class="bc-btn cy bc27-equip" data-bc27-equip-moldura="'+id+'">'+(equipada?'Equipada':'Equipar moldura')+'</button>':'');
   paneC.querySelectorAll('.bc-panel,.so').forEach(function(x){if(/Nenhuma entrada ou moldura|ainda não tem entradas/.test(x.textContent))x.remove()});
   paneC.appendChild(mc)});
 });
 pf.querySelectorAll('.pf-pane[data-pf="banner"] .so,.pf-pane[data-pf="banner"] .bc-panel,.pf-pane[data-pf="cosm"] .so,.pf-pane[data-pf="cosm"] .bc-panel').forEach(function(x){if(/Você ainda não tem banner|Nenhuma moldura ainda|Nenhum banner ainda|ainda não tem entradas/.test(x.textContent)&&!x.querySelector('[data-bc27-kit-banner],[data-bc27-kit-moldura]')&&x.children.length<3)x.remove()});
 /* fichas duplicadas na colecao: fica uma por nome */
 if(col){var vistos={};col.querySelectorAll('.ttl,.bc-fcol-item').forEach(function(c){
  var nome=((c.querySelector('b')||{}).textContent||'').trim().toLowerCase();if(!nome)return;
  if(vistos[nome])c.remove();else vistos[nome]=1})}
 botoes(pf,proprio);
 var head=pf.querySelector('.pf-head');
 if(head&&proprio&&!head.querySelector('.bc30-hint')){
  var hint=document.createElement('div');hint.className='bc30-hint';
  hint.textContent='Use as abas abaixo para trocar sua ficha, banner, entrada e moldura.';
  var tabsEl=pf.querySelector('.pf-tabs');if(tabsEl)tabsEl.parentNode.insertBefore(hint,tabsEl);else head.appendChild(hint)}
}
function botoes(pf,proprio){
 if(!proprio)return;
 var edit=document.getElementById('pfEdit');if(!edit)return;
 var row=document.getElementById('bc27-acoes');
 if(!row){
  row=document.createElement('div');row.id='bc27-acoes';
  var bp=document.createElement('button');bp.type='button';bp.className='btn bc28-act';bp.id='bc27-edit-perfil';bp.textContent='EDITAR PERFIL';
  var bs=document.createElement('button');bs.type='button';bs.className='btn bc28-act';bs.id='bc27-sync';bs.textContent='SINCRONIZAR CARGOS';
  edit.parentNode.insertBefore(row,edit);
  row.appendChild(bp);row.appendChild(edit);row.appendChild(bs);
 }
 var bp=document.getElementById('bc27-edit-perfil'),bs=document.getElementById('bc27-sync');
 edit.textContent='EDITAR MINHA FICHA';
 if(bp){bp.onclick=null;if(false){
   if(typeof modal!=='function')return;
   modal('<div class="nts"><div class="nts-k">MEU PERFIL</div><h2>Editar perfil</h2>'
    +'<div id="bc27-edit-host"></div>'
    +'<div class="row" style="margin-top:14px"><button type="button" class="btn pri" id="bc27-edit-fechar">FECHAR</button></div></div>');
   var host=document.getElementById('bc27-edit-host'),body=document.getElementById('bc-pf-editar-body');
   if(host&&body){body.style.display='block';host.appendChild(body)}
   else if(host)host.innerHTML='<div class="so">Bio, ID do Free Fire e foto ficam aqui.</div>';
   var fechar=document.getElementById('bc27-edit-fechar');
   if(fechar)fechar.onclick=function(){
    var sec=document.getElementById('bc-pf-editar'),b2=document.getElementById('bc-pf-editar-body');
    if(sec&&b2){sec.appendChild(b2);sec.style.display='none'}
    if(typeof closeM==='function')closeM();
    if(typeof show==='function')show()};
  };}
 if(bs){bs.onclick=null;if(false){
   bs.disabled=true;bs.textContent='SINCRONIZANDO…';
   var fim=function(msg){bs.disabled=false;bs.textContent='SINCRONIZAR CARGOS';
    if(typeof toast==='function')toast(msg)};
   if(typeof sync2!=='function'){fim('Não foi possível sincronizar agora.');return}
   sync2().then(function(r){
    var done=function(){fim(r&&r.ok?'Cargos sincronizados!':'Não foi possível sincronizar agora.');
     if(r&&r.ok&&typeof show==='function')setTimeout(show,600)};
    if(typeof loadMe==='function')loadMe().then(done).catch(done);else done();
   }).catch(function(){fim('Não foi possível sincronizar agora.')});
  };}
 /* linha antiga (camada anterior) envolvia a nova e ao remover levava
    os 3 botoes junto: resgata a row pra fora antes de remover */
 var antiga=document.getElementById('bc-pf-acoes');
 if(antiga&&antiga!==row){
  if(antiga.contains(row)&&antiga.parentNode)antiga.parentNode.insertBefore(row,antiga);
  if(!antiga.contains(edit))antiga.remove();}
 /* os 3 sempre visiveis lado a lado */
 row.removeAttribute('style');
 ['bc27-edit-perfil','pfEdit','bc27-sync'].forEach(function(bid){
  var b=document.getElementById(bid);if(!b)return;
  if(b.parentNode!==row)row.appendChild(b);
  b.classList.add('bc28-act');b.classList.remove('pri','bc-edit-big');
  if(b.style.display)b.style.display='';b.style.order=bid==='bc27-edit-perfil'?'1':bid==='pfEdit'?'2':'3';});
}

/* botoes do cabecalho: delegacao (sobrevive a re-render do perfil) */
document.addEventListener('click',function(e){
 var bp=e.target.closest&&e.target.closest('#bc27-edit-perfil');
 if(bp){
  if(typeof modal!=='function')return;
  modal('<div class="nts"><div class="nts-k">MEU PERFIL</div><h2>Editar perfil</h2>'
   +'<div id="bc27-edit-host"></div>'
   +'<div class="row" style="margin-top:14px"><button type="button" class="btn pri" id="bc27-edit-fechar">FECHAR</button></div></div>');
  var host=document.getElementById('bc27-edit-host'),body=document.getElementById('bc-pf-editar-body');
  if(host&&body){body.style.display='block';host.appendChild(body)}
  else if(host)host.innerHTML='<div class="so">Bio, ID do Free Fire e foto ficam aqui.</div>';
  var fechar=document.getElementById('bc27-edit-fechar');
  if(fechar)fechar.onclick=function(){
   var sec=document.getElementById('bc-pf-editar'),b2=document.getElementById('bc-pf-editar-body');
   if(sec&&b2){sec.appendChild(b2);sec.style.display='none'}
   if(typeof closeM==='function')closeM();
   if(typeof show==='function')show()};
  return}
 var bs=e.target.closest&&e.target.closest('#bc27-sync');
 if(bs&&!bs.disabled){
  bs.disabled=true;bs.textContent='SINCRONIZANDO…';
  var fim=function(msg){bs.disabled=false;bs.textContent='SINCRONIZAR CARGOS';
   if(typeof toast==='function')toast(msg)};
  if(typeof sync2!=='function'){fim('Não foi possível sincronizar agora.');return}
  sync2().then(function(r){
   var done=function(){fim(r&&r.ok?'Cargos sincronizados!':'Não foi possível sincronizar agora.');
    if(r&&r.ok&&typeof show==='function')setTimeout(show,600)};
   if(typeof loadMe==='function')loadMe().then(done).catch(done);else done();
  }).catch(function(){fim('Não foi possível sincronizar agora.')});
 }
});
function aplicarMoldura(){
 var img='';try{img=localStorage.getItem('bc_moldura_equip_img')||''}catch(e){}
 document.querySelectorAll('.bc28-frame-ov').forEach(function(n){n.remove()});
 if(!img)return;
 document.querySelectorAll('.pf-head .plav').forEach(function(av){
  if(getComputedStyle(av).position==='static')av.style.position='relative';
  var ov=document.createElement('img');ov.className='bc28-frame-ov bc28-frame-av';
  ov.src=img;ov.alt='';av.appendChild(ov)});
}
window.bcAplicarMoldura=aplicarMoldura;
document.addEventListener('click',function(e){
 var ef=e.target.closest&&e.target.closest('[data-bc27-equip-ficha]');
 if(ef){var id=ef.dataset.bc27EquipFicha;ef.disabled=true;ef.textContent='EQUIPANDO…';
  var done=function(ok,msg){ef.disabled=false;ef.textContent='Equipar esta ficha';
   if(typeof toast==='function')toast(msg);if(ok&&typeof show==='function')show()};
  if(typeof api!=='function'){done(false,'Sem conexão.');return}
  api('/rest/v1/rpc/coletar_ficha_evento',{m:'POST',json:{p_ficha:id}}).then(function(){
   return api('/rest/v1/rpc/set_my_prefs',{m:'POST',json:{p_age:null,p_specialty:null,p_ficha:id,p_photo:null}});
  }).then(function(r){done(!!(r&&r.ok),(r&&r.ok)?'Ficha equipada!':((r&&r.d&&r.d.message)||'O servidor recusou equipar.'))})
  .catch(function(){done(false,'Não foi possível equipar agora.')});return}
 var eb=e.target.closest&&e.target.closest('[data-bc27-equip-banner]');
 if(eb){var kitB=KITS[eb.dataset.bc27EquipBanner];if(!kitB)return;
  eb.disabled=true;eb.textContent='APLICANDO…';
  var falhou=function(msg){eb.disabled=false;eb.textContent='Usar no meu perfil';
   if(typeof toast==='function')toast(msg||'Não foi possível aplicar o banner agora.')};
  var aplicar=function(){try{localStorage.setItem('bc_banner_equip_img',kitB.banner);
    localStorage.setItem('bc_banner_equip',kitB.bannerId)}catch(x){}
   var host=document.getElementById('pfBn');
   if(host)host.innerHTML='<div class="bc-pf-banner"><img src="'+kitB.banner+'" alt=""></div>';
   var pv=document.getElementById('pfBnPrev');
   if(pv)pv.innerHTML='<div class="bc-pf-banner"><img src="'+kitB.banner+'" alt=""></div>';
   var rm=document.getElementById('pfBnRm'),rmRow=document.getElementById('pfBnRmRow');
   if(rm)rm.style.display='';if(rmRow)rmRow.style.display='flex';
   eb.disabled=false;eb.textContent='Banner em uso';
   if(typeof toast==='function')toast('Banner aplicado no seu perfil!')};
  if(typeof api==='function')api('/rest/v1/rpc/set_my_cosmetico',{m:'POST',json:{p_banner:kitB.bannerId,p_moldura:null}}).then(function(){return api('/rest/v1/rpc/set_my_banner',{m:'POST',json:{p_path:kitB.banner}})})
   .then(function(r){if(r&&r.ok)aplicar();else falhou(r&&r.d&&r.d.message)}).catch(function(){falhou()});
  else falhou();return}
 var em=e.target.closest&&e.target.closest('[data-bc27-equip-moldura]');
 if(em){var kitM=KITS[em.dataset.bc27EquipMoldura];if(!kitM)return;
  try{localStorage.setItem('bc_moldura_equip',kitM.molduraId);
   localStorage.setItem('bc_moldura_equip_img',kitM.moldura)}catch(x){}
  aplicarMoldura();
  if(typeof api==='function')api('/rest/v1/rpc/set_my_cosmetico',{m:'POST',json:{p_banner:null,p_moldura:kitM.molduraId}}).catch(function(){});
  document.querySelectorAll('[data-bc27-equip-moldura]').forEach(function(b){
   b.textContent=b===em?'Equipada':'Equipar moldura'});
  if(typeof toast==='function')toast('Moldura equipada no seu perfil!');
  return}
});

/* ---------- visual limpo: perfil + eventos ---------- */
var css=document.createElement('style');css.id='bc27-css';css.textContent=
/* perfil: hierarquia simples, fonte legível, sem excesso */
'.pf{gap:14px}.pf-head{gap:16px;padding:20px}'
+'.pf-id h1{font-size:clamp(26px,4vw,38px);line-height:1.05;margin:4px 0 10px}'
+'.pf-st{gap:10px}.pf-st>div{padding:12px 8px}.pf-st b{font-size:24px}.pf-st small{letter-spacing:.12em}'
+'#bc27-acoes{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 4px}'
+'#bc27-acoes .btn{flex:0 1 auto;justify-content:center;padding:7px 12px;font-size:11px;letter-spacing:.04em;border-radius:999px;background:rgba(10,25,60,.88);border:1px solid rgba(56,225,255,.45);color:#dff4ff;box-shadow:none}'
+'#bc27-acoes .btn:hover{border-color:rgba(56,225,255,.9);color:#fff}'
+'.bc28-frame-ov{position:absolute;pointer-events:none;object-fit:contain;z-index:6}'
+'.pf-head .plav img.bc28-frame-av{left:-24%;top:-24%;width:148%;height:148%;max-width:none}'
+'.pf-tabs{display:flex;flex-wrap:wrap;gap:6px;overflow:visible}'
+'.pf-tabs button{flex:1 1 auto;padding:12px 10px;font-size:12.5px;letter-spacing:.05em;white-space:normal}'
+'.pf-pane{padding:18px}.bc-pf-sec-h{font-size:22px;margin:0 0 4px}.bc-pf-sec-sub{margin:0 0 14px;font-size:13.5px;line-height:1.5}'
+'.pf-pane .lbl{letter-spacing:.14em;font-size:11.5px;margin-bottom:10px}'
+'.spcs{gap:10px}.spc{padding:14px}.spc b{font-size:17px}'
+'.bc-fcol{gap:14px}.bc-fcol-item b,.bc-fcol .ttl b{font-size:16px;line-height:1.3}'
+'.bc27-thumb{aspect-ratio:1/1;border-radius:10px;overflow:hidden;background:#05060f;margin-bottom:8px}'
+'.bc27-thumb img{width:100%;height:100%;object-fit:cover;display:block}'
+'.bc27-equip{margin-top:10px;width:100%;justify-content:center}'
+'.bc27-mold{display:flex;gap:14px;align-items:center;margin-top:12px;flex-wrap:wrap;padding:14px}'
+'.bc27-mold img{width:84px;height:84px;object-fit:contain;border-radius:12px;background:repeating-conic-gradient(#16213f 0 25%,#0b1226 0 50%) 0 0/18px 18px}'
+'.bc27-mold-tx{flex:1;min-width:180px}.bc27-mold-tx b{font-size:17px}.bc27-ok{color:var(--ok,#7CFFB2)}'
+'.bc27-mold .bc27-equip{width:auto;margin-top:0}'
+'#bc-cosmeticos-panel{display:none!important}'
+'#pfBnPrev{display:none!important}'
+'.bc-frame-live,.bc28-frame-ov,.bc28-frame-av{display:none!important}' /* MOLDURAS PAUSADAS 31/12 a pedido do Venom */
+'.pf-pane[data-pf="banner"]:has([data-bc27-kit-banner]) #pfBnPrev .so{display:none!important}'
+'#bc-pf-editar{display:none!important}'
+'#bc27-edit-host #bc-pf-editar-body{display:block!important}'
/* eventos: nada por cima de nada, texto curto */
+'.bc-nv-grid{gap:18px;align-items:start}'
+'.bc-nv-card{overflow:hidden}.bc-nv-media{position:relative;line-height:0}'
+'.bc-nv-media img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block}'
+'.bc-nv-estado{position:absolute;top:12px;left:12px;z-index:3}'
+'.bc-ev-selo{top:12px;right:12px;max-width:55%;text-align:center}'
+'.bc-ev-hint{display:none!important}'
+'.bc-nv-body{padding:18px;display:flex;flex-direction:column;gap:8px}'
+'.bc-nv-body h3{font-size:24px;line-height:1.15;margin:0}'
+'.bc-nv-prazo{letter-spacing:.1em;font-size:11.5px}'
+'.bc-nv-regra{font-size:14px;line-height:1.55;margin:0}'
+'.bc-nv-foot{display:flex;flex-direction:column;gap:8px;margin-top:6px}'
+'.bc-nv-foot .bc-btn{width:100%;justify-content:center}'
+'.bc-nv-conta,.bc-nv-mini{font-size:13px;line-height:1.5;text-align:center}'
+'.bc-nv-kit-strip,.bc-ev-kit{display:flex;gap:10px;flex-wrap:wrap}'
+'@media(max-width:680px){'
+'.pf-head{grid-template-columns:1fr!important;text-align:center;padding:16px 14px!important}'
+'.pf-head .plav{justify-self:center}'
+'#bc27-acoes{justify-content:center}#bc27-acoes .btn{flex:1 1 30%;padding:7px 6px;font-size:10px}'
+'.pf-tabs button{flex:1 1 30%;font-size:11px;padding:10px 6px}'
+'.pf-pane{padding:14px}.pf-st{grid-template-columns:repeat(2,minmax(0,1fr))!important}'
+'.bc-nv-body{padding:14px}.bc-nv-body h3{font-size:21px}'
+'.bc-ev-selo{font-size:9.5px;max-width:60%}'
+'}';
css.textContent+=+'.bc30-hint{grid-column:1/-1;font-size:13px;color:var(--so,#9db4d8);margin-top:2px}'
+'.pf-head{align-items:start}'
+'#bc27-acoes .btn{min-height:40px;padding:9px 16px;font-size:12px}'
+'#bc27-edit-perfil{background:linear-gradient(135deg,#38E1FF,#2E7BFF)!important;color:#04121f!important;border-color:transparent!important;font-weight:800}'
+'.pf-tabs{background:rgba(10,25,60,.55);border:1px solid rgba(56,225,255,.22);border-radius:999px;padding:5px;gap:5px}'
+'.pf-tabs button{border:0!important;border-radius:999px;background:transparent;color:var(--so,#9db4d8);min-height:44px}'
+'.pf-tabs button.on{background:linear-gradient(135deg,#38E1FF,#2E7BFF);color:#04121f!important;font-weight:800}'
+'.pf-st>div{border:1px solid rgba(56,225,255,.18);border-radius:14px;background:rgba(10,25,60,.45)}'
+'@media(max-width:680px){.pf-tabs{border-radius:18px}.pf-tabs button{flex:1 1 44%}.bc30-hint{text-align:center}}';
document.head.appendChild(css);

var _ultimaAssinatura='';
function nomeEquipadaEditar(){
 var sel=document.getElementById('ep-fi');if(!sel||sel.dataset.bc30)return;
 var eq='';try{eq=localStorage.getItem('bc_ficha_equip')||''}catch(e){}
 var nomes={'ficha-natal-2026':'Ficha Natal — Edição Limitada','ficha-ano-novo-2027':'Ficha Ano Novo — Réveillon'};
 if(!nomes[eq]){ /* equipada pelo servidor: opcao do kit presente = atual */
  eq=Object.keys(nomes).filter(function(id){return sel.querySelector('option[value="'+id+'"]')})[0]||''}
 if(!nomes[eq])return;sel.dataset.bc30='1';
 var manter=sel.querySelector('option[value=""]');
 if(manter)manter.textContent=nomes[eq]+' (equipada)';
 if(!sel.querySelector('option[value="'+eq+'"]')){
  var o=document.createElement('option');o.value=eq;o.textContent=nomes[eq];sel.appendChild(o)}
}
function aplicar(){nomeEquipadaEditar();
 var pf=document.querySelector('.pf');if(!pf)return;
 var col=document.getElementById('plcol');
 var assinatura=[pf.querySelectorAll('[data-pft]').length,
  col?col.children.length:0,
  pf.querySelectorAll('[data-bc27-kit-banner],[data-bc27-kit-moldura],[data-bc27-equip-ficha]').length,
  document.getElementById('bc27-acoes')?1:0,
  pf.querySelector('.pf-head .bc28-frame-ov')?1:0].join('|');
 if(pf.dataset.bc28Assinatura===assinatura){try{aplicarMoldura()}catch(e){}return}
 try{limparPerfil()}catch(e){}
 try{aplicarMoldura()}catch(e){}
 pf.dataset.bc28Assinatura=assinatura;
}
var t=null;new MutationObserver(function(){clearTimeout(t);t=setTimeout(aplicar,90)})
 .observe(document.body,{childList:true,subtree:true});
aplicar();
})();
