/* ===== BLUE CASH — correção FICHAS 23/12 (frente fichas) =====
   Carregar DEPOIS de assets/catalogo-gfx/catalogo.js, antes de </body>:
   <script src="assets/bc-fichas-fix23.js"></script>
   - Foguinho pré-colorido por tema (Reze ROXO, nunca amarelo; sem hue-rotate),
     bulbo centrado no centro exato de cada bolinha preenchida, por ficha.
   - Chama externa Amaterasu só FORA do card (atrás da arte), sem invadir rótulos.
   - Testar: foto/nome/idade/função/#BC/especialidade nas posições daquela ficha;
     especialidade = só nome + glow, centralizada na caixa, com respiro interno.
   - Comprar/Coletar/Resgatar sempre antes de Testar. Selos de raridade intocados. */
(function(){
'use strict';
var FLAME_D={roxo:'hue-rotate(245deg) saturate(1.5)',vermelho:'hue-rotate(-34deg) saturate(2.2)',rosa:'hue-rotate(305deg) saturate(1.7)',preto:'grayscale(1) brightness(.16) contrast(1.4) drop-shadow(0 0 2px #fff) drop-shadow(0 0 5px rgba(180,120,255,.9))',azul:'hue-rotate(195deg) saturate(1.6)',ciano:'hue-rotate(165deg) saturate(1.6) brightness(1.1)',verde:'hue-rotate(105deg) saturate(1.6)',dourado:'hue-rotate(20deg) brightness(1.15)',laranja:'none',branco:'grayscale(1) brightness(2.4)'};
var ESP_EXEMPLO='BLATANDO TUDO'; /* nome longo p/ provar o respiro; troca aqui */
var css=''
+'.bc-l4-media,.bc-l4-testwrap{container-type:inline-size}'
+'.bc-fx23-fogo{position:absolute;pointer-events:none;z-index:6}'
+'.bc-fx23-outer{position:absolute;inset:-7.5cqw;z-index:0;pointer-events:none;border:9.5cqw solid transparent;border-image:url(assets/fx/fogo-moldura.webp) 70 / 9.5cqw / 0 stretch;box-sizing:border-box;mix-blend-mode:screen;opacity:1;animation:bcL3Flick .45s steps(2) infinite}'
+'.bc-l4-media.bc-fx23-hasouter,.bc-l4-testwrap.bc-fx23-hasouter{overflow:visible!important;margin:26px 18px 32px}'
+'.bc-l4-media.bc-fx23-hasouter>img.main,.bc-l4-testwrap.bc-fx23-hasouter>img.base{position:relative;z-index:1;border-radius:14px}'
+'.bc-fx23-ov{position:absolute;z-index:5;pointer-events:none;color:#fff;font-family:Rajdhani,"Segoe UI",sans-serif;font-weight:700;line-height:1;white-space:nowrap;text-shadow:0 1px 3px rgba(0,0,0,.85)}'
+'.bc-fx23-esp{position:absolute;z-index:5;pointer-events:none;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 4.5%;box-sizing:border-box;font-family:Archivo,Rajdhani,sans-serif;font-weight:900;letter-spacing:.03em;line-height:1.02}'
+'.bc-l4-testwrap .bc-l4-foto,.bc-l4-media .bc-l4-foto{z-index:3;object-fit:cover;border-radius:4%}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* Layouts medidos na arte. Sapphire: base 900. Templates: base 1254 (tabela FTH).
   foto:[x,y,w,h] nome/idade/funcao:[x,cy] esp:[cx,cy,larguraCaixa] num:[x,cy]
   dotsX/dotsY: centros das bolinhas; dot: diâmetro; cor: sprite da chama. */
function L9(o){var k=function(v){return v/9};return{foto:o.foto.map(k),nome:[k(o.nome[0]),k(o.nome[1])],idade:[k(o.idade[0]),k(o.idade[1])],funcao:[k(o.funcao[0]),k(o.funcao[1])],esp:[k(o.esp[0]),k(o.esp[1]),k(o.esp[2])],num:[k(o.num[0]),k(o.num[1])],dx:o.dx.map(k),dy:o.dy.map(k),dot:k(o.dot),cor:o.cor,glow:o.glow}}
function L12(o){var k=function(v){return v/12.54};return{foto:o.foto.map(k),nome:[k(o.nome[0]),k(o.nome[1])],idade:[k(o.idade[0]),k(o.idade[1])],funcao:[k(o.funcao[0]),k(o.funcao[1])],esp:[k(o.esp[0]),k(o.esp[1]),k(o.esp[2]||560)],num:o.num?[k(o.num[0]),k(o.num[1])]:null,dx:o.dx.map(k),dy:o.dy.map(k),dot:k(o.dot||40),cor:o.cor,glow:o.glow}}
var SAP_DX=[430,512,594,676,758],SAP_DY=[742,776,810,844,876];
function sap(fotoEsq,cor,glow){return L9({foto:fotoEsq?[38,38,246,246]:[618,38,246,246],
 nome:[196,480],idade:[196,538],funcao:[226,596],esp:[286,671,508],num:[734,671],
 dx:SAP_DX,dy:SAP_DY,dot:22,cor:cor,glow:glow})}
var LAYOUTS={
 'sae.webp':sap(false,'vermelho','#FF2D55'),'isagi.webp':sap(true,'azul','#38E1FF'),
 'bachira.webp':sap(false,'dourado','#FFC21A'),'reze.webp':sap(false,'roxo','#C478FF'),
 'uruma.webp':sap(true,'branco','#FFFFFF'),'gojo.webp':sap(false,'ciano','#22D3EE'),
 'ficha-template.webp':L12({foto:[693,84,495,514],nome:[215,324],idade:[215,405],funcao:[240,488],esp:[358,645],num:[878,697],dx:[478.6,596.6,714.6,835,956],dy:[815.5,900,985,1069.5,1155.5],dot:32,cor:'azul',glow:'#38E1FF'}),
 'ficha-template-hellokitty.webp':L12({foto:[722,76,470,502],nome:[250,328],idade:[250,410],funcao:[286,492],esp:[370,635],num:[886,695],dx:[631,741,847,955,1062],dy:[810,890,970,1050,1130],cor:'rosa',glow:'#FF8AC6'}),
 'ficha-template-kuromi.webp':L12({foto:[738,162,434,448],nome:[232,380],idade:[232,461],funcao:[276,540],esp:[355,680],num:[884,725],dx:[487,597,711,828,943],dy:[835,910,982,1053,1128],cor:'roxo',glow:'#C99BFF'}),
 'ficha-template-hallow.webp':L12({foto:[722,124,494,516],nome:[232,364],idade:[232,445],funcao:[262,525],esp:[350,690],num:[926,713],dx:[500,618,735,852,969],dy:[824,897,970,1043,1118],dot:34,cor:'preto',glow:'#B9BCD0'}),
 'ficha-template-zoro.webp':L12({foto:[706,86,476,500],nome:[206,322],idade:[206,405],funcao:[238,486],esp:[350,660],num:[880,695],dx:[479,596,716,836,956],dy:[815,898,980,1064,1148],cor:'verde',glow:'#39E58C'}),
 'ficha-template-reze.webp':L12({foto:[758,88,452,520],nome:[240,425],idade:[240,503],funcao:[276,581],esp:[385,705],num:[946,718],dx:[505,625,745,862,982],dy:[820,898,975,1052,1130],cor:'roxo',glow:'#C478FF'}),
 'ficha-template-natal.webp':L12({foto:[726,100,471,493],nome:[195,437],idade:[195,506],funcao:[222,575],esp:[360,705],num:[880,680],dx:[556.5,674.5,792.5,910.5,1028.5],dy:[844,918.5,992,1065.5,1140],dot:42,cor:'vermelho',glow:'#FFC21A'}),
 'ficha-template-anonovo.webp':L12({foto:[728,84,489,505],nome:[232,368],idade:[232,456],funcao:[264,538],esp:[385,680],num:[925,705],dx:[498,616,734,852,970],dy:[813,893.5,973,1053,1131],dot:37,cor:'dourado',glow:'#FFE08A'}),
 'ficha-template-sakayanagi.webp':L12({foto:[736,68,470,520],nome:[232,382],idade:[232,464],funcao:[266,545],esp:[380,690],num:[930,712],dx:[500,619,736,854,972],dy:[815,893,972,1050,1130],cor:'roxo',glow:'#B98CFF'}),
 'ficha-template-spider.webp':L12({foto:[708,96,478,484],nome:[206,325],idade:[206,405],funcao:[236,487],esp:[350,660],num:[900,700],dx:[480,597,717,838,958],dy:[815,900,985,1065,1153],cor:'vermelho',glow:'#FF3A3A'}),
 'ficha-template-tempest.webp':L12({foto:[736,100,476,488],nome:[228,330],idade:[228,411],funcao:[266,491],esp:[352,655],num:[930,690],dx:[506,622,740,856,974],dy:[788,862,936,1010,1086],dot:42,cor:'azul',glow:'#2E9BFF'}),
 'ficha-template-dandadan.webp':L12({foto:[706,106,424,440],nome:[218,332],idade:[218,412],funcao:[250,495],esp:[350,650],num:[866,672],dx:[480,595,710,828,947],dy:[802,887,974,1060,1148],cor:'dourado',glow:'#FFF200'}),
 'ficha-template-fnaf.webp':L12({foto:[722,198,490,420],nome:[222,337],idade:[222,421],funcao:[250,505],esp:[358,672],num:[910,712],dx:[486,601,720,842,963],dy:[817,896,974,1052,1130],cor:'vermelho',glow:'#FF6A6A'}),
 'ficha-template-playtime.webp':L12({foto:[722,98,482,488],nome:[212,333],idade:[212,415],funcao:[246,497],esp:[360,665],num:[920,700],dx:[482,602,720,844,967],dy:[815,897,978,1058,1140],cor:'dourado',glow:'#FFD21F'}),
 'ficha-template-fem.webp':L12({foto:[692,84,497,518],nome:[285,324],idade:[285,405],funcao:[285,488],esp:[358,645],num:[878,700],dx:[477.5,594.5,713,834,955],dy:[816,900.5,985.5,1070,1156],dot:31,cor:'rosa',glow:'#FF8FC2'}),
 'ficha-template-top1.webp':L12({foto:[692,84,497,518],nome:[285,324],idade:[285,405],funcao:[285,488],esp:[358,645],num:[878,700],dx:[477.5,594.5,713,834,955],dy:[816,900.5,985.5,1070,1156],dot:31,cor:'roxo',glow:'#D273FF'}),
 'ficha-template-67.webp':L12({foto:[722,104,490,490],nome:[200,366],idade:[200,441],funcao:[215,519],esp:[355,705],num:null,dx:[475,590,712,830,947],dy:[843,919,996,1072,1149],dot:36,cor:'azul',glow:'#6FA0FF'})
};
function layoutOf(img){
 if(!img)return null;
 var _fl=img.dataset&&img.dataset.flame;
 var src=(img.getAttribute('src')||'').split('?')[0],file=src.substring(src.lastIndexOf('/')+1);
 if(LAYOUTS[file])return LAYOUTS[file];
 if(/ficha-hello-kitty/.test(file))return LAYOUTS['ficha-template-hellokitty.webp'];
 if(/ficha-kuromi/.test(file))return LAYOUTS['ficha-template-kuromi.webp'];
 if(/ficha-kaneki/.test(file))return LAYOUTS['ficha-template.webp'];
 if(/ficha-natal/.test(file))return LAYOUTS['ficha-template-natal.webp'];
 if(/ficha-ano-novo/.test(file))return LAYOUTS['ficha-template-anonovo.webp'];
 /* Onda1/Onda2: layouts padronizados por template (foto/nome/idade/função/esp/dots) */
 var cor=/manga|pb/.test(src)?'branco':'azul',glow=cor==='branco'?'#FFFFFF':'#38E1FF';
 function G(foto,nome,idade,funcao,esp,num,dx,dy,dot){return{foto:foto,nome:nome,idade:idade,funcao:funcao,esp:esp,num:num,dx:dx,dy:dy,dot:dot,cor:cor,glow:glow}}
 if(src.indexOf('assets/onda2/')>-1)return G([76.5,4,20,32],[13,38.5],[13,44],[13,49.5],[30,57,52],[88,57],[61,69.5,78,86.5,95],[66,72,78,84,90],2.2);
 if(src.indexOf('onda1-thorfinn')>-1)return G([81,5,15,20],[8,55],[8,60],[8,65],[32,72,48],[80,72],[55,63,71,79,87],[80,84.5,89,93.5,97.5],2);
 if(src.indexOf('onda1-jjk-b')>-1)return G([8,78,16,16],[8,17],[8,21],[8,24],[50,68,80],[15,94],[45,55,65,75,85],[82,86,90,94,97.5],1.8);
 if(src.indexOf('onda1-jjk-a')>-1)return G([4,14,20,24],[22,44],[22,48],[22,52],[28,63,45],[86,40],[38,48,58,68,78],[76,81,86,91,96],2);
 if(src.indexOf('assets/onda1/')>-1)return G([69,14,24,24],[57,44],[57,48],[57,52],[28,63,45],[86,40],[38,48,58,68,78],[76,81,86,91,96],2);
 return null;
}
function attrPoints(){
 var d=[1,1,1,1,1],keys=['velocidade','sensi','movimentacao','posicionamento','defesa'];
 try{var s=JSON.parse(localStorage.getItem('bc_attr_points')||'null');
  if(s)keys.forEach(function(k,i){if(s[k]!=null)d[i]=Math.max(1,Math.min(5,+s[k]||1))})}catch(e){}
 if(window.BC_ATTR_POINTS)keys.forEach(function(k,i){
  if(window.BC_ATTR_POINTS[k]!=null)d[i]=Math.max(1,Math.min(5,+window.BC_ATTR_POINTS[k]||1))});
 return d;
}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){
 return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function userData(){
 var u={nick:'SEU NOME',age:'—',funcao:'BLUE CASH',num:'001',esp:''};
 try{if(window.me){u.nick=me.nick||me.display_name||u.nick;u.age=me.age||u.age;
  u.funcao=me.status||u.funcao;
  if(me.bc_number!=null)u.num=String(me.bc_number).padStart(3,'0')}}catch(e){}
 try{u.esp=localStorage.getItem('bc_especialidade_equip')||''}catch(e){}
 return u;
}
/* foguinhos + chama externa + foto na posição da ficha (card e testar) */
function decorate(host,img,isTest){
 var L=layoutOf(img);if(!L||host.dataset.fx23)return;host.dataset.fx23='1';
 if(img.dataset&&img.dataset.flame)L=Object.assign({},L,{cor:img.dataset.flame});
 /* remove a versão anterior (núcleo 23) p/ não duplicar; mantém as classes
    bc-n23-* nos nossos elementos p/ o observer antigo não re-adicionar */
 host.querySelectorAll('.bc-n23-flames,.bc-n23-outer,.bc-l4-attr-flames').forEach(function(n){n.remove()});
 var outer=document.createElement('div');
 outer.className='bc-fx23-outer bc-n23-outer';outer.setAttribute('aria-hidden','true');
 outer.style.filter=(window.bcFlameFilter?bcFlameFilter(L.cor):'');
 host.insertBefore(outer,host.firstChild);host.classList.add('bc-fx23-hasouter');
 var pts=attrPoints(),h='<div class="bc-n23-flames" aria-hidden="true" style="position:absolute;inset:0;z-index:6;pointer-events:none">';
 for(var ri=0;ri<5;ri++)for(var i=0;i<pts[ri];i++)
  h+='<img class="bc-fx23-fogo" src="assets/fx/fogo-ponto-crop.webp" alt="" style="left:'
    +L.dx[i]+'%;top:'+L.dy[ri]+'%;width:3.4%;transform:translate(-50%,-62%);filter:'
    +((typeof FLAME_D!=='undefined'&&FLAME_D[L.cor])||'')+'">';
 host.insertAdjacentHTML('beforeend',h+'</div>');
 var foto=host.querySelector('.bc-l4-foto');
 if(foto){foto.style.left=L.foto[0]+'%';foto.style.top=L.foto[1]+'%';
  foto.style.width=L.foto[2]+'%';foto.style.height=L.foto[3]+'%'}
 if(isTest)overlayTest(host,L);
}
function overlayTest(host,L){
 var u=userData(),esp=u.esp||ESP_EXEMPLO;
 var espBox=host.querySelector('.bc-l4-espbox');
 if(espBox){var b=espBox.querySelector('b');if(b&&b.textContent.trim())esp=b.textContent.trim();
  espBox.style.display='none'}
 var old=host.querySelector('.bc-n23-esp-nome');if(old)old.remove();
 function ov(txt,pos,size,extra){
  return '<div class="bc-fx23-ov" style="left:'+pos[0]+'%;top:'+pos[1]
   +'%;transform:translateY(-50%);font-size:'+size+'cqw;'+(extra||'')+'">'+esc(txt)+'</div>'}
 var h=ov(u.nick,L.nome,3.6)+ov(u.age,L.idade,3.6)+ov(u.funcao,L.funcao,3.4);
 if(L.num)h+=ov(u.num,L.num,5.2,'font-weight:900');
 /* especialidade: só nome+glow, centralizada NA caixa desta ficha, com respiro */
 var w=L.esp[2],fs=Math.min(4.4,((w-9)*0.92)/(Math.max(6,esp.length)*0.68));
 h+='<div class="bc-fx23-esp" style="left:'+(L.esp[0]-w/2)+'%;top:'+L.esp[1]
  +'%;width:'+w+'%;transform:translateY(-50%);font-size:'+fs+'cqw;color:'+L.glow
  +';background:rgba(3,4,12,.88);border-radius:2.2cqw;padding-top:1.6cqw;padding-bottom:1.6cqw'
  +';text-shadow:0 0 1.8cqw '+L.glow+',0 0 4cqw '+L.glow+'">'+esc(esp.toUpperCase())+'</div>';
 host.insertAdjacentHTML('beforeend',h);
}
function btnOrder(){
 document.querySelectorAll('.bc-l4-btns,.bc-l2-btns,.bc-shop-btns').forEach(function(box){
  var btns=Array.from(box.querySelectorAll('button'));
  var test=btns.filter(function(b){return /^Testar$/i.test(b.textContent.trim())})[0];
  var buy=btns.filter(function(b){return /^(Comprar|Coletar|Resgatar|Equipar|Ver no BLUE PASS)/i.test(b.textContent.trim())})[0];
  if(test&&buy&&(test.compareDocumentPosition(buy)&Node.DOCUMENT_POSITION_FOLLOWING))
   box.insertBefore(buy,test);
 });
}
var _io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){
 es.forEach(function(e){if(e.isIntersecting){var m=e.target,img=m.querySelector('img.main');
  if(img&&layoutOf(img))decorate(m,img,false);_io.unobserve(m)}})},{rootMargin:'400px'}):null;
function run(){
 document.querySelectorAll('.bc-l4-media:not([data-fx23])').forEach(function(m){
  var img=m.querySelector('img.main');if(!img||!layoutOf(img))return;
  if(_io)_io.observe(m);else decorate(m,img,false)});
 document.querySelectorAll('.bc-l4-testwrap').forEach(function(w){
  var img=w.querySelector('img.base');if(img&&layoutOf(img))decorate(w,img,true)});
 btnOrder();
}
var t=null;
new MutationObserver(function(){clearTimeout(t);t=setTimeout(run,60)})
 .observe(document.body,{childList:true,subtree:true});
setTimeout(run,200);setTimeout(run,900);
window.BC_FICHAS_FIX23={run:run,layouts:LAYOUTS};
})();
