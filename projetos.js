/* ============================================================
   FIGURAS DOS PROJETOS
   Cada <canvas data-desenho="..."> mostra a ideia central do projeto,
   calculada na hora. Seguem o botão de pausa do fundo e só animam
   enquanto estão visíveis.
   ============================================================ */
(function () {
  'use strict';
  // o rap mudou de página: links antigos continuam funcionando
  if (location.hash === '#rap') { location.replace('tangentes.html#rap'); return; }

  const CREME = '#f6e2ae', CLARO = '#cfe0ff', MEDIO = '#6f9cf5';
  const TAU = Math.PI * 2;

  // gerador com semente, para a primeira imagem ser sempre a mesma
  function sorteio(s) {
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function normal(r) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(TAU * r()); }

  const DESENHOS = {
    // Trajetórias do movimento browniano; em destaque, uma delas e seu máximo corrente
    browniano: function () {
      const N = 420, CICLO = 15;
      let volta = -1, caminhos = [];
      function gerar(semente) {
        const r = sorteio(semente);
        caminhos = [];
        for (let k = 0; k < 26; k++) {
          const c = new Float32Array(N + 1);
          for (let i = 1; i <= N; i++) c[i] = c[i - 1] + normal(r) / Math.sqrt(N);
          caminhos.push(c);
        }
        // destaca a trajetória de maior máximo que ainda cabe no quadro
        let melhor = 0, valor = -1;
        caminhos.forEach(function (c, k) {
          const m = Math.max.apply(null, c), n = Math.min.apply(null, c);
          if (m < 1.9 && n > -1.9 && m > valor) { valor = m; melhor = k; }
        });
        caminhos.push(caminhos.splice(melhor, 1)[0]);
      }
      return function (x, w, h, t) {
        const v = Math.floor(t / CICLO);
        if (v !== volta) { volta = v; gerar(19 + v); }
        const f = (t % CICLO) / CICLO;
        const ate = Math.max(2, Math.floor(N * Math.min(1, f / 0.62)));
        x.globalAlpha = Math.min(1, (1 - f) / 0.08);
        const X = function (i) { return w * 0.03 + i / N * w * 0.94; };
        const Y = function (y) { return h * 0.5 - y * h * 0.225; };
        // faixa de dois desvios padrão: 2 raiz de t
        x.setLineDash([2, 6]); x.lineWidth = 1; x.strokeStyle = MEDIO;
        [2, -2].forEach(function (s) {
          x.beginPath();
          for (let i = 0; i <= N; i += 4) x.lineTo(X(i), Y(s * Math.sqrt(i / N)));
          x.stroke();
        });
        x.setLineDash([]);
        const ultimo = caminhos.length - 1, forca = x.globalAlpha;
        caminhos.forEach(function (c, k) {
          x.beginPath();
          for (let i = 0; i <= ate; i++) x.lineTo(X(i), Y(c[i]));
          x.globalAlpha = forca * (k === ultimo ? 1 : 0.42);
          x.strokeStyle = k === ultimo ? CREME : MEDIO;
          x.lineWidth = k === ultimo ? 1.8 : 1;
          x.stroke();
        });
        const c = caminhos[ultimo];
        let m = 0;
        x.globalAlpha = forca * 0.9; x.lineWidth = 1.2; x.strokeStyle = CREME;
        x.beginPath();
        for (let i = 0; i <= ate; i++) {
          if (c[i] > m) { x.lineTo(X(i), Y(m)); m = c[i]; }
          x.lineTo(X(i), Y(m));
        }
        x.stroke();
        x.globalAlpha = forca; x.fillStyle = CREME;
        x.beginPath(); x.arc(X(ate), Y(c[ate]), 4, 0, TAU); x.fill();
      };
    },

    // Função P de Weierstrass num reticulado: curvas de nível do módulo e da fase
    eliptica: function () {
      const L = 300;
      const tau = [0.32, 0.95];
      const modulo = new Float32Array(L * L), fase = new Float32Array(L * L);
      const polos = [];
      for (let m = -7; m <= 7; m++) for (let n = -7; n <= 7; n++) {
        if (m || n) {
          const a = m + n * tau[0], b = n * tau[1], d = a * a + b * b;
          polos.push([a, b, (a * a - b * b) / (d * d), -2 * a * b / (d * d)]);
        }
      }
      function reduzir(a, b) { // leva o ponto à célula em torno da origem
        const n = Math.round(b / tau[1]);
        a -= n * tau[0]; b -= n * tau[1];
        return [a - Math.round(a), b];
      }
      for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) {
        const z = reduzir((i / L - 0.5) * 2.3, (0.5 - j / L) * 2.3);
        let d = z[0] * z[0] + z[1] * z[1] + 1e-9;
        let re = (z[0] * z[0] - z[1] * z[1]) / (d * d), im = -2 * z[0] * z[1] / (d * d);
        for (const p of polos) {
          const a = z[0] - p[0], b = z[1] - p[1];
          d = a * a + b * b;
          re += (a * a - b * b) / (d * d) - p[2];
          im += -2 * a * b / (d * d) - p[3];
        }
        modulo[j * L + i] = Math.log(re * re + im * im + 1e-9) * 0.5;
        fase[j * L + i] = Math.atan2(im, re) / TAU;
      }
      const aux = document.createElement('canvas');
      aux.width = aux.height = L;
      const ax = aux.getContext('2d'), img = ax.createImageData(L, L), px = img.data;
      // largura da linha proporcional à inclinação local, para o traço ficar uniforme
      const gm = new Float32Array(L * L), gf = new Float32Array(L * L);
      const volta = function (d) { return Math.abs(d - Math.round(d)); };
      for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) {
        const k = j * L + i, e = i ? k - 1 : k + 1, c = j ? k - L : k + L;
        gm[k] = Math.hypot(modulo[k] - modulo[e], modulo[k] - modulo[c]) * 1.6 + 1e-4;
        gf[k] = Math.hypot(volta(fase[k] - fase[e]), volta(fase[k] - fase[c])) * 12 + 1e-4;
      }
      return function (x, w, h, t) {
        for (let k = 0; k < L * L; k++) {
          const a = volta(modulo[k] * 1.6 - t * 0.12) / gm[k], b = volta(fase[k] * 12 + t * 0.1) / gf[k];
          const la = a < 1.5 ? 1.5 - a : 0, lb = b < 1.5 ? 1.5 - b : 0;
          const alfa = Math.min(1, la * 0.95 + lb * 0.5);
          // claro perto dos polos, escuro perto dos zeros
          const g = Math.max(0, Math.min(1, (modulo[k] + 0.5) / 4));
          const q = k * 4;
          px[q] = 95 + 145 * g; px[q + 1] = 145 + 95 * g; px[q + 2] = 245;
          px[q + 3] = 255 * Math.max(alfa, 0.55 * g * g);
        }
        ax.putImageData(img, 0, 0);
        const s = Math.max(w, h);
        x.imageSmoothingQuality = 'high';
        x.drawImage(aux, (w - s) / 2, (h - s) / 2, s, s);
      };
    },

    // Poisson e Binomial Negativa com a mesma média; a dispersão varia no tempo
    contagem: function () {
      const MEDIA = 4, K = 15;
      const poisson = [Math.exp(-MEDIA)];
      for (let k = 1; k <= K; k++) poisson[k] = poisson[k - 1] * MEDIA / k;
      return function (x, w, h, t) {
        const s = 0.5 - 0.5 * Math.cos(t * 0.45 + 4.6);
        const r = Math.exp(Math.log(40) * (1 - s) + Math.log(0.9) * s); // var = m + m²/r
        const bn = [Math.pow(r / (r + MEDIA), r)];
        for (let k = 1; k <= K; k++) bn[k] = bn[k - 1] * (k - 1 + r) / k * (MEDIA / (r + MEDIA));
        const passo = w * 0.86 / (K + 1), base = h * 0.86, alt = h * 0.7 / 0.28;
        const X = function (k) { return w * 0.07 + (k + 0.5) * passo; };
        for (let k = 0; k <= K; k++) {
          const a = bn[k] * alt;
          x.fillStyle = MEDIO; x.globalAlpha = 0.55;
          x.fillRect(X(k) - passo * 0.36, base - a, passo * 0.72, a);
          x.globalAlpha = 1; x.fillStyle = CLARO;
          x.fillRect(X(k) - passo * 0.36, base - a, passo * 0.72, 1.5);
        }
        x.globalAlpha = 0.5; x.fillStyle = CLARO;
        x.fillRect(w * 0.07, base, w * 0.86, 1);
        x.globalAlpha = 1; x.strokeStyle = x.fillStyle = CREME; x.lineWidth = 1.5;
        x.beginPath();
        poisson.forEach(function (p, k) { x.lineTo(X(k), base - p * alt); });
        x.stroke();
        poisson.forEach(function (p, k) {
          x.beginPath(); x.arc(X(k), base - p * alt, 2.8, 0, TAU); x.fill();
        });
      };
    },

    // Nuvem de pontos no espaço, projetada num plano, com cada ponto ligado ao seu centro
    grupos: function () {
      const r = sorteio(7), centros = [[-0.95, 0.35, 0.5], [0.75, 0.75, -0.55], [0.15, -0.85, -0.3], [0.85, -0.25, 0.85]];
      const pontos = [];
      centros.forEach(function (c, g) {
        for (let i = 0; i < 34; i++) {
          pontos.push([g, c[0] + normal(r) * 0.23, c[1] + normal(r) * 0.23, c[2] + normal(r) * 0.23]);
        }
      });
      const cores = [CLARO, MEDIO, CREME, '#8fd0f0'];
      return function (x, w, h, t) {
        const a = 0.5 + t * 0.16, ca = Math.cos(a), sa = Math.sin(a), e = Math.min(w, h) * 0.32;
        const P = function (p) {
          const u = p[0] * ca + p[2] * sa, z = -p[0] * sa + p[2] * ca;
          return [w / 2 + u * e, h / 2 - (p[1] * 0.93 - z * 0.36) * e, z];
        };
        const C = centros.map(P);
        pontos.forEach(function (p) {
          const q = P([p[1], p[2], p[3]]), c = C[p[0]], perto = Math.max(0, Math.min(1, (q[2] + 1.4) / 2.8));
          x.strokeStyle = x.fillStyle = cores[p[0]];
          x.globalAlpha = 0.12 + 0.16 * perto; x.lineWidth = 1;
          x.beginPath(); x.moveTo(c[0], c[1]); x.lineTo(q[0], q[1]); x.stroke();
          x.globalAlpha = 0.45 + 0.55 * perto;
          x.beginPath(); x.arc(q[0], q[1], 1.6 + 1.7 * perto, 0, TAU); x.fill();
        });
        x.globalAlpha = 1;
      };
    }
  };

  const parado = function () { return document.documentElement.hasAttribute('data-pausado'); };

  document.querySelectorAll('canvas[data-desenho]').forEach(function (tela) {
    const x = tela.getContext('2d');
    const criar = DESENHOS[tela.dataset.desenho];
    let desenhar = null, tempo = 9, ultimo = 0, quadro = 0, visivel = false, dpr = 1;

    function passo(agora) {
      quadro = 0;
      if (!desenhar) desenhar = criar();
      if (ultimo && agora - ultimo < 30) { pedir(); return; } // cerca de 30 quadros por segundo
      if (!parado() && ultimo) tempo += Math.min(0.1, (agora - ultimo) / 1000);
      ultimo = agora;
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, tela.width, tela.height);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.globalAlpha = 1;
      x.lineJoin = 'round';
      desenhar(x, tela.width / dpr, tela.height / dpr, tempo);
      if (!parado()) pedir();
    }
    function pedir() {
      if (!quadro && visivel && !document.hidden) quadro = requestAnimationFrame(passo);
    }
    new ResizeObserver(function () {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      tela.width = Math.round(tela.clientWidth * dpr);
      tela.height = Math.round(tela.clientHeight * dpr);
      ultimo = 0; pedir();
    }).observe(tela);
    new IntersectionObserver(function (e) {
      visivel = e[e.length - 1].isIntersecting; ultimo = 0; pedir();
    }, { rootMargin: '80px' }).observe(tela);
    document.addEventListener('fundo:pausa', function () { ultimo = 0; pedir(); });
    document.addEventListener('visibilitychange', function () { ultimo = 0; pedir(); });
  });
})();
