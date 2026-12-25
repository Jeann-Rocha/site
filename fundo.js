/* ============================================================
   FUNDO ANIMADO
   Cada página tem um objeto matemático, desenhado por curvas em WebGL.
   Ao trocar de página, o objeto anterior se deforma até virar o novo.

   No HTML:
     <body data-figura="hopf">     escolhe o objeto da página
     <... data-ancora>             elemento em torno do qual ele aparece
     <button data-pausar>          pausa e retoma a animação
   ============================================================ */
(function () {
  'use strict';

  // ordem = índice usado na função figura() do shader
  // raio: tamanho em relação à âncora; inclinacao: ângulo da câmera; giro: velocidade
  const FIGURAS = {
    hopf:      { id: 0, raio: 1.00, inclinacao: 0.62, giro: 0.05 },
    mobius:    { id: 1, raio: 1.00, inclinacao: 1.05, giro: 0.16 },
    catenoide: { id: 2, raio: 0.86, inclinacao: 1.20, giro: 0.14 },
    trevo:     { id: 3, raio: 1.00, inclinacao: 0.50, giro: 0.12 },
    klein:     { id: 4, raio: 1.00, inclinacao: 0.95, giro: 0.12 },
    esfera:    { id: 5, raio: 0.82, inclinacao: 1.15, giro: 0.10 },
    tangentes: { id: 6, raio: 0.86, inclinacao: 1.10, giro: 0.12 }
  };

  // figuras e câmera, em comum com retrato.js
  const GLSL = `
    precision highp float;
    uniform vec2 uTela, uCentro; // em pixels CSS
    uniform float uRaio, uTempo, uDe, uPara, uMistura, uInclina, uGiro;
    uniform vec2 uMouse;
    const float PI = 3.14159265359;
    const float TAU = 6.28318530718;

    // Fibras de Hopf em cinco toros encaixados, vistas por projeção estereográfica
    vec3 hopfEm(float u, float t, float tempo) {
      float k = u * 5.0;
      float eta = 0.24 + (0.17 + 0.02 * sin(tempo * 0.23)) * floor(k); // os toros respiram
      float phi = fract(k) * TAU + tempo * 0.10;
      float psi = t * TAU;
      vec2 z1 = cos(eta) * vec2(cos(psi + phi), sin(psi + phi));
      vec2 z2 = sin(eta) * vec2(cos(psi), sin(psi));
      // projeção a partir do polo: a figura fica simétrica em torno do centro
      vec3 p = vec3(z1, z2.x) / (1.0 - z2.y);
      return p / (1.0 + 0.16 * length(p)) * 0.60;
    }
    vec3 hopf(float u, float t) { return hopfEm(u, t, uTempo); }
    vec3 mobius(float u, float t, float par) {
      float w = u * 2.0 - 1.0, s = t * TAU;
      if (par > 0.5) { s = u * TAU; w = t * 2.0 - 1.0; }
      s += uTempo * 0.05;
      float r = 1.0 + 0.46 * w * cos(s * 0.5);
      return vec3(r * cos(s), r * sin(s), 0.46 * w * sin(s * 0.5)) * 0.74;
    }
    // Deformação isométrica entre o catenoide e o helicoide
    vec3 catenoide(float u, float t, float par) {
      float s = t, v = u;
      if (par > 0.5) { s = u; v = t; }
      s = (s * 2.0 - 1.0) * PI; v = (v * 2.0 - 1.0) * 1.35;
      float al = PI * 0.5 + 1.15 * sin(uTempo * 0.16);
      float ch = 0.5 * (exp(v) + exp(-v)), sh = 0.5 * (exp(v) - exp(-v));
      return vec3(
        cos(al) * sh * sin(s) + sin(al) * ch * cos(s),
       -cos(al) * sh * cos(s) + sin(al) * ch * sin(s),
        s * cos(al) + v * sin(al)) * 0.33;
    }
    // Tubo em torno do nó de trevo, montado no referencial de Frenet da curva
    vec3 trevo(float u, float t) {
      float s = t * TAU, b = u * TAU + 3.0 * s + uTempo * 0.25;
      vec3 c  = vec3(sin(s) + 2.0 * sin(2.0 * s), cos(s) - 2.0 * cos(2.0 * s), -sin(3.0 * s));
      vec3 d1 = vec3(cos(s) + 4.0 * cos(2.0 * s), -sin(s) + 4.0 * sin(2.0 * s), -3.0 * cos(3.0 * s));
      vec3 d2 = vec3(-sin(s) - 8.0 * sin(2.0 * s), -cos(s) + 8.0 * cos(2.0 * s), 9.0 * sin(3.0 * s));
      vec3 bn = normalize(cross(d1, d2)), n = cross(bn, normalize(d1));
      return (c + 0.46 * (cos(b) * n + sin(b) * bn)) * 0.29;
    }
    // Imersão "em oito" da garrafa de Klein
    vec3 klein(float u, float t, float par) {
      float s = t * TAU, v = u * TAU;
      if (par > 0.5) { s = u * TAU; v = t * TAU; }
      float h = s * 0.5 + uTempo * 0.08;
      float c = cos(h) * sin(v) - sin(h) * sin(2.0 * v);
      float z = sin(h) * sin(v) + cos(h) * sin(2.0 * v);
      float r = 2.1 + c;
      return vec3(r * cos(s), r * sin(s), z) * 0.30;
    }
    // Loxodromias: curvas que cortam todos os meridianos no mesmo ângulo
    vec3 esfera(float u, float t) {
      float y = (t * 2.0 - 1.0) * 3.6;
      float k = 1.0 + 0.5 * sin(uTempo * 0.13);
      float l = u * TAU + k * y;
      float c = 2.0 / (exp(y) + exp(-y));
      return vec3(c * cos(l), c * sin(l), c * 0.5 * (exp(y) - exp(-y)));
    }
    // Superfície formada pelas retas tangentes a uma hélice
    vec3 tangentes(float u, float t, float par) {
      float s = u, w = t;
      if (par > 0.5) { s = t; w = u; }
      s = (s * 2.0 - 1.0) * TAU * 0.75; w = (w * 2.0 - 1.0) * 1.15;
      float r = 0.42, h = 0.10 + 0.02 * sin(uTempo * 0.17);
      vec3 c = vec3(r * cos(s), r * sin(s), h * s);
      return c + w * 0.72 * normalize(vec3(-r * sin(s), r * cos(s), h));
    }
    vec3 figura(float f, float u, float t, float par) {
      if (f < 0.5) return hopf(u, t);
      if (f < 1.5) return mobius(u, t, par);
      if (f < 2.5) return catenoide(u, t, par);
      if (f < 3.5) return trevo(u, t);
      if (f < 4.5) return klein(u, t, par);
      if (f < 5.5) return esfera(u, t);
      return tangentes(u, t, par);
    }
    vec3 girar(vec3 p) {
      float cz = cos(uGiro + uMouse.x), sz = sin(uGiro + uMouse.x);
      p.xy = mat2(cz, sz, -sz, cz) * p.xy;
      float i = uInclina + uMouse.y, ci = cos(i), si = sin(i);
      return vec3(p.x, p.y * ci - p.z * si, p.y * si + p.z * ci);
    }
    vec2 tela(vec3 p) {
      return uCentro + uRaio * p.xy * (3.6 / (3.6 - p.z));
    }
  `;

  const VERTICE = GLSL + `
    attribute vec4 a;            // x: curva em [0,1], y: posição na curva, z: lado, w: paridade
    uniform float uTraco;
    varying float vLado, vLuz, vFundo, vMeia;
    vec3 ponto(float t) {
      // cada curva começa a se deformar num instante um pouco diferente
      float m = smoothstep(0.0, 1.0, clamp(uMistura * 1.5 - a.x * 0.5, 0.0, 1.0));
      vec3 p = figura(uPara, a.x, t, a.w);
      if (m < 1.0) p = mix(figura(uDe, a.x, t, a.w), p, m);
      return girar(p);
    }
    void main() {
      vec3 p = ponto(a.y);
      vec2 s = tela(p);
      vec2 d = tela(ponto(a.y + 0.003)) - s;
      d /= max(length(d), 1e-4);
      vFundo = smoothstep(-0.95, 0.95, p.z);
      vMeia = uTraco * mix(0.35, 0.95, vFundo);
      vLado = a.z * (vMeia + 1.0);
      s += vec2(-d.y, d.x) * vLado;
      // pulso de luz que percorre cada curva
      float q = fract(a.y - uTempo * 0.045 - fract(sin(floor(a.x * 997.0) * 12.9898) * 43758.5453));
      vLuz = pow(q, 14.0);
      gl_Position = vec4(s.x / uTela.x * 2.0 - 1.0, 1.0 - s.y / uTela.y * 2.0, 0.0, 1.0);
    }`;

  const FRAGMENTO = `
    precision mediump float;
    varying float vLado, vLuz, vFundo, vMeia;
    uniform float uForca;
    void main() {
      float borda = 1.0 - smoothstep(vMeia - 0.5, vMeia + 0.6, abs(vLado));
      vec3 cor = mix(vec3(0.20, 0.42, 0.93), vec3(0.66, 0.82, 1.0), vFundo);
      cor = mix(cor, vec3(1.0, 0.98, 0.93), vLuz);
      float alfa = borda * uForca * (mix(0.16, 0.62, vFundo) + 0.5 * vLuz);
      gl_FragColor = vec4(cor * alfa, alfa);
    }`;

  // ---------- estado guardado entre páginas ----------
  function ler(chave) {
    try { return sessionStorage.getItem('fundo.' + chave); } catch (e) { return null; }
  }
  function gravar(chave, valor) {
    try { sessionStorage.setItem('fundo.' + chave, valor); } catch (e) { /* sem armazenamento */ }
  }

  const nome = FIGURAS[document.body.dataset.figura] ? document.body.dataset.figura : 'hopf';
  const atual = FIGURAS[nome];
  const anterior = FIGURAS[ler('figura')] || atual;
  const ancora = document.querySelector('[data-ancora]');
  const botao = document.querySelector('[data-pausar]');
  const menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');

  const tela = document.createElement('canvas');
  tela.className = 'fundo';
  tela.setAttribute('aria-hidden', 'true');
  const gl = tela.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return; // sem WebGL fica o azul do CSS

  const COMUNS = ['uTela', 'uCentro', 'uRaio', 'uTempo', 'uDe', 'uPara', 'uMistura', 'uInclina', 'uGiro', 'uMouse'];

  function criarPrograma(vertice, fragmento, nomes) {
    const prog = gl.createProgram();
    [[gl.VERTEX_SHADER, vertice], [gl.FRAGMENT_SHADER, fragmento]].forEach(function (par) {
      const s = gl.createShader(par[0]);
      gl.shaderSource(s, par[1]);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    });
    gl.bindAttribLocation(prog, 0, 'a');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    const uni = {};
    COMUNS.concat(nomes).forEach(function (n) { uni[n] = gl.getUniformLocation(prog, n); });
    return { prog: prog, uni: uni };
  }

  const estreita = Math.min(window.innerWidth, window.innerHeight) < 700;
  const CURVAS = estreita ? 60 : 90;
  const PASSOS = estreita ? 130 : 180;
  let linhas, vertices, elementos, indices;
  const camadas = []; // desenhos extras sobre a figura (retrato.js)

  function preparar() {
    linhas = criarPrograma(VERTICE, FRAGMENTO, ['uTraco', 'uForca']);

    const v = [], ix = [];
    for (let i = 0; i < CURVAS; i++) {
      for (let j = 0; j <= PASSOS; j++) {
        const n = v.length / 4;
        v.push(i / CURVAS, j / PASSOS, -1, i % 2, i / CURVAS, j / PASSOS, 1, i % 2);
        if (j < PASSOS) ix.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
      }
    }
    indices = ix.length;
    vertices = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    elementos = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elementos);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  try { preparar(); } catch (e) { console.warn('Fundo animado indisponível:', e); return; }
  document.body.prepend(tela);

  // ---------- animação ----------
  const preferencia = ler('pausado');
  let pausado = preferencia === null ? menosMovimento.matches : preferencia === '1';
  let tempo = parseFloat(ler('tempo')) || 14;
  let giro = parseFloat(ler('giro')) || 0;
  let mistura = pausado || anterior === atual ? 1 : 0;
  let ultimo = 0, quadro = 0;
  let descansando = false; // no leitor de PDF, a figura para depois de se formar
  let largura = 0, altura = 0;
  const mouse = { x: 0, y: 0, ax: 0, ay: 0 };

  const entre = function (a, b, m) { return a + (b - a) * m; };
  const suave = function (x) { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

  function medir() {
    // clientWidth/Height do canvas: no celular não mudam quando a barra do navegador some
    largura = tela.clientWidth;
    altura = tela.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    tela.width = Math.round(largura * dpr);
    tela.height = Math.round(altura * dpr);
    gl.viewport(0, 0, tela.width, tela.height);
  }

  function desenhar() {
    const m = suave(mistura);
    let cx = largura * 0.75, cy = altura * 0.45, raio = Math.min(largura, altura) * 0.45;
    const rolagem = suave(window.scrollY / (altura * 0.8));
    if (ancora) {
      const r = ancora.getBoundingClientRect();
      const escala = parseFloat(getComputedStyle(ancora).getPropertyValue('--figura-escala')) || 1;
      const estilo = getComputedStyle(ancora);
      const alturaCentro = parseFloat(estilo.getPropertyValue('--figura-altura')) || 0.5;
      const ax = r.left + r.width / 2, ay = r.top + r.height * alturaCentro, ar = r.width / 2 * escala;
      // ao rolar, a figura sai da âncora e fica discreta atrás do conteúdo
      const s = pausado ? 0 : rolagem;
      cx = entre(ax, largura * (largura > 900 ? 0.8 : 0.5), s);
      cy = entre(ay, altura * 0.52, s);
      raio = entre(ar, Math.max(largura, altura) * 0.36, s);
    }
    // aplica posição, câmera e tempo da figura a um programa
    function usar(p) {
      const uni = p.uni;
      gl.useProgram(p.prog);
      gl.uniform2f(uni.uTela, largura, altura);
      gl.uniform2f(uni.uCentro, cx, cy);
      gl.uniform1f(uni.uRaio, raio * entre(anterior.raio, atual.raio, m));
      gl.uniform1f(uni.uTempo, tempo);
      gl.uniform1f(uni.uDe, anterior.id);
      gl.uniform1f(uni.uPara, atual.id);
      gl.uniform1f(uni.uMistura, mistura);
      gl.uniform1f(uni.uInclina, entre(anterior.inclinacao, atual.inclinacao, m));
      gl.uniform1f(uni.uGiro, giro);
      gl.uniform2f(uni.uMouse, mouse.x, mouse.y);
    }
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    usar(linhas);
    gl.uniform1f(linhas.uni.uTraco, largura > 900 ? 0.8 : 0.6);
    gl.uniform1f(linhas.uni.uForca, entre(1, 0.6, rolagem));
    gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elementos);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.drawElements(gl.TRIANGLES, indices, gl.UNSIGNED_SHORT, 0);
    camadas.forEach(function (c) { c.desenhar(usar, tela.width / largura, pausado); });
  }

  function passo(agora) {
    quadro = 0;
    const dt = ultimo ? Math.min(0.05, (agora - ultimo) / 1000) : 0;
    ultimo = agora;
    if (!pausado) {
      tempo += dt;
      giro += dt * atual.giro;
      mistura = Math.min(1, mistura + dt / 2.4);
      mouse.x += (mouse.ax - mouse.x) * Math.min(1, dt * 3);
      mouse.y += (mouse.ay - mouse.y) * Math.min(1, dt * 3);
    }
    desenhar();
    if (!pausado && !(descansando && mistura === 1)) pedir();
  }
  function pedir() {
    if (!quadro && !document.hidden) quadro = requestAnimationFrame(passo);
  }

  function atualizarBotao() {
    // as outras animações da página (projetos.js) seguem este estado
    document.documentElement.toggleAttribute('data-pausado', pausado);
    document.dispatchEvent(new Event('fundo:pausa'));
    if (!botao) return;
    botao.hidden = false;
    botao.textContent = window.idioma.t(pausado ? 'Retomar animação' : 'Pausar animação');
  }
  if (botao) {
    botao.addEventListener('click', function () {
      pausado = !pausado;
      if (pausado) mistura = 1;
      gravar('pausado', pausado ? '1' : '0');
      ultimo = 0;
      atualizarBotao();
      pedir();
    });
  }

  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    mouse.ax = (e.clientX / largura - 0.5) * 0.5;
    mouse.ay = (e.clientY / altura - 0.5) * 0.35;
  }, { passive: true });
  window.addEventListener('scroll', pedir, { passive: true });
  new ResizeObserver(function () { medir(); pedir(); }).observe(tela);
  document.addEventListener('visibilitychange', function () { ultimo = 0; pedir(); });
  window.addEventListener('pageshow', function () { gravar('figura', nome); ultimo = 0; pedir(); });
  window.addEventListener('pagehide', function () {
    gravar('figura', nome);
    gravar('tempo', tempo.toFixed(3));
    gravar('giro', giro.toFixed(4));
  });
  tela.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
  tela.addEventListener('webglcontextrestored', function () {
    preparar();
    camadas.forEach(function (c) { c.preparar(); });
    medir(); pedir();
  });

  window.fundo = {
    gl: gl, GLSL: GLSL, criarPrograma: criarPrograma,
    adicionar: function (c) { c.preparar(); camadas.push(c); pedir(); },
    descansar: function () { descansando = true; }
  };

  medir();
  atualizarBotao();
  pedir();
})();
