/* ============================================================
   RAP DE ANÁLISE
   Troca os tocadores do navegador por uma onda clicável em cada parte.
   Quando uma parte termina, a seguinte começa. Sem JavaScript, os
   tocadores comuns continuam funcionando.

   No HTML:
     <ol data-rap><li data-onda="...">   volume ao longo da parte, de 0 a z
   ============================================================ */
(function () {
  'use strict';
  const CREME = '#f6e2ae', MEDIO = '#6f9cf5';

  const t = window.idioma.t;

  function relogio(s) {
    s = Math.floor(s);
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  document.querySelectorAll('[data-rap]').forEach(function (lista) {
    const partes = Array.from(lista.children).map(montar);

    function montar(item, i) {
      const audio = item.querySelector('audio');
      const tempo = item.querySelector('.rap-parte .suave');
      const total = tempo.textContent;
      const partesTotal = total.split(':');
      const segundos = partesTotal[0] * 60 + Number(partesTotal[1]);
      const alturas = Array.from(item.dataset.onda, function (c) { return parseInt(c, 36) / 35; });

      const onda = document.createElement('div');
      onda.className = 'rap-onda';
      const tela = document.createElement('canvas');
      const barra = document.createElement('input');
      barra.type = 'range';
      barra.min = 0; barra.max = segundos; barra.step = 1; barra.value = 0;
      barra.setAttribute('aria-label', t('Posição na parte {n}', { n: i + 1 }));
      onda.append(tela, barra);

      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'rap-tocar';

      audio.removeAttribute('controls');
      audio.after(onda, botao);

      function desenhar() {
        const x = tela.getContext('2d'), w = tela.width, h = tela.height;
        const passo = w / (alturas.length + 1);
        const ate = audio.currentTime / (audio.duration || segundos);
        x.clearRect(0, 0, w, h);
        alturas.forEach(function (a, k) {
          const alto = Math.max(passo * 0.5, a * h * 0.8);
          x.fillStyle = k / alturas.length < ate ? CREME : MEDIO;
          x.fillRect((k + 0.75) * passo, (h - alto) / 2, passo * 0.5, alto);
        });
      }

      function atualizar() {
        const s = audio.currentTime;
        barra.value = s;
        barra.setAttribute('aria-valuetext', t('{a} de {b}', { a: relogio(s), b: total }));
        tempo.textContent = s ? relogio(s) + ' / ' + total : total;
        desenhar();
      }

      function estado() {
        const tocando = !audio.paused;
        item.classList.toggle('tocando', tocando);
        const acao = tocando ? 'Pausar' : 'Ouvir';
        botao.textContent = t(acao);
        botao.setAttribute('aria-label', t(acao + ' a parte {n}', { n: i + 1 }));
      }

      botao.addEventListener('click', function () {
        if (audio.paused) audio.play().catch(estado); else audio.pause();
      });
      barra.addEventListener('input', function () {
        audio.currentTime = Number(barra.value);
        atualizar();
      });
      audio.addEventListener('play', function () {
        partes.forEach(function (p) { if (p !== audio) p.pause(); });
        estado();
      });
      audio.addEventListener('pause', estado);
      audio.addEventListener('timeupdate', atualizar);
      audio.addEventListener('ended', function () {
        audio.currentTime = 0;
        atualizar();
        const proxima = partes[i + 1];
        if (proxima) { proxima.currentTime = 0; proxima.play().catch(function () {}); }
      });

      new ResizeObserver(function () {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        tela.width = Math.round(tela.clientWidth * dpr);
        tela.height = Math.round(tela.clientHeight * dpr);
        desenhar();
      }).observe(tela);

      estado();
      atualizar();
      return audio;
    }
  });
})();
