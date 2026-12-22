/* ============================================================
   RETRATO EM LINHAS
   Redesenha a foto como uma gravura: linhas quase horizontais cuja
   espessura acompanha a luz do rosto e que ondulam devagar.
   retrato.jpg guarda três mapas: luz (R), recorte (G) e relevo (B).
   Sem WebGL, a página mostra a foto comum.
   ============================================================ */
(function () {
  'use strict';
  const caixa = document.querySelector('[data-retrato]');
  if (!caixa) return;

  const tela = document.createElement('canvas');
  const gl = tela.getContext('webgl', { alpha: true, antialias: false });
  if (!gl) return;
  gl.getExtension('OES_standard_derivatives');

  const VERTICE = `
    attribute vec2 p;
    varying vec2 v;
    void main() { v = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }`;

  const FRAGMENTO = `
    #extension GL_OES_standard_derivatives : enable
    precision highp float;
    varying vec2 v;
    uniform sampler2D uMapa;
    uniform float uTempo, uLinhas, uSurge;
    uniform vec2 uMouse;
    void main() {
      // o relevo desloca a imagem conforme o mouse e dá volume
      float r0 = texture2D(uMapa, v).b;
      vec2 q = v - uMouse * (r0 - 0.5) * 0.045;
      vec3 m = texture2D(uMapa, q).rgb;
      float luz = m.r, recorte = smoothstep(0.35, 0.65, m.g), relevo = m.b;

      // some nas bordas para não haver corte reto nos ombros
      float borda = smoothstep(0.0, 0.20, v.x) * smoothstep(0.92, 0.74, v.x) * smoothstep(1.0, 0.74, v.y);

      // linhas curvadas pelo relevo, com uma onda lenta
      float onda = 0.0035 * sin(v.x * 9.0 + uTempo * 0.7) + 0.0025 * sin(v.x * 17.0 - uTempo * 0.45 + v.y * 6.0);
      float c = (v.y + 0.085 * relevo + onda + 0.05 * (v.x - 0.5) * (v.x - 0.5)) * uLinhas - uTempo * 0.12;
      float d = abs(fract(c) - 0.5) * 2.0;           // 0 no centro da linha
      float t = pow(luz, 1.1);
      float meia = mix(0.10, 0.84, t);
      float aa = fwidth(c) * 2.0;
      float linha = 1.0 - smoothstep(meia - aa, meia + aa, d);

      // brilho que atravessa o retrato
      float faixa = v.x * 0.8 + v.y * 0.6 - fract(uTempo * 0.05) * 3.0 + 0.6;
      float brilho = exp(-faixa * faixa * 40.0);

      vec3 cor = mix(vec3(0.27, 0.49, 0.95), vec3(0.86, 0.93, 1.0), smoothstep(0.12, 0.8, t));
      cor = mix(cor, vec3(1.0, 0.98, 0.92), 0.55 * brilho);
      float surge = smoothstep(0.0, 0.25, uSurge * 1.25 - v.y);
      float a = linha * recorte * borda * surge * (0.55 + 0.45 * t + 0.25 * brilho);
      // fundo escuro atrás do rosto, para a figura passar por trás
      float base = recorte * borda * surge * 0.93;
      // e com um tom contínuo da foto, que preserva olhos e boca entre as linhas
      vec3 fundo = mix(vec3(0.020, 0.080, 0.250), vec3(0.36, 0.56, 0.93), pow(luz, 1.6));
      a = min(a, 1.0);
      gl_FragColor = vec4(cor * a + fundo * base * (1.0 - a), a + base * (1.0 - a));
    }`;

  function compilar(tipo, fonte) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, fonte);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  const mapa = new Image();
  let uni, tempo = 6, surge = 0, ultimo = 0, quadro = 0, visivel = true;
  const mouse = { x: 0, y: 0, ax: 0, ay: 0 };
  const parado = function () { return document.documentElement.hasAttribute('data-pausado'); };

  function preparar() {
    const prog = gl.createProgram();
    gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VERTICE));
    gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, FRAGMENTO));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, mapa);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    uni = {};
    ['uTempo', 'uLinhas', 'uSurge', 'uMouse'].forEach(function (n) { uni[n] = gl.getUniformLocation(prog, n); });
  }

  function medir() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    tela.width = Math.round(tela.clientWidth * dpr);
    tela.height = Math.round(tela.clientHeight * dpr);
    gl.viewport(0, 0, tela.width, tela.height);
  }

  function passo(agora) {
    quadro = 0;
    const dt = ultimo ? Math.min(0.05, (agora - ultimo) / 1000) : 0;
    ultimo = agora;
    if (parado()) {
      surge = 1;
    } else {
      tempo += dt;
      surge = Math.min(1, surge + dt / 1.6);
      mouse.x += (mouse.ax - mouse.x) * Math.min(1, dt * 4);
      mouse.y += (mouse.ay - mouse.y) * Math.min(1, dt * 4);
    }
    gl.uniform1f(uni.uTempo, tempo);
    gl.uniform1f(uni.uSurge, surge);
    // uma linha a cada 3,4 px, dentro de um limite que preserva os traços do rosto
    gl.uniform1f(uni.uLinhas, Math.min(180, Math.max(110, tela.clientHeight / 3.4)));
    gl.uniform2f(uni.uMouse, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!parado()) pedir();
  }
  function pedir() {
    if (!quadro && visivel && !document.hidden) quadro = requestAnimationFrame(passo);
  }

  mapa.onload = function () {
    try { preparar(); } catch (e) { console.warn('Retrato em linhas indisponível:', e); return; }
    tela.setAttribute('role', 'img');
    tela.setAttribute('aria-label', caixa.querySelector('img').alt);
    caixa.appendChild(tela);
    caixa.classList.add('com-retrato');
    medir();
    new ResizeObserver(function () { medir(); pedir(); }).observe(tela);
    new IntersectionObserver(function (e) {
      visivel = e[e.length - 1].isIntersecting; ultimo = 0; pedir();
    }).observe(tela);
    document.addEventListener('visibilitychange', function () { ultimo = 0; pedir(); });
    document.addEventListener('fundo:pausa', function () { ultimo = 0; pedir(); });
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      const r = tela.getBoundingClientRect();
      mouse.ax = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / window.innerWidth * 2));
      mouse.ay = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / window.innerHeight * 2));
    }, { passive: true });
    tela.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
    tela.addEventListener('webglcontextrestored', function () { preparar(); medir(); pedir(); });
    pedir();
  };
  mapa.src = 'retrato.jpg';
})();
