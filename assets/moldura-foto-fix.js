/* BLUE CASH 25/12 — foto POR BAIXO do recorte da moldura da ficha: camada recorte (borda+ícones, centro transparente) por cima da foto centralizada na janela exata.
   A moldura é PNG/WebP com centro transparente e fica por cima da foto.
   Vale testar/comprar/equipar: card, modal, prévia de perfil, avatar equipado e ficha. */
(function(){'use strict';
function voidPct(src){return /assets\/moldura\//.test(src||'')?7.42:21.56}
function setFotoBox(foto,left,top,w,h){
 foto.style.left=left+'%';foto.style.top=top+'%';
 foto.style.width=w+'%';foto.style.height=h+'%';
 foto.style.objectFit='cover';foto.style.clipPath='';foto.style.zIndex='1';
}
var _busy=false,_obs=null;
function setCss(el,css){if(el.dataset.bcCss===css)return;el.dataset.bcCss=css;el.style.cssText=css}
function fix(){if(_busy)return;_busy=true;if(_obs)_obs.disconnect();try{
 /* 1) card/testar moldura: foto inteira atrás, moldura transparente por cima */
 document.querySelectorAll('.bc-l4-framebox').forEach(function(box){
  var frame=box.querySelector('img.frame'),foto=box.querySelector('.foto');
  if(!frame||!foto)return;
  setCss(foto,'position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;z-index:1;clip-path:none;border-radius:0;animation:none');foto.dataset.bcFotoLock='1';
  setCss(frame,'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:3;pointer-events:none;background:transparent;animation:none');
  if(box.style.overflow!=='hidden')box.style.overflow='hidden';frame.loading='lazy';frame.decoding='async';
 });
 /* 2) avatar perfil: foto inteira atrás da moldura transparente */
 document.querySelectorAll('.pf-head .plav,.bc-em-av').forEach(function(av){
  var frame=av.querySelector('.bc-f24-frame-ov,.bc-em-frame-ov,.bc-n23-frame-ov');
  var lav=av.querySelector('.lav')||av.querySelector('img:not(.bc-f24-frame-ov):not(.bc-em-frame-ov):not(.bc-n23-frame-ov)');
  if(!frame||!lav)return;
  if(av.classList.contains('plav')){av.style.width='96px';av.style.height='96px';av.style.position='relative';av.style.flex='none'}
  setCss(lav,'position:absolute;left:0;top:0;width:100%;height:100%;border:none;border-radius:0;overflow:hidden;box-shadow:none;z-index:1;display:grid;place-items:center');
  var im=lav.tagName==='IMG'?lav:lav.querySelector('img');
  if(im&&im!==lav)setCss(im,'width:100%;height:100%;object-fit:cover;display:block;animation:none');
  if(lav.tagName==='IMG')lav.style.objectFit='cover';
  setCss(frame,'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:3;pointer-events:none;background:transparent;animation:none');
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
 /* recorte da moldura da arte: [cropL,cropT,cropW,cropH, innerL,innerT,innerW,innerH] % da ficha.
    Foto fica POR BAIXO do recorte, centralizada na janela interna exata. */
 var RECORTES={
  hello:[51.46, 0.0, 48.54, 52.5, 59.0, 9.0, 33.8, 36.0],
  kaneki:[48.91, 0.0, 51.09, 54.22, 57.2, 8.5, 35.5, 37.0],
  kuromi:[51.5, 0.0, 48.5, 52.5, 59.0, 9.0, 33.8, 36.0],
  hollow:[51.28, 3.27, 48.72, 54.31, 59.5, 12.0, 36.0, 38.0],
  'kuromi-dark':[53.35, 7.18, 45.61, 47.13, 60.5, 15.0, 31.5, 32.5],
  uruma:[0.0, 0.0, 36.71, 36.71, 5.0, 5.0, 26.0, 26.0],
  'subaru-gif':[0.0, 0.0, 36.67, 36.67, 5.0, 5.0, 26.0, 26.0]};
 function chave(host){
  var k=host.dataset.f24dFicha;if(k&&RECORTES[k])return k;
  var img=host.querySelector('img.main,img.base'),src=(img&&img.getAttribute('src')||'').toLowerCase();
  if(/subaru/.test(src))return 'subaru-gif';if(/uruma/.test(src))return 'uruma';
  if(/kaneki/.test(src))return 'kaneki';if(/hello/.test(src))return 'hello';
  if(/kuromi/.test(src))return /template-kuromi|dark/.test(src)?'kuromi-dark':'kuromi';
  if(/hollow|hallow/.test(src))return 'hollow';return null;
 }
 document.querySelectorAll('.bc-l4-media .bc-l4-foto,.bc-l4-testwrap .bc-l4-foto,.bc-em-box .bc-em-foto').forEach(function(foto){
  var host=foto.parentElement;if(!host)return;
  var frame=host.querySelector('.bc-em-frame-ov,.bc-n23-frame-ov,.bc-f24-frame-ov');
  var box=janela(host),key=chave(host),rec=key&&RECORTES[key];
  if(rec){
   /* foto por baixo, exatamente na janela interna */
   setCss(foto,'position:absolute;left:'+rec[4]+'%;top:'+rec[5]+'%;width:'+rec[6]+'%;height:'+rec[7]+'%;object-fit:cover;object-position:center;border-radius:3.5%;z-index:2;clip-path:inset(0 round 3.5%);animation:none');
   foto.dataset.bcFotoLock='1';
   var ov=host.querySelector('.bc-ficha-recorte');
   if(!ov){ov=document.createElement('img');ov.className='bc-ficha-recorte';ov.alt='';ov.draggable=false;host.appendChild(ov)}
   var src='assets/fichas-recorte/'+key+'-recorte.webp?v=recorte3';
   if(ov.getAttribute('src')!==src)ov.src=src;
   setCss(ov,'position:absolute;left:'+rec[0]+'%;top:'+rec[1]+'%;width:'+rec[2]+'%;height:'+rec[3]+'%;object-fit:fill;z-index:3;pointer-events:none;background:transparent;animation:none');
  }else{
   var ix=box[2]*0.045,iy=box[3]*0.045;
   setCss(foto,'position:absolute;left:'+(box[0]+ix)+'%;top:'+(box[1]+iy)+'%;width:'+(box[2]-ix*2)+'%;height:'+(box[3]-iy*2)+'%;object-fit:cover;object-position:center;border-radius:4%;z-index:2;clip-path:inset(0 round 4%);animation:none');
   foto.dataset.bcFotoLock='1';
  }
  if(frame)setCss(frame,'position:absolute;left:'+box[0]+'%;top:'+box[1]+'%;width:'+box[2]+'%;height:'+box[3]+'%;object-fit:contain;z-index:4;pointer-events:none;background:transparent;animation:none');
 });
}finally{_busy=false;if(_obs)_obs.observe(document.body,{childList:true,subtree:true})}}
var t=null;
_obs=new MutationObserver(function(muts){
 /* só reage se entrou ficha/moldura/foto nova — mutação de texto/contador não re-renderiza */
 var rel=muts.some(function(m){return Array.prototype.some.call(m.addedNodes,function(n){
  return n.nodeType===1&&(n.matches&&n.matches('.bc-l4-media,.bc-l4-testwrap,.bc-l4-foto,.bc-em-foto,.bc-l4-framebox,.pf-head,.bc-em-box')||n.querySelector&&n.querySelector('.bc-l4-foto,.bc-em-foto,.bc-l4-framebox'))})});
 if(!rel)return;clearTimeout(t);t=setTimeout(fix,60)});
_obs.observe(document.body,{childList:true,subtree:true});
fix();setTimeout(fix,300);setTimeout(fix,1000);
window.BC_MOLDURA_FOTO_FIX=fix;
})();
