/* BLUE CASH — correções Entradas/Molduras/Descricoes (23/12 noite).
   Carregar DEPOIS de assets/catalogo-gfx/catalogo.js, antes de </body>.
   - descrições públicas de jogador em fichas/banners/entradas/molduras/especialidades
   - moldura sem foguinho/chama (foguinho e da ficha, nao da moldura)
   - testar moldura no perfil + ficha base + ficha nova, sem sobrepor moldura antiga
   - comprar moldura/entrada equipa de verdade (perfil, foto da ficha, abertura da ficha) */
(function(){'use strict';
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function foto(){try{if(typeof me!=='undefined'&&me&&(me.avatar_url||me.photo_url))return me.avatar_url||me.photo_url}catch(e){}return 'icon-512.png'}
function nome(){try{if(typeof me!=='undefined'&&me&&me.display_name)return me.display_name}catch(e){}return 'SEU NICK'}

/* ---------- 1) descrições públicas (itens do index; catalogo-gfx ja vem pronto) ---------- */
var DESC={
 'f-hello':'Hello Kitty animada em rosa vivo, com a sua foto e os seus atributos. Edição limitada pra quem joga fofo e bate forte.',
 'f-kaneki':'Kaneki animado em preto e branco, olhar de quem ja viu o pior lado da sala. Edição limitada.',
 'f-kuromi-gif':'Kuromi animada em roxo e preto: fofa, caótica e com a sua foto na ficha. Edição limitada.',
 'f-hollow':'O cavaleiro do vazio numa ficha escura e elegante, com a sua foto e os seus atributos.',
 'f-kuromi-dark':'Kuromi em versao dark, roxo profundo e presença pesada na ficha.',
 'f-zoro':'Tres espadas, zero paciência: Zoro guardando a sua ficha.',
 'b-hello':'Hello Kitty animada pulando no topo do seu perfil, em rosa vivo.',
 'b-cofre':'Dourado de cofre cheio: perfil de quem esta no topo.',
 'b-forja':'Laranja de forja acesa, nome sendo moldado no fogo.',
 'b-cristal':'Cristal azul brilhante, exclusivo de quem avança no BLUE PASS.',
 'e-minecraft':'Cubos pixel explodem e revelam a sua ficha, estilo mundo de blocos. Roda toda vez que abrem o seu perfil.',
 'e-chama':'Chamas azuis sobem e tomam a tela antes da sua ficha aparecer.',
 'e-valkiria':'Cortes e pétalas rosa Valquíria abrindo a sua ficha com classe.',
 'e-ego':'Raios e diamantes dourados: o ego de campeão chegando antes do nome.',
 'e-cristal':'Cristal branco-azulado se abrindo pra revelar a sua ficha. Exclusivo do BLUE PASS.',
 'm-chama':'Azul elétrico ao redor da sua foto, brilho limpo de quem e da casa.',
 'm-ego':'Dourado de campeão em volta da foto, pra perfil que impõe respeito.',
 'm-neon':'Neon roxo vibrante ao redor da foto, noite de confronto no perfil.',
 'm-pixel':'Verde pixel retrô em volta da foto, nostalgia com estilo.',
 'm-cristal':'Gelo cristalino ao redor da foto, exclusivo de quem avança no BLUE PASS.',
 'esp-imperador':'Dourado de quem manda no servidor. Quem tem, não precisa se explicar.',
 'esp-lenda':'Nome que a org inteira conhece. Lenda não se compra todo dia.',
 'esp-2qn':'Dois tiros, um problema a menos. Precisão que vira assinatura.',
 'esp-ego-supremo':'A especialidade mais rara da loja: ego no máximo, centro do jogo.',
 'esp-xitado':'Joga como se soubesse onde todo mundo esta. Suspeito de tão bom.',
 'esp-xit-puro':'Precisão absurda, sem explicação. So capa, so respeito.',
 'esp-blatando':'Entra blatando e sai com a sala. Confianca no talo.',
 'esp-origem':'De onde tudo começou: exclusiva de quem avança no BLUE PASS.',
 'esp-cristal':'Cristal raro pra quem fecha a trilha do BLUE PASS. Brilho de outro nível.',
 'pf-arena':'Azul de arena pra quem ja provou valor nos confrontos. Resgate com os seus pontos.',
 'pf-forja':'Forja acesa na ficha de quem construiu o nome na base do esforço.',
 'pf-67':'Elite numerada pra quem chegou longe. Resgate com os seus pontos.',
 'pb-arena':'Azul de arena no topo do perfil, clima de confronto.',
 'pb-chama':'Roxo intenso no topo do perfil, presença que não passa batido.',
 'pb-arena-s1':'Arena da Temporada 1 no seu perfil, marco de quem estava desde o início.',
 'pe-gelo':'Cacos de gelo quebram sobre a ficha e revelam você. Frio e preciso.',
 'pe-neon':'Cortes neon roxos atravessam a tela antes da ficha surgir.',
 'pe-pixel':'Blocos pixel montam a sua ficha peça por peça, estilo retrô.',
 'pm-azul':'Azul da casa ao redor da foto, simples e direto.',
 'pm-rosa':'Rosa Valquíria em volta da foto, combinando com as jogadoras da org.',
 'pm-vermelha':'Vermelho de confronto ao redor da foto, sem passar despercebido.',
 'pm-roxa':'Roxo mítico em volta da foto, brilho de item raro.',
 'pm-dourada':'Dourado clássico ao redor da foto, ar de campeão.',
 'pm-gelo':'Gelo cristalino em volta da foto, frio e elegante.',
 'esp-monstro':'Pressão imparavel na trocação. Grátis pra todo jogador aprovado coletar.',
 'esp-relampago':'Entra, resolve e some. Grátis pra todo jogador aprovado coletar.',
 'esp-fantasma':'Silencioso e imprevisível, aparece onde ninguém espera. Grátis pra coletar.',
 'esp-cacador':'Persegue até o fim da rodada, sem dar descanso.',
 'esp-muralha':'Segura a posição e não cai: a defesa que não quebra.',
 'esp-headshot':'Uma bala, uma capa. Precisão que vira assinatura na ficha.',
 'esp-rushador':'Primeiro a entrar no rush, último a recuar.',
 'esp-easy':'Confronto como treino. Jogo fácil pra quem ja passou do nível.',
 'esp-predador':'Caça em silencio e finaliza sem dar chance de reação.',
 /* loja2/loja3 (abas antigas, se voltarem a aparecer) */
 'entrada-minecraft-pixel':'Cubos pixel explodem e revelam a sua ficha em cerca de dois segundos, toda vez que abrem o seu perfil.',
 'entrada-cristal-real':'Cristal branco-azulado se abrindo pra revelar a sua ficha. Exclusivo do BLUE PASS.',
 'entrada-chama-azul':'Chamas azuis sobem e tomam a tela antes da sua ficha aparecer.',
 'entrada-valkyria-rosa':'Cortes e pétalas rosa Valquíria abrindo a sua ficha com classe.',
 'entrada-gelo':'Gelo quebrando na tela e a sua ficha surgindo no meio.',
 'entrada-ego-dourado':'Raios e diamantes dourados: o ego de campeão chegando antes do nome.',
 'entrada-neon-roxo':'Cortes neon roxos atravessam a tela antes da ficha surgir.',
 'entrada-pixel':'Blocos pixel montam a sua ficha peça por peça, estilo retrô.',
 'moldura-azul':'Azul da casa ao redor da foto da ficha e do avatar.',
 'moldura-rosa':'Rosa Valquíria em volta da foto, combinando com as jogadoras da org.',
 'moldura-dourada':'Dourado de campeão ao redor da foto e do avatar.',
 'moldura-roxa':'Roxo mítico em volta da foto, brilho de item raro.',
 'moldura-vermelha':'Vermelho de confronto ao redor da foto, sem passar despercebido.',
 'moldura-gelo':'Gelo cristalino em volta da foto, frio e elegante.',
 'moldura-anime':'Temas de anime e desenho chegando: arte ao redor da foto, não so cor.',
 'moldura-org':'Tema BLUE CASH com a logo oficial nos cantos da moldura.',
 'moldura-tema-chama-azul':'Azul elétrico ao redor da foto, brilho limpo de quem e da casa.',
 'moldura-tema-gelo-cristal':'Cristais de gelo nos cantos e brilho frio ao redor da foto.',
 'moldura-tema-valquiria':'Asas rosa Valquíria nos cantos da foto, pulsando com classe.',
 'moldura-tema-ego-dourado':'Dourado duplo com diamante no topo: ego de campeão.',
 'moldura-tema-neon-roxo':'Neon roxo de verdade, com flicker de letreiro.',
 'moldura-tema-pixel':'Cantos quadradinhos estilo pixel, retrô e chamativo.',
 'ficha-vitrine-hellokitty':'Hello Kitty animada em rosa vivo, com a sua foto e os seus atributos.',
 'ficha-vitrine-kaneki':'Kaneki animado em preto e branco, presença pesada na ficha.',
 'ficha-vitrine-azul':'A ficha classica azul da casa, com a sua foto e os seus atributos.',
 'ficha-vitrine-fem':'Tema rosa Valquíria pras jogadoras da org, com a sua foto na ficha.',
 'ficha-vitrine-zoro':'Tres espadas, zero paciencia: Zoro guardando a sua ficha.'
};
var ESP_DESC={
 'MONSTRO':'Pressão imparavel na trocação. Grátis pra todo jogador aprovado coletar.',
 'RELAMPAGO':'Entra, resolve e some. Grátis pra todo jogador aprovado coletar.',
 'FANTASMA':'Silencioso e imprevisível, aparece onde ninguém espera. Grátis pra coletar.',
 'CACADOR':'Persegue até o fim da rodada, sem dar descanso.',
 'MURALHA':'Segura a posição e não cai: a defesa que não quebra.',
 'HEADSHOT':'Uma bala, uma capa. Precisão que vira assinatura na ficha.',
 'RUSHADOR':'Primeiro a entrar no rush, último a recuar.',
 'EASY GAME':'Confronto como treino. Jogo fácil pra quem ja passou do nível.',
 'PREDADOR':'Caça em silencio e finaliza sem dar chance de reação.',
 'A ORIGEM':'De onde tudo começou: exclusiva de quem avança no BLUE PASS.',
 'IMPERADOR':'Dourado de quem manda no servidor. Quem tem, não precisa se explicar.',
 'LENDA VIVA':'Nome que a org inteira conhece. Lenda não se compra todo dia.',
 'EGO SUPREMO':'A especialidade mais rara da loja: ego no máximo, centro do jogo.',
 'XITADO':'Joga como se soubesse onde todo mundo esta. Suspeito de tão bom.',
 'XIT PURO':'Precisão absurda, sem explicação. So capa, so respeito.',
 '2QN':'Dois tiros, um problema a menos. Precisão que vira assinatura.',
 'BLATANDO TUDO':'Entra blatando e sai com a sala. Confianca no talo.',
 'CRISTAL REAL':'Cristal raro pra quem fecha a trilha do BLUE PASS. Brilho de outro nivel.'
};
function norm(s){return String(s||'').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
function aplicarDesc(){
 try{
  if(window.BC_LOJA4_CAT)for(var m in window.BC_LOJA4_CAT)for(var c in window.BC_LOJA4_CAT[m])
   window.BC_LOJA4_CAT[m][c].forEach(function(it){if(DESC[it.id])it.d=DESC[it.id]});
  [window.BC_ENTRADAS,window.BC_MOLDURAS].forEach(function(arr){
   if(arr)arr.forEach(function(it){if(DESC[it.id])it.desc=DESC[it.id]})});
  if(window.BC_ESPECIALIDADES)window.BC_ESPECIALIDADES.forEach(function(e){
   var d=ESP_DESC[norm(e.name)]||ESP_DESC[e.name];if(d)e.desc=d});
 }catch(e){}
}
aplicarDesc();

/* ---------- 2) CSS: moldura sem foguinho/chama; entrada cheia, sem borda ---------- */
var css=document.createElement('style');css.id='bc-em23-css';
css.textContent=[
 /* card/teste de moldura: nada de chama externa nem foguinho (isso e da ficha) */
 '.bc-l4-card:has(.bc-l4-framebox){box-shadow:none!important;animation:none!important}',
 '.bc-l4-card:has(.bc-l4-framebox) .bc-l4-media::after{content:none!important}',
 '.bc-l4-card:has(.bc-l4-framebox) .bc-n23-outer,.bc-l4-card:has(.bc-l4-framebox) .bc-n23-flames,',
 '.bc-l4-testwrap:has(.bc-l4-framebox) .bc-n23-outer,.bc-l4-testwrap:has(.bc-l4-framebox) .bc-n23-flames{display:none!important}',
 '.bc-frame[data-theme="chama-azul"]::before,.bc-frame[data-theme="chama-azul"]::after{display:none!important}',
 /* moldura: centro transparente exato, parte interna sobre a foto, pulso leve */
 '.bc-l4-framebox img.frame{inset:0!important;width:100%!important;height:100%!important;object-fit:contain;z-index:2;background:transparent}',
 '.bc-l4-framebox img.foto,.bc-l4-framebox .foto{z-index:1}',
 '.bc-em-frame-ov{position:absolute;z-index:4;pointer-events:none;object-fit:contain;background:transparent}',
 /* entrada: ocupa a ficha toda, sem recorte nem borda visivel */
 '.bc-l4-media img.entrada-gif,.bc-l4-testwrap img.ov,.bc-entrada-ov img{width:100%;height:100%;object-fit:cover!important;display:block}',
 '.bc-em-test{display:grid;grid-template-columns:1fr 1fr;gap:14px;max-width:760px;margin:0 auto;text-align:left}',
 '@media(max-width:680px){.bc-em-test{grid-template-columns:1fr}}',
 '.bc-em-box{position:relative;border-radius:16px;overflow:hidden;background:#05060f;border:1px solid rgba(76,125,255,.4);line-height:0;aspect-ratio:1/1}',
 '.bc-em-box>img.base{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}',
 '.bc-em-foto{position:absolute;object-fit:cover;border-radius:6px;z-index:2}',
 '.bc-em-perfil{line-height:normal;aspect-ratio:auto;min-height:210px}',
 '.bc-em-banner{aspect-ratio:1600/420;line-height:0}.bc-em-banner img{width:100%;height:100%;object-fit:cover;display:block}',
 '.bc-em-head{display:flex;gap:14px;align-items:center;padding:14px 16px 16px}',
 '.bc-em-av{position:relative;width:84px;height:84px;flex:none}.bc-em-av>img{width:100%;height:100%;object-fit:cover;border-radius:14px;display:block}',
 '.bc-em-av .bc-em-frame-ov{inset:0;width:100%;height:100%}',
 '.bc-em-rotulo{font:800 11px var(--font-mono,monospace);letter-spacing:.14em;color:var(--cy,#38E1FF);margin:0 0 8px}'
].join('\n');
document.head.appendChild(css);

/* ---------- 3) catalogo: achar item / equipar ---------- */
function findItem(id){
 var cat=window.BC_LOJA4_CAT||{};
 for(var m in cat)for(var c in cat[m]){
  var f=cat[m][c].filter(function(x){return x.id===id})[0];
  if(f)return{it:f,mode:m,cat:c};
 }
 return null;
}
function equipar(f){
 try{
  if(f.cat==='moldura'){
   localStorage.setItem('bc_moldura_equip',f.it.id);
   localStorage.setItem('bc_moldura_equip_img',f.it.img);
  }
  if(f.cat==='entrada')localStorage.setItem('bc_entrada_equip',f.it.id);
 }catch(e){}
 syncFrames();
}
/* Comprar NÃO equipa: item pago só equipa após Pix confirmado pela
   diretoria (fix24e concede + equipa). Aqui só equipa quem já tem. */
document.addEventListener('click',function(e){
 var bb=e.target.closest('[data-l4buy]');if(!bb)return;
 var f=findItem(bb.dataset.l4buy);if(!f)return;
 var owned=[];try{owned=JSON.parse(localStorage.getItem('bc_owned')||'[]')}catch(x){}
 if(owned.indexOf(f.it.id)>=0)equipar(f);
},true);

/* ---------- 4) testar moldura: perfil + ficha base + ficha nova ---------- */
function fichaComMoldura(baseImg,molduraImg,rotulo,box){
 return '<div><p class="bc-em-rotulo">'+esc(rotulo)+'</p><div class="bc-em-box">'
  +'<img class="base" src="'+esc(baseImg)+'" alt="">'
  +'<img class="bc-em-foto" src="'+esc(foto())+'" alt="" style="left:'+box[0]+'%;top:'+box[1]+'%;width:'+box[2]+'%;height:'+box[2]+'%\">'
  +'<img class="bc-em-frame-ov" src="'+esc(molduraImg)+'" alt="" style="left:'+box[0]+'%;top:'+box[1]+'%;width:'+box[2]+'%;height:'+box[2]+'%\">'
  +'<div class="bc-l4-wm">BLUE CASH</div></div></div>';
}
function testarMoldura(it){
 if(typeof modal!=='function')return;
 var perfil='<div><p class="bc-em-rotulo">NO SEU PERFIL</p><div class="bc-em-box bc-em-perfil">'
  +'<div class="bc-em-banner"><img src="banners/perfil/banner-origem.webp" alt=""></div>'
  +'<div class="bc-em-head"><div class="bc-em-av"><img src="'+esc(foto())+'" alt="">'
  +'<img class="bc-em-frame-ov" src="'+esc(it.img)+'" alt=""></div>'
  +'<div style="min-width:0"><div style="font:800 22px var(--font-display,sans-serif);color:#fff">'+esc(nome())+'</div>'
  +'<div class="so" style="font-size:12px">JOGADOR BLUE CASH</div></div></div>'
  +'<div class="bc-l4-wm">BLUE CASH</div></div></div>';
 modal('<div style="text-align:center"><span class="bc-kicker gold">MOLDURA • '+esc(it.p||'')+'</span>'
  +'<h2 style="margin:8px 0 6px">'+esc(it.n)+'</h2>'
  +'<p class="so" style="margin:0 auto 14px;max-width:520px;line-height:1.6">'+esc(it.d||'')+'</p>'
  +'<div class="bc-em-test">'+perfil
  +fichaComMoldura('ficha-template.webp',it.img,'NA FICHA BASE',[55.8,6.7,38.9])
  +fichaComMoldura('assets/fichas-sapphire/sae.webp',it.img,'NA FICHA NOVA',[60.5,2.8,34.5])
  +'</div>'
  +'<p class="so" style="margin:14px auto;max-width:520px;line-height:1.6">Previa com marca d\'agua — testar não compra nem equipa nada. Comprando, a moldura equipa no perfil e na foto da ficha.</p>'
  +'<button type="button" class="bc-btn" onclick="closeM()">Fechar</button></div>');
}
document.addEventListener('click',function(e){
 var tb=e.target.closest('[data-l4test]');if(!tb)return;
 var f=findItem(tb.dataset.l4test);
 if(f&&f.cat==='moldura'){
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  testarMoldura(f.it);
 }
},true);

/* ---------- 5) entrada do catalogo rodando ao abrir a ficha ---------- */
var _play=window.bcPlayEntrada;
window.bcPlayEntrada=function(host,entradaId){
 var id=entradaId;
 if(!id){try{id=localStorage.getItem('bc_entrada_equip')||''}catch(e){}}
 var f=id?findItem(id):null;
 if(!f||f.cat!=='entrada'||!host){
  if(typeof _play==='function')return _play(host,entradaId);
  return;
 }
 host.querySelectorAll('.bc-entrada-ov,.bc-l3-entrada,.bc-entrada-skip').forEach(function(n){n.remove()});
 if(getComputedStyle(host).position==='static')host.style.position='relative';
 var ov=document.createElement('div');ov.className='bc-entrada-ov';
 var im=document.createElement('img');im.alt='';im.draggable=false;
 im.src=f.it.img+'?t='+Date.now();ov.appendChild(im);host.appendChild(ov);
 var skip=document.createElement('button');skip.type='button';skip.className='bc-entrada-skip';
 skip.textContent='PULAR ENTRADA';host.appendChild(skip);
 var done=false;
 function finish(){if(done)return;done=true;ov.classList.add('fade');skip.remove();
  setTimeout(function(){ov.remove()},560)}
 skip.onclick=finish;
 setTimeout(finish,1750);
};

/* ---------- 6) moldura equipada: avatar do perfil + foto das fichas, uma so ---------- */
function syncFrames(){
 var img='';try{img=localStorage.getItem('bc_moldura_equip_img')||''}catch(e){}
 document.querySelectorAll('.pf-head .plav').forEach(function(av){
  if(getComputedStyle(av).position==='static')av.style.position='relative';
  var cur=av.querySelector('.bc-em-frame-ov');
  if(!img){if(cur)cur.remove();return}
  av.querySelectorAll('.bc-frame-live').forEach(function(n){n.remove()});
  if(!cur){cur=document.createElement('img');cur.className='bc-em-frame-ov';cur.alt='';
   cur.style.cssText='inset:0;width:100%;height:100%';av.appendChild(cur)}
  if(cur.getAttribute('src')!==img)cur.src=img;
 });
 document.querySelectorAll('.bc-l4-media .bc-l4-foto,.bc-l4-testwrap .bc-l4-foto').forEach(function(ft){
  var host=ft.parentElement;if(!host)return;
  var cur=host.querySelector('.bc-em-frame-ov,.bc-n23-frame-ov');
  if(!img){if(cur)cur.remove();return}
  if(!cur){cur=document.createElement('img');cur.className='bc-em-frame-ov';cur.alt='';host.appendChild(cur)}
  /* posição: janela individual de cada ficha (fix24e/moldura-foto-fix), nunca caixa genérica */
  if(cur.getAttribute('src')!==img)cur.src=img;
 });
 /* entrada/moldura na loja: carregar sem travar a pagina */
 document.querySelectorAll('.bc-l4-media img.entrada-gif,.bc-l4-framebox img.frame').forEach(function(im){
  im.loading='lazy';im.decoding='async';
 });
}
var _t=null;
new MutationObserver(function(){clearTimeout(_t);_t=setTimeout(function(){aplicarDesc();syncFrames()},80)})
 .observe(document.body,{childList:true,subtree:true});
aplicarDesc();syncFrames();
window.BC_EM23={testarMoldura:testarMoldura,syncFrames:syncFrames,findItem:findItem};
})();
