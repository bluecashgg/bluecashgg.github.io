/* ===== BLUE PASS pagamento Pix + carteira + Blue Apostas (24/12/2026) =====
   Front-end apenas. Quem manda no dinheiro é o servidor (Supabase RPC):
   - compra: bc_pass_request_purchase() cria pedido PENDENTE de R$ 8,90;
     a chave Pix é a da org (app_settings.blue_pass_payment, senão a mesma
     chave de doações já cadastrada) — o pagamento cai direto na conta.
     O passe só ativa quando a diretoria/bot confirma o recebimento
     (bc_pass_confirm_payment, service_role). Chave Pix estática não tem
     confirmação automática: sem webhook de PSP, ninguém ativa pelo front.
   - coletar centavos: bc_pass_collect_cents() valida nível/trilha/passe,
     credita a carteira e grava log, tudo numa transação.
   - saque: bc_wallet_request_withdraw() (mín. R$ 5,00) debita e loga.
   - logs: tabela money_logs; o bot lê e posta em #logs-dinheiro-site
     (nome do usuário + valor). Nenhum webhook/segredo no navegador.
   Sem o SQL aplicado, usuário real NÃO ganha saldo pelo navegador;
   o modo local abaixo é só prévia (file:// ou jogador oficial simulado). */
(function(){
'use strict';
var PRICE_CENTS=890, WITHDRAW_MIN=500, SEASON=1;
var FREE_C=[1,2,1,3,2,3,1,2,2,4,2,2,3,2,4,2,3];
var PAID_C=[4,7,4,9,5,11,4,8,7,12,5,9,10,6,14,8,16];
/* economia fechada: 39 + 139 = 178 centavos = R$ 1,78 = 20% de R$ 8,90 */
window.BC_BLUEPASS={priceCents:PRICE_CENTS,freeCents:FREE_C,paidCents:PAID_C,
 totalCents:FREE_C.concat(PAID_C).reduce(function(a,b){return a+b},0),withdrawMinCents:WITHDRAW_MIN};

function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function brl(cents){return 'R$ '+(cents/100).toFixed(2).replace('.',',')}
function preview(){try{return location.protocol==='file:'||localStorage.getItem('bc_mock_official')==='1'}catch(e){return false}}
/* ninguém comprou ainda: ativação grátis antiga sai da tela de todo mundo */
if(!preview()){try{localStorage.removeItem('bc_pass_bought')}catch(e){}}
function isOfficial(){try{
 if(localStorage.getItem('bc_mock_official')==='1')return true;
 return typeof me!=='undefined'&&!!me&&me.bc_number!=null&&!me.banned;
}catch(e){return false}}
function lsGet(k,d){try{var v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}

/* ---------- estado (servidor manda; local só na prévia) ---------- */
var stateCache=null,statePromise=null;
function localState(){
 return {official:isOfficial(),has_pass:preview()&&(lsGet('bc_pass_bought',false)===true||localStorage.getItem('bc_pass_bought')==='1'),
  pending_purchase:false,level:(Date.now()>=new Date('2027-01-01T00:00:00-03:00').getTime()?1:0),balance_cents:lsGet('bc_wallet_cents',0),
  claimed:lsGet('bc_bp_claimed',[]),preview:true};
}
function loadState(force){
 if(stateCache&&!force)return Promise.resolve(stateCache);
 if(statePromise&&!force)return statePromise;
 statePromise=(async function(){
  try{
   if(typeof api==='function'&&isOfficial()&&!preview()){
    var r=await api('/rest/v1/rpc/bc_pass_state',{m:'POST',json:{p_season:SEASON}});
    if(r&&r.ok&&r.d){stateCache=r.d;stateCache.preview=false;if(!stateCache.has_pass){try{localStorage.removeItem('bc_pass_bought')}catch(e){}}return stateCache}
   }
  }catch(e){}
  stateCache=localState();return stateCache;
 })();
 return statePromise;
}
function claimedKey(track,lv){return track+':'+lv}

/* ---------- ícone Blue Apostas: ficha azul + diamante dourado (SVG próprio) ---------- */
var AP_ICO='<svg viewBox="0 0 64 64" aria-hidden="true" style="width:100%;height:100%;display:block;filter:drop-shadow(0 4px 10px rgba(255,194,26,.45))">'
 +'<defs><radialGradient id="bcApChip" cx="38%" cy="32%" r="80%"><stop offset="0%" stop-color="#2E7BFF"/><stop offset="55%" stop-color="#0B2E8F"/><stop offset="100%" stop-color="#050F3D"/></radialGradient>'
 +'<linearGradient id="bcApGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFE08A"/><stop offset="55%" stop-color="#FFC21A"/><stop offset="100%" stop-color="#FF8A00"/></linearGradient>'
 +'<linearGradient id="bcApGem" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#BFF3FF"/><stop offset="55%" stop-color="#38E1FF"/><stop offset="100%" stop-color="#2E7BFF"/></linearGradient></defs>'
 +'<circle cx="32" cy="32" r="29" fill="url(#bcApChip)" stroke="url(#bcApGold)" stroke-width="3"/>'
 +'<circle cx="32" cy="32" r="24.5" fill="none" stroke="url(#bcApGold)" stroke-width="5" stroke-dasharray="7.5 5.4"/>'
 +'<circle cx="32" cy="32" r="19" fill="#071A52" stroke="#38E1FF" stroke-width="1.6"/>'
 +'<path d="M32 15 L45 27 L32 49 L19 27 Z" fill="url(#bcApGem)" stroke="url(#bcApGold)" stroke-width="2.2" stroke-linejoin="round"/>'
 +'<path d="M19 27 H45 M32 15 L26 27 L32 49 M32 15 L38 27 L32 49" fill="none" stroke="#EAF7FF" stroke-width="1.4" opacity="0.85"/></svg>';
window.BC_APOSTAS_ICO=AP_ICO;

function apostasFix(root){
 (root||document).querySelectorAll('.bc-n23-ap-ico').forEach(function(el){
  if(el.dataset.bpIco)return;el.dataset.bpIco='1';
  el.style.background='transparent';el.style.boxShadow='none';el.style.overflow='visible';
  if(!el.style.width){el.style.width='72px';el.style.height='72px'}
  el.innerHTML=AP_ICO;
 });
 /* texto das salas na aba Blue Apostas */
 if(location.hash.indexOf('apostas')>=0){
  (root||document).querySelectorAll('.bc-panel p').forEach(function(p){
   if(/Salas 4x4/.test(p.textContent)&&p.textContent.indexOf('Salas AP')<0){
    p.innerHTML='<b style="color:#fff">Salas AP 4x4 • 3x3 • 2x2 • 1v1</b> — salas valendo com mediador, '
     +'regras claras contra ghost e calote e placar registrado. Frente separada do Diário Blue, '
     +'Anúncios oficiais no Discord da BLUE CASH.';
   }
  });
 }
}

/* ---------- carteira + nível (curto) na tela do passe ---------- */
function walletHTML(st){
 var bal=st?st.balance_cents||0:0;
 return '<div class="bc-panel" id="bc-bp-wallet" style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between">'
  +'<div><span class="bc-kicker gold">SUA CARTEIRA</span>'
  +'<div style="font:800 30px var(--font-display);color:var(--gold);line-height:1.15" id="bc-bp-balance">'+brl(bal)+'</div>'
  +'<div class="so" style="font-size:12.5px">Mesmo saldo do Discord. Centavo coletado cai aqui na hora.</div></div>'
  +'<div style="text-align:right"><button type="button" class="bc-btn gold" data-bp-withdraw="1"'+(bal<WITHDRAW_MIN?' disabled style="opacity:.45"':'')+'>SACAR VIA PIX</button>'
  +'<div class="so" style="font-size:11.5px;margin-top:6px">Saque mínimo '+brl(WITHDRAW_MIN)+'</div></div>'
  +'<p class="so" style="flex-basis:100%;margin:0;line-height:1.6"><b style="color:#fff">Nível: </b> jogando treinos, confrontos e eventos você ganha pontos e sobe de nível. '
  +'Cada nível libera a recompensa das duas trilhas — toque em <b style="color:#fff"> COLETAR </b> e ela cai na sua conta.</p></div>';
}
function passFix(root){
 var req=(root||document).querySelector('#bc-qa-pass-req');
 if(!req||document.getElementById('bc-bp-wallet'))return;
 var holder=document.createElement('div');holder.innerHTML=walletHTML(stateCache);
 req.parentNode.insertBefore(holder.firstChild,req);
 loadState().then(function(st){
  var bal=document.getElementById('bc-bp-balance');
  if(bal)bal.textContent=brl(st.balance_cents||0);
  var btn=document.querySelector('[data-bp-withdraw]');
  if(btn){var ok=(st.balance_cents||0)>=WITHDRAW_MIN;btn.disabled=!ok;btn.style.opacity=ok?'':'.45'}
  collectButtons(st);
  document.querySelectorAll('#r3-buy-pass,[data-r3-buy-pass],[data-qa-buy-pass]').forEach(function(b){
   if(st.has_pass&&!st.preview){b.textContent='PASSE ATIVO \u2713';b.disabled=true}
   else if(st.pending_purchase){b.textContent='AGUARDANDO CONFIRMA\u00c7\u00c3O DO PIX';b.disabled=true}
   else{b.textContent='COMPRAR BLUE PASS \u2022 '+brl(PRICE_CENTS);b.disabled=false}
  });
 });
}
function collectButtons(st){
 st=st||stateCache;if(!st)return;
 var claimed={};(st.claimed||[]).forEach(function(k){claimed[k]=1});
 document.querySelectorAll('.r3-pass-lv').forEach(function(cell){
  var b=cell.querySelector('b');if(!b||!/centavos/.test(b.textContent))return;
  if(cell.querySelector('[data-bp-collect]'))return;
  var m=cell.textContent.match(/NV\.\s*(\d+)/);if(!m)return;
  var lv=+m[1],paid=cell.classList.contains('paid'),track=paid?'paid':'free';
  var cents=parseInt(b.textContent.replace(/\D/g,''),10)||0;
  var btn=document.createElement('button');btn.type='button';
  btn.className='bc-btn '+(paid?'gold':'cy');
  btn.style.cssText='margin-top:9px;width:100%;padding:8px 6px;font-size:12.5px';
  btn.dataset.bpCollect=track+':'+lv;btn.dataset.bpCents=cents;
  if(claimed[claimedKey(track,lv)]){btn.textContent='COLETADO ✓';btn.disabled=true;btn.style.opacity='.55'}
  else if(lv>(st.level||0)){btn.textContent='NV. '+lv+' PRA COLETAR';btn.disabled=true;btn.style.opacity='.45'}
  else if(paid&&!st.has_pass){btn.textContent='SÓ COM O PASSE';btn.disabled=true;btn.style.opacity='.45'}
  else btn.textContent='COLETAR '+cents+'¢';
  cell.appendChild(btn);
 });
}

/* ---------- coletar centavos -> carteira ---------- */
async function collect(track,lv,btn){
 if(!isOfficial()){if(typeof toast==='function')toast('Só jogador oficial coleta.');return}
 btn.disabled=true;btn.textContent='COLETANDO…';
 try{
  if(!preview()&&typeof api==='function'){
   var r=await api('/rest/v1/rpc/bc_pass_collect_cents',{m:'POST',json:{p_season:SEASON,p_track:track,p_level:lv}});
   if(r&&r.ok&&r.d){
    stateCache=null;var st=await loadState(true);
    btn.textContent='COLETADO ✓';btn.style.opacity='.55';
    var bal=document.getElementById('bc-bp-balance');if(bal)bal.textContent=brl(st.balance_cents||0);
    if(typeof toast==='function')toast('+'+(r.d.credited_cents||0)+' centavos na sua carteira! Saldo: '+brl(st.balance_cents||0));
    return;
   }
   throw new Error((r&&r.d&&r.d.message)||'servidor recusou');
  }
  if(!preview())throw new Error('coleta indisponível agora');
  /* prévia local: mesma regra, sem dinheiro real */
  var st2=await loadState(),key=claimedKey(track,lv);
  if((st2.claimed||[]).indexOf(key)>=0)throw new Error('já coletado');
  if(lv>(st2.level||0))throw new Error('nível não alcançado');
  if(track==='paid'&&!st2.has_pass)throw new Error('trilha paga sem o passe');
  var table=track==='paid'?PAID_C:FREE_C;
  /* nível da célula -> índice na tabela de centavos da trilha */
  var cells=Array.from(document.querySelectorAll('.r3-pass-lv'+(track==='paid'?'.paid':':not(.paid)')))
   .filter(function(c){return /centavos/.test(c.textContent)});
  var idx=cells.findIndex(function(c){return new RegExp('NV\\.\\s*'+lv+'(?!\\d)').test(c.textContent)});
  var cents=idx>=0?table[idx]:0;
  if(!cents)throw new Error('recompensa não encontrada');
  var claimed=lsGet('bc_bp_claimed',[]);claimed.push(key);lsSet('bc_bp_claimed',claimed);
  var bal2=lsGet('bc_wallet_cents',0)+cents;lsSet('bc_wallet_cents',bal2);
  stateCache=null;await loadState(true);
  btn.textContent='COLETADO ✓';btn.style.opacity='.55';
  var balEl=document.getElementById('bc-bp-balance');if(balEl)balEl.textContent=brl(bal2);
  if(typeof toast==='function')toast('+'+cents+' centavos na carteira. Saldo: '+brl(bal2));
 }catch(e){
  btn.disabled=false;btn.textContent='COLETAR';
  if(typeof toast==='function')toast('Não coletou: '+(e.message||e)+'. Nada caiu na carteira.');
 }
}

/* ---------- compra do passe via Pix ---------- */
var pixSettings=null;
async function loadPixSettings(){
 if(pixSettings)return pixSettings;
 try{
  if(typeof api==='function'){
   var r=await api('/rest/v1/app_settings?key=eq.blue_pass_payment&select=value');
   var v=r&&r.ok&&r.d&&r.d[0]&&r.d[0].value;
   if(v&&v.pix_key){pixSettings=v;return v}
   var r2=await api('/rest/v1/app_settings?key=eq.donation&select=value');
   var v2=r2&&r2.ok&&r2.d&&r2.d[0]&&r2.d[0].value;
   if(v2&&v2.pix_key){pixSettings=v2;return v2}
  }
 }catch(e){}
 pixSettings={};return pixSettings;
}
async function buyPass(){
 if(typeof modal!=='function')return;
 if(!isOfficial()){
  modal('<div style="text-align:center"><span class="bc-kicker gold">SÓ JOGADOR OFICIAL</span>'
   +'<h2 style="margin:8px 0 6px">O BLUE PASS é só pra jogador aprovado</h2>'
   +'<p class="so" style="margin:0 auto 14px;max-width:440px;line-height:1.6">Quem foi aprovado na Seleção Azul e já é jogador oficial da BLUE CASH pode comprar. Testar as prévias é livre.</p>'
   +'<button type="button" class="bc-btn" onclick="closeM()">Fechar</button></div>');
  return;
 }
 var st=await loadState(true);
 if(st.has_pass){
  modal('<div style="text-align:center"><span class="bc-kicker gold">BLUE PASS • CRISTAL REAL</span>'
   +'<h2 style="margin:8px 0 6px">PASSE ATIVO ✓</h2>'
   +'<p class="so" style="margin:0 auto 14px;max-width:440px;line-height:1.6">Você já tem o passe desta temporada — não dá pra comprar duplicado. Colete as recompensas na trilha.</p>'
   +'<button type="button" class="bc-btn gold" onclick="closeM()">COLETAR RECOMPENSAS</button></div>');
  return;
 }
 var v=await loadPixSettings();
 var code='',key='';
 try{
  if(v.pix_key&&typeof pix==='function'&&typeof pixKey==='function'){
   key=pixKey(v);code=pix(key,v.pix_name,v.pix_city,PRICE_CENTS/100);
  }
 }catch(e){}
 modal('<div style="text-align:center">'
  +'<div style="font:900 34px var(--font-display,sans-serif);color:var(--gold,#FFC21A);line-height:1.1">'+brl(PRICE_CENTS)+'</div>'
  +'<span class="bc-kicker gold">BLUE PASS • CRISTAL REAL • PAGAR VIA PIX</span>'
  +'<h2 style="margin:8px 0 6px">Comprar o passe — '+brl(PRICE_CENTS)+'</h2>'
  +'<img src="banners/perfil/banner-cristal-real.webp" alt="" style="width:100%;border-radius:12px;aspect-ratio:1600/420;object-fit:cover">'
  +(code
    ?'<div id="bc-bp-qr" style="background:#fff;padding:10px;border-radius:14px;line-height:0;width:230px;margin:14px auto 10px"></div>'
     +'<div style="font:12px Consolas,monospace;word-break:break-all;background:var(--p2,rgba(10,18,48,.8));border-radius:10px;padding:12px;max-height:96px;overflow:auto;text-align:left">'+esc(code)+'</div>'
     +'<div class="row" style="justify-content:center;flex-wrap:wrap;margin-top:12px">'
     +'<button type="button" class="bc-btn pri" data-bp-copy="'+esc(code)+'">COPIAR PIX COPIA E COLA</button>'
     +'<button type="button" class="bc-btn" data-bp-copy="'+esc(key)+'">COPIAR SÓ A CHAVE</button></div>'
     +'<p class="so" style="margin:12px auto 0;max-width:460px;line-height:1.6">O Pix cai <b style="color:#fff"> direto na conta da BLUE CASH</b>. '
     +'Confira o recebedor antes de confirmar. Pagou? Toque abaixo: a diretoria confere o recebimento e o passe ativa — '
     +'compra duplicada é bloqueada pelo servidor.</p>'
     +'<div class="row" style="justify-content:center;flex-wrap:wrap;margin-top:12px">'
     +'<button type="button" class="bc-btn gold" data-bp-paid="1">JÁ PAGUEI — CONFIRMAR</button>'
     +'<button type="button" class="bc-btn" onclick="closeM()">Fechar</button></div>'
    :'<p class="so" style="margin:12px auto;max-width:460px;line-height:1.6">Compra de '+brl(PRICE_CENTS)
     +' pelo Pix oficial da BLUE CASH, no ticket de Suporte do Discord. '
     +'Confirmado o pagamento, a trilha Cristal Real destrava na sua conta.</p>'
     +'<button type="button" class="bc-btn" onclick="closeM()">Fechar</button>')
  +'</div>');
 if(code){try{var q=qrcode(0,'M');q.addData(code);q.make();
  document.getElementById('bc-bp-qr').innerHTML='<img src="'+q.createDataURL(6,24)+'" style="width:210px;image-rendering:pixelated" alt="QR Code Pix do BLUE PASS">';
 }catch(e){var el=document.getElementById('bc-bp-qr');if(el)el.textContent='QR indisponível — use o copia e cola.'}}
}
async function confirmPaid(btn){
 btn.disabled=true;btn.textContent='REGISTRANDO…';
 try{
  if(!preview()&&typeof api==='function'){
   var r=await api('/rest/v1/rpc/bc_pass_request_purchase',{m:'POST',json:{p_season:SEASON}});
   if(r&&r.ok&&r.d){
    if(r.d.status==='paid'){stateCache=null;await loadState(true);
     if(typeof toast==='function')toast('PASSE ATIVO ✓ Você já tinha o passe — nada foi cobrado de novo.');}
    else if(typeof toast==='function')toast('Pedido registrado! A diretoria confere o Pix e o passe ativa. Acompanhe no Discord.');
    if(typeof closeM==='function')closeM();return;
   }
   throw new Error((r&&r.d&&r.d.message)||'servidor recusou');
  }
  if(!preview())throw new Error('confirmação indisponível agora');
  lsSet('bc_pass_bought',true);try{localStorage.setItem('bc_pass_bought','1')}catch(e){}
  stateCache=null;await loadState(true);
  if(typeof toast==='function')toast('BLUE PASS ativo! Não dá pra comprar duplicado.');
  if(typeof closeM==='function')closeM();
  if(typeof show==='function')show();
 }catch(e){
  btn.disabled=false;btn.textContent='JÁ PAGUEI — CONFIRMAR';
  if(typeof toast==='function')toast('Não registrou: '+(e.message||e)+'. Guarde o comprovante e abra ticket no Discord.');
 }
}

/* ---------- saque ---------- */
async function withdraw(btn){
 var st=await loadState(true),bal=st.balance_cents||0;
 if(bal<WITHDRAW_MIN){if(typeof toast==='function')toast('Saque mínimo de '+brl(WITHDRAW_MIN)+'. Saldo atual: '+brl(bal));return}
 if(typeof modal!=='function')return;
 modal('<div style="text-align:center"><span class="bc-kicker gold">CARTEIRA BLUE CASH</span>'
  +'<h2 style="margin:8px 0 6px">Sacar '+brl(bal)+' via Pix?</h2>'
  +'<p class="so" style="margin:0 auto 14px;max-width:440px;line-height:1.6">O pedido debita a carteira na hora e a diretoria paga na sua chave Pix cadastrada. '
  +'O saque fica registrado no log da diretoria com seu nome e o valor.</p>'
  +'<div class="row" style="justify-content:center;flex-wrap:wrap">'
  +'<button type="button" class="bc-btn gold" data-bp-withdraw-confirm="1">CONFIRMAR SAQUE</button>'
  +'<button type="button" class="bc-btn" onclick="closeM()">Cancelar</button></div></div>');
}
async function withdrawConfirm(btn){
 btn.disabled=true;btn.textContent='PEDINDO…';
 try{
  if(!preview()&&typeof api==='function'){
   var r=await api('/rest/v1/rpc/bc_wallet_request_withdraw',{m:'POST',json:{p_amount_cents:null}});
   if(!(r&&r.ok&&r.d))throw new Error((r&&r.d&&r.d.message)||'servidor recusou');
   if(typeof toast==='function')toast('Saque de '+brl(r.d.amount_cents||0)+' pedido! A diretoria paga via Pix.');
  }else{
   if(!preview())throw new Error('saque indisponível agora');
   var bal=lsGet('bc_wallet_cents',0);
   if(bal<WITHDRAW_MIN)throw new Error('abaixo do mínimo');
   lsSet('bc_wallet_cents',0);
   if(typeof toast==='function')toast('Saque de '+brl(bal)+' pedido.');
  }
  stateCache=null;await loadState(true);
  if(typeof closeM==='function')closeM();
  if(typeof show==='function')show();
 }catch(e){
  btn.disabled=false;btn.textContent='CONFIRMAR SAQUE';
  if(typeof toast==='function')toast('Saque não pediu: '+(e.message||e));
 }
}

/* ---------- cliques (capture: vence os modais antigos de compra) ---------- */
document.addEventListener('click',function(e){
 var buy=e.target.closest('#r3-buy-pass,[data-r3-buy-pass],[data-qa-buy-pass]');
 if(buy){e.preventDefault();e.stopImmediatePropagation();buyPass();return}
 var col=e.target.closest('[data-bp-collect]');
 if(col&&!col.disabled){e.preventDefault();e.stopImmediatePropagation();
  var p=col.dataset.bpCollect.split(':');collect(p[0],+p[1],col);return}
 var cp=e.target.closest('[data-bp-copy]');
 if(cp){e.preventDefault();e.stopImmediatePropagation();
  navigator.clipboard.writeText(cp.dataset.bpCopy).then(function(){
   if(typeof toast==='function')toast('Copiado! No app do banco: Pix → Copia e Cola.');});return}
 var pd=e.target.closest('[data-bp-paid]');
 if(pd){e.preventDefault();e.stopImmediatePropagation();confirmPaid(pd);return}
 var wd=e.target.closest('[data-bp-withdraw]');
 if(wd&&!wd.disabled){e.preventDefault();e.stopImmediatePropagation();withdraw(wd);return}
 var wc=e.target.closest('[data-bp-withdraw-confirm]');
 if(wc){e.preventDefault();e.stopImmediatePropagation();withdrawConfirm(wc);return}
},true);

/* ---------- observer leve ---------- */
var t=null;
function run(){try{if(!preview()&&!(stateCache&&stateCache.has_pass&&!stateCache.preview)){document.querySelectorAll('.bc-pill,button').forEach(function(el){if(/^PASSE ATIVO/.test(el.textContent.trim())&&!el.closest('#modc')){if(el.tagName==='BUTTON'){el.textContent='COMPRAR BLUE PASS \u2022 '+brl(PRICE_CENTS);el.disabled=false}else el.remove()}})}apostasFix();if(location.hash.indexOf('pass')>=0){passFix();if(stateCache)collectButtons(stateCache)}}catch(e){}}
new MutationObserver(function(){clearTimeout(t);t=setTimeout(run,80)})
 .observe(document.body,{childList:true,subtree:true});
setTimeout(run,350);setTimeout(run,1300);
window.BC_BLUEPASS_PAY={loadState:loadState,buyPass:buyPass,collect:collect,apostasFix:apostasFix};
})();
