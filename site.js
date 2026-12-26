/* Campograma app no site: ver _fonte/gerar_site.py */
(function () {
  'use strict';
  var RAIZ = '/campograma-app/', eu = location.pathname.slice(RAIZ.length).split('/')[0], PROPRIO = ["dados/cenarios_publicados.json","dados/elenco_inicial.json","dados/firebase.json","index.html","static/app.js","static/subida.js","static/tecnico_grupos_dados.js","static/visao_nova.js"], F = window.fetch.bind(window), base = {};
  var banco = new Promise(function (ok, ruim) { try { var q = indexedDB.open('campograma-site', 1); q.onupgradeneeded = function () { q.result.createObjectStore('g'); }; q.onsuccess = function () { ok(q.result); }; q.onerror = function () { ruim(q.error); }; } catch (e) { ruim(e); } });
  var mem = {}, pronto = banco.then(function (b) { return new Promise(function (ok) { var c = b.transaction('g').objectStore('g').openCursor(); c.onsuccess = function () { var x = c.result; if (!x) return ok(); if (!(x.key in mem)) mem[x.key] = x.value; x.continue(); }; c.onerror = function () { ok(); }; }); }).catch(function () {});
  function poe(k, v) { mem[k] = v; banco.then(function (b) { b.transaction('g', 'readwrite').objectStore('g').put(v, k); }).catch(function () {}); }
  function resp(d) { return new Response(JSON.stringify(d === undefined ? null : d), { status: 200, headers: { 'Content-Type': 'application/json' } }); }
  function junta(a, b) { Object.keys(b).forEach(function (k) { var v = b[k]; if (v && typeof v === 'object' && !Array.isArray(v) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) junta(a[k], v); else a[k] = v; }); return a; }
  /* cópia publicada + o que este navegador mudou. A mudança do visitante vale enquanto a cópia publicada daquele campograma for a mesma */
  function le(clube, col) {
    var u = RAIZ + clube + '/nuvem/' + col + '.json';
    if (!base[u]) base[u] = F(u + '?v=202612261618').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
    return Promise.all([base[u], pronto]).then(function (r) {
      var d = JSON.parse(JSON.stringify(r[0])), p = clube + '/' + col + '/', pub = {};
      Object.keys(d).forEach(function (k) { pub[k] = (d[k] && d[k].atualizado) || ''; });
      Object.keys(mem).forEach(function (k) { if (k.indexOf(p) !== 0) return; var id = k.slice(p.length), m = mem[k]; if (id in pub && m.pub !== pub[id]) return; if (m.d === null) delete d[id]; else d[id] = m.d; });
      return { d: d, pub: pub };
    });
  }
  function nuvem(url, op) {
    var m = /^\/campograma-app\/([^\/]+)\/nuvem\/([^\/?]+)\/([^?]*)(\?.*)?$/.exec(url), clube = m[1], col = decodeURIComponent(m[2]), id = decodeURIComponent(m[3] || ''), met = ((op && op.method) || 'GET').toUpperCase();
    return le(clube, col).then(function (r) {
      if (!id) return resp(r.d);
      if (met === 'GET') return resp(id in r.d ? r.d[id] : null);
      var k = clube + '/' + col + '/' + id;
      if (met === 'DELETE') { poe(k, { d: null, pub: r.pub[id] || '' }); return resp({ ok: true }); }
      var novo = JSON.parse(op.body); if (/merge=1/.test(m[4] || '') && r.d[id]) novo = junta(r.d[id], novo);
      poe(k, { d: novo, pub: r.pub[id] || '' }); return resp({ ok: true });
    });
  }
  window.fetch = function (a, op) {
    try {
      var u = typeof a === 'string' ? a : a && a.url, x = new URL(u, location.href);
      if (x.origin === location.origin && x.pathname.indexOf(RAIZ) === 0) {
        if (/\/nuvem\//.test(x.pathname)) return nuvem(x.pathname + x.search, op);
        if (x.pathname === RAIZ + 'api/estado') return F(RAIZ + 'estado.json?v=202612261618');
        var m = new RegExp('^' + RAIZ + '([^/]+)/((?:static|dados)/.*)$').exec(x.pathname);
        if (m && m[1] !== 'comum' && PROPRIO.indexOf(m[2]) < 0) return F(RAIZ + 'comum/' + m[2] + x.search, op);
      }
    } catch (e) {}
    return F(a, op);
  };
  /* memória do navegador cheia (os sites da conta dividem 5 MB): o campograma da tela não fica guardado, mas o aviso "já abri o padrão"
     ficava, e a segunda visita abria o campo vazio. Sem campograma guardado, o aviso não vale. */
  try { var S = Storage.prototype, g = S.getItem, A = 'sc2027_padrao_aberto'; S.getItem = function (c) {
    c = String(c); if (c.slice(-A.length) === A && g.call(this, c.slice(0, -A.length) + 'sc2027_estado') === null) return null; return g.call(this, c); }; } catch (e) {}
  window.CAMPO_SITE = 1;
})();
