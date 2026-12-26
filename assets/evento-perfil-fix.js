/* 25/12 urgente: coleta evento grava no servidor (RPC) + kit aparece no perfil;
   banner custom nao-oficial nao exibe; perfil visual jogo conectado. */
(function(){'use strict';
var KITS={'ficha-natal-2026':{nome:'Natal — Noite Mágica',ficha:'assets/eventos/ficha-natal-animada.gif',banner:'assets/eventos/banner-natalino-noite-magica.webp',moldura:'assets/catalogo-gfx/molduras/moldura-natal-noite-magica.webp',ids:['ficha-natal-2026','banner-natalino-noite-magica','moldura-v2-natal-noite-magica']},
'ficha-ano-novo-2027':{nome:'Ano Novo — Réveillon 2027',ficha:'assets/eventos/ficha-ano-novo-animada.gif',banner:'assets/eventos/banner-ano-novo-reveillon.webp',moldura:'assets/eventos/moldura-reveillon-2027.webp',ids:['ficha-ano-novo-2027','banner-ano-novo-reveillon','moldura-reveillon-2027']}};
function owned(){try{return JSON.parse(localStorage.getItem('bc_owned')||'[]')}catch(e){return[]}}
function own(ids){var o=owned();ids.forEach(function(id){if(o.indexOf(id)<0)o.push(id)});try{localStorage.setItem('bc_owned',JSON.stringify(o))}catch(e){}}
/* coleta: servidor primeiro (RPC valida janela/oficial/uma vez e concede kit) */
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-bc-nv-coletar]');if(!b||b.disabled)return;
 var kit=KITS[b.dataset.bcNvColetar];if(!kit)return;
 own(kit.ids);
 if(typeof api==='function'){api('/rest/v1/rpc/coletar_ficha_evento',{m:'POST',json:{p_ficha:b.dataset.bcNvColetar}}).catch(function(){});}
 setTimeout(injetarColecao,600);
},true);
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
/* colecao do evento no perfil */
function injetarColecao(){
 var head=document.querySelector('.pf-head');if(!head||document.querySelector('.bc-ev-colecao'))return;
 var o=owned(),kits=Object.keys(KITS).filter(function(k){return o.indexOf(k)>=0});
 if(!kits.length)return;
 var div=document.createElement('div');div.className='bc-ev-colecao';
 div.innerHTML='<h3>COLEÇÃO DE EVENTO</h3>'+kits.map(function(k){var kit=KITS[k];
  return '<div class="bc-ev-kit-perfil"><b>'+kit.nome+'</b><div class="row">'
  +'<figure><img src="'+kit.ficha+'" alt=""><figcaption>Ficha</figcaption></figure>'
  +'<figure><img src="'+kit.banner+'" alt=""><figcaption>Banner</figcaption></figure>'
  +'<figure><img src="'+kit.moldura+'" alt=""><figcaption>Moldura</figcaption></figure></div></div>'}).join('');
 head.insertAdjacentElement('afterend',div);
}
/* perfil jogo moderno conectado: banner+avatar+stats um bloco so */
var css=document.createElement('style');css.textContent=
'.bc-pf-banner{border-radius:22px 22px 0 0!important;border-bottom:0!important;margin-bottom:0!important}'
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
document.head.appendChild(css);
var t=null;new MutationObserver(function(){clearTimeout(t);t=setTimeout(function(){limparBanners();injetarColecao()},80)})
 .observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src','style']});
limparBanners();injetarColecao();
})();
