/* ============================================================
   ABRIR PDFs NO LEITOR DO SITE
   No HTML, os links apontam direto para o arquivo .pdf. Este script os leva
   para leitor.html; sem ele, continuam abrindo no leitor do navegador.
   O nome mostrado no leitor vem do texto ao redor do link; para escolher
   outro, use data-titulo="..." no link.
   ============================================================ */
(function () {
  'use strict';

  if (location.protocol === 'file:') return; // sem servidor o leitor não consegue ler o arquivo

  const texto = function (el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; };

  function titulo(link) {
    if (link.dataset.titulo) return link.dataset.titulo;
    const capa = link.querySelector('.capa-titulo');
    if (capa) return texto(capa);
    // o título da seção mais próxima que contém o link
    let secao = '';
    for (let el = link.parentElement; el && el.tagName !== 'MAIN' && !secao; el = el.parentElement) {
      secao = texto(el.querySelector('h2'));
    }
    const nome = texto(link).replace(/\s*\(\d+ páginas\)$/, '');
    if (!nome || nome === window.idioma.t('Abrir PDF')) return secao;
    return secao ? nome + ' · ' + secao : nome;
  }

  document.querySelectorAll('a[href$=".pdf"]').forEach(function (link) {
    const url = new URL(link.href);
    const base = new URL('.', location.href);
    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
    const arquivo = decodeURIComponent(url.pathname.slice(base.pathname.length));
    const nome = titulo(link);
    link.href = 'leitor.html?arquivo=' + encodeURIComponent(arquivo).replace(/%2F/g, '/') +
      (nome ? '&titulo=' + encodeURIComponent(nome) : '');
  });
})();
