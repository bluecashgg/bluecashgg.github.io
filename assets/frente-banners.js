/* =====================================================================
   FRENTE BANNERS/EVENTOS — BLUE CASH (23/12/2026)
   Carregar DEPOIS de assets/catalogo-gfx/catalogo.js, antes de </body>:
     <script src="assets/catalogo-gfx/catalogo.js"></script>
     <script src="assets/frente-banners.js"></script>   <-- este arquivo

   1) Testar banner = prévia NO PERFIL (banner aplicado no topo, foto,
      nome e BC da pessoa + ficha embaixo, marca d'água). Nunca banner
      isolado, nunca equipa/salva.
   2) Banner NÃO tem chama externa nem foguinho (Hello Kitty Pink
      incluído): remove e bloqueia a reinjeção do núcleo.
   3) Banner Natalino — Noite Mágica sai da loja e vai pra Eventos:
      coletável 25/12 JUNTO com a ficha Natal (coletou a ficha,
      coletou o banner). Banner Ano Novo — Réveillon 2027 novo,
      coletável junto com a ficha Ano Novo a partir de 01/01.
   4) Artes novas com personagem real (2B, Zero Two, Imperial de Gelo,
      Rainha do Tabuleiro, Rize) e Kuromi refeita estilo Hello Kitty;
      animados a ~60fps. Sae Maestro/Hollow/Playtime intactos.
   5) Descrições públicas voltadas ao jogador em todos os banners.
   Protótipo: posse em localStorage (bc_my_banners/bc_owned). No real,
   quem valida janela + jogador oficial + posse é o servidor.
   ===================================================================== */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function lsGet(k, fb) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? fb : v; } catch (e) { return fb; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- descrições públicas (jogador, não texto interno) ---------- */
  var DESC = {
    'banner-v2-hello-kitty-pink': 'Rosa, brilho e fofura animada no topo do seu perfil — pra quem entra na sala e todo mundo nota.',
    'banner-v2-kuromi-chaos': 'Roxo, atitude e caos fofo animado no seu perfil. A Kuromi não passa despercebida.',
    'banner-v2-2b-yorha': 'Preto, branco e presença de elite: o banner de quem joga frio e resolve sem falar muito.',
    'banner-v2-zero-two-002': 'Vermelho e rosa em código 002: pra quem entra na sala como a darling mais perigosa do lobby.',
    'banner-v2-imperial-gelo': 'Gelo, comando e respeito: o topo do perfil de quem manda na sala sem levantar a voz.',
    'banner-v2-rainha-tabuleiro': 'Claro, elegante e calculado: cada movimento seu parece pensado três jogadas antes.',
    'banner-v2-rize-devoradora': 'Gótico roxo de olhos vermelhos: bonito, perigoso e impossível de ignorar no perfil.',
    'banner-v2-sae-maestro': 'Tinta, ego e genialidade: o banner de quem enxerga o campo inteiro antes de todo mundo.',
    'banner-v2-hollow-hallownest': 'Silêncio, névoa e máscara: pra quem aparece do nada e decide a rodada.',
    'banner-v2-playtime-rec': 'VHS, hazard e tensão: o banner de quem gosta de deixar o lobby com medo.',
    'banner-natalino-noite-magica': 'Noite mágica de Natal no seu perfil — recompensa limitada de quem estava na org na época.',
    'banner-ano-novo-reveillon': 'Dourado de Réveillon pra começar 2027 no topo: fogos, brilho e ano novo de elite.'
  };
  var DESC_PONTOS_TPL = [
    '{n} no topo do seu perfil, resgatável com os pontos que você ganha jogando.',
    'Presença {n} no perfil: resgate com seus pontos e troque quando quiser.',
    '{n} pra deixar seu perfil com a sua cara — sem gastar dinheiro, só jogando.',
    'Banner {n} da loja de pontos: caiu na coleção, é seu pra sempre.'
  ];
  function descPontos(item, i) {
    var n = String(item.n || '').replace(/^Banner\s+/i, '');
    n = n.charAt(0).toLowerCase() + n.slice(1);
    return DESC_PONTOS_TPL[i % DESC_PONTOS_TPL.length].replace('{n}', n);
  }

  /* ---------- eventos: banner junto com a ficha ---------- */
  var EV_BANNERS = {
    'ficha-natal-2026': {
      id: 'banner-natalino-noite-magica', nome: 'Banner Natalino — Noite Mágica',
      img: 'assets/eventos/banner-natalino-noite-magica.webp',
      quando: '25/12/2026', desc: DESC['banner-natalino-noite-magica']
    },
    'ficha-ano-novo-2027': {
      id: 'banner-ano-novo-reveillon', nome: 'Banner Ano Novo — Réveillon 2027',
      img: 'assets/eventos/banner-ano-novo-reveillon.webp',
      quando: '01/01/2027 às 00h', desc: DESC['banner-ano-novo-reveillon']
    }
  };
  window.BC_EVENT_BANNERS = EV_BANNERS;

  function grantBanner(id) {
    var mine = lsGet('bc_my_banners', []);
    if (mine.indexOf(id) < 0) { mine.push(id); lsSet('bc_my_banners', mine); }
    var owned = lsGet('bc_owned', []);
    if (owned.indexOf(id) < 0) { owned.push(id); lsSet('bc_owned', owned); }
  }
  function hasBanner(id) { return lsGet('bc_my_banners', []).indexOf(id) >= 0 || lsGet('bc_owned', []).indexOf(id) >= 0; }

  /* ---------- catálogo GFX: sai Natalino da loja, entram descrições/eventos ---------- */
  function patchCatalogo() {
    var CAT = window.BC_GFX_CATALOG;
    if (!CAT || CAT._frenteBanners) return;
    CAT._frenteBanners = 1;
    ['premium', 'pontos'].forEach(function (mode) {
      var list = (CAT[mode] && CAT[mode].banner) || [];
      for (var i = list.length - 1; i >= 0; i--) {
        if (/natalina|natalino/i.test(list[i].id + ' ' + list[i].n)) list.splice(i, 1); /* Natalino é de Eventos, não da loja */
      }
      list.forEach(function (it, idx) {
        if (DESC[it.id]) it.d = DESC[it.id];
        else if (mode === 'pontos') it.d = descPontos(it, idx);
        delete it.origem; /* origem interna não vai pro jogador */
      });
    });
    CAT.eventos = CAT.eventos || {};
    CAT.eventos.banner = Object.keys(EV_BANNERS).map(function (k) {
      var b = EV_BANNERS[k];
      return { id: b.id, n: b.nome, p: 'EVENTO', r: 'limitada', gif: 1, img: b.img, d: b.desc, coletaJunto: k, quando: b.quando };
    });
  }

  /* ---------- loja visível (BC_LOJA4_CAT): banners premium completos ---------- */
  var LOJA_BANNERS = [
    { id: 'b-hello', n: 'Banner Hello Kitty Pink Animado', p: 'R$ 6,90', r: 'limitada', gif: 1, img: 'assets/catalogo-gfx/banners/hello-kitty-pink-animado.webp?v=hk-original1', d: DESC['banner-v2-hello-kitty-pink'] },
    { id: 'b-kuromi', n: 'Banner Kuromi Chaos Animado', p: 'R$ 5,90', r: 'rara', gif: 1, img: 'assets/catalogo-gfx/banners/kuromi-chaos-animado.webp', d: DESC['banner-v2-kuromi-chaos'] },
    { id: 'b-2b', n: 'Banner 2B YoRHa', p: 'R$ 6,90', r: 'limitada', img: 'assets/catalogo-gfx/banners/2b-yorha.webp', d: DESC['banner-v2-2b-yorha'] },
    { id: 'b-zero-two', n: 'Banner Zero Two 002', p: 'R$ 6,90', r: 'limitada', img: 'assets/catalogo-gfx/banners/zero-two-002.webp', d: DESC['banner-v2-zero-two-002'] },
    { id: 'b-imperial', n: 'Banner Imperial de Gelo', p: 'R$ 5,90', r: 'rara', img: 'assets/catalogo-gfx/banners/imperial-gelo.webp', d: DESC['banner-v2-imperial-gelo'] },
    { id: 'b-rainha', n: 'Banner Rainha do Tabuleiro', p: 'R$ 5,90', r: 'rara', img: 'assets/catalogo-gfx/banners/rainha-tabuleiro.webp', d: DESC['banner-v2-rainha-tabuleiro'] },
    { id: 'b-rize', n: 'Banner Rize Devoradora', p: 'R$ 6,90', r: 'limitada', img: 'assets/catalogo-gfx/banners/rize-devoradora.webp', d: DESC['banner-v2-rize-devoradora'] },
    { id: 'b-sae', n: 'Banner Sae Maestro', p: 'R$ 6,90', r: 'limitada', img: 'assets/catalogo-gfx/banners/sae-maestro.webp', d: DESC['banner-v2-sae-maestro'] },
    { id: 'b-hollow', n: 'Banner Hollow Hallownest', p: 'R$ 5,90', r: 'rara', img: 'assets/catalogo-gfx/banners/hollow-hallownest.webp', d: DESC['banner-v2-hollow-hallownest'] },
    { id: 'b-playtime', n: 'Banner Playtime REC', p: 'R$ 4,90', r: 'rara', img: 'assets/catalogo-gfx/banners/playtime-rec.webp', d: DESC['banner-v2-playtime-rec'] }
  ];
  function patchLoja4() {
    var CAT = window.BC_LOJA4_CAT;
    if (!CAT || !CAT.premium || CAT._frenteBanners) return;
    CAT._frenteBanners = 1;
    var list = CAT.premium.banner = CAT.premium.banner || [];
    /* Natalino nunca na loja */
    for (var i = list.length - 1; i >= 0; i--) if (/natal/i.test(list[i].id + ' ' + list[i].n)) list.splice(i, 1);
    LOJA_BANNERS.forEach(function (b) {
      var found = list.filter(function (x) { return x.id === b.id || x.img === b.img; })[0];
      if (found) { found.n = b.n; found.p = b.p; found.r = b.r; found.img = b.img; found.d = b.d; if (b.gif) found.gif = 1; delete found.flame; }
      else {
        /* item do passe sempre por último: entra antes dele */
        var passIdx = list.findIndex(function (x) { return x.pass; });
        if (passIdx >= 0) list.splice(passIdx, 0, b); else list.push(b);
      }
    });
    /* descrições públicas também nos banners de pontos da loja visível */
    ((CAT.pontos && CAT.pontos.banner) || []).forEach(function (it, idx) {
      if (/arte de pontos|tema genérico/i.test(it.d || '')) it.d = descPontos(it, idx);
    });
  }

  /* ---------- CSS da prévia de perfil ---------- */
  var css = document.createElement('style');
  css.id = 'bc-frente-banners-css';
  css.textContent =
    '.bc-fb-profile{display:flex!important;flex-direction:column;gap:0!important;position:relative;max-width:560px;margin:0 auto;border-radius:18px;overflow:hidden;padding-bottom:0;border:1px solid rgba(76,125,255,.45);background:#070d26;text-align:left;user-select:none;-webkit-user-select:none}' +
    '.bc-fb-banner{position:relative;aspect-ratio:1600/420;line-height:0;background:#0b1e5b}' +
    '.bc-fb-banner img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.bc-fb-head{display:flex;gap:14px;align-items:center;padding:14px 16px 4px}' +
    '.bc-fb-av{width:76px;height:76px;flex:none;border-radius:50%;overflow:hidden;background:#0b1e5b;border:3px solid rgba(56,225,255,.65)}' +
    '.bc-fb-av img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.bc-fb-av.exemplo img{object-fit:contain;padding:16%;box-sizing:border-box}' +
    '.bc-fb-name{font:800 clamp(18px,5vw,24px) var(--font-display,Archivo,sans-serif);line-height:1.05;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.bc-fb-sub{font:700 11px var(--font-mono,monospace);letter-spacing:.14em;color:#38E1FF;margin-top:4px}' +
    '.bc-fb-ficha{margin:12px 16px 16px;line-height:0;border-radius:12px;overflow:hidden}' +
    '.bc-fb-ficha img{width:100%;display:block}' +
    '.bc-fb-wm{position:absolute;right:10px;bottom:34px;pointer-events:none;font:900 13px var(--font-display,Archivo,sans-serif);letter-spacing:.12em;color:rgba(255,255,255,.55);text-shadow:0 1px 4px #000}' +
    '.bc-fb-strip{position:relative;background:rgba(3,5,15,.85);color:#fff;font:700 11px var(--font-mono,monospace);letter-spacing:.12em;text-align:center;padding:6px 4px;pointer-events:none}' +
    '.bc-fb-profile .pf-head{border-radius:0!important;margin:0!important;border:0!important;position:relative;overflow:hidden!important;isolation:isolate;background:#070d26;padding:26px 22px}' +
    '.bc-fb-headbg{position:absolute;inset:0;z-index:0;line-height:0}' +
    '.bc-fb-headbg img{width:100%;height:100%;object-fit:cover;object-position:center;display:block}' +
    '.bc-fb-headbg:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(4,8,28,.74),rgba(4,8,28,.36) 55%,rgba(4,8,28,.6)),linear-gradient(180deg,rgba(4,8,28,.16),rgba(4,8,28,.8))}' +
    '.bc-fb-profile .pf-head>*:not(.bc-fb-headbg){position:relative;z-index:2}' +
    '.bc-fb-profile .pf-head .plav{margin-top:0}' +
    '.bc-fb-profile .pf-id h1,.bc-fb-profile .pf-st{text-shadow:0 2px 10px rgba(0,0,0,.85)}' +
    '.bc-fb-profile .pf-id h1{overflow-wrap:anywhere;white-space:normal}' +
    '.bc-fb-profile .plav{flex:none}' +
    '.bc-fb-ev-banner{margin:10px 0 2px;border-radius:12px;overflow:hidden;line-height:0;border:1px solid rgba(255,210,90,.45)}' +
    '.bc-fb-ev-banner img{width:100%;aspect-ratio:1600/420;object-fit:cover;display:block}' +
    '@media(max-width:680px){.bc-fb-name{font-size:20px}.bc-fb-av{width:62px;height:62px}.bc-fb-head{padding:12px 12px 2px}.bc-fb-ficha{margin:10px 12px 14px}}';
  document.head.appendChild(css);

  /* ---------- prévia NO PERFIL ---------- */
  function meInfo() {
    var m = (typeof me !== 'undefined' && me) ? me : null;
    var st = window.__bcMeStats || {};
    return {
      name: (m && (m.nick || m.display_name)) || 'SEU NICK',
      photo: (m && (m.avatar_url || m.photo_url)) || 'logo.png',
      bc: (m && m.bc_number != null) ? ('BC-' + String(m.bc_number).padStart(3, '0')) : 'BC-000',
      funcao: (m && m.theme === 'Valkyria') ? 'VALKYRIA' : 'BLUE CASH',
      esp: (function () {
        var e = '';
        try { e = localStorage.getItem('bc_especialidade_equip') || ''; } catch (x) {}
        if (!e && m && m.function && !/^(BLUE CASH|VALKYRIA|COFRE)$/i.test(m.function)) e = m.function;
        if (!e && m && m.specialty) e = m.specialty;
        return e ? String(e).toUpperCase() : '';
      })(),
      pontos: st.points != null ? st.points : (m && m.points != null ? m.points : '—'),
      posicao: st.rank != null ? '#' + st.rank : '—',
      semana: st.week_points != null ? st.week_points : '—',
      partidas: st.games != null ? st.games : '—',
      exemplo: !m
    };
  }
  function profilePreview(item) {
    /* Prévia fiel: MESMA estrutura/classes do perfil real
       (.pf > .bc-pf-banner + .card.pf-head > .plav/.pf-id/.pf-st),
       banner como FUNDO do cabeçalho (nunca faixa separada no topo), conteudo por cima.
       Sem ficha genérica embaixo. Nunca equipa/salva. */
    if (typeof modal !== 'function') return;
    var u = meInfo();
    var price = (window.BC_PRECO_TETO ? BC_PRECO_TETO.map(item.price || '') : (item.price || ''));
    modal('<div style="text-align:center"><span class="bc-kicker gold">BANNER DO PERFIL • PRÉ-VISUALIZAÇÃO</span>'
      + '<h2 style="margin:8px 0 4px">' + esc(item.name) + '</h2>'
      + (price ? '<div style="font:900 22px var(--font-display,Archivo,sans-serif);color:#FFC21A;margin-bottom:10px">' + esc(price) + '</div>' : '')
      + '<div class="pf bc-fb-profile" oncontextmenu="return false" style="position:relative;text-align:left">'
      + '<div class="card pf-head"><div class="bc-fb-headbg" aria-hidden="true"><img src="' + esc(item.img) + '" alt="" draggable="false"></div><div class="plav"><span class="lav pl" style="width:96px;height:96px;font-size:37px"><img src="' + esc(u.photo) + '" alt="" draggable="false"></span></div>'
      + '<div class="pf-id"><div class="so" style="letter-spacing:2px;font-size:12px">' + esc(u.bc) + ' • ' + esc(u.funcao) + '</div>'
      + '<h1>' + esc(u.name) + '</h1>'
      + '<div class="pf-ch">' + (u.esp
          ? '<span class="plsp" data-fb-esp="1" style="--c:#38E1FF;text-shadow:0 0 10px rgba(56,225,255,.95),0 0 22px rgba(56,225,255,.55)">' + esc(u.esp) + '</span>'
          : '<span class="plsp" data-fb-esp="1" style="--c:#38E1FF">' + esc(u.funcao) + '</span>') + '</div></div>'
      + '<div class="pf-st"><div class="hi"><b>' + esc(u.pontos) + '</b><small>PONTOS</small></div>'
      + '<div><b>' + esc(u.posicao) + '</b><small>POSIÇÃO</small></div>'
      + '<div><b>' + esc(u.semana) + '</b><small>SEMANA</small></div>'
      + '<div><b>' + esc(u.partidas) + '</b><small>PARTIDAS</small></div></div></div>'
      + '<div class="bc-fb-wm" aria-hidden="true">BLUE CASH</div>'
      + '<div class="bc-fb-strip">© BLUE CASH • PRÉ-VISUALIZAÇÃO • NADA FOI EQUIPADO</div>'
      + '</div>'
      + '<p class="so" style="margin:12px auto 14px;max-width:480px;line-height:1.6">É assim que o banner fica  <b style="color:#fff">de fundo no cabeçalho do seu perfil</b>'
      + (u.exemplo ? ' (entre com o Discord para ver com a sua foto e o seu nome)' : '')
      + '. ' + esc(item.nota || 'Testar é só prévia com marca d\'água: não equipa e não salva nada.') + '</p>'
      + '<div class="row" style="justify-content:center;flex-wrap:wrap;gap:8px">'
      + (item.buyEl ? '<button type="button" class="bc-btn gold" data-fb-buy="1">Comprar' + (price && price.indexOf('R$') === 0 ? ' • ' + esc(price) : '') + '</button>' : '')
      + '<button type="button" class="bc-btn" onclick="closeM()">Fechar</button></div></div>');
    var bb = document.querySelector('[data-fb-buy]');
    if (bb) bb.onclick = function () { var el = item.buyEl; if (typeof closeM === 'function') closeM(); if (el) setTimeout(function () { el.click(); }, 60); };
    killFlames(document);
    /* especialidade real do perfil (player_prefs_pub), igual ao #me */
    if (!u.esp && typeof me !== 'undefined' && me && me.bc_number != null && typeof api === 'function') {
      api('/rest/v1/player_prefs_pub?select=specialty&bc_number=eq.' + me.bc_number).then(function (r) {
        var row = r && r.ok && r.d && r.d[0];
        var esp = row && row.specialty ? String(row.specialty).toUpperCase() : '';
        if (!esp) return;
        var CORES = { 'MONSTRO': '#FF5C5C', 'FANTASMA': '#B7A6FF', 'RELÂMPAGO': '#FFE066', 'EASY GAME': '#7CFFB2', 'IMPERADOR': '#FFC21A' };
        var chip = document.querySelector('.bc-fb-profile [data-fb-esp]');
        if (chip) { chip.textContent = esp; chip.style.setProperty('--c', CORES[esp] || '#C77DFF'); chip.style.textShadow = '0 0 10px ' + (CORES[esp] || '#C77DFF'); }
      }).catch(function () {});
    }
  }
  window.bcBannerProfilePreview = profilePreview;

  /* ---------- banner sem chama externa / foguinho ---------- */
  function killFlames(root) {
    (root || document).querySelectorAll('.bc-l4-testwrap, .bc-ev-prev, .bc-fb-profile').forEach(function (wrap) {
      var box = wrap.closest('#modc') || wrap.parentElement;
      var title = box ? box.querySelector('h2') : null;
      var name = title ? title.textContent : '';
      if (!/banner/i.test(name) && !wrap.classList.contains('bc-fb-profile')) return;
      wrap.querySelectorAll('.bc-n23-outer, .bc-n23-flames, .bc-l4-attr-flames').forEach(function (n) {
        /* marcador vazio: o núcleo vê que já existe e não reinjeta */
        n.innerHTML = ''; n.style.display = 'none'; n.setAttribute('aria-hidden', 'true');
      });
    });
    /* cards de banner na loja também sem chama */
    (root || document).querySelectorAll('.bc-l4-card, .bc-banner-card').forEach(function (card) {
      var nameEl = card.querySelector('.bc-l4-name, .bd b');
      if (!nameEl || !/^banner/i.test(nameEl.textContent.trim())) return;
      card.classList.remove('bc-l4-flame');
      card.querySelectorAll('.bc-n23-outer, .bc-n23-flames, .bc-l4-attr-flames').forEach(function (n) {
        n.innerHTML = ''; n.style.display = 'none';
      });
    });
  }

  /* ---------- intercepta Testar de banner (todas as superfícies) ---------- */
  document.addEventListener('click', function (e) {
    var tb = e.target.closest('[data-l4test]');
    if (tb && window.BC_LOJA4_CAT) {
      var CAT = window.BC_LOJA4_CAT, found = null;
      ['premium', 'pontos'].forEach(function (mode) {
        ((CAT[mode] && CAT[mode].banner) || []).forEach(function (it) { if (it.id === tb.dataset.l4test) found = it; });
      });
      if (found) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        var card = tb.closest('.bc-l4-card');
        profilePreview({ name: found.n, price: found.p, img: found.img, buyEl: card ? card.querySelector('[data-l4buy]') : null });
        return;
      }
    }
    /* botão Testar genérico dentro de card de banner (catálogo GFX / galeria) */
    var btn = e.target.closest('button');
    if (btn && /^testar$/i.test(btn.textContent.trim())) {
      var card2 = btn.closest('.bc-l4-card, .bc-banner-card');
      var nameEl = card2 && card2.querySelector('.bc-l4-name, .bd b');
      var img = card2 && card2.querySelector('img.main, img');
      if (card2 && nameEl && /^banner/i.test(nameEl.textContent.trim()) && img) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        var priceEl = card2.querySelector('.bc-l4-price');
        var buy = Array.from(card2.querySelectorAll('button')).filter(function (b) { return /^(comprar|resgatar|coletar|adquirir)/i.test(b.textContent.trim()); })[0];
        profilePreview({ name: nameEl.textContent.trim(), price: priceEl ? priceEl.textContent.trim() : '', img: img.getAttribute('src'), buyEl: buy || null });
        return;
      }
    }
    /* testar banner de evento */
    var ev = e.target.closest('[data-fb-ev-test]');
    if (ev) {
      var b = EV_BANNERS[ev.dataset.fbEvTest];
      if (b) profilePreview({ name: b.nome, price: 'EVENTO • ' + b.quando, img: b.img, buyEl: null, nota: 'Recompensa de evento: coletou a ficha, o banner cai junto na sua coleção.' });
    }
  }, true);

  /* ---------- Eventos: banner dentro do card da ficha + coleta junto ---------- */
  function decorateEventos() {
    document.querySelectorAll('.bc-nv-card').forEach(function (card) {
      var m = /bc-nv-ev-(.+)$/.exec(card.id || '');
      var evId = m && m[1], b = evId && EV_BANNERS[evId];
      if (!b || card.querySelector('[data-fb-ev-banner]')) return;
      var coletadas = lsGet('bc_nv_coletadas', {});
      if (coletadas[evId]) grantBanner(b.id); /* retroativo: já coletou a ficha, banner é seu */
      var tem = hasBanner(b.id);
      var body = card.querySelector('.bc-nv-body') || card;
      var foot = card.querySelector('.bc-nv-foot');
      var div = document.createElement('div');
      div.setAttribute('data-fb-ev-banner', b.id);
      div.innerHTML =
        '<div class="bc-fb-ev-banner"><img src="' + esc(b.img) + '" alt="' + esc(b.nome) + '" loading="lazy"></div>'
        + '<p class="bc-nv-regra" style="margin-top:8px"><b>+ ' + esc(b.nome) + ' junto:</b>  coletou a ficha a partir de <b>' + esc(b.quando) + '</b>, o banner cai junto na sua coleção, sem pagar nada. '
        + (tem ? '<b>Já está na sua coleção.</b>' : 'Perdeu o prazo, perde os dois.') + '</p>'
        + '<div style="margin:8px 0 2px"><button type="button" class="bc-btn cy" data-fb-ev-test="' + esc(evId) + '">Testar banner no perfil</button></div>';
      if (foot) body.insertBefore(div, foot); else body.appendChild(div);
      /* texto do botão é do decorador do card (COLETAR RECOMPENSA):
         dois escritores = oscilação visível a cada re-render */
      var doneBtn = card.querySelector('.bc-nv-foot button[disabled]');
      if (doneBtn && /FICHA COLETADA/i.test(doneBtn.textContent)) doneBtn.textContent = 'FICHA + BANNER COLETADOS';
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-bc-nv-coletar]');
    if (!b) return;
    var evId = b.dataset.bcNvColetar, banner = EV_BANNERS[evId];
    if (!banner) return;
    /* espera a coleta original validar/persistir; só então concede o banner */
    setTimeout(function () {
      var coletadas = lsGet('bc_nv_coletadas', {});
      if (!coletadas[evId]) return; /* coleta não validou: nada concedido */
      grantBanner(banner.id);
      var mod = document.getElementById('modc');
      if (mod && mod.textContent.indexOf(banner.nome) < 0) {
        var extra = document.createElement('div');
        extra.innerHTML = '<div class="bc-fb-ev-banner" style="max-width:440px;margin:12px auto 0"><img src="' + esc(banner.img) + '" alt=""></div>'
          + '<p class="so" style="margin:10px auto 0;max-width:440px;line-height:1.6"><b style="color:#fff">' + esc(banner.nome) + '</b>  caiu junto, na aba Banners do seu perfil.</p>';
        var row = mod.querySelector('.row');
        if (row) row.parentNode.insertBefore(extra, row); else mod.appendChild(extra);
      }
      decorateEventos();
    }, 120);
  });

  /* ---------- boot + observer ---------- */
  patchCatalogo(); patchLoja4();
  try { var _pre = new Image(); _pre.src = 'ficha-template.webp'; } catch (e) {}
  var _t = null;
  function refresh() {
    clearTimeout(_t);
    _t = setTimeout(function () { patchCatalogo(); patchLoja4(); killFlames(document); decorateEventos(); }, 60);
  }
  new MutationObserver(refresh).observe(document.body, { childList: true, subtree: true });
  refresh();
  /* protótipo/validação: ?fb-preview=b-hello abre a prévia de perfil direto */
  try {
    var pm = /[?&]fb-preview=([^&#]+)/.exec(location.search);
    if (pm) {
      var pid = decodeURIComponent(pm[1]);
      var all = LOJA_BANNERS.concat(Object.keys(EV_BANNERS).map(function (k) {
        var b = EV_BANNERS[k]; return { id: b.id, n: b.nome, p: 'EVENTO • ' + b.quando, img: b.img };
      }));
      var found = all.filter(function (x) { return x.id === pid; })[0];
      if (found) setTimeout(function () { profilePreview({ name: found.n, price: found.p, img: found.img, buyEl: null }); }, 700);
    }
  } catch (e) {}
  try {
    var tm = /[?&]fb-tab=([^&#]+)/.exec(location.search);
    if (tm) { window.bcLoja2Tab = decodeURIComponent(tm[1]); setTimeout(function () { if (typeof show === 'function') show(); }, 500); }
  } catch (e) {}
  if (typeof tab !== 'undefined' && (tab === 'loja' || tab === 'events')) {
    /* reload direto com sessão salva: espera a auth resolver (boot já
       chama show() depois do loadMe) pra não injetar cards deslogado */
    setTimeout(function () {
      var temSessao = false; try { temSessao = !!localStorage.getItem('bc_s'); } catch (e) {}
      var logado = false; try { logado = typeof me !== 'undefined' && !!me; } catch (e) {}
      if (temSessao && !logado) return;
      if ((tab === 'loja' || tab === 'events') && typeof show === 'function') show();
    }, 140);
  }
})();
