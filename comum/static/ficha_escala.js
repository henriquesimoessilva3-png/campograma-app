/* Campograma app (Scout Center), 25/12/2026, 21h41 — troca o static/ficha_escala.js do app nos três clubes.
   Henrique: "tá cortando a parte de baixo da imagem". No app a ficha era reduzida só pela LARGURA; dentro do Scout Center sobra
   menos altura (menu do hub + abinhas dos clubes) e o fim da ficha ficava atrás da rolagem. Aqui ela é reduzida até caber
   também na ALTURA, inteira, e para perder o mínimo de tamanho de letra:
     - com a ficha aberta, as duas linhas de abas do app saem (voltam ao fechar no × ou com Esc);
     - cabeçalho da ficha numa linha só e legenda curta; o "2º tempo" fica embaixo do físico, em linhas justas;
     - Consulta e Print ficam pequenos, dentro do rodapé, sem cobrir número.
   Redução por transform, e não por zoom: o app.js também reduz o miolo (caberFicha), e as duas reduções se somavam.
   O 📷 Print continua usando a classe ficha-escalada (static/print.js). */
(function () {
  'use strict';
  const LARG = 1920, MAXL = 1.7;      /* a ficha encolhe no máximo 1,7 vez além da largura; daí em diante, rola */
  const F = '#ficha.ficha-escalada', C = '#ficha.ficha-cabe:not(.modo-print)';
  const css = document.createElement('style'); css.id = 'cssFichaEscala';
  css.textContent = `
${F}{width:var(--fichaL,${LARG}px)!important;min-width:var(--fichaL,${LARG}px)!important;max-width:none!important;flex:none!important;height:var(--fichaH,auto)!important;max-height:none!important;position:absolute!important;left:0;top:0;transform-origin:0 0;transform:scale(var(--fichaZ,1))}
#pgCampo.com-ficha{position:relative;overflow:hidden!important}
${F}.modo-print{position:static!important;transform:none!important}
${F} .sf-tec-grid{grid-template-columns:repeat(4,minmax(0,1fr))!important}
${F} .sf-layout{grid-template-columns:minmax(290px,1fr) minmax(0,4fr)!important}
${F} .sf-extra{grid-template-columns:repeat(2,minmax(0,1fr))!important}
${F} .sf-extra:has(.bp-2){grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) minmax(0,.95fr)!important}
/* 2º tempo embaixo do físico, como no app (Henrique, 25/12, 23h50), em linhas justas para a ficha caber inteira */
${C} .sf-col-fis .t2-ficha{margin:7px 0 0!important;padding:0!important}
${C} .sf-col-fis .t2-ficha h4{margin:0 0 3px!important}
${C} .sf-col-fis .t2-ficha .t2-l{grid-template-columns:118px 44px minmax(0,1fr);gap:8px;padding:1px 0;font-size:calc(13px * var(--fichaK,1));line-height:1.3}
${C} .sf-col-fis .t2-ficha .t2-l b{font-size:calc(13px * var(--fichaK,1))}
${C} .sf-col-fis .t2-ficha .t2-l small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${C} .sf-col-fis .t2-ficha .fi-src{margin:2px 0 0!important;font-size:10.5px!important;line-height:1.3!important}
${F} .sf-grid{grid-template-columns:repeat(auto-fit,minmax(330px,1fr))!important}
#fiCorpo.cmp-on ${F} .sf-layout,${F} #fiCorpo.cmp-on .sf-layout{grid-template-columns:minmax(430px,1.25fr) minmax(0,4fr)!important}
body.ficha-aberta nav.abas,body.ficha-aberta nav.vn-sub{display:none!important}
${C} #fiCorpo{zoom:1!important}   /* o caberFicha() do app.js encolhia de novo o que já está na medida */
${C} .ficha-topo{flex-wrap:nowrap!important;padding-top:6px!important;padding-bottom:6px!important}
${C} .ficha-topo h2#fiNome{flex:1 1 auto!important;min-width:0}
${C} .ficha-topo .sub{flex:0 1 auto!important;min-width:0}
${C} .ficha-topo .sub:empty,${C} #fiAviso:empty{display:none}
${C} .sf-tec-grid .fi-linha.sf.sf6{font-size:calc(13px * var(--fichaK,1))!important;padding-top:1.5px!important;padding-bottom:1.5px!important}
${C} .sf-tec-grid .fi-linha.sf.sf6.cab{font-size:calc(10.5px * var(--fichaK,1))!important}
${C} .sf-col-fis .fi-linha.sf.sf6{font-size:calc(13px * var(--fichaK,1))!important;padding-top:1px!important;padding-bottom:1px!important}
${C} .sf-col-fis .fi-linha.sf.sf6.cab{font-size:calc(10.5px * var(--fichaK,1))!important}
${C} .sf-col-fis .sf-sub{font-size:calc(13.5px * var(--fichaK,1))!important;padding-top:4px!important;padding-bottom:4px!important}
/* topo nos indicadores que não são fundamentais: mesmo lugar, mais apagado (a cor da linha segue contra a média) */
#ficha .sf-tec-grid .fi-linha .sf-topo{text-align:right;font-variant-numeric:tabular-nums;color:#a99be0;opacity:.75;font-size:.92em}
${C} .sf-extra{margin-top:12px!important}
${C} .sf-layout{padding:6px 14px 2px!important}
${C} .sf-layout + .fi-leg{font-size:10.5px!important;gap:3px 14px!important;padding:4px 14px!important}
${C} .ficha-pe{padding:5px 250px 5px 14px!important;min-height:calc(26px / var(--fichaZ,1));box-sizing:border-box;display:flex;align-items:center}
body.ficha-aberta #btPrintAlta,body.ficha-aberta #btConsultaRapida{bottom:3px!important;padding:2px 9px!important;height:21px!important;line-height:1!important;font-size:11px!important;box-shadow:none!important}
body.ficha-aberta #btPrintAlta{right:8px!important}
body.ficha-aberta #btConsultaRapida{right:76px!important}`;
  document.head.appendChild(css);
  const $ = i => document.getElementById(i);
  let pend = false;
  function poe(f, k, v) { if (f.style.getPropertyValue(k) !== v) f.style.setProperty(k, v); }
  function ajustar() {
    pend = false;
    const f = $('ficha'), pg = $('pgCampo'); if (!f || !pg) return;
    if (f.classList.contains('modo-print')) return;            /* o 📷 Print cuida da ficha enquanto desenha */
    const aberta = !f.classList.contains('oculta') && pg.offsetParent !== null, celular = document.body.classList.contains('celular');
    document.body.classList.toggle('ficha-aberta', aberta && !celular);
    const w = pg.clientWidth, h = pg.clientHeight, corpo = $('fiCorpo');
    if (!aberta || !w || celular) {
      if (f.classList.contains('ficha-escalada')) { f.classList.remove('ficha-escalada', 'ficha-cabe'); ['--fichaZ', '--fichaH', '--fichaL', '--fichaK'].forEach(k => f.style.removeProperty(k)); }
      return;
    }
    const comp = corpo.classList.contains('cmp-on') || f.classList.contains('modo-cmp');
    if (!f.classList.contains('ficha-escalada')) f.classList.add('ficha-escalada');
    f.classList.toggle('ficha-cabe', !comp);
    const outros = [...pg.children].filter(e => e !== f && e.offsetParent !== null).reduce((s, e) => s + e.offsetHeight, 0);
    const L0 = Math.max(LARG, w), alt = h - outros; let L = L0;
    const poeL = () => { poe(f, '--fichaL', L.toFixed(0) + 'px'); poe(f, '--fichaZ', (w / L).toFixed(4)); poe(f, '--fichaH', Math.max(200, alt * L / w).toFixed(1) + 'px'); };
    poeL();
    if (comp) return;
    const cabe = () => [...f.children].reduce((s, e) => s + (e.classList.contains('ficha-rolagem') ? corpo : e).offsetHeight, 0) + 2 <= alt * L / w;
    poe(f, '--fichaK', '1');
    if (cabe()) {      /* sobrou altura: a letra dos indicadores cresce até preencher (no máximo 1,35 vez) */
      let k0 = 1, k1 = 1.35; const poeK = k => poe(f, '--fichaK', k.toFixed(3));
      poeK(k1); if (cabe()) return;
      for (let i = 0; i < 6; i++) { const k = (k0 + k1) / 2; poeK(k); if (cabe()) k0 = k; else k1 = k; }
      poeK(k0); return;
    }
    /* a MENOR redução em que tudo cabe (busca por metades: alargar também desfaz quebra de linha, então a conta direta passava do ponto) */
    let a = L0, b = L0 * MAXL;
    for (let i = 0; i < 9; i++) { L = Math.round((a + b) / 2); poeL(); if (cabe()) b = L; else a = L; }
    L = Math.ceil(b); poeL();
  }
  const agenda = () => { if (!pend) { pend = true; requestAnimationFrame(ajustar); } };
  window.fichaEscalaAjustar = ajustar;
  function ligar() {
    const f = $('ficha'), pg = $('pgCampo'), corpo = $('fiCorpo');
    if (!f || !pg || !corpo) return setTimeout(ligar, 500);
    new MutationObserver(agenda).observe(f, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(agenda).observe(pg, { attributes: true, attributeFilter: ['class', 'style'] });
    ['fiCorpo', 'fiCabeca', 'fiNome', 'fiRodape'].forEach(i => { if ($(i)) new MutationObserver(agenda).observe($(i), { childList: true, subtree: true }); });
    if (window.ResizeObserver) new ResizeObserver(agenda).observe(pg);
    window.addEventListener('resize', agenda);
    agenda();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ligar); else ligar();
})();
