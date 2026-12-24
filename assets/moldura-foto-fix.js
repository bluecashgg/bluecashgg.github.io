/* BLUE CASH 24/12 — foto DENTRO do vão transparente da moldura.
   Vão medido no alpha: catalogo-gfx 138/640=21.56% · assets/moldura 38/512=7.42%.
   Vale testar/comprar/equipar: card, modal, prévia de perfil, avatar equipado e ficha. */
(function(){'use strict';
function voidPct(src){return /assets\/moldura\//.test(src||'')?7.42:21.56}
function setFotoBox(foto,left,top,w,h,voidP){
 var ix=w*voidP/100,iy=h*voidP/100;
 foto.style.left=(left+ix)+'%';foto.style.top=(top+iy)+'%';
 foto.style.width=(w-2*ix)+'%';foto.style.height=(h-2*iy)+'%';
 foto.style.clipPath='inset(0 round 6%)';foto.style.zIndex='1';
}
var _busy=false;
function fix(){if(_busy)return;_busy=true;try{
 /* 1) card/testar moldura: foto recortada no vão, moldura por cima */
 document.querySelectorAll('.bc-l4-framebox').forEach(function(box){
  var frame=box.querySelector('img.frame'),foto=box.querySelector('.foto');
  if(!frame||!foto)return;
  var v=voidPct(frame.getAttribute('src'));
  foto.style.cssText='position:absolute;left:'+v+'%;top:'+v+'%;width:'+(100-2*v)+'%;height:'+(100-2*v)+'%;object-fit:cover;z-index:1;clip-path:inset(0 round 6%);border-radius:6%';
  frame.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:3;pointer-events:none;background:transparent';
  box.style.overflow='hidden';frame.loading='lazy';frame.decoding='async';
 });
 /* 2) avatar perfil (prévia testar + equipado): quadrado da moldura, foto só no vão */
 document.querySelectorAll('.pf-head .plav,.bc-em-av').forEach(function(av){
  var frame=av.querySelector('.bc-f24-frame-ov,.bc-em-frame-ov,.bc-n23-frame-ov');
  var lav=av.querySelector('.lav')||av.querySelector('img:not(.bc-f24-frame-ov):not(.bc-em-frame-ov):not(.bc-n23-frame-ov)');
  if(!frame||!lav)return;
  var v=voidPct(frame.getAttribute('src'));
  if(av.classList.contains('plav')){av.style.width='96px';av.style.height='96px';av.style.position='relative';av.style.flex='none'}
  lav.style.cssText='position:absolute;left:'+v+'%;top:'+v+'%;width:'+(100-2*v)+'%;height:'+(100-2*v)+'%;border:none;border-radius:8%;overflow:hidden;box-shadow:none;z-index:1;display:grid;place-items:center';
  var im=lav.tagName==='IMG'?lav:lav.querySelector('img');
  if(im&&im!==lav)im.style.cssText='width:100%;height:100%;object-fit:cover;display:block';
  if(lav.tagName==='IMG')lav.style.objectFit='cover';
  frame.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:3;pointer-events:none;background:transparent';
 });
 /* 3) ficha: janela INDIVIDUAL de cada ficha (medida na arte), nunca caixa
       genérica — Kaneki/Hollow/etc. à direita, Uruma/Subaru à esquerda */
 var JANELAS={hello:[57.6,6.1,37.5,40],kaneki:[55.3,6.7,39.5,41],kuromi:[57.6,6.1,37.5,40],
  hollow:[57.6,9.9,39.4,41.1],'kuromi-dark':[58.9,12.9,34.6,35.7],uruma:[3.9,3.9,28.3,28.3],
  'subaru-gif':[3.9,3.9,28.3,28.3],'kaneki-pb-v5':[67.8,3.9,28.3,28.3],'reze-v5':[67.8,3.9,28.3,28.3],
  'sakayanagi-v5':[3.9,3.9,28.3,28.3],'sae-v5':[67.8,3.9,28.3,28.3],'rize-v5':[3.9,3.9,28.3,28.3],
  'killua-v5':[3.9,3.9,28.3,28.3],'isagi-v5':[67.8,3.9,28.3,28.3],'bachira-v5':[3.9,3.9,28.3,28.3],
  'sukuna-v5':[67.8,3.9,28.3,28.3],'kaneki-ouvido':[67.8,3.9,28.3,28.3],'kokushibo-gif':[3.9,3.9,28.3,28.3],
  padrao:[55.3,6.7,39.5,41]};
 function janela(host){
  var key=host.dataset.f24dFicha;
  if(key&&JANELAS[key])return JANELAS[key];
  var img=host.querySelector('img.main,img.base'),src=(img&&img.getAttribute('src')||'').toLowerCase();
  if(/subaru/.test(src))return JANELAS['subaru-gif'];
  if(/uruma/.test(src))return JANELAS.uruma;
  if(/kaneki-gif-exemplo|kaneki-pb/.test(src))return JANELAS['kaneki-pb-v5'];
  if(/kaneki/.test(src))return JANELAS.kaneki;
  if(/hello/.test(src))return JANELAS.hello;
  if(/kuromi/.test(src))return /template-kuromi|dark/.test(src)?JANELAS['kuromi-dark']:JANELAS.kuromi;
  if(/hollow|hallow/.test(src))return JANELAS.hollow;
  return JANELAS.padrao;
 }
 document.querySelectorAll('.bc-l4-media .bc-l4-foto,.bc-l4-testwrap .bc-l4-foto,.bc-em-box .bc-em-foto').forEach(function(foto){
  var host=foto.parentElement;if(!host)return;
  var frame=host.querySelector('.bc-em-frame-ov,.bc-n23-frame-ov,.bc-f24-frame-ov');
  var box=janela(host);
  if(!frame){
   foto.style.left=box[0]+'%';foto.style.top=box[1]+'%';foto.style.width=box[2]+'%';foto.style.height=box[3]+'%';
   foto.style.clipPath='';return;
  }
  frame.style.cssText='position:absolute;left:'+box[0]+'%;top:'+box[1]+'%;width:'+box[2]+'%;height:'+box[3]+'%;object-fit:contain;z-index:4;pointer-events:none;background:transparent';
  setFotoBox(foto,box[0],box[1],box[2],box[3],voidPct(frame.getAttribute('src')));
 });
}finally{_busy=false}}
var t=null;
new MutationObserver(function(){clearTimeout(t);t=setTimeout(fix,40)})
 .observe(document.body,{childList:true,subtree:true});
fix();setTimeout(fix,300);setTimeout(fix,1000);
window.BC_MOLDURA_FOTO_FIX=fix;
})();
