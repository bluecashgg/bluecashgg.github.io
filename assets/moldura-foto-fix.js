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
function fix(){
 /* 1) card/testar moldura: foto recortada no vão, moldura por cima */
 document.querySelectorAll('.bc-l4-framebox').forEach(function(box){
  var frame=box.querySelector('img.frame'),foto=box.querySelector('.foto');
  if(!frame||!foto)return;
  var v=voidPct(frame.getAttribute('src'));
  foto.style.cssText='position:absolute;left:'+v+'%;top:'+v+'%;width:'+(100-2*v)+'%;height:'+(100-2*v)+'%;object-fit:cover;z-index:1;clip-path:inset(0 round 6%);border-radius:6%';
  frame.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:3;pointer-events:none;background:transparent';
  box.style.overflow='hidden';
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
 /* 3) ficha (loja/testar/equipada): moldura alinhada EXATAMENTE na janela da foto,
       foto encolhida pro vão — nunca por cima nem pra fora */
 document.querySelectorAll('.bc-l4-media .bc-l4-foto,.bc-l4-testwrap .bc-l4-foto,.bc-em-box .bc-em-foto').forEach(function(foto){
  var host=foto.parentElement;if(!host)return;
  var frame=host.querySelector('.bc-em-frame-ov,.bc-n23-frame-ov,.bc-f24-frame-ov');
  if(!frame){
   if(foto.dataset.bcVoidBox){var b=foto.dataset.bcVoidBox.split(',').map(Number);
    foto.style.left=b[0]+'%';foto.style.top=b[1]+'%';foto.style.width=b[2]+'%';foto.style.height=b[3]+'%';
    foto.style.clipPath='';delete foto.dataset.bcVoidBox;}
   return;
  }
  var box;
  if(foto.dataset.bcVoidBox)box=foto.dataset.bcVoidBox.split(',').map(Number);
  else{
   box=[parseFloat(foto.style.left),parseFloat(foto.style.top),parseFloat(foto.style.width),parseFloat(foto.style.height)];
   if(box.some(isNaN))return;
   foto.dataset.bcVoidBox=box.join(',');
  }
  frame.style.left=box[0]+'%';frame.style.top=box[1]+'%';
  frame.style.width=box[2]+'%';frame.style.height=box[3]+'%';
  frame.style.zIndex='4';frame.style.pointerEvents='none';frame.style.objectFit='contain';frame.style.background='transparent';
  setFotoBox(foto,box[0],box[1],box[2],box[3],voidPct(frame.getAttribute('src')));
 });
}
var t=null;
new MutationObserver(function(){clearTimeout(t);t=setTimeout(fix,40)})
 .observe(document.body,{childList:true,subtree:true});
fix();setTimeout(fix,300);setTimeout(fix,1000);
window.BC_MOLDURA_FOTO_FIX=fix;
})();
