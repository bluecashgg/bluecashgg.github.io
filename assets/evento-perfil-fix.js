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
/* banner custom: so oficial da org exibe (reset no banco via SQL) */
function oficial(src){return /banners\/perfil\/|assets\/catalogo-gfx\/banners\/|assets\/eventos\/banner-/.test(src||'')}
function limparBanners(){document.querySelectorAll('.bc-pf-banner img').forEach(function(im){
 var s=im.getAttribute('src')||'';if(s&&!oficial(s)){var box=im.closest('.bc-pf-banner');if(box)box.remove();}});}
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
document.head.appendChild(css);
var t=null;new MutationObserver(function(){clearTimeout(t);t=setTimeout(function(){limparBanners();injetarColecao()},80)})
 .observe(document.body,{childList:true,subtree:true});
limparBanners();injetarColecao();
})();
