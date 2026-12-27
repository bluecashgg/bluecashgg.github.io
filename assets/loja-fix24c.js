/* BLUE CASH — loja fix 24/12 (c): busca pequena, entradas animadas
   (Glitch Fatal de volta na frente), molduras boas na frente,
   especialidade na caixa certa da ficha, testar banner/moldura =
   prévia exata do perfil público (#me sem controles de dono),
   imagens lazy (animadas pesadas só carregam perto da tela).
   Carregar DEPOIS do merge do catálogo (bc-catalogo-merge). */
(function(){'use strict';
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
function ls(k){try{return localStorage.getItem(k)||''}catch(e){return''}}
var _stats=null,_statsPromise=null;
function ensureStats(){
 var m=null;try{m=(typeof me!=='undefined'&&me)?me:null}catch(e){}
 if(!m||m.bc_number==null||typeof api!=='function')return Promise.resolve(null);
 if(_stats&&_stats.bc_number===m.bc_number)return Promise.resolve(_stats);
 if(_statsPromise)return _statsPromise;
 _statsPromise=api('/rest/v1/player_points?select=*&bc_number=eq.'+m.bc_number).then(function(r){
  var row=r&&r.ok&&Array.isArray(r.d)?r.d[0]:null;
  if(row){_stats=row;m.points=row.points;m.rank=row.rank;m.week_points=row.week_points;m.games=row.games}
  return _stats;
 }).catch(function(){return null}).finally(function(){_statsPromise=null});
 return _statsPromise;
}
function meInfo(){
 var m=null;try{m=(typeof me!=='undefined'&&me)?me:null}catch(e){}
 var st=window.__bcMeStats||null;
 if(!st){var cells=document.querySelectorAll('.pf-head .pf-st > div b');if(cells.length>=4){var vals=[].map.call(cells,function(c){return c.textContent.trim()});if(vals.some(function(v){return v&&v!=='—'}))st={points:vals[0],rank:String(vals[1]).replace('#',''),week_points:vals[2],games:vals[3]}}}
 return{
  nick:(m&&(m.nick||m.display_name))||'SEU NICK',
  photo:(m&&(m.photo_url||m.avatar_url))||'',
  bc:(m&&m.bc_number!=null)?String(m.bc_number).padStart(3,'0'):'000',
  status:(m&&m.status)||'BLUE CASH',
  age:(m&&m.age)||'',
  esp:ls('bc_especialidade_equip')||((m&&m.function)||''),
  pontos:(st&&st.points!=null&&st.points!=='')?st.points:((m&&m.points!=null)?m.points:(window.SHOP_PTS!=null?window.SHOP_PTS:'—')),
  posicao:(st&&st.rank)?('#'+st.rank):((m&&(m.rank||m.position))?('#'+(m.rank||m.position)):'—'),
  semana:(st&&st.week_points!=null&&st.week_points!=='')?st.week_points:((m&&m.week_points!=null)?m.week_points:'—'),
  partidas:(st&&st.games!=null&&st.games!=='')?st.games:((m&&m.games!=null)?m.games:'—'),
  exemplo:!m
 };
}
function findItem(id){
 var cat=window.BC_LOJA4_CAT||{};
 for(var mode in cat)for(var c in cat[mode]){
  var f=(cat[mode][c]||[]).filter(function(x){return x.id===id})[0];
  if(f)return{it:f,mode:mode,cat:c};
 }
 return null;
}

/* ---------- catálogo: Glitch Fatal de volta + molduras boas na frente ---------- */
(function ordenar(){
 var cat=window.BC_LOJA4_CAT;if(!cat||!cat.premium)return;
 var ent=cat.premium.entrada=cat.premium.entrada||[];
 var gi=ent.findIndex(function(x){return /glitch/i.test(x.id+' '+x.n)});
 if(gi<0){
  ent.unshift({id:'entrada-v2-glitch-fatal',n:'Entrada Glitch Fatal',p:'R$ 9,90',r:'limitada',gif:1,
   img:'assets/catalogo-gfx/entradas/glitch-fatal.webp',
   d:'A tela quebra em glitch e a sua ficha surge do erro. Pra quem chega bugando o lobby.'});
 }else if(gi>0){ent.unshift(ent.splice(gi,1)[0])}
 var boas=['moldura-v2-hello-kitty-pink','moldura-v2-natal-noite-magica','moldura-v2-cinnamoroll-nuvem','moldura-v2-rize-devoradora'];
 var mol=cat.premium.moldura=cat.premium.moldura||[];
 var frente=boas.map(function(id){return mol.filter(function(x){return x.id===id})[0]}).filter(Boolean);
 cat.premium.moldura=frente.concat(mol.filter(function(x){return boas.indexOf(x.id)<0}));
})();

/* ---------- CSS ---------- */
var css=document.createElement('style');css.id='bc-loja-fix24c-css';
css.textContent=[
 /* busca pequena */
 '.bc-f24-search{display:flex;align-items:center;gap:10px;margin:0 0 14px;flex-wrap:wrap}',
 '.bc-f24-searchbox{position:relative;width:min(340px,100%)}',
 '.bc-f24-searchbox input{width:100%;height:38px;padding:0 34px 0 38px!important;border-radius:999px;border:1px solid rgba(76,125,255,.45);background:rgba(5,10,28,.85);color:#fff;font:600 13.5px var(--font-display,sans-serif);outline:none;box-sizing:border-box}',
 '.bc-f24-searchbox input:focus{border-color:var(--cy,#38E1FF);box-shadow:0 0 0 3px rgba(56,225,255,.18)}',
 '.bc-f24-searchbox input::placeholder{color:rgba(180,200,235,.55)}',
 '.bc-f24-ico{position:absolute;left:13px;top:50%;transform:translateY(-50%);color:var(--cy,#38E1FF);pointer-events:none;line-height:0}',
 '.bc-f24-clear{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:26px;height:26px;border-radius:50%;border:0;background:rgba(76,125,255,.25);color:#fff;cursor:pointer;display:none;line-height:1}',
 '.bc-f24-count{font:700 11px var(--font-mono,monospace);letter-spacing:.1em;color:var(--so,#9fb0cf)}',
 '.bc-f24-empty{grid-column:1/-1;text-align:center;padding:34px 18px}',
 /* entrada: animação por cima da ficha+foto (abaixo do selo), aparecendo */
 '.bc-l4-media img.entrada-gif,.bc-l4-media img.entrada-poster{z-index:4;opacity:1;position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}',
 '.bc-l4-media img{color:transparent}',
 '.bc-l4-testwrap img.ov{z-index:4;transition:opacity .45s ease}',
 '.bc-l4-testwrap img.ov.f24-fade{opacity:0}',
 /* especialidade: caixa exata da ficha padrão (centro 28,5%/51,4%, larg. 44,7%) */
 '.bc-n23-esp-nome{left:6.2%!important;top:47%!important;width:44.7%!important;height:8.8%!important;font-size:min(27px,5.4cqw)!important;white-space:nowrap}',
 /* prévia exata do perfil público */
 '.bc-f24-profile{max-width:560px;margin:0 auto;text-align:left;position:relative}',
 '.bc-f24-profile .pf{user-select:none;-webkit-user-select:none}',
 '.bc-f24-profile .plav{position:relative}',
 '.bc-f24-frame-ov{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:4;pointer-events:none;background:transparent}',
 '.bc-f24-strip{margin-top:10px;text-align:center;font:700 10.5px var(--font-mono,monospace);letter-spacing:.12em;color:var(--so,#9fb0cf)}',
 '.bc-f24-wm{position:absolute;right:10px;bottom:34px;pointer-events:none;z-index:8;font:900 13px var(--font-display,sans-serif);color:rgba(255,255,255,.55);text-shadow:0 1px 4px #000;letter-spacing:.12em}',
 '.bc-f24-profile .pf-id h1{white-space:normal;overflow-wrap:anywhere;max-width:100%}',
 '.bc-f24-profile .pf-head{border-radius:18px;margin-top:0;overflow:hidden;position:relative;isolation:isolate;background:#070d26;padding:26px 22px}',
 '.bc-f24-headbg{position:absolute;inset:0;z-index:0;line-height:0}',
 '.bc-f24-headbg img{width:100%;height:100%;object-fit:cover;object-position:center;display:block}',
 '.bc-f24-headbg:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(4,8,28,.74),rgba(4,8,28,.36) 55%,rgba(4,8,28,.6)),linear-gradient(180deg,rgba(4,8,28,.16),rgba(4,8,28,.8))}',
 '.bc-f24-profile .pf-head>*:not(.bc-f24-headbg){position:relative;z-index:2}',
 '.bc-f24-profile .pf-id h1,.bc-f24-profile .pf-st{text-shadow:0 2px 10px rgba(0,0,0,.85)}',
 '.bc-f24-profile .plsp{text-shadow:0 0 10px rgba(56,225,255,.95),0 0 22px rgba(56,225,255,.55)}',
 '.bc-f24-profile .pf-id{min-width:0}'
].join('\n');
document.head.appendChild(css);

/* ---------- lazy: animadas pesadas só perto da tela ---------- */
var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){
 es.forEach(function(e){
  if(!e.isIntersecting)return;
  var im=e.target;io.unobserve(im);
  if(im.dataset.src){im.src=im.dataset.src;delete im.dataset.src}
 });
},{rootMargin:'600px 0px'}):null;
function lazyScan(root){
 (root||document).querySelectorAll('.bc-l4-media img,.bc-l4-framebox img,.bc-banner-card img').forEach(function(im){
  if(!im.getAttribute('loading'))im.loading='lazy';
  im.decoding='async';
  if(im.dataset.src&&io)io.observe(im);
  else if(im.dataset.src){im.src=im.dataset.src;delete im.dataset.src}
 });
}

/* ---------- busca pequena (modo atual, SÓ na categoria ativa: aba BANNER
   buscando "Natal" nunca retorna moldura/ficha de outra categoria) ---------- */
var RAR={lock:'LOCK',limitada:'LIMITADA',mitica:'MÍTICA',lendaria:'LENDÁRIA',epica:'ÉPICA',rara:'RARA',comum:'COMUM'};
var CATN={ficha:'Ficha',banner:'Banner',entrada:'Entrada',moldura:'Moldura',especialidade:'Especialidade'};
var query='';
function seal(it){var esq=/uruma|subaru/i.test(it.id+' '+it.n);var hol=/hollow|hallow/i.test(it.id+' '+it.n);return '<span class="bc-l4-seal bc-rar-'+(it.r||'comum')+'"'+(hol?' style="left:10px;right:auto;top:auto;bottom:10px"':esq?' style="left:auto;right:10px;top:10px"':'')+'>'+(RAR[it.r]||'COMUM')+(it.gif?' • GIF':'')+'</span>'}
function fotoStyle(it){if(/uruma/i.test(it.id+' '+it.n))return ' style="left:4.56%;top:4.56%;width:27.1%;height:27.1%;z-index:1;clip-path:none;border-radius:0"';if(/subaru/i.test(it.id+' '+it.n))return ' style="left:4.2%;top:4.2%;width:27.6%;height:27.6%;z-index:1;clip-path:none;border-radius:0"';return ''}
function owned(){try{return JSON.parse(localStorage.getItem('bc_owned')||'[]')}catch(e){return[]}}
function cardHTML(f){
 var it=f.it,cat=f.cat,u=meInfo(),foto=u.photo,media='';
 if(cat==='especialidade'){
  media='<div class="bc-l4-media" style="aspect-ratio:auto;padding:14px"><div class="bc-l4-espbox" style="--rc:'+(it.col||'#38E1FF')+'"><small>ESPECIALIDADE</small><b>'+esc(it.n)+'</b></div>'+seal(it)+'</div>';
 }else if(cat==='moldura'){
  media='<div class="bc-l4-media"><div class="bc-l4-framebox">'
   +(foto?'<img class="foto" loading="lazy" decoding="async" src="'+esc(foto)+'" alt="Sua foto">':'<div class="foto" style="position:absolute;inset:0;background:#0b1e5b;border-radius:14px"></div>')
   +'<img class="frame" loading="lazy" decoding="async" fetchpriority="low" src="'+esc(it.img)+'" alt=""></div>'+seal(it)+'</div>';
 }else if(cat==='entrada'){
  media='<div class="bc-l4-media"><img class="main" loading="lazy" decoding="async" src="ficha-template.webp" alt="Sua ficha atual">'
   +(foto?'<img class="bc-l4-foto" loading="lazy" decoding="async" src="'+esc(foto)+'" alt="Sua foto">':'')
   +'<img class="entrada-poster" loading="lazy" decoding="async" data-entrada-src="'+esc(it.img)+'" src="'+esc(/\.webp$/i.test(it.img)?it.img.replace(/\.webp$/i,'-poster.webp'):it.img)+'" alt="'+esc(it.n)+' — toque em Testar para ver a entrada">'+seal(it)+'</div>';
 }else{
  media='<div class="bc-l4-media'+(cat==='banner'?' banner':'')+'"><img class="main" loading="lazy" decoding="async" fetchpriority="low" src="'+esc(it.img)+'" alt="'+esc(it.n)+'"'+(typeof it.flame==='string'?' data-flame="'+esc(it.flame)+'"':'')+'>'
   +(cat==='ficha'&&foto?'<img class="bc-l4-foto"'+fotoStyle(it)+' loading="lazy" decoding="async" src="'+esc(foto)+'" alt="Sua foto">':'')
   +seal(it)+'</div>';
 }
 var has=owned().indexOf(it.id)>=0;
 var buy=it.pass?'<button type="button" class="bc-btn gold" data-l4pass="1">Ver no BLUE PASS</button>'
  :has?'<span class="bc-pill" style="color:var(--ok)">VOCÊ TEM</span>'
  :'<button type="button" class="bc-btn gold" data-l4buy="'+esc(it.id)+'">'+(f.mode==='pontos'?(it.p==='GRÁTIS'?'Coletar':'Resgatar'):'Comprar')+'</button>';
 return '<div class="bc-panel bc-l4-card'+(it.flame?' bc-l4-flame':'')+'">'+media
  +'<div class="bc-l4-name">'+esc(it.n)+'</div><p class="bc-l4-desc">'+esc(it.d||'')+'</p>'
  +'<div class="bc-l4-foot"><span class="bc-l4-price'+(f.mode==='pontos'?' pts':'')+'">'+esc(it.p)+'</span>'
  +'<span class="bc-l4-btns">'+buy+'<button type="button" class="bc-btn cy" data-l4test="'+esc(it.id)+'">Testar</button></span></div></div>';
}
function catAtiva(){
 var c=window.bcLoja2Tab;
 if(!CATN[c]){
  var t=document.querySelector('[data-bcl2tab].on');
  c=t?t.dataset.bcl2tab:'ficha';
 }
 return CATN[c]?c:'ficha';
}
function buscar(q){
 var mode=window.bcQaShopMode==='pontos'?'pontos':'premium';
 var cat=(window.BC_LOJA4_CAT||{})[mode]||{};
 var out=[],nq=norm(q),c=catAtiva();
 (cat[c]||[]).forEach(function(it){
  if(norm(it.n+' '+(it.d||'')+' '+(CATN[c]||c)).indexOf(nq)>=0)out.push({it:it,mode:mode,cat:c});
 });
 return out;
}
function aplicarBusca(){
 var grid=document.querySelector('.bc-l4-grid:not(.bc-f24-results)');
 var res=document.querySelector('.bc-f24-results');
 var count=document.querySelector('.bc-f24-count');
 var clear=document.querySelector('.bc-f24-clear');
 if(clear)clear.style.display=query?'block':'none';
 if(!grid||!res)return;
 if(!query){
  res.style.display='none';res.innerHTML='';grid.style.display='';
  if(count)count.textContent='';
  return;
 }
 var hits=buscar(query),show=hits.slice(0,60);
 grid.style.display='none';res.style.display='';
 res.innerHTML=show.length?show.map(cardHTML).join('')
  :'<div class="bc-panel bc-f24-empty"><b>Nada com “'+esc(query)+'” em '+(CATN[catAtiva()]||'Ficha')+'</b><p class="so" style="margin:6px 0 0">A busca fica nesta categoria. Troque de aba pra buscar em outra.</p></div>';
 if(count)count.textContent=hits.length+(hits.length===1?' item':' itens')+(hits.length>60?' • mostrando 60':'');
 lazyScan(res);
 if(window.BC_FICHAS_FIX23)BC_FICHAS_FIX23.run();
}
function injectSearch(){
 var grid=document.querySelector('.bc-l4-grid:not(.bc-f24-results)');
 if(!grid||document.querySelector('.bc-f24-search'))return;
 var bar=document.createElement('div');bar.className='bc-f24-search';
 bar.innerHTML='<div class="bc-f24-searchbox">'
  +'<span class="bc-f24-ico"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></span>'
  +'<input type="search" placeholder="Buscar ficha ou item…" autocomplete="off" aria-label="Buscar ficha ou item" value="'+esc(query)+'">'
  +'<button type="button" class="bc-f24-clear" aria-label="Limpar busca">×</button></div>'
  +'<span class="bc-f24-count" aria-live="polite"></span>';
 grid.parentNode.insertBefore(bar,grid);
 var res=document.createElement('div');res.className='bc-l4-grid bc-f24-results';res.style.display='none';
 grid.parentNode.insertBefore(res,grid.nextSibling);
 var input=bar.querySelector('input');
 input.addEventListener('input',function(){query=input.value.trim();aplicarBusca()});
 bar.querySelector('.bc-f24-clear').addEventListener('click',function(){
  query='';input.value='';aplicarBusca();input.focus();
 });
 if(query)aplicarBusca();
}

/* ---------- prévia exata do perfil público (banner/moldura) ---------- */
function perfilPublicoHTML(opts){
 /* opts: {bannerImg, frameImg} — mesma estrutura/classes do #me público,
    sem EDITAR, sem aba BANNER/MOLDURA, sem controles de dono. */
 var u=meInfo();
 var frame=opts.frameImg||ls('bc_moldura_equip_img');
 var banner=opts.bannerImg||'banners/perfil/banner-origem.webp';
 var av=u.photo?'<img src="'+esc(u.photo)+'" alt="" draggable="false">':'BC';
 return '<div class="bc-f24-profile" data-f24-preview="1" oncontextmenu="return false">'
  +'<div class="pf">'
  +'<div class="card pf-head"><div class="bc-f24-headbg" aria-hidden="true"><img src="'+esc(banner)+'" alt="" draggable="false"></div><div class="plav"><div class="lav pl">'+av+'</div>'
  +(frame?'<img class="bc-f24-frame-ov" src="'+esc(frame)+'" alt="" draggable="false">':'')
  +'</div><div class="pf-id"><div class="so" style="letter-spacing:2px;font-size:12px">BC-'+esc(u.bc)+' • '+esc(u.status)+'</div>'
  +'<h1>'+esc(u.nick)+'</h1>'
  +'<div class="pf-ch">'+(u.esp?'<span class="plsp" style="--c:#38E1FF">'+esc(u.esp)+'</span>':'')
  +(u.age?'<span class="pf-age">'+esc(u.age)+' anos</span>':'')+'</div></div>'
  +'<div class="pf-st"><div class="hi"><b>'+esc(u.pontos)+'</b><small>PONTOS</small></div><div><b>'+esc(u.posicao)+'</b><small>POSIÇÃO</small></div><div><b>'+esc(u.semana)+'</b><small>SEMANA</small></div><div><b>'+esc(u.partidas)+'</b><small>PARTIDAS</small></div></div></div>'
  +'<div class="pf-tabs"><button type="button" class="on">VISÃO GERAL</button><button type="button">TÍTULOS</button><button type="button">FICHAS</button></div>'
  +'</div><div class="bc-f24-wm" aria-hidden="true">BLUE CASH</div></div>'
  +'<div class="bc-f24-strip">PRÉVIA DO PERFIL PÚBLICO • É ASSIM QUE OS OUTROS VEEM • NADA FOI EQUIPADO</div>';
}
async function testarPerfil(f){await ensureStats();
 if(typeof modal!=='function')return;
 var it=f.it,isBanner=f.cat==='banner';
 var html=perfilPublicoHTML(isBanner?{bannerImg:it.img}:{frameImg:it.img});
 modal('<div style="text-align:center"><span class="bc-kicker gold">'+(isBanner?'BANNER':'MOLDURA')+' • '+esc(it.p||'')+'</span>'
  +'<h2 style="margin:8px 0 6px">'+esc(it.n)+'</h2>'
  +'<p class="so" style="margin:0 auto 14px;max-width:520px;line-height:1.6">'+esc(it.d||'')+'</p>'
  +html
  +'<p class="so" style="margin:14px auto;max-width:520px;line-height:1.6">Testar é só prévia com marca d\'água — não compra nem equipa nada.'
  +(meInfo().exemplo?' Entre com o Discord para ver com a sua foto e o seu nome.':'')+'</p>'
  +'<div class="row" style="justify-content:center;flex-wrap:wrap;gap:8px">'
  +(it.pass?'<button type="button" class="bc-btn gold" data-l4pass="1">Ver no BLUE PASS</button>'
    :'<button type="button" class="bc-btn gold" data-l4buy="'+esc(it.id)+'">'+(f.mode==='pontos'?(it.p==='GRÁTIS'?'Coletar':'Resgatar'):'Comprar • '+esc(it.p||''))+'</button>')
  +'<button type="button" class="bc-btn" onclick="closeM()">Fechar</button></div></div>');
}

/* pré-carrega a entrada em segundo plano (sem rodar na tela):
   quando clicar em Testar, já está em cache e começa na hora, do início. */
var _entPre={};
function preloadEntrada(src){
 if(!src||_entPre[src])return;_entPre[src]=1;
 var im=new Image();im.decoding='async';try{im.fetchPriority='low'}catch(e){}
 im.src=src;
}
function preloadEntradasVisiveis(){
 document.querySelectorAll('img[data-entrada-src]').forEach(function(im){preloadEntrada(im.dataset.entradaSrc)});
}
window.addEventListener('pointerover',function(e){
 var tb=e.target.closest&&e.target.closest('[data-l4test]');if(!tb)return;
 var f=findItem(tb.dataset.l4test);if(f&&f.cat==='entrada')preloadEntrada(f.it.img);
},true);

/* ---------- testar entrada: animação aparecendo sobre a ficha, uma vez ---------- */
function testarEntrada(f){
 if(typeof modal!=='function')return;
 var it=f.it,u=meInfo();
 modal('<div style="text-align:center"><span class="bc-kicker gold">ENTRADA • '+esc(it.p||'')+'</span>'
  +'<h2 style="margin:8px 0 6px">'+esc(it.n)+'</h2>'
  +'<p class="so" style="margin:0 auto 14px;max-width:480px;line-height:1.6">'+esc(it.d||'')+'</p>'
  +'<div class="bc-l4-testwrap" data-f24-entrada="1"><img class="base" loading="eager" fetchpriority="high" src="ficha-template.webp" alt="Sua ficha atual">'
  +(u.photo?'<img class="bc-l4-foto" src="'+esc(u.photo)+'" alt="Sua foto">':'')
  +'<img class="ov" alt="" draggable="false"><div class="bc-l4-wm">BLUE CASH</div></div>'
  +'<p class="so" style="margin:14px auto;max-width:480px;line-height:1.6">É assim que a sua ficha aparece quando abrem o seu perfil. Prévia com marca d\'água — testar não equipa nada.</p>'
  +'<div class="row" style="justify-content:center;flex-wrap:wrap;gap:8px">'
  +(it.pass?'<button type="button" class="bc-btn gold" data-l4pass="1">Ver no BLUE PASS</button>'
    :'<button type="button" class="bc-btn gold" data-l4buy="'+esc(it.id)+'">'+(f.mode==='pontos'?(it.p==='GRÁTIS'?'Coletar':'Resgatar'):'Comprar • '+esc(it.p||''))+'</button>')
  +'<button type="button" class="bc-btn cy" data-f24-replay="1">Ver de novo</button>'
  +'<button type="button" class="bc-btn" onclick="closeM()">Fechar</button></div></div>');
 var wrap=document.querySelector('[data-f24-entrada]');
 var timer=null;
 function play(){
  if(!wrap)return;
  clearTimeout(timer);
  var old=wrap.querySelector('img.ov');
  var ov=document.createElement('img');
  ov.className='ov';ov.alt='';ov.draggable=false;ov.decoding='async';
  try{ov.fetchPriority='high'}catch(e){}
  var dur=/glitch/i.test(it.img)?950:1900;
  ov.onload=function(){
   /* relógio só começa quando a animação aparece: começo-meio-fim inteiros */
   clearTimeout(timer);
   timer=setTimeout(function(){ov.classList.add('f24-fade')},dur);
  };
  ov.src=it.img; /* mesma URL do pré-carregamento: cache, sem baixar de novo */
  if(old)old.replaceWith(ov);else wrap.appendChild(ov);
 }
 play();
 var rb=document.querySelector('[data-f24-replay]');
 if(rb)rb.onclick=play;
}

/* ---------- testar especialidade: nome+glow na caixa certa da ficha ---------- */
function testarEspecialidade(f){
 if(typeof modal!=='function')return;
 var it=f.it,u=meInfo();
 modal('<div style="text-align:center"><span class="bc-kicker gold">ESPECIALIDADE • '+esc(it.p||'')+'</span>'
  +'<h2 style="margin:8px 0 6px">'+esc(it.n)+'</h2>'
  +'<p class="so" style="margin:0 auto 14px;max-width:480px;line-height:1.6">'+esc(it.d||'')+'</p>'
  +'<div class="bc-l4-testwrap" data-n23esp="1"><img class="base" loading="eager" fetchpriority="high" src="ficha-template.webp" alt="Sua ficha">'
  +(u.photo?'<img class="bc-l4-foto" src="'+esc(u.photo)+'" alt="Sua foto">':'')
  +'<div class="bc-l4-espbox" style="--rc:'+(it.col||'#38E1FF')+';display:none"><small>ESPECIALIDADE</small><b>'+esc(it.n)+'</b></div>'
  +'<div class="bc-l4-wm">BLUE CASH</div></div>'
  +'<p class="so" style="margin:14px auto;max-width:480px;line-height:1.6">Na sua ficha, a especialidade aparece assim: só o nome, com brilho, no lugar certo. Prévia com marca d\'água.</p>'
  +'<div class="row" style="justify-content:center;flex-wrap:wrap;gap:8px">'
  +(it.pass?'<button type="button" class="bc-btn gold" data-l4pass="1">Ver no BLUE PASS</button>'
    :'<button type="button" class="bc-btn gold" data-l4buy="'+esc(it.id)+'">'+(f.mode==='pontos'?(it.p==='GRÁTIS'?'Coletar':'Resgatar'):'Comprar • '+esc(it.p||''))+'</button>')
  +'<button type="button" class="bc-btn" onclick="closeM()">Fechar</button></div></div>');
 if(window.BC_FICHAS_FIX23)BC_FICHAS_FIX23.run();
}

/* intercepta Testar antes dos handlers antigos (window capture vem primeiro) */
window.addEventListener('click',function(e){
 var tb=e.target.closest&&e.target.closest('[data-l4test]');
 if(tb){
  var f=findItem(tb.dataset.l4test);
  if(f&&(f.cat==='banner'||f.cat==='moldura'||f.cat==='entrada'||f.cat==='especialidade')){
   e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
   if(f.cat==='entrada')testarEntrada(f);
   else if(f.cat==='especialidade')testarEspecialidade(f);
   else if(f.cat==='banner'&&typeof window.bcBannerProfilePreview==='function'){
    /* prévia fiel do frente-banners; este handler (window capture) roda
       antes do dele, então delega em vez de abrir o modal antigo */
    var card=tb.closest('.bc-l4-card');
    window.bcBannerProfilePreview({name:f.it.n,price:f.it.p,img:f.it.img,
     buyEl:card?card.querySelector('[data-l4buy]'):null});
   }
   else testarPerfil(f);
   return;
  }
 }
 /* entrada no card é pôster parado: só roda ao clicar em Testar */
},true);

/* ---------- observer: busca + lazy + preview limpa ---------- */
var _t=null;
function run(){
 try{
  injectSearch();lazyScan(document);preloadEntradasVisiveis();
  document.querySelectorAll('#modc img').forEach(function(im){im.loading='eager'});
  /* preview pública: nenhuma moldura equipada antiga por cima da testada */
  document.querySelectorAll('[data-f24-preview] .bc-em-frame-ov,[data-f24-preview] .bc-n23-frame-ov').forEach(function(n){n.remove()});
 }catch(e){}
}
new MutationObserver(function(){clearTimeout(_t);_t=setTimeout(run,60)})
 .observe(document.body,{childList:true,subtree:true});
run();setTimeout(run,400);ensureStats();setTimeout(ensureStats,1500);
window.BC_LOJA_FIX24C={buscar:buscar,perfilPublicoHTML:perfilPublicoHTML,run:run};
})();
