/* BLUE CASH fix24g (24/12, cirúrgico sobre a fix24f) — carregar DEPOIS de fix24b.js.
   - Foguinho das 5 fichas padrão: posição/tamanho individuais medidos na arte
     (Hello na 1ª bolinha, maior e mais baixo; Kaneki pra direita e maior;
     Kuromi GIF pra direita alinhado no centro; Hollow desce um pouco;
     Kuromi Dark desce e aumenta). Asset original fogo-ponto-crop, 2 cores.
   - Chama ao redor animada de verdade: sistema existente do site (fogo-moldura.webp border-image),
     recolorido pelo filtro do tema, rodeando 100% do card.
   - Comprar item pago NÃO equipa nem baixa estoque na hora: abre o Pix
     (preço no topo do modal), "já paguei" só registra pedido PENDENTE
     (bc_pedidos_pendentes + RPC bc_loja_request_purchase). Posse, equipar,
     estoque (bc_conta_itens) e log só depois que a diretoria confirma o
     recebimento (status confirmado no servidor). Grátis/pontos com saldo
     pedem confirmação no modal e aí sim caem na conta com log.
   - Limitadas com quantidade definida por raridade, exibida junto ao
     nome do item (nunca solta sobre a arte): LOCK 1/1, LIMITADA GIF 3/3,
     LIMITADA 5/5, MÍTICA 5/5, LENDÁRIA 10/10. Item de evento/passe fora.
   - Comprado = botão Equipar/EQUIPADA no card pra trocar quando quiser;
     compra só de jogador oficial, cai na conta já equipado, sem recarregar
     a página (scroll fica onde estava).
   - Banners premium limitados SÓ Hello Kitty Pink, Kuromi Chaos e Sae
     Maestro; o resto é RARA, ordenado limitada > rara e preço acompanhando.
   - Entradas SÓ Hello Kitty Dark, Glitch Fatal, Raio Elétrico, Supernova
     Dourada e Tempestade Violeta; efeito por cima das infos, velocidade
     normal (animação nativa), curto: aparece, some e só volta depois.
     As outras entradas saem da loja e ficam em bc_desativados_app (app).
   - Especialidade no testar com aura própria (cor/degradê dela, não da ficha).
   - Redes/Loja/Diário Blue/Blue Apostas com selo NOVO (sistema do menu).
   - Preview da ficha dinâmico ANTES de testar (card e modal): foto, nome,
     idade, função, especialidade, BC e foguinhos pelos atributos reais do
     jogador (players_public/players_age; sem login, exemplo). */
(function(){'use strict';
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function lsGet(k,d){try{var v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function meObj(){try{return (typeof me!=='undefined'&&me)?me:null}catch(e){return null}}
var cat=window.BC_LOJA4_CAT||{};

/* ================= catálogo ================= */
function findIn(c,id){for(var m in c)for(var k in c[m]){var f=(c[m][k]||[]).filter(function(x){return x.id===id})[0];if(f)return{it:f,mode:m,cat:k}}return null}
function findItem(id){return findIn(cat,id)}
var desativados=lsGet('bc_desativados_app',[]);
function desativar(it,motivo){
 if(!desativados.some(function(x){return x.id===it.id}))
  desativados.push({id:it.id,nome:it.n,preco:it.p,descricao:it.d,img:it.img,ativo:false,motivo:motivo||'fix24d'});
}
/* quantidade das limitadas, definida pela raridade (estoqueTotal no
   catálogo/app manda, se vier definido): LOCK 1, LIMITADA GIF 3,
   LIMITADA 5, MÍTICA 5, LENDÁRIA 10. Evento e passe não têm estoque. */
var ESTOQUE_GIF={'f-hello':3,'f-kaneki':3,'f-kuromi-gif':3};
/* Kuromi Dark é RARA sem GIF, mas a edição dela tem 3 unidades (descrição
   da ficha): sem isto o RESTAM sumia porque rara não tem estoque por regra. */
var ESTOQUE_ESPECIAL={'f-kuromi-dark':3,'f-subaru-gif-manga':3}; /* Subaru LIMITADA GIF=3 baseline; sem trava oscilava p/ 5 quando gif caía */
function estoqueTotal(it){
 if(!it||it.evento||it.pass||it.p==='EVENTO')return null;
 if(ESTOQUE_ESPECIAL[it.id]!=null)return ESTOQUE_ESPECIAL[it.id];
 if(it.estoqueTotal!=null)return it.estoqueTotal;
 if(ESTOQUE_GIF[it.id]!=null)return ESTOQUE_GIF[it.id];
 if(it.r==='lock')return 1;
 if(it.r==='limitada')return it.gif?3:5;
 if(it.r==='mitica')return 5;
 if(it.r==='lendaria')return 10;
 return null;
}
function ownedIds(){return lsGet('bc_owned',[])}
/* 27/12 Hello Kitty 2/3 + "equipada" sem compra: posse premium paga
   gravada só no navegador (bug compra grátis 24/12) NÃO é posse.
   Verdade = confirmação do servidor (bc_compras_confirmadas, gravado
   em conceder() após status confirmado / resgate grátis-pontos).
   Sem prova: revoga bc_owned + bc_conta_itens (estoque volta) e
   desequipa. Compra real confirmada tem prova e nunca é apagada. */
function provasCompra(){return lsGet('bc_compras_confirmadas',[])}
function temProva(id){return provasCompra().some(function(x){return (x&&x.id||x)===id})}
function gravarProva(id,origem){
 if(temProva(id))return;
 var pr=provasCompra();pr.push({id:id,origem:origem||'servidor',quando:new Date().toISOString()});
 lsSet('bc_compras_confirmadas',pr);
}
function itensPremiumPagos(){
 var out={};
 ['premium'].forEach(function(m){Object.keys(cat[m]||{}).forEach(function(c){
  (cat[m][c]||[]).forEach(function(it){
   if(it&&it.id&&precoCents(it.p)>0&&!it.evento&&!it.pass&&!/natal|ano-novo|reveillon|noite-magica/i.test(it.id))out[it.id]=c;
  });});});
 return out;
}
function sanitizarPossePremium(){
 try{
  var pagos=itensPremiumPagos(),revogados=[];
  var owned=ownedIds().filter(function(id){
   if(pagos[id]&&!temProva(id)){revogados.push(id);return false}return true});
  if(revogados.length)lsSet('bc_owned',owned);
  var conta=lsGet('bc_conta_itens',[]);
  var contaLimpa=conta.filter(function(x){return !(pagos[x.id]&&!temProva(x.id))});
  if(contaLimpa.length!==conta.length)lsSet('bc_conta_itens',contaLimpa);
  [['bc_ficha_equip','bc_ficha_equip_img'],['bc_banner_equip','bc_banner_equip_img'],
   ['bc_entrada_equip','bc_entrada_equip_img'],['bc_moldura_equip','bc_moldura_equip_img']]
  .forEach(function(par){
   var eq=localStorage.getItem(par[0]);
   if(eq&&pagos[eq]&&!temProva(eq)){localStorage.removeItem(par[0]);localStorage.removeItem(par[1])}
  });
  var mine=lsGet('bc_my_banners',[]);
  var mineLimpo=mine.filter(function(id){return !(pagos[id]&&!temProva(id))});
  if(mineLimpo.length!==mine.length)lsSet('bc_my_banners',mineLimpo);
  return revogados;
 }catch(e){return[]}
}
var comprasServidorChecadas=false;
function sincronizarComprasServidor(){
 if(comprasServidorChecadas)return;
 var m=meObj();if(!m||m.bc_number==null||typeof api!=='function')return;
 comprasServidorChecadas=true;
 api('/rest/v1/rpc/bc_minhas_compras',{m:'POST',json:{}}).then(function(r){
  if(!r||!r.ok||!Array.isArray(r.d))return;
  var mudou=false;
  r.d.forEach(function(row){
   var id=row&&(row.item_id||row.id);if(!id)return;
   gravarProva(id,'servidor');
   var o=ownedIds();if(o.indexOf(id)<0){o.push(id);lsSet('bc_owned',o);mudou=true}
   var conta=lsGet('bc_conta_itens',[]);
   if(!conta.some(function(x){return x.id===id})){
    conta.push({id:id,categoria:row.categoria||'',modo:row.modo||'premium',quando:row.created_at||new Date().toISOString()});
    lsSet('bc_conta_itens',conta);mudou=true;
   }
  });
  if(mudou)run();
 }).catch(function(){});
}
function restam(it){
 var total=estoqueTotal(it);if(total==null)return null;
 var compradas=lsGet('bc_conta_itens',[]).filter(function(x){return x.id===it.id}).length;
 if(!compradas&&ownedIds().indexOf(it.id)>=0)compradas=1;
 return Math.max(0,total-compradas);
}
if(cat.premium&&cat.premium.ficha&&!cat.premium.ficha.some(function(x){return x.id==='f-uruma-v5'}))cat.premium.ficha.push({id:'f-uruma-v5',n:'Ficha Uruma Shun Vingança em Tinta',p:'R$ 19,90',r:'limitada',img:'assets/ficha-uruma-v5-limpa.jpg',d:'Uruma Shun em tinta, vermelho e branco, com a sua foto e os seus atributos.'});

/* fix24h: 9 fichas novas no modelo/coordenadas Uruma V5 (foto E/D = única variação);
   foguinho/chama pelo sistema existente, brilho sutil com pausa nas v5. */
var FICHAS_V5=[
 {id:'f-reze-v5',n:'Ficha Reze Flor da Explosão',p:'R$ 21,90',r:'limitada',img:'assets/fichas-v5/ficha-reze-v5-limpa.jpg',d:'Reze em tinta, roxo e rosa, com a sua foto e os seus atributos.'},
 {id:'f-sakayanagi-v5',n:'Ficha Sakayanagi Rainha Silenciosa',p:'R$ 14,90',r:'rara',img:'assets/fichas-v5/ficha-sakayanagi-v5-limpa.jpg',d:'Sakayanagi em azul frio e vermelho, com a sua foto e os seus atributos.'},
 {id:'f-sae-v5',n:'Ficha Sae Maestro Gênio do Campo',p:'R$ 19,90',r:'limitada',img:'assets/fichas-v5/ficha-sae-v5-limpa.jpg',d:'Sae Maestro em vermelho e ciano, com a sua foto e os seus atributos.'},
 {id:'f-rize-v5',n:'Ficha Rize A Devoradora',p:'R$ 14,90',r:'rara',img:'assets/fichas-v5/ficha-rize-v5-limpa.jpg',d:'Rize em roxo profundo e vermelho, com a sua foto e os seus atributos.'},
 {id:'f-kaneki-pb-v5',n:'Ficha Kaneki P&B Máscara Quebrada',p:'R$ 17,90',r:'limitada',img:'assets/fichas-v5/ficha-kaneki-pb-v5-limpa.jpg',d:'Kaneki em preto e branco com vermelho, outra pose, com a sua foto e os seus atributos.'},
 {id:'f-killua-v5',n:'Ficha Killua Relâmpago Branco',p:'R$ 12,90',r:'rara',img:'assets/fichas-v5/ficha-killua-v5-limpa.jpg',d:'Killua em ciano elétrico e roxo, com a sua foto e os seus atributos.'},
 {id:'f-isagi-v5',n:'Ficha Isagi Ego Azul',p:'R$ 12,90',r:'rara',img:'assets/fichas-v5/ficha-isagi-v5-limpa.jpg',d:'Isagi em azul ego e ciano, com a sua foto e os seus atributos.'},
 {id:'f-bachira-v5',n:'Ficha Bachira Dança do Monstro',p:'R$ 11,90',r:'rara',img:'assets/fichas-v5/ficha-bachira-v5-limpa.jpg',d:'Bachira em dourado e azul, com a sua foto e os seus atributos.'},
 {id:'f-kaneki-gif-exemplo',n:'Ficha Kaneki Cena do Dedo',p:'R$ 21,90',r:'limitada',gif:1,img:'assets/fichas-v5/ficha-kaneki-gif-exemplo.webp',d:'Kaneki estalando o dedo em cena real animada, com a sua foto e os seus atributos.'},
 {id:'f-kaneki-gif-ouvido',n:'Ficha Centopeia',p:'R$ 21,90',r:'limitada',gif:1,img:'assets/fichas-v5/ficha-kaneki-gif-ouvido.webp',d:'Kaneki em mangá animado batendo no ouvido, centopeia ao fundo, com a sua foto e os seus atributos.'},
 {id:'f-subaru-gif-manga',n:'Ficha Subaru Retorno da Morte',p:'R$ 19,90',r:'limitada',gif:1,img:'assets/fichas-v5/ficha-subaru-gif-manga.webp',d:'Subaru em animação de mangá, aura verde viva, com a sua foto e os seus atributos.'},
 {id:'f-kokushibo-gif',n:'Ficha Kokushibo Lua Superior Um',p:'R$ 23,00',r:'limitada',gif:1,img:'assets/fichas-v5/ficha-kokushibo-gif-lua-superior.webp',d:'Kokushibo em cena real animada, espada de olhos, com a sua foto e os seus atributos.'},
 {id:'f-sukuna-v5',n:'Ficha Sukuna Rei das Maldições',p:'R$ 23,00',r:'limitada',img:'assets/fichas-v5/ficha-sukuna-v5-limpa.jpg',d:'Sukuna em vermelho e laranja, com a sua foto e os seus atributos.'}];
if(cat.premium&&cat.premium.ficha)FICHAS_V5.forEach(function(it){
 if(!cat.premium.ficha.some(function(x){return x.id===it.id}))cat.premium.ficha.push(it);});
/* fix24t: SÓ as 9 fichas aprovadas ficam ativas (Máscara Quebrada
   desativada a pedido do Venom); o resto sai da loja e fica desativado
   p/ ativar depois pelo app quando estiver no modelo */
var FICHAS_ATIVAS=['f-hello','f-kaneki','f-kuromi-gif','f-hollow','f-kuromi-dark','f-uruma-v5','f-subaru-gif-manga']; /* Centopeia e Kokushibo desativadas por enquanto; Subaru mantida */
['premium','pontos'].forEach(function(mode){
 if(!cat[mode]||!cat[mode].ficha)return;
 var keep=[];
 cat[mode].ficha.forEach(function(it){
  if(FICHAS_ATIVAS.indexOf(it.id)>=0&&!keep.some(function(x){return x.id===it.id}))keep.push(it);
  else desativar(it,'ficha desativada fix24s - ativar pelo app');
 });
 keep.sort(function(a,b){return FICHAS_ATIVAS.indexOf(a.id)-FICHAS_ATIVAS.indexOf(b.id)});
 cat[mode].ficha=keep;
});
if(window.BC_GFX_CATALOG&&window.BC_GFX_CATALOG.premium&&window.BC_GFX_CATALOG.premium.ficha)
 window.BC_GFX_CATALOG.premium.ficha=window.BC_GFX_CATALOG.premium.ficha.filter(function(it){return FICHAS_ATIVAS.indexOf(it.id)>=0});
if(cat.premium&&cat.premium.ficha)cat.premium.ficha.forEach(function(it){
 if(ESTOQUE_GIF[it.id]!=null){it.r='limitada';it.gif=1;it.estoqueTotal=ESTOQUE_GIF[it.id]}
 if(ESTOQUE_ESPECIAL[it.id]!=null)it.estoqueTotal=ESTOQUE_ESPECIAL[it.id];
});
/* banners: limitados só os 3; resto rara; hierarquia na ordem e no preço */
var BANNER_LIMITADOS=['hello-kitty-pink','kuromi-chaos','sae-maestro'];
function patchBanners(list){
 (list||[]).forEach(function(it){
  var chave=norm(it.id+' '+it.n+' '+(it.img||''));
  var lim=BANNER_LIMITADOS.some(function(k){return chave.indexOf(k)>=0});
  if(lim){it.r='limitada';it.p='R$ 6,90';if(/hello|kuromi/.test(chave))it.gif=1;else delete it.gif}
  else if(it.r==='limitada'){it.r='rara';if(it.p==='R$ 6,90')it.p='R$ 5,90'}
 });
 var ordem={limitada:0,rara:1};
 (list||[]).sort(function(a,b){
  var d=(ordem[a.r]==null?2:ordem[a.r])-(ordem[b.r]==null?2:ordem[b.r]);if(d)return d;
  var pa=parseFloat(String(a.p).replace(/[^\d,]/g,'').replace(',','.'))||0;
  var pb=parseFloat(String(b.p).replace(/[^\d,]/g,'').replace(',','.'))||0;
  if(pb!==pa)return pb-pa;
  return BANNER_LIMITADOS.findIndex(function(k){return norm(a.id+a.n).indexOf(k)>=0})
       - BANNER_LIMITADOS.findIndex(function(k){return norm(b.id+b.n).indexOf(k)>=0});
 });
 return list;
}
if(cat.premium)cat.premium.banner=patchBanners((cat.premium.banner||[]).filter(function(it){return !/onda[12]\//.test(it.img||'')}));
/* entradas: só as 5 (premium e pontos); resto desativado p/ o app */
var ENTRADAS_OK=['entrada-v2-hello-kitty-dark','entrada-v2-glitch-fatal'];
var ENTRADA_PRECO={'entrada-v2-hello-kitty-dark':'R$ 9,90','entrada-v2-glitch-fatal':'R$ 12,90'};
['premium','pontos'].forEach(function(mode){
 if(!cat[mode]||!cat[mode].entrada)return;
 var keep=[];
 cat[mode].entrada.forEach(function(it){
  if(mode==='premium'&&ENTRADAS_OK.indexOf(it.id)>=0)keep.push(it);
  else desativar(it,'entrada fora da lista fix24d');
 });
 keep.forEach(function(it){if(ENTRADA_PRECO[it.id])it.p=ENTRADA_PRECO[it.id]});
 keep.sort(function(a,b){return ENTRADAS_OK.indexOf(a.id)-ENTRADAS_OK.indexOf(b.id)});
 cat[mode].entrada=keep;
});
/* mesmo recorte no catálogo GFX embutido (outras visões não mostram o resto) */
if(window.BC_GFX_CATALOG&&window.BC_GFX_CATALOG.premium){
 patchBanners(window.BC_GFX_CATALOG.premium.banner);
 window.BC_GFX_CATALOG.premium.entrada=(window.BC_GFX_CATALOG.premium.entrada||[])
  .filter(function(it){return ENTRADAS_OK.indexOf(it.id)>=0});
 window.BC_GFX_CATALOG.premium.entrada.forEach(function(it){if(ENTRADA_PRECO[it.id])it.p=ENTRADA_PRECO[it.id]});
 if(window.BC_GFX_CATALOG.pontos)window.BC_GFX_CATALOG.pontos.entrada=[];
}
/* pontos banner: usa os 50 banners reais do catálogo GFX; nunca os
   3 antigos pb-* (brancos/quebrados) como fallback. */
if(cat.pontos){
 var bannersPontos=(window.BC_GFX_CATALOG&&window.BC_GFX_CATALOG.pontos&&window.BC_GFX_CATALOG.pontos.banner)||[];
 if(bannersPontos.length)cat.pontos.banner=bannersPontos.filter(function(it){
  return /^banner-pontos-/.test(it.id)&&/^assets\/catalogo-gfx\/banners\//.test(it.img||'');
 });
}
lsSet('bc_desativados_app',desativados);
/* especialidades: toda uma tem 2ª cor p/ aura própria */
var ESP_COL2={'Monstro':'#FF8A1F','Relâmpago':'#FF8A1F','Fantasma':'#38E1FF','Caçador':'#38E1FF',
 'Muralha':'#1FAE6B','Headshot':'#B26BFF','Rushador':'#FF2E9E','EASY GAME':'#38E1FF','Predador':'#FF8A1F',
 'IMPERADOR':'#FF2D55','Lenda Viva':'#FF8A1F','2QN':'#FF8A1F','EGO SUPREMO':'#38E1FF','XITADO':'#B26BFF',
 'XIT PURO':'#FF3B6B','BLATANDO TUDO':'#38E1FF','A Origem':'#B26BFF','Cristal Real':'#38E1FF'};
['premium','pontos'].forEach(function(mode){
 ((cat[mode]||{}).especialidade||[]).forEach(function(it){
  if(!it.col2)it.col2=ESP_COL2[it.n]||it.col||'#38E1FF';
 });
});
function espPorNome(n){
 var f=null;['premium','pontos'].forEach(function(m){
  ((cat[m]||{}).especialidade||[]).forEach(function(x){
   if(norm(x.n)===norm(n))f=x;});
 });return f;
}
/* quantidade definida gravada no item (outras telas/app leem daqui) */
['premium','pontos'].forEach(function(mode){
 Object.keys(cat[mode]||{}).forEach(function(c){
  (cat[mode][c]||[]).forEach(function(it){
   var total=estoqueTotal(it);if(total!=null)it.estoqueTotal=total;
  });
 });
});
window.BC_LOJA_COUNTS={};['premium','pontos'].forEach(function(m){
 if(!cat[m])return;window.BC_LOJA_COUNTS[m]={};
 Object.keys(cat[m]).forEach(function(c){window.BC_LOJA_COUNTS[m][c]=(cat[m][c]||[]).length});
});

/* ================= dados do jogador (preview dinâmico) ================= */
var player=null,playerPromise=null;
function playerFallback(){
 var m=meObj(),esp='';try{esp=localStorage.getItem('bc_especialidade_equip')||''}catch(e){}
 var attrs=[1,1,1,1,1],keys=['velocidade','sensi','movimentacao','posicionamento','defesa'];
 var s=lsGet('bc_attr_points',null);
 if(s)keys.forEach(function(k,i){if(s[k]!=null)attrs[i]=Math.max(1,Math.min(5,+s[k]||1))});
 return{nome:(m&&(m.display_name||m.nick))||'SEU NOME',
  foto:(m&&(m.avatar_url||m.photo_url))||'',
  bc:(m&&m.bc_number!=null)?String(m.bc_number).padStart(3,'0'):'000',
  idade:(m&&m.age)||'—',funcao:(m&&m.status)||'BLUE CASH',
  esp:esp||(m&&m.function)||'MONSTRO',attrs:attrs,exemplo:!m};
}
function loadPlayer(){
 if(playerPromise)return playerPromise;
 playerPromise=(async function(){
  var base=playerFallback(),m=meObj();
  try{
   if(m&&m.bc_number!=null&&typeof api==='function'){
    var r=await api('/rest/v1/players_public?select=*&bc_number=eq.'+m.bc_number);
    var p=r&&r.ok&&Array.isArray(r.d)?r.d[0]:null;
    if(p){
     base.nome=p.nick||base.nome;base.foto=p.photo_url||base.foto;
     base.funcao=p.status||base.funcao;
     if(!localStorage.getItem('bc_especialidade_equip'))base.esp=p.function||base.esp;
     base.attrs=[p.speed,p.sensi,p.movement,p.positioning,p.defense]
      .map(function(v){return Math.max(1,Math.min(5,+v||1))});
     base.exemplo=false;
     var ra=await api('/rest/v1/players_age?select=bc_number,age&bc_number=eq.'+m.bc_number);
     if(ra&&ra.ok&&Array.isArray(ra.d)&&ra.d[0]&&ra.d[0].age)base.idade=ra.d[0].age;
    }
   }
  }catch(e){}
  player=base;window.BC_F24D_PLAYER=base;run();
  return base;
 })();
 return playerPromise;
}
function getPlayer(){return player||playerFallback()}

/* ================= layouts das fichas (medidos na arte) ================= */
/* foto/nome/idade/funcao:[x,y] esp:[cx,cy,largura] num:[x,y] dx/dy: centros
   das bolinhas; fogoW: largura do foguinho; fogoY: translateY (menos = mais
   pra baixo); chama: cor da chama externa animada. */
var LAYOUTS={
 hello:{foto:[57.6,6.1,37.5,40.0],nome:[19.9,34.0],idade:[19.9,40.5],funcao:[22.8,45.6],esp:[30.8,57.0,44.7],num:[75.2,56.9],numSize:5.0,dx:[40.2,49.9,59.6,69.3,79.0],dy:[64.6,71.0,77.4,83.7,90.1],fogoW:3.9,fogoY:-70,chama:'rosa',
  filtro:'hue-rotate(305deg) saturate(1.9) brightness(1.15) drop-shadow(0 0 3px #fff) drop-shadow(0 0 6px #FF5FA2)'},
 kaneki:{foto:[55.3,6.7,39.5,41.0],nome:[18.8,34.3],idade:[18.8,40.3],funcao:[22.8,46.3],esp:[31.0,57.0,44.7],num:[75.2,56.9],numSize:5.0,dx:[40.2,49.8,59.4,69.0,78.6],dy:[63.9,70.2,76.7,83.2,89.6],fogoW:4.4,fogoY:-70,chama:'branco',
  fogoSrc:'assets/fx/fogo-kaneki-branco-preto.webp',filtro:'drop-shadow(0 0 2px #000) drop-shadow(0 0 5px rgba(255,255,255,.55))'},
 kuromi:{foto:[57.6,6.1,37.5,40.0],nome:[20.5,33.4],idade:[21.5,39.6],funcao:[24.0,45.6],esp:[30.8,57.0,44.7],num:[75.2,56.9],numSize:5.0,dx:[40.0,49.8,59.4,69.0,78.6],dy:[63.9,70.2,76.7,83.2,89.6],fogoW:4.2,fogoY:-72,chama:'roxo',
  filtro:'hue-rotate(275deg) saturate(1.9) brightness(1.1) drop-shadow(0 0 3px #FF8AC6) drop-shadow(0 0 7px #8B5CFF)'},
 hollow:{foto:[57.6,9.9,39.4,41.1],nome:[20.0,29.2],idade:[21.0,35.6],funcao:[23.5,41.7],esp:[27.9,54.2,44.7],num:[74.2,57.0],numSize:5.0,dx:[39.9,49.3,58.6,67.9,77.3],dy:[65.7,71.5,77.4,83.2,89.2],fogoW:4.3,fogoY:-72,chama:'preto',
  filtro:'hue-rotate(185deg) saturate(1.7) brightness(1.45) drop-shadow(0 0 3px #fff) drop-shadow(0 0 7px #7DD3FC) drop-shadow(0 0 11px rgba(139,92,255,.9))',
  filtroOuter:'hue-rotate(-55deg) saturate(1.8) brightness(1.9) drop-shadow(0 0 6px rgba(125,211,252,.8))'},
 'kuromi-dark':{foto:[58.9,12.9,34.6,35.7],nome:[19.2,30.2],idade:[21.5,37.6],funcao:[24.0,43.6],esp:[28.3,55.6,44.7],num:[69.5,56.6],numSize:4.6,dx:[38.8,47.7,56.6,65.5,74.4],dy:[65.8,71.6,77.4,83.3,89.1],fogoW:4.4,fogoY:-70,chama:'roxo',
  filtro:'hue-rotate(245deg) saturate(1.6) brightness(.75) drop-shadow(0 0 3px #000) drop-shadow(0 0 7px #8B5CFF)'},
 uruma:{foto:[3.9,3.9,28.3,28.3],nome:[24.4,53.6],idade:[24.4,60.0],funcao:[24.5,66.3],esp:[31.7,74.4,55.1],num:[80.8,74.9],numSize:5.0,dx:[47.8,56.9,66.0,75.1,84.3],dy:[82.2,86.0,89.8,93.6,97.4],fogoW:3.6,fogoY:-50,chama:'branco',filtro:'hue-rotate(330deg) saturate(1.8) brightness(1.05) drop-shadow(0 0 3px #fff) drop-shadow(0 0 7px #FF2D55)'},
 'reze-v5':{foto:[67.8,3.9,28.3,28.3],nome:[24.4,53.6],idade:[24.4,60.0],funcao:[24.5,66.3],esp:[31.7,74.4,55.1],num:[77.9,74.9],numSize:5.0,dx:[47.8,56.9,66.0,75.1,84.3],dy:[80.6,84.1,87.7,91.3,94.9],fogoW:5.0,fogoY:-84,chama:'roxo',filtro:'hue-rotate(275deg) saturate(1.9) brightness(1.1) drop-shadow(0 0 3px #fff) drop-shadow(0 0 7px #FF2D55)'},
 'sakayanagi-v5':{foto:[3.9,3.9,28.3,28.3],nome:[24.4,53.6],idade:[24.4,60.0],funcao:[24.5,66.3],esp:[31.7,74.4,55.1],num:[77.9,74.9],numSize:5.0,dx:[47.8,56.9,66.0,75.1,84.3],dy:[80.6,84.1,87.7,91.3,94.9],fogoW:5.0,fogoY:-84,chama:'azul',filtro:'hue-rotate(195deg) saturate(1.7) brightness(1.1) drop-shadow(0 0 3px #fff) drop-shadow(0 0 7px #FF2D55)'},
 'sae-v5':{foto:[67.8,3.9,28.3,28.3],nome:[24.4,53.6],idade:[24.4,60.0],funcao:[24.5,66.3],esp:[31.7,74.4,55.1],num:[77.9,74.9],numSize:5.0,dx:[47.8,56.9,66.0,75.1,84.3],dy:[80.6,84.1,87.7,91.3,94.9],fogoW:5.0,fogoY:-84,chama:'vermelho',filtro:'hue-rotate(330deg) saturate(1.9) brightness(1.1) drop-shadow(0 0 3px #fff) drop-shadow(0 0 7px #38E1FF)'},
 'rize-v5':{foto:[3.9,3.9,28.3,28.3],nome:[24.4,53.6],idade:[24.4,60.0],funcao:[24.5,66.3],esp:[31.7,74.4,55.1],num:[77.9,74.9],numSize:5.0,dx:[47.8,56.9,66.0,75.1,84.3],dy:[80.6,84.1,87.7,91.3,94.9],fogoW:5.0,fogoY:-84,chama:'roxo',filtro:'hue-rotate(260deg) saturate(1.9) brightness(1.05) drop-shadow(0 0 3px #FF2D55) drop-shadow(0 0 7px #fff)'},
 'kaneki-pb-v5':{foto:[67.8,3.9,28.3,28.3],nome:[24.4,53.6],idade:[24.4,60.0],funcao:[24.5,66.3],esp:[31.7,74.4,55.1],num:[77.9,74.9],numSize:5.0,dx:[47.8,56.9,66.0,75.1,84.3],dy:[80.6,84.1,87.7,91.3,94.9],fogoW:5.0,fogoY:-84,chama:'branco',fogoSrc:'assets/fx/fogo-kaneki-branco-preto.webp',filtro:'drop-shadow(0 0 2px #000) drop-shadow(0 0 5px rgba(255,255,255,.55))'},
 'killua-v5':{foto:[3.9,3.9,28.3,28.3],nome:[24.4,53.6],idade:[24.4,60.0],funcao:[24.5,66.3],esp:[31.7,74.4,55.1],num:[77.9,74.9],numSize:5.0,dx:[47.8,56.9,66.0,75.1,84.3],dy:[80.6,84.1,87.7,91.3,94.9],fogoW:5.0,fogoY:-84,chama:'ciano',filtro:'hue-rotate(165deg) saturate(1.8) brightness(1.15) drop-shadow(0 0 3px #fff) drop-shadow(0 0 7px #7C5CFF)'},
 'isagi-v5':{foto:[67.8,3.9,28.3,28.3],nome:[24.4,53.6],idade:[24.4,60.0],funcao:[24.5,66.3],esp:[31.7,74.4,55.1],num:[77.9,74.9],numSize:5.0,dx:[47.8,56.9,66.0,75.1,84.3],dy:[80.6,84.1,87.7,91.3,94.9],fogoW:5.0,fogoY:-84,chama:'azul',filtro:'hue-rotate(195deg) saturate(1.8) brightness(1.12) drop-shadow(0 0 3px #38E1FF) drop-shadow(0 0 7px #fff)'},
 'bachira-v5':{foto:[3.9,3.9,28.3,28.3],nome:[24.4,53.6],idade:[24.4,60.0],funcao:[24.5,66.3],esp:[31.7,74.4,55.1],num:[77.9,74.9],numSize:5.0,dx:[47.8,56.9,66.0,75.1,84.3],dy:[80.6,84.1,87.7,91.3,94.9],fogoW:5.0,fogoY:-84,chama:'dourado',filtro:'saturate(2) brightness(1.12) drop-shadow(0 0 3px #FFC21A) drop-shadow(0 0 7px #38C8FF)'},
 'sukuna-v5':{foto:[67.8,3.9,28.3,28.3],nome:[24.4,53.6],idade:[24.4,60.0],funcao:[24.5,66.3],esp:[31.7,74.4,55.1],num:[77.9,74.9],numSize:5.0,dx:[47.8,56.9,66.0,75.1,84.3],dy:[80.6,84.1,87.7,91.3,94.9],fogoW:5.0,fogoY:-84,chama:'vermelho',filtro:'hue-rotate(330deg) saturate(2.2) brightness(1.1) drop-shadow(0 0 3px #FF8A1F) drop-shadow(0 0 7px #fff)'},
 'kaneki-ouvido':{foto:[67.8,3.9,28.3,28.3],nome:[24.4,53.6],idade:[24.4,60.0],funcao:[24.5,66.3],esp:[31.7,74.4,55.1],num:[77.9,74.9],numSize:5.0,dx:[47.8,56.9,66.0,75.1,84.3],dy:[80.6,84.1,87.7,91.3,94.9],fogoW:5.0,fogoY:-84,chama:'branco',fogoSrc:'assets/fx/fogo-kaneki-branco-preto.webp',filtro:'drop-shadow(0 0 2px #000) drop-shadow(0 0 5px rgba(255,255,255,.55))'},
 'kokushibo-gif':{foto:[3.9,3.9,28.3,28.3],nome:[24.4,53.6],idade:[24.4,60.0],funcao:[24.5,66.3],esp:[31.7,74.4,55.1],num:[77.9,74.9],numSize:5.0,dx:[47.8,56.9,66.0,75.1,84.3],dy:[80.6,84.1,87.7,91.3,94.9],fogoW:5.0,fogoY:-84,chama:'vermelho',filtro:'hue-rotate(330deg) saturate(2) brightness(1.1) drop-shadow(0 0 3px #FFBE46) drop-shadow(0 0 7px #FF3C28)'},
 'subaru-gif':{foto:[3.9,3.9,28.3,28.3],nome:[24.4,53.6],idade:[24.4,60.0],funcao:[24.5,66.3],esp:[31.7,74.4,55.1],num:[77.9,74.9],numSize:5.0,dx:[47.8,56.9,66.0,75.1,84.3],dy:[80.6,84.1,87.7,91.3,94.9],fogoW:3.6,fogoY:-50,chama:'verde',filtro:'hue-rotate(120deg) saturate(1.9) brightness(1.1) drop-shadow(0 0 3px #fff) drop-shadow(0 0 7px #00DCBE)'},
 padrao:{foto:[55.3,6.7,39.5,41.0],nome:[17.1,25.8],idade:[17.1,32.3],funcao:[19.1,38.9],
  esp:[28.5,51.4,44.7],num:[70.0,55.6],dx:[38.2,47.6,57.0,66.6,76.2],dy:[65.0,71.8,78.5,85.3,92.1],
  fogoW:3.3,fogoY:-80,chama:'azul',
  filtro:'hue-rotate(195deg) saturate(1.6) drop-shadow(0 0 3px #fff) drop-shadow(0 0 6px #2E7BFF)'}
};
function fichaKey(host,img){
 var src=(img&&img.getAttribute('src')||'').split('?')[0];
 var card=host.closest('.bc-l4-card');var nome=card?(card.querySelector('.bc-l4-name')||{}).textContent||'':'';
 var modalBox=host.closest('#modc');var titulo=modalBox?(modalBox.querySelector('h2')||{}).textContent||'':'';
 var chave=norm(src+' '+nome+' '+titulo);
 if(/ficha-kaneki-gif-ouvido/.test(src))return'kaneki-ouvido';
 if(/ficha-kokushibo-gif/.test(src))return'kokushibo-gif';
 if(/subaru/.test(chave))return'subaru-gif'; /* arte furada vira fichas-furo/subaru-gif-furo.webp: sem isto campos/bolinhas/foguinho/BC somem */
 if(/ficha-kaneki-(pb-v5|gif-exemplo)/.test(src))return'kaneki-pb-v5';
 if(/ficha-reze-v5/.test(src))return'reze-v5';
 if(/ficha-sakayanagi-v5/.test(src))return'sakayanagi-v5';
 if(/ficha-sae-v5/.test(src))return'sae-v5';
 if(/ficha-rize-v5/.test(src))return'rize-v5';
 if(/ficha-killua-v5/.test(src))return'killua-v5';
 if(/ficha-isagi-v5/.test(src))return'isagi-v5';
 if(/ficha-bachira-v5/.test(src))return'bachira-v5';
 if(/ficha-sukuna-v5/.test(src))return'sukuna-v5';
 if(/kuromi dark|ficha-template-kuromi/.test(chave))return'kuromi-dark';
 if(/uruma/.test(chave))return'uruma';
 if(/hello/.test(chave))return'hello';
 if(/kaneki/.test(chave))return'kaneki';
 if(/kuromi/.test(chave))return'kuromi';
 if(/hollow|hallow/.test(chave))return'hollow';
 if(/ficha-template\.webp/.test(src))return'padrao';
 return null;
}

/* ================= CSS ================= */
var css=document.createElement('style');css.id='bc-fix24d-css';
css.textContent=[
 '.bc-l4-media,.bc-l4-testwrap{container-type:inline-size}',
 /* chama animada ao redor: sem border-image estático, webp animado da cor */
 '.bc-l4-media.bc-f24d-has-chama,.bc-l4-testwrap.bc-f24d-has-chama{overflow:visible!important}',
 '.bc-l4-media.bc-f24d-has-chama{margin:22px 16px 26px}',
 '.bc-l4-testwrap.bc-f24d-has-chama{margin:22px auto 26px;max-width:min(480px,86%)}',
 '#modc{overflow-x:clip}',
 '.bc-l4-media.bc-f24d-has-chama>img.main,.bc-l4-testwrap.bc-f24d-has-chama>img.base{position:relative;z-index:1;border-radius:14px}',
 /* infos dinâmicas + foguinho */
 '.bc-f24d-info{position:absolute;z-index:5;pointer-events:none;color:#fff;font-family:Archivo,Rajdhani,"Segoe UI",sans-serif;font-weight:800;font-style:italic;letter-spacing:.01em;line-height:1;white-space:nowrap;text-shadow:0 1px 3px rgba(0,0,0,.9);transform:translateY(-50%)}',
 '.bc-f24d-esp{position:absolute;z-index:9;pointer-events:none;display:flex;align-items:center;justify-content:center;text-align:center;transform:translateY(-50%);font-family:Archivo,Rajdhani,sans-serif;font-weight:900;letter-spacing:.03em;line-height:1.02;white-space:nowrap}',
 '.bc-f24d-esp-aura{position:absolute;z-index:4;pointer-events:none;transform:translateY(-50%);border-radius:999px;filter:blur(6px);animation:bcF24dAura 2.2s ease-in-out infinite alternate}',
 '@keyframes bcF24dAura{from{opacity:.55;transform:translateY(-50%) scale(.96)}to{opacity:.95;transform:translateY(-50%) scale(1.05)}}',
 '@keyframes bcF24dAuraCanvas{from{box-shadow:0 0 0 2px var(--f24d-aura,#38E1FF),0 0 26px var(--f24d-aura,#38E1FF),0 0 56px var(--f24d-aura2,#B26BFF)}to{box-shadow:0 0 0 2px var(--f24d-aura,#38E1FF),0 0 46px var(--f24d-aura,#38E1FF),0 0 96px var(--f24d-aura2,#B26BFF)}}',
 '.bc-f24d-flames{position:absolute;inset:0;z-index:8;pointer-events:none}',
 '.bc-f24d-fogo{position:absolute;pointer-events:none;animation:bc30Fogo .8s ease-in-out infinite alternate!important}',
 '@keyframes bc30Fogo{from{scale:.92;rotate:-3deg}to{scale:1.1;rotate:3deg}}',
 '.bc-l4-media>.bc-n23-outer,.bc-l4-testwrap>.bc-n23-outer{animation:bc30Chama .9s ease-in-out infinite alternate!important;transform-origin:50% 50%}',
 '@keyframes bc30Chama{0%{transform:scale(1) translateY(0);opacity:.88}45%{transform:scale(1.025) translateY(-.6%);opacity:1}100%{transform:scale(1.04) translateY(-1.1%);opacity:.94}}',
 /* entrada por cima das infos, selo e marca acima dela */
 '.bc-l4-media img.entrada-gif,.bc-l4-testwrap img.ov{z-index:8!important;transition:opacity .35s ease}',
 '.bc-l4-media .bc-l4-seal{position:absolute!important;top:10px!important;bottom:auto!important;z-index:12!important}',
 '.bc-l4-media>.bc-n23-outer,.bc-l4-testwrap>.bc-n23-outer{display:block!important;visibility:visible!important;opacity:1!important}',
 '.bc-f24d-flames .bc-f24d-fogo{display:block!important;visibility:visible!important;opacity:1!important}',
 '.bc-l4-testwrap .bc-l4-wm{z-index:10!important}',
 '.bc-f24d-entrada-off{opacity:0!important}',
 /* estoque limitada + hierarquia banner */
 '.bc-f24h-shine{position:absolute;inset:0;z-index:7;overflow:hidden;border-radius:14px;pointer-events:none}',
 '.bc-f24h-shine:after{content:"";position:absolute;top:0;left:-60%;width:38%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.13),transparent);transform:skewX(-18deg);animation:bcF24hShine 6.5s ease-in-out infinite}',
 '@keyframes bcF24hShine{0%,58%{left:-60%}82%,100%{left:140%}}',
 '.bc-l4-name{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
 '.bc-f24d-stock{display:inline-flex;align-items:center;flex:none;padding:3px 9px;border-radius:999px;font:900 10.5px var(--font-mono,monospace);letter-spacing:.08em;color:#1a1000;background:linear-gradient(90deg,#FFC21A,#FFE08A 55%,#FFC21A);border:1px solid rgba(255,255,255,.6);box-shadow:0 4px 16px rgba(0,0,0,.35);white-space:nowrap;vertical-align:middle}',
 '.bc-price-stock{display:inline-flex;flex-direction:column;align-items:flex-start;gap:5px}.bc-price-stock-modal{align-items:center;margin:-4px 0 10px}.bc-price-stock .bc-f24d-stock{font-size:10px}',
 /* carregamento sem vazio: fundo vivo reservado atras da arte (aspect-ratio ja reserva o espaco) */
 '.bc-l4-media{background:linear-gradient(110deg,#05060f 32%,#10215c 50%,#05060f 68%);background-size:220% 100%;animation:bcF24Skeleton 1.7s linear infinite}',
 '@keyframes bcF24Skeleton{from{background-position:180% 0}to{background-position:-60% 0}}',
 '.bc-f24d-limitada{box-shadow:0 0 0 2px rgba(255,194,26,.75),0 0 34px rgba(255,194,26,.4),0 18px 44px rgba(0,0,0,.5)!important}',
 /* selos menu */
    '.bc-l4-framebox{overflow:hidden}.bc-l4-framebox img.foto,.bc-l4-framebox .foto{clip-path:inset(21.56% round 4%)!important}',
 '.bc-em-av img:not(.bc-em-frame-ov),.pf-head .plav:has(.bc-em-frame-ov,.bc-f24-frame-ov) .lav img,.pf-head .plav:has(.bc-em-frame-ov,.bc-f24-frame-ov) .lav{clip-path:inset(21.56% round 6%)!important}',
 '@media(max-width:680px){.bc-l4-media.bc-f24d-has-chama{margin:14px 8px 16px}.bc-f24d-stock{font-size:9px;padding:3px 7px}}',
 '@media(prefers-reduced-motion:reduce){.bc-f24d-esp-aura,.bc-l4-media{animation:none}}'
].join('\n');document.head.appendChild(css);

/* ================= preview dinâmico + foguinho + chama ================= */
function espCores(nomeEsp){
 var it=espPorNome(nomeEsp);
 return{col:(it&&it.col)||'#38E1FF',col2:(it&&it.col2)||(it&&it.col)||'#B26BFF'};
}
function alignFrame(host,L,foto){
 var frame=host.querySelector('.bc-em-frame-ov,.bc-n23-frame-ov,.bc-f24-frame-ov');
 if(!frame||!foto)return;
 var v=/assets\/moldura\//.test(frame.getAttribute('src')||'')?7.42:21.56;
 frame.style.cssText='position:absolute;left:'+L.foto[0]+'%;top:'+L.foto[1]+'%;width:'+L.foto[2]+'%;height:'+L.foto[3]+'%;object-fit:contain;z-index:4;pointer-events:none;background:transparent';
 foto.style.cssText='position:absolute;z-index:1;object-fit:cover;border-radius:0;clip-path:none;left:'+L.foto[0]+'%;top:'+L.foto[1]+'%;width:'+L.foto[2]+'%;height:'+L.foto[3]+'%';
}
/* chama externa + foguinhos: UMA camada de cada, sempre presentes.
   Foguinho por coluna: dx[coluna] x dy[linha], só nas bolinhas preenchidas
   (attrs[linha]); asset original recolorido 2 cores pelo filtro do tema. */
function ensureFx(host,L,u){
 host.querySelectorAll('.bc-f24d-chama-wrap').forEach(function(n){n.remove()});
 var outers=host.querySelectorAll(':scope > .bc-n23-outer');
 var chama=outers[0]||null;
 for(var oi=1;oi<outers.length;oi++)outers[oi].remove();
 if(!chama){
  chama=document.createElement('div');
  chama.className='bc-n23-outer';chama.setAttribute('aria-hidden','true');
  host.insertBefore(chama,host.firstChild);
 }
 chama.classList.remove('bc-fx23-outer');
 chama.style.display='block';chama.style.visibility='visible';chama.style.opacity='1';
 chama.style.filter=L.filtroOuter||L.filtro||'';
 host.classList.add('bc-f24d-has-chama');host.classList.remove('bc-fx23-hasouter');
 var esperado=u.attrs.reduce(function(a,b){return a+b},0);
 var atual=host.querySelector('.bc-f24d-flames');
 var fogoOk=atual&&[].every.call(atual.querySelectorAll('.bc-f24d-fogo'),function(n){
   return (n.getAttribute('style')||'').indexOf('translate(-50%,'+L.fogoY+'%)')>=0});
 if(atual&&fogoOk&&atual.querySelectorAll('.bc-f24d-fogo').length===esperado
    &&!host.querySelector('.bc-n23-flames'))return;
 host.querySelectorAll('.bc-n23-flames,.bc-f24d-flames').forEach(function(n){n.remove()});
 var fh='<div class="bc-f24d-flames" aria-hidden="true">';
 for(var ri=0;ri<5;ri++)for(var i=0;i<u.attrs[ri];i++)
  fh+='<img class="bc-f24d-fogo" data-col="'+i+'" data-row="'+ri+'" src="'+(L.fogoSrc||'assets/fx/fogo-ponto-crop.webp')+'" alt="" draggable="false" style="left:'+L.dx[i]+'%;top:'+L.dy[ri]+'%;width:'+L.fogoW+'%;transform:translate(-50%,'+L.fogoY+'%);filter:'+L.filtro+'">';
 host.insertAdjacentHTML('beforeend',fh+'</div>');
}
function decorate(host){
 if(!host||host.classList.contains('banner'))return;
 if(host.querySelector('.bc-l4-framebox'))return; /* moldura: sem ficha */
 if(host.classList.contains('bc-l4-media')&&host.querySelector('.bc-l4-espbox'))return; /* card esp */
 var img=host.querySelector('img.main,img.base');
 if(!img)return;
 var key=fichaKey(host,img);if(!key)return;
 var L=LAYOUTS[key],u=getPlayer();
 /* especialidade testada manda no nome/aura da caixa */
 var espNome=u.esp,modalBox=host.closest('#modc');
 if(host.hasAttribute('data-n23esp')&&modalBox){
  var h2=modalBox.querySelector('h2');if(h2&&h2.textContent.trim())espNome=h2.textContent.trim();
 }
 var sig=key+'|'+u.nome+'|'+u.idade+'|'+u.funcao+'|'+espNome+'|'+u.bc+'|'+u.attrs.join(',')+'|'+u.foto;
 if(host.dataset.f24dSig===sig){
  /* camadas antigas podem decorar depois: tira duplicado, garante chama
     ao redor + foguinhos por coluna e reposiciona a foto */
  host.querySelectorAll('.bc-fx23-ov,.bc-fx23-esp,.bc-n23-esp-nome')
   .forEach(function(n){n.remove()});
  ensureFx(host,L,u);
  var ft=host.querySelector('.bc-l4-foto');
  if(ft&&!ft.dataset.bcFotoLock){ft.style.cssText='position:absolute;z-index:3;object-fit:cover;border-radius:4%;left:'+L.foto[0]+'%;top:'+L.foto[1]+'%;width:'+L.foto[2]+'%;height:'+L.foto[3]+'%';alignFrame(host,L,ft)}
  return;
 }
 host.dataset.f24dSig=sig;host.dataset.f24dFicha=key;
 /* chama ORIGINAL do site: fogo-moldura.webp em border-image (.bc-n23-outer),
    recolorida pelo filtro do tema — sistema que já existia, nada de chama nova */
 ensureFx(host,L,u);
 if(/-v5$/.test(key)&&!host.querySelector('.bc-f24h-shine')){
  var shine=document.createElement('div');shine.className='bc-f24h-shine';
  shine.setAttribute('aria-hidden','true');host.appendChild(shine);
 }

 /* foto do jogador na janela da ficha */
 var foto=host.querySelector('.bc-l4-foto');
 if(u.foto&&!foto){
  foto=document.createElement('img');foto.className='bc-l4-foto';foto.alt='Sua foto';foto.loading='lazy';
  host.appendChild(foto);
 }
 if(foto){
  if(u.foto&&foto.getAttribute('src')!==u.foto)foto.src=u.foto;
  if(!foto.dataset.bcFotoLock){foto.style.cssText='position:absolute;z-index:3;object-fit:cover;border-radius:4%;left:'+L.foto[0]+'%;top:'+L.foto[1]+'%;width:'+L.foto[2]+'%;height:'+L.foto[3]+'%';alignFrame(host,L,foto)}
 }
 /* infos: remove as antigas (bc-fichas) e põe as dinâmicas */
 host.querySelectorAll('.bc-fx23-ov,.bc-fx23-esp,.bc-n23-esp-nome,.bc-f24d-info,.bc-f24d-esp,.bc-f24d-esp-aura').forEach(function(n){n.remove()});
 var espBox=host.querySelector('.bc-l4-espbox');if(espBox)espBox.style.display='none';
 var cores=espCores(espNome);
 function ov(txt,pos,size,extra){
  return '<div class="bc-f24d-info" style="left:'+pos[0]+'%;top:'+pos[1]+'%;font-size:'+size+'cqw;'+(extra||'')+'">'+esc(txt)+'</div>';
 }
 var w=L.esp[2],fs=Math.min(4.4,((w-9)*0.92)/(Math.max(6,espNome.length)*0.68));
 var h=ov(u.nome,L.nome,3.6)+ov(u.idade,L.idade,3.6)+ov(u.funcao,L.funcao,3.4)
  +ov(u.bc,L.num,L.numSize||4.6,'font-weight:900;background:transparent;padding:0')
    +'<div class="bc-f24d-esp" style="left:'+(L.esp[0]-w/2)+'%;top:'+L.esp[1]+'%;width:'+w+'%;font-size:'+fs+'cqw;color:'+cores.col+';background:transparent;padding:0;text-shadow:0 0 .55cqw '+cores.col+',0 0 1.1cqw '+cores.col2+'">'+esc(String(espNome).toUpperCase())+'</div>';
 host.insertAdjacentHTML('beforeend',h);
 /* foguinhos/chama já garantidos por ensureFx (uma camada, por coluna) */
}
/* aura própria também no contorno do testar especialidade */
function auraTestar(){
 document.querySelectorAll('[data-n23esp]').forEach(function(host){
  var modalBox=host.closest('#modc');if(!modalBox)return;
  var h2=modalBox.querySelector('h2');if(!h2)return;
  var cores=espCores(h2.textContent.trim());
  host.style.boxShadow='0 0 0 2px '+cores.col+',0 0 34px '+cores.col+',0 0 70px '+cores.col2;
 });
 /* fluxo real da aba Especialidade: ficha em canvas (#bc-esp-test-ficha) */
 document.querySelectorAll('#bc-esp-test-ficha,#bc-esp-eq-ficha').forEach(function(host){
  var modalBox=host.closest('#modc');if(!modalBox)return;
  var h2=modalBox.querySelector('h2');if(!h2)return;
  var nomeEsp=h2.textContent.trim(),cores=espCores(nomeEsp);
  var real=(window.BC_ESPECIALIDADES||[]).filter(function(x){return norm(x.name)===norm(nomeEsp)})[0];
  if(real&&real.col)cores.col=real.col;
  if(host.dataset.f24dAura===nomeEsp)return;host.dataset.f24dAura=nomeEsp;
  host.style.position='relative';host.style.borderRadius='16px';
  host.style.background='radial-gradient(ellipse at 50% 62%,'+cores.col+'55 0%,'+cores.col2+'2e 42%,transparent 72%)';
  host.style.boxShadow='0 0 0 2px '+cores.col+',0 0 38px '+cores.col+',0 0 84px '+cores.col2;
  host.style.animation='bcF24dAuraCanvas 2.2s ease-in-out infinite alternate';
  host.style.setProperty('--f24d-aura',cores.col);
  host.style.setProperty('--f24d-aura2',cores.col2);
 });
}

/* ================= entradas: por cima, normal, curta ================= */
var ENTRADA_MS=1900,ENTRADA_PAUSA=2600;
function entradaCycle(img){/* asset ja tem pausa transparente no loop: sem esconder/repetir por cima */}
function entradas(){
 /* card de entrada: pôster parado, nunca animação rodando antes do Testar.
    O arquivo animado só pré-carrega em segundo plano p/ o teste ser imediato. */
 document.querySelectorAll('.bc-l4-media img.entrada-gif').forEach(function(img){
  var src=img.getAttribute('src')||'';
  if(!src||/-poster\.webp$/i.test(src))return;
  img.dataset.entradaSrc=src;
  img.classList.remove('entrada-gif');img.classList.add('entrada-poster');
  if(/\.webp$/i.test(src))img.src=src.replace(/\.webp$/i,'-poster.webp');
  var pre=new Image();pre.decoding='async';try{pre.fetchPriority='low'}catch(e){}pre.src=src;
 });
 /* testar: quem controla começo/fim é o play() da loja-fix24c (timer no onload);
    sem observer aqui p/ não apagar a animação antes da hora. */
}

/* ================= estoque + hierarquia + equipar no card ================= */
function equipado(f){
 try{
  if(f.cat==='ficha')return localStorage.getItem('bc_ficha_equip')===f.it.id;
  if(f.cat==='banner')return localStorage.getItem('bc_banner_equip')===f.it.id
   ||(!localStorage.getItem('bc_banner_equip')&&!!f.it.img&&localStorage.getItem('bc_banner_equip_img')===f.it.img);
  if(f.cat==='entrada')return localStorage.getItem('bc_entrada_equip')===f.it.id;
  if(f.cat==='moldura')return localStorage.getItem('bc_moldura_equip')===f.it.id;
  if(f.cat==='especialidade')return norm(localStorage.getItem('bc_especialidade_equip')||'')===norm(f.it.n);
 }catch(e){}
 return false;
}
function rotuloEquipado(f){return f.cat==='banner'?'EQUIPADO':'EQUIPADA'}
function pillStock(host,f){
 if(!host)return;
 var r=restam(f.it);
 /* um único RESTAM por host: remove duplicados de execuções anteriores */
 var pills=host.querySelectorAll(':scope > .bc-f24d-stock');
 for(var i=1;i<pills.length;i++)pills[i].remove();
 var pill=pills[0]||null;
 if(r==null){if(pill)pill.remove();return}
 if(!pill){pill=document.createElement('span');pill.className='bc-f24d-stock';host.appendChild(pill)}
 var txt=r>0?('RESTAM '+r+'/'+estoqueTotal(f.it)):'ESGOTADA';
 if(pill.textContent!==txt)pill.textContent=txt;
}
function cardsLoja(){
 document.querySelectorAll('.bc-l4-card').forEach(function(card){
  var btn=card.querySelector('[data-l4buy],[data-l4test],[data-f24-equip]');
  var id=btn&&(btn.dataset.l4buy||btn.dataset.l4test||btn.dataset.f24Equip);if(!id)return;
  var f=findItem(id);if(!f)return;
  if(f.cat==='banner'&&f.it.r==='limitada')card.classList.add('bc-f24d-limitada');
  /* selo de raridade (LIMITADA/LOCK/etc.) SEMPRE no topo da arte, um só */
  var media=card.querySelector('.bc-l4-media');
  if(media){
   var seals=card.querySelectorAll('.bc-l4-seal');
   var seal=seals[0]||null;
   for(var si=1;si<seals.length;si++)seals[si].remove();
   if(!seal&&f.it.r){
    seal=document.createElement('span');
    seal.className='bc-l4-seal bc-rar-'+f.it.r;
    seal.textContent=String(f.it.r).toUpperCase()+(f.it.gif?' • GIF':'');
   }
   if(seal){
    if(seal.parentElement!==media)media.appendChild(seal);
    /* foto no canto esquerdo (Uruma/Subaru): selo vai pro canto direito,
       nunca sobre a foto */
    /* foto fica no canto direito em todas (medido na arte): selo sempre
       no canto esquerdo, menor, nunca sobre a foto */
    var fotoEsq=/uruma|subaru/i.test(f.it.id+' '+f.it.n);seal.style.cssText='position:absolute;'+(fotoEsq?'right:8px;left:auto;':'left:8px;right:auto;')+'top:8px;bottom:auto;z-index:12;font-size:10px;padding:3px 7px';
   }
  }
  /* RESTAM x/y logo abaixo do preço, nunca solto sobre a arte/nome */
  card.querySelectorAll('.bc-l4-media .bc-f24d-stock,.bc-l4-name .bc-f24d-stock').forEach(function(n){n.remove()});
  var price=card.querySelector('.bc-l4-price');
  if(price){
   /* o wrap é o PAI do preço depois da 1ª execução: reusar, nunca aninhar
      outro (aninhar somava um RESTAM novo a cada run do observer) */
   var wrap=price.closest('.bc-price-stock');
   if(!wrap){wrap=document.createElement('span');wrap.className='bc-price-stock';price.replaceWith(wrap);wrap.appendChild(price)}
   /* limpa wraps aninhados/RESTAM duplicados de DOM já bugado */
   card.querySelectorAll('.bc-price-stock .bc-price-stock').forEach(function(n){
    while(n.firstChild)n.parentElement.insertBefore(n.firstChild,n);n.remove();});
   card.querySelectorAll('.bc-f24d-stock').forEach(function(n){
    if(n.parentElement!==wrap)n.remove();});
   pillStock(wrap,f);
  }
  /* comprou, caiu na conta: equipar/trocar direto no card */
  var foot=card.querySelector('.bc-l4-btns')||card.querySelector('.bc-l4-foot');if(!foot)return;
  var buy=foot.querySelector('[data-l4buy]'),eqBtn=foot.querySelector('[data-f24-equip]'),pillOwn=null;
  foot.querySelectorAll('.bc-pill').forEach(function(s){
   if(/VOCÊ TEM|EQUIPAD/.test(s.textContent))pillOwn=s;});
  if(ownedIds().indexOf(f.it.id)>=0){
   if(buy)buy.remove();
   if(equipado(f)){
    if(eqBtn)eqBtn.remove();
    if(!pillOwn){pillOwn=document.createElement('span');pillOwn.className='bc-pill';
     foot.insertBefore(pillOwn,foot.firstChild)}
    pillOwn.textContent=rotuloEquipado(f);pillOwn.style.color='var(--ok)';
   }else{
    if(pillOwn)pillOwn.remove();
    if(!eqBtn){eqBtn=document.createElement('button');eqBtn.type='button';
     eqBtn.className='bc-btn pri';eqBtn.dataset.f24Equip=f.it.id;eqBtn.textContent='Equipar';
     foot.insertBefore(eqBtn,foot.firstChild)}
   }
  }else{
   /* sem botão de comprar (ex.: Hollow LOCK): cria antes do Testar.
      LOCK é raridade, não trava de compra. */
   if(!buy&&!eqBtn){
    buy=document.createElement('button');buy.type='button';
    buy.className='bc-btn gold';buy.dataset.l4buy=f.it.id;buy.textContent='Comprar';
    var testBtn=foot.querySelector('[data-l4test]');
    if(testBtn)foot.insertBefore(buy,testBtn);else foot.appendChild(buy);
   }
   if(buy){
    var r=restam(f.it);
    if(r!=null&&r<=0){buy.disabled=true;buy.textContent='Esgotada';buy.style.opacity='.5'}
    else if(pedidoPendente(f.it.id)){buy.disabled=false;buy.style.opacity='';
     buy.textContent='Pix pendente — ver';buy.title='Pedido aguardando confirmação do pagamento';}
    else{buy.disabled=false;buy.removeAttribute('aria-disabled');buy.style.opacity='';
     if(/esgotada|lock/i.test(buy.textContent))buy.textContent='Comprar';}
   }
  }
 });
 /* modal testar/comprar: RESTAM junto ao título e botão vira Equipar */
 var mod=document.querySelector('#modc');
 if(mod){
  var mb=mod.querySelector('[data-l4buy]');
  var mf=mb&&findItem(mb.dataset.l4buy);
  if(mf&&mf.cat!=='especialidade'){
   var mh=mod.querySelector('h2');
   if(mh){var mw=mh.parentElement.querySelector(':scope > .bc-price-stock');
    if(!mw){mw=document.createElement('div');mw.className='bc-price-stock bc-price-stock-modal';mh.after(mw)}
    pillStock(mw,mf)}
   if(ownedIds().indexOf(mf.it.id)>=0){
    mb.textContent=equipado(mf)?rotuloEquipado(mf):'Equipar';
    mb.disabled=equipado(mf);
   }else if(restam(mf.it)==null||restam(mf.it)>0){
    /* LOCK/limitada disponível: Comprar clicável no modal também */
    mb.disabled=false;mb.removeAttribute('aria-disabled');mb.style.opacity='';
   }
  }
 }
}

/* ================= selos: Redes / Diário / Blue Apostas ================= */
function selos(){/* selo NOVO: sistema existente do menu (CATS badge), sem DOM novo */}

/* ================= comprar: conta + log ================= */
function precoCents(p){
 var m=String(p||'').match(/R\$\s*([\d.]+),(\d{2})/);
 return m?parseInt(m[1].replace(/\./g,''),10)*100+parseInt(m[2],10):null;
}
function precoPontos(p){
 var m=String(p||'').match(/([\d.]+)\s*PTS/i);
 return m?parseInt(m[1].replace(/\./g,''),10):null;
}
function equipar(f){
 try{
  if(f.cat==='ficha'){localStorage.setItem('bc_ficha_equip',f.it.id);localStorage.setItem('bc_ficha_equip_img',f.it.img||'')}
  if(f.cat==='banner'){
   var mine=lsGet('bc_my_banners',[]);if(mine.indexOf(f.it.id)<0)mine.push(f.it.id);
   lsSet('bc_my_banners',mine);localStorage.setItem('bc_banner_equip',f.it.id);
   localStorage.setItem('bc_banner_equip_img',f.it.img||'');
  }
  if(f.cat==='entrada'){localStorage.setItem('bc_entrada_equip',f.it.id);localStorage.setItem('bc_entrada_equip_img',f.it.img||'')}
  if(f.cat==='moldura'){localStorage.setItem('bc_moldura_equip',f.it.id);localStorage.setItem('bc_moldura_equip_img',f.it.img||'')}
  if(f.cat==='especialidade'){localStorage.setItem('bc_especialidade_equip',f.it.n);if(player)player.esp=f.it.n}
 }catch(e){}
}
function registrarLog(f,skipRpc){
 var m=meObj(),u=getPlayer();
 var log={id:'loja-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),
  tipo:f.mode==='pontos'?'resgate_loja':'compra_loja',
  bc_number:(m&&m.bc_number!=null)?m.bc_number:null,usuario:u.nome,
  item_id:f.it.id,item_nome:f.it.n,categoria:f.cat,modo:f.mode,
  valor:f.it.p,valor_cents:precoCents(f.it.p),pontos:precoPontos(f.it.p),
  quando:new Date().toISOString(),origem:'site',sincronizado:false};
 var logs=lsGet('bc_money_logs_local',[]);logs.push(log);
 lsSet('bc_money_logs_local',logs.slice(-200));
 var pend=lsGet('bc_logs_pendentes',[]);pend.push(log);lsSet('bc_logs_pendentes',pend.slice(-200));
 /* servidor: RPC grava loja_compras + money_logs (bot posta em
    #logs-dinheiro-site). Sem a RPC aplicada, o log fica na fila local. */
 var preview=location.protocol==='file:'||localStorage.getItem('bc_mock_official')==='1';
 if(!skipRpc&&!preview&&m&&m.bc_number!=null&&typeof api==='function'){
  api('/rest/v1/rpc/bc_loja_comprar',{m:'POST',json:{p_item_id:f.it.id,p_categoria:f.cat,p_modo:f.mode}})
   .then(function(r){
    if(r&&r.ok){
     var p2=lsGet('bc_logs_pendentes',[]).filter(function(x){return x.id!==log.id});
     lsSet('bc_logs_pendentes',p2);
     var l2=lsGet('bc_money_logs_local',[]);l2.forEach(function(x){if(x.id===log.id)x.sincronizado=true});
     lsSet('bc_money_logs_local',l2);
    }
   }).catch(function(){});
 }
 return log;
}
function jogadorOficial(){
 var m=meObj();
 try{
  if(localStorage.getItem('bc_mock_official')==='1')return true; /* prévia local */
  if(!m||m.bc_number==null||!m.id||m.banned)return false;
  var papel=String(m.role||'').toLowerCase();
  return papel.indexOf('editor')<0&&papel.indexOf('aspirante')<0&&papel.indexOf('visitante')<0;
 }catch(e){return false}
}
function gateOficial(f){
 if(typeof modal==='function')modal('<div style="text-align:center"><span class="bc-kicker gold">SÓ JOGADOR OFICIAL</span><h2 style="margin:8px 0 6px">'+esc(f.it.n)+' é só pra jogador aprovado</h2><p class="so" style="margin:0 auto 14px;max-width:440px;line-height:1.6">Loja premium, loja de pontos e BLUE PASS são exclusivos de quem foi aprovado na Seleção Azul.</p><button type="button" class="bc-btn" onclick="closeM()">Fechar</button></div>');
}
/* equipar/trocar item que já está na conta (card da loja) */
window.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-f24-equip]');if(!b)return;
 var f=findItem(b.dataset.f24Equip);if(!f)return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 if(!jogadorOficial()){gateOficial(f);return}
 if(ownedIds().indexOf(f.it.id)<0)return;
 equipar(f);
 if(typeof toast==='function')toast(f.it.n+' — '+rotuloEquipado(f).toLowerCase()+' na sua conta. Pra trocar, é só equipar outro item.');
 run();
},true);

/* ================= compra paga: Pix + confirmação antes de equipar/estoque =================
   Clique em Comprar NUNCA concede posse/equipar/estoque. Item premium abre
   o modal Pix; "já paguei" registra pedido pendente. Só a confirmação da
   diretoria no servidor (bc_loja_confirm_purchase) libera: aí o front
   grava bc_owned + bc_conta_itens (estoque) + equipar + log local. */
function pedidosPendentes(){return lsGet('bc_pedidos_pendentes',[])}
function pedidoPendente(id){return pedidosPendentes().filter(function(x){return x.item_id===id&&x.status==='pendente'})[0]||null}
function brlCents(c){return 'R$ '+(c/100).toFixed(2).replace('.',',')}
function conceder(f,skipRpc){
 if(ownedIds().indexOf(f.it.id)>=0&&lsGet('bc_conta_itens',[]).some(function(x){return x.id===f.it.id})){
  equipar(f);return}
 gravarProva(f.it.id,skipRpc?'servidor':'resgate');
 var o=ownedIds();if(o.indexOf(f.it.id)<0){o.push(f.it.id);lsSet('bc_owned',o)}
 var conta=lsGet('bc_conta_itens',[]);
 if(!conta.some(function(x){return x.id===f.it.id})){
  conta.push({id:f.it.id,nome:f.it.n,categoria:f.cat,modo:f.mode,preco:f.it.p,quando:new Date().toISOString()});
  lsSet('bc_conta_itens',conta);
 }
 equipar(f);
 registrarLog(f,skipRpc);
 lsSet('bc_pedidos_pendentes',pedidosPendentes().filter(function(x){return x.item_id!==f.it.id}));
}
var pixSettingsLoja=null;
async function loadPixLoja(){
 if(pixSettingsLoja)return pixSettingsLoja;
 try{
  if(typeof api==='function'){
   var r=await api('/rest/v1/app_settings?key=eq.blue_pass_payment&select=value');
   var v=r&&r.ok&&r.d&&r.d[0]&&r.d[0].value;
   if(v&&v.pix_key){pixSettingsLoja=v;return v}
   var r2=await api('/rest/v1/app_settings?key=eq.donation&select=value');
   var v2=r2&&r2.ok&&r2.d&&r2.d[0]&&r2.d[0].value;
   if(v2&&v2.pix_key){pixSettingsLoja=v2;return v2}
  }
 }catch(e){}
 pixSettingsLoja={};return pixSettingsLoja;
}
async function abrirPix(f,equiparAoConfirmar){
 if(ownedIds().indexOf(f.it.id)>=0){equipar(f);
  if(typeof toast==='function')toast('Você já tem '+f.it.n+' — nada foi comprado de novo, só equipado.');run();return}
 if(typeof modal!=='function')return;
 var cents=precoCents(f.it.p)||0;
 var v=await loadPixLoja(),code='',key='';
 try{
  if(v.pix_key&&typeof pix==='function'&&typeof pixKey==='function'){
   key=pixKey(v);code=pix(key,v.pix_name,v.pix_city,cents/100);
  }
 }catch(e){}
 var pend=pedidoPendente(f.it.id);
 modal('<div style="text-align:center">'
  +'<div style="font:900 34px var(--font-display,sans-serif);color:var(--gold,#FFC21A);line-height:1.1">'+brlCents(cents)+'</div>'
  +'<span class="bc-kicker gold">PAGAR VIA PIX • BLUE CASH</span>'
  +'<h2 style="margin:8px 0 6px">'+esc(f.it.n)+'</h2>'
  +(f.it.img?'<img src="'+esc(f.it.img)+'" alt="" style="max-width:min(340px,86%);border-radius:12px">':'')
  +(pend?'<p class="so" style="margin:12px auto 0;max-width:460px;line-height:1.6"><b style="color:#fff">Pedido já enviado pra confirmação.</b> Assim que a diretoria confirmar o recebimento, o item cai na sua conta e equipa. Estoque só baixa na confirmação.</p>':'')
  +(code
    ?'<div id="bc-loja-qr" style="background:#fff;padding:10px;border-radius:14px;line-height:0;width:230px;margin:14px auto 10px"></div>'
     +'<div style="font:12px Consolas,monospace;word-break:break-all;background:var(--p2,rgba(10,18,48,.8));border-radius:10px;padding:12px;max-height:96px;overflow:auto;text-align:left">'+esc(code)+'</div>'
     +'<div class="row" style="justify-content:center;flex-wrap:wrap;margin-top:12px">'
     +'<button type="button" class="bc-btn pri" data-f24-copy="'+esc(code)+'">COPIAR PIX COPIA E COLA</button>'
     +'<button type="button" class="bc-btn" data-f24-copy="'+esc(key)+'">COPIAR SÓ A CHAVE</button></div>'
    :'<p class="so" style="margin:12px auto;max-width:460px;line-height:1.6">Pague <b style="color:#fff">'+brlCents(cents)+'</b> pelo Pix oficial da BLUE CASH (ticket de Suporte no Discord) e envie o comprovante por lá.</p>')
  +'<p class="so" style="margin:12px auto 0;max-width:460px;line-height:1.6">O Pix cai <b style="color:#fff">direto na conta da BLUE CASH</b> — confira o recebedor. '
  +'<b style="color:#fff">Nada equipa antes da confirmação:</b> pagou, toque abaixo e a diretoria confere o recebimento; confirmado, o item cai na sua conta já equipado e o estoque baixa.</p>'
  +'<div class="row" style="justify-content:center;flex-wrap:wrap;margin-top:12px">'
  +'<button type="button" class="bc-btn gold" data-f24-paid="'+esc(f.it.id)+'"'+(equiparAoConfirmar?' data-f24-equipnow="1"':'')+'>JÁ PAGUEI — ENVIAR PRA CONFIRMAÇÃO</button>'
  +'<button type="button" class="bc-btn" onclick="closeM()">Agora não</button></div></div>');
 if(code){try{var q=qrcode(0,'M');q.addData(code);q.make();
  document.getElementById('bc-loja-qr').innerHTML='<img src="'+q.createDataURL(6,24)+'" style="width:210px;image-rendering:pixelated" alt="QR Code Pix">';
 }catch(e){var el=document.getElementById('bc-loja-qr');if(el)el.textContent='QR indisponível — use o copia e cola.'}}
}
async function enviarConfirmacao(f,btn,equiparAoConfirmar){
 if(ownedIds().indexOf(f.it.id)>=0){equipar(f);
  if(typeof closeM==='function')closeM();
  if(typeof toast==='function')toast('Você já tem '+f.it.n+' — nenhum pedido novo foi criado.');
  run();return}
 btn.disabled=true;btn.textContent='REGISTRANDO PEDIDO…';
 var m=meObj();
 var pend=pedidosPendentes().filter(function(x){return x.item_id!==f.it.id});
 pend.push({item_id:f.it.id,item_nome:f.it.n,categoria:f.cat,modo:f.mode,
  valor_cents:precoCents(f.it.p),bc_number:(m&&m.bc_number!=null)?m.bc_number:null,
  status:'pendente',equipar_ao_confirmar:!!equiparAoConfirmar,quando:new Date().toISOString()});
 lsSet('bc_pedidos_pendentes',pend);
 var confirmado=false,registradoServidor=false;
 try{
  var preview=location.protocol==='file:'||localStorage.getItem('bc_mock_official')==='1';
  if(!preview&&m&&m.bc_number!=null&&typeof api==='function'){
   var r=await api('/rest/v1/rpc/bc_loja_request_purchase',
    {m:'POST',json:{p_item_id:f.it.id,p_categoria:f.cat,p_modo:f.mode}});
   if(r&&r.ok&&r.d){registradoServidor=true;
    if(r.d.status==='confirmado'||r.d.status==='paid')confirmado=true;}
  }
 }catch(e){}
 if(confirmado){
  conceder(f,true);
  if(typeof closeM==='function')closeM();
  if(typeof toast==='function')toast(f.it.n+' — pagamento confirmado! Caiu na sua conta, já '+rotuloEquipado(f).toLowerCase()+'.');
 }else{
  if(typeof closeM==='function')closeM();
  if(typeof toast==='function')toast(registradoServidor
   ?'Pedido registrado! A diretoria confere o Pix e o item cai na sua conta. Nada foi equipado ainda.'
   :'Pedido anotado aqui. Mande o comprovante no ticket de Suporte do Discord pra diretoria confirmar — nada foi equipado ainda.');
 }
 run();
}
function saldoPontos(){
 var m=meObj();
 if(window.SHOP_PTS!=null)return Number(window.SHOP_PTS)||0;
 return (m&&m.points!=null)?Number(m.points)||0:0;
}
function abrirConfirmarPontos(f){
 if(ownedIds().indexOf(f.it.id)>=0){equipar(f);
  if(typeof toast==='function')toast('Você já tem '+f.it.n+' — nada foi resgatado de novo, só equipado.');run();return}
 var pts=precoPontos(f.it.p)||0,saldo=saldoPontos();
 if(typeof modal!=='function')return;
 if(pts>saldo){
  modal('<div style="text-align:center"><span class="bc-kicker gold">PONTOS INSUFICIENTES</span>'
   +'<h2 style="margin:8px 0 6px">'+esc(f.it.n)+' pede '+pts.toLocaleString('pt-BR')+' PTS</h2>'
   +'<p class="so" style="margin:0 auto 14px;max-width:440px;line-height:1.6">Você tem '+saldo.toLocaleString('pt-BR')+' PTS. Jogue treinos e confrontos pra juntar pontos — nada foi resgatado nem equipado.</p>'
   +'<button type="button" class="bc-btn" onclick="closeM()">Fechar</button></div>');
  return;
 }
 modal('<div style="text-align:center">'
  +'<div style="font:900 34px var(--font-display,sans-serif);color:var(--gold,#FFC21A);line-height:1.1">'+(pts?pts.toLocaleString('pt-BR')+' PTS':'GRÁTIS')+'</div>'
  +'<span class="bc-kicker gold">CONFIRMAR RESGATE</span>'
  +'<h2 style="margin:8px 0 6px">'+esc(f.it.n)+'</h2>'
  +(f.it.img?'<img src="'+esc(f.it.img)+'" alt="" style="max-width:min(340px,86%);border-radius:12px">':'')
  +'<p class="so" style="margin:12px auto 0;max-width:460px;line-height:1.6">'
  +(pts?'Pontos são requisito: resgatar não gasta seus '+saldo.toLocaleString('pt-BR')+' PTS. ':'')
  +'Confirmando, o item cai na sua conta já '+rotuloEquipado(f).toLowerCase()+' e o estoque baixa.</p>'
  +'<div class="row" style="justify-content:center;flex-wrap:wrap;margin-top:12px">'
  +'<button type="button" class="bc-btn gold" data-f24-confirm-resgate="'+esc(f.it.id)+'">CONFIRMAR RESGATE</button>'
  +'<button type="button" class="bc-btn" onclick="closeM()">Agora não</button></div></div>');
}
window.addEventListener('click',function(e){
 var cp=e.target.closest&&e.target.closest('[data-f24-copy]');
 if(cp){e.preventDefault();e.stopImmediatePropagation();
  navigator.clipboard.writeText(cp.dataset.f24Copy).then(function(){
   if(typeof toast==='function')toast('Copiado! No app do banco: Pix → Copia e Cola.');});return}
 var pd=e.target.closest&&e.target.closest('[data-f24-paid]');
 if(pd){e.preventDefault();e.stopImmediatePropagation();
  var f=findItem(pd.dataset.f24Paid);
  if(!f){ /* especialidade paga: nao esta no catalogo da loja */
   var esp=(window.BC_ESPECIALIDADES||[]).filter(function(x){return x.id===pd.dataset.f24Paid})[0];
   if(esp)f={it:{id:esp.id,n:esp.name,p:esp.price||(window.BC_RARIDADES&&BC_RARIDADES[esp.rar]&&BC_RARIDADES[esp.rar].preco)||'GRÁTIS',img:''},cat:'especialidade',mode:'premium'};
  }
  if(f)enviarConfirmacao(f,pd,pd.dataset.f24Equipnow==='1');
  return}
 var cr=e.target.closest&&e.target.closest('[data-f24-confirm-resgate]');
 if(cr){e.preventDefault();e.stopImmediatePropagation();
  var f2=findItem(cr.dataset.f24ConfirmResgate);if(!f2)return;
  if(ownedIds().indexOf(f2.it.id)>=0){equipar(f2);
   if(typeof closeM==='function')closeM();
   if(typeof toast==='function')toast('Você já tem '+f2.it.n+' — nada foi resgatado de novo.');
   run();return}
  if(!jogadorOficial()){gateOficial(f2);return}
  var pts=precoPontos(f2.it.p)||0;
  if(pts>saldoPontos()){abrirConfirmarPontos(f2);return}
  conceder(f2,false);
  if(typeof closeM==='function')closeM();
  if(typeof toast==='function')toast(f2.it.n+' caiu direto na sua conta, já '+rotuloEquipado(f2).toLowerCase()+'!');
  run();return}
},true);

/* especialidade (aba própria): confirmar compra / equipar grátis também
   cai na conta e registra log, sem bloquear o fluxo original */
window.addEventListener('click',function(e){
 var conf=e.target.closest&&e.target.closest('[data-bc-esp-confirm]');
 var eq=e.target.closest&&e.target.closest('[data-bc-esp-equip]');
 var btn=conf||eq;if(!btn)return;
 var id=conf?conf.dataset.bcEspConfirm:eq.dataset.bcEspEquip;
 var esp=(window.BC_ESPECIALIDADES||[]).filter(function(x){return x.id===id})[0];
 if(!esp)return;
 var precos={padrao:'GRÁTIS',comum:'R$ 4,90',rara:'R$ 4,90',epica:'R$ 6,90',lendaria:'R$ 9,90',mitica:'R$ 14,90'};
 var preco=esp.price||precos[esp.rar]||'GRÁTIS';
 var tem=esp.rar==='padrao'||ownedIds().indexOf(esp.id)>=0;
 if(eq&&!tem){ /* equipar sem ter: nunca */
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  if(typeof toast==='function')toast(esp.name+' ainda não é sua — compre e aguarde a confirmação do Pix pra equipar.');
  return;
 }
 if(conf&&tem){
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  if(typeof toast==='function')toast('Você já tem a especialidade '+esp.name+' — nada foi comprado de novo.');
  return;
 }
 if(conf&&!tem&&(precoCents(preco)||0)>0){
  /* especialidade paga: Pix primeiro, posse/equipar só após confirmação */
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  if(!jogadorOficial()){gateOficial({it:{n:esp.name}});return}
  abrirPix({it:{id:esp.id,n:esp.name,p:preco,img:''},cat:'especialidade',mode:'premium'},
   conf.dataset.bcEspEquipnow==='1');
  return;
 }
 if(btn.dataset.f24dLog)return;
 if(!jogadorOficial())return; /* fluxo original mostra o aviso de jogador oficial */
 if(lsGet('bc_conta_itens',[]).some(function(x){return x.id===esp.id}))return;
 btn.dataset.f24dLog='1';
 var conta=lsGet('bc_conta_itens',[]);
 conta.push({id:esp.id,nome:esp.name,categoria:'especialidade',modo:'premium',preco:preco,quando:new Date().toISOString()});
 lsSet('bc_conta_itens',conta);
 registrarLog({it:{id:esp.id,n:esp.name,p:preco},cat:'especialidade',mode:'premium'});
 if(player&&(conf&&conf.dataset.bcEspEquipnow||eq))player.esp=esp.name;
},true);
window.addEventListener('click',function(e){
 var bb=e.target.closest&&e.target.closest('[data-l4buy]');if(!bb)return;
 var f=findItem(bb.dataset.l4buy);if(!f)return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 if(bb.dataset.f24dBusy)return;bb.dataset.f24dBusy='1';
 if(!jogadorOficial()){
  delete bb.dataset.f24dBusy;gateOficial(f);return;
 }
 if(ownedIds().indexOf(f.it.id)>=0){
  /* já está na conta: o botão vira equipar/trocar, sem comprar de novo */
  delete bb.dataset.f24dBusy;
  var jaEq=equipado(f);equipar(f);
  if(typeof closeM==='function')closeM();
  if(typeof toast==='function')toast(jaEq?(f.it.n+' já está '+rotuloEquipado(f).toLowerCase()+' na sua conta.')
   :(f.it.n+' — '+rotuloEquipado(f).toLowerCase()+' na sua conta.'));
  run();return;
 }
 var r=restam(f.it);
 if(r!=null&&r<=0){
  delete bb.dataset.f24dBusy;
  if(typeof modal==='function')modal('<div style="text-align:center"><span class="bc-kicker gold">LIMITADA ESGOTADA</span><h2 style="margin:8px 0 6px">'+esc(f.it.n)+' esgotou</h2><p class="so" style="margin:0 auto 14px;max-width:440px;line-height:1.6">Eram só '+estoqueTotal(f.it)+' unidades dessa edição limitada.</p><button type="button" class="bc-btn" onclick="closeM()">Fechar</button></div>');
  return;
 }
 delete bb.dataset.f24dBusy;
 var cents=precoCents(f.it.p);
 if(f.mode==='premium'&&cents!=null&&cents>0){
  /* pago: Pix + confirmação da diretoria ANTES de posse/equipar/estoque */
  abrirPix(f,true);return;
 }
 /* grátis ou pontos: confirmação no modal (pontos conferem saldo) */
 abrirConfirmarPontos(f);
},true);

/* ================= performance: scroll sem vazio =================
   Arte pesada (GIF/webp animado) começa a carregar ~1200px antes de
   entrar na tela; banner e primeiros itens da grade têm prioridade.
   O espaço já é reservado pelo aspect-ratio + skeleton do .bc-l4-media. */
var imgIO=('IntersectionObserver' in window)?new IntersectionObserver(function(es){
 es.forEach(function(en){
  if(!en.isIntersecting)return;
  imgIO.unobserve(en.target);
  if(en.target.loading==='lazy')en.target.loading='eager';
 });
},{rootMargin:'1200px 0px'}):null;
function perfImgs(){
 document.querySelectorAll('.bc-banner img').forEach(function(im){
  im.loading='eager';im.decoding='async';try{im.fetchPriority='high'}catch(e){}
 });
 document.querySelectorAll('.bc-l4-media img.main,.bc-l4-media img.frame,.bc-l4-framebox img')
  .forEach(function(im,i){
   im.decoding='async';
   if(i<4){im.loading='eager';try{im.fetchPriority='high'}catch(e){}}
   else if(imgIO&&!im.complete&&!im.dataset.f24Perf){
    im.dataset.f24Perf='1';imgIO.observe(im);
   }
  });
}

/* ================= run / observer ================= */
var t=null;
function run(){
 try{
  sanitizarPossePremium();sincronizarComprasServidor();
  /* login pode terminar depois do script: recarrega os dados do jogador */
  var m=meObj();
  if(m&&m.bc_number!=null&&(!player||player.exemplo)){playerPromise=null;player=null;loadPlayer()}
  document.querySelectorAll('.bc-l4-media,.bc-l4-testwrap').forEach(decorate);
  auraTestar();entradas();cardsLoja();selos();perfImgs();
 }catch(e){}
}
new MutationObserver(function(){clearTimeout(t);t=setTimeout(run,80)})
 .observe(document.body,{childList:true,subtree:true});
loadPlayer();
run();setTimeout(run,500);setTimeout(run,1500);
window.BC_FIX24D={layouts:LAYOUTS,entradasOk:ENTRADAS_OK,bannerLimitados:BANNER_LIMITADOS,
 estoqueGif:ESTOQUE_GIF,estoqueEspecial:ESTOQUE_ESPECIAL,estoqueTotal:estoqueTotal,restam:restam,
 equipado:equipado,jogadorOficial:jogadorOficial,player:getPlayer,run:run,
 abrirPix:abrirPix,pedidoPendente:pedidoPendente,conceder:conceder};
})();
