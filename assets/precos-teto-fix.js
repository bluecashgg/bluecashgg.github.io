/* BLUE CASH — teto da loja R$ 23,00 (26/12).
   Preço antigo (R$ 30–50) que voltar por catálogo/config/cache é
   remapeado ANTES de renderizar/comprar; preço já dentro do teto
   não muda. Vale para catálogo, config do app e texto na tela. */
(function () {
  'use strict';
  function cents(v) {
    var m = /R\$\s*([0-9]{1,3}(?:\.[0-9]{3})*|[0-9]+),([0-9]{2})/.exec(String(v == null ? '' : v));
    return m ? parseInt(m[1].replace(/\./g, ''), 10) * 100 + parseInt(m[2], 10) : null;
  }
  function fmt(c) { return 'R$ ' + Math.floor(c / 100) + ',' + String(c % 100).padStart(2, '0'); }
  /* mapeamento aprovado: 49,90+→23,00 · 44,90→21,90 · 39,90→19,90 ·
     34,90→17,90 · 29,90→16,90 · 24,90→14,90 (só acima do teto) */
  function mapCents(c) {
    if (c == null || c <= 2300) return c;
    if (c >= 4990) return 2300;
    if (c >= 4490) return 2190;
    if (c >= 3990) return 1990;
    if (c >= 3490) return 1790;
    if (c >= 2990) return 1690;
    return 1490;
  }
  function mapPrice(v) {
    var c = cents(v);
    if (c == null || c <= 2300) return v;
    return String(v).replace(/R\$\s*[0-9]{1,3}(?:\.[0-9]{3})*,[0-9]{2}|R\$\s*[0-9]+,[0-9]{2}/, fmt(mapCents(c)));
  }
  window.BC_PRECO_TETO = { map: mapPrice, cents: cents, mapCents: mapCents, teto: 2300 };

  function sanitize(obj, seen) {
    if (!obj || typeof obj !== 'object') return;
    seen = seen || new WeakSet();
    if (seen.has(obj)) return;
    seen.add(obj);
    Object.keys(obj).forEach(function (k) {
      var v = obj[k];
      if ((k === 'p' || k === 'price' || k === 'preco') && typeof v === 'string') obj[k] = mapPrice(v);
      else if (v && typeof v === 'object') sanitize(v, seen);
    });
  }
  function sanitizeConfig() {
    try {
      var raw = localStorage.getItem('bc_app_loja_config');
      if (!raw) return;
      var cfg = JSON.parse(raw), before = JSON.stringify(cfg);
      sanitize(cfg);
      if (JSON.stringify(cfg) !== before) localStorage.setItem('bc_app_loja_config', JSON.stringify(cfg));
    } catch (e) {}
  }
  var PRICE_RE = /R\$\s*[0-9]{1,3}(?:\.[0-9]{3})*,[0-9]{2}|R\$\s*[0-9]+,[0-9]{2}/g;
  function sanitizeDom(root) {
    (root || document).querySelectorAll(
      '.bc-l4-price,.bc-l2-price,[data-l4buy],[data-fb-buy],#modc button,#modc h2,#modc div'
    ).forEach(function (el) {
      if (el.children.length) return; /* só folha: não quebra markup */
      var t = el.textContent;
      if (!t || t.indexOf('R$') < 0) return;
      var nt = t.replace(PRICE_RE, function (m) { return mapPrice(m); });
      if (nt !== t) el.textContent = nt;
    });
  }
  /* fichas canônicas: 7 ativas, preço fixo. Estado antigo alternante
     (Zoro/5 fichas/Hollow-Kuromi Dark R$15, preços oscilando) é
     sobrescrito aqui e no render do index; pontos sem ficha. */
  var FICHAS7 = {
    'f-hello': 'R$ 23,00', 'f-kaneki': 'R$ 19,90', 'f-kuromi-gif': 'R$ 21,90',
    'f-hollow': 'R$ 10,90', 'f-kuromi-dark': 'R$ 10,90',
    'f-uruma-v5': 'R$ 19,90', 'f-subaru-gif-manga': 'R$ 19,90'
  };
  var NOMES7 = {
    'Ficha Hello Kitty animada': 'R$ 23,00', 'Ficha Kaneki Ken animada': 'R$ 19,90',
    'Ficha Kuromi animada': 'R$ 21,90', 'Ficha Hollow Knight Ultimate': 'R$ 10,90',
    'Ficha Kuromi Dark': 'R$ 10,90', 'Ficha Uruma Shun Vingança em Tinta': 'R$ 19,90',
    'Ficha Subaru Retorno da Morte': 'R$ 19,90'
  };
  function canonico() {
    var cat = window.BC_LOJA4_CAT;
    if (cat && cat.premium && Array.isArray(cat.premium.ficha)) {
      cat.premium.ficha = cat.premium.ficha.filter(function (it) { return FICHAS7[it.id]; });
      cat.premium.ficha.forEach(function (it) { it.p = FICHAS7[it.id]; });
      /* faltando alguma (estado 5), completa a partir do canônico do index */
      (window.BC_FICHAS7 || []).forEach(function (it) {
        if (!cat.premium.ficha.some(function (x) { return x.id === it.id; }))
          cat.premium.ficha.push(Object.assign({}, it));
      });
      var ordem = Object.keys(FICHAS7);
      cat.premium.ficha.sort(function (a, b) { return ordem.indexOf(a.id) - ordem.indexOf(b.id); });
    }
    if (cat && cat.pontos) cat.pontos.ficha = [];
    /* DOM: card Zoro/fora do canônico sai; preço do card canônico é o fixo */
    document.querySelectorAll('.bc-l4-card,.bc-l2-card,.bc-shop-card').forEach(function (card) {
      var nameEl = card.querySelector('.bc-l4-name,b');
      var nome = nameEl ? nameEl.textContent.trim() : '';
      if (/^Ficha /.test(nome) && !NOMES7[nome] && card.closest('.bc-l4-grid,.bc-l2-grid,.shp-g')) { card.remove(); return; }
      if (NOMES7[nome]) {
        card.querySelectorAll('.bc-l4-price,.bc-l2-price,.bc-shop-price,.shp-p').forEach(function (el) {
          if (el.textContent.trim() !== NOMES7[nome]) el.textContent = NOMES7[nome];
        });
      }
    });
  }
  var _lastRescue = 0;
  function resgatarGradeAntiga() {
    /* estado degradado (grade shop_items antiga, sem grade canônica):
       re-renderiza uma vez por janela; show() tem trava de sequência */
    if (!/loja/.test(location.hash)) return;
    if (document.querySelector('.bc-l4-grid .bc-l4-card')) return;
    if (!document.querySelector('.bc-shop-grid .bc-shop-card,.shp-g .shp-i')) return;
    var now = Date.now();
    if (now - _lastRescue < 4000) return;
    _lastRescue = now;
    if (typeof show === 'function') show();
  }
  function run() {
    resgatarGradeAntiga();
    canonico();
    sanitize(window.BC_LOJA4_CAT);
    sanitize(window.BC_GFX_CATALOG);
    sanitizeConfig();
    sanitizeDom(document);
  }
  var t = null;
  function queue() { clearTimeout(t); t = setTimeout(run, 60); }
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, characterData: true });
  run(); setTimeout(run, 400); setTimeout(run, 1500);
})();
