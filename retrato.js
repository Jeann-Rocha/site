/* ============================================================
   RETRATO EM PONTOS
   Desenhado no mesmo canvas do fundo. No topo da página o retrato está
   inteiro. Ao descer, os pontos se soltam, da base para o cabelo, e
   passam a fazer parte das curvas da figura; ao subir, voltam ao lugar.
   retrato.jpg guarda três mapas: luz (R), recorte (G) e relevo (B).
   Sem WebGL, a página mostra a versão fixa em imagem.
   ============================================================ */
(function () {
  'use strict';
  const caixa = document.querySelector('[data-retrato]');
  const fundo = window.fundo;
  if (!caixa || !fundo) return;
  const gl = fundo.gl;
  if (!gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)) return;

  const SOLTURA = `
    uniform sampler2D uMapa;
    uniform vec4 uCaixa;          // posição e tamanho do retrato, em pixels CSS
    uniform float uDescida;       // 0 com o retrato inteiro, 1 com tudo na figura
    // bordas em que a foto termina: ali o retrato é sempre um pouco solto
    float beira(vec2 h) {
      float lados = max(smoothstep(0.15, 0.0, h.x), smoothstep(0.85, 1.0, h.x)) * smoothstep(0.55, 0.70, h.y);
      return clamp(lados + smoothstep(0.80, 1.0, h.y + 0.02 * sin(h.x * 14.0)), 0.0, 1.0);
    }
    // momento da descida em que cada altura se solta (a: atraso próprio do ponto)
    float solto(vec2 h, float a) {
      float inicio = (1.0 - h.y) * 0.50 + a * 0.22;
      return smoothstep(inicio, inicio + 0.28, uDescida);
    }
    uniform vec2 uGrade;          // colunas e linhas de pixels
    // média da área de um pixel do retrato, com mais contraste
    vec3 amostra(vec2 h) {
      vec2 d = 0.25 / uGrade;
      vec3 m = 0.25 * (texture2D(uMapa, h + d).rgb + texture2D(uMapa, h - d).rgb
        + texture2D(uMapa, h + vec2(d.x, -d.y)).rgb + texture2D(uMapa, h + vec2(-d.x, d.y)).rgb);
      m.r = mix(m.r, smoothstep(0.12, 1.08, m.r), 0.85);
      return m;
    }
    vec2 ondular(vec2 h, float s) {
      return s * uCaixa.z * vec2(
        0.030 * sin(h.y * 13.0 - uTempo * 1.1 + h.x * 5.0),
        0.022 * sin(h.x * 11.0 + uTempo * 0.9 - h.y * 4.0));
    }`;

  // corpo: tom contínuo e escuro, que esconde a figura atrás do rosto
  const CORPO_V = fundo.GLSL + SOLTURA + `
    attribute vec4 a;
    varying vec2 v;
    void main() {
      v = a.xy;
      vec2 s = uCaixa.xy + a.xy * uCaixa.zw;
      gl_Position = vec4(s.x / uTela.x * 2.0 - 1.0, 1.0 - s.y / uTela.y * 2.0, 0.0, 1.0);
    }`;
  const CORPO_F = fundo.GLSL + SOLTURA + `
    varying vec2 v;
    void main() {
      float s = beira(v);
      vec3 m = amostra((floor(v * uGrade) + 0.5) / uGrade);
      float a = step(0.5, m.g) * (1.0 - smoothstep(0.05, 0.85, s)) * 0.97;
      a *= 1.0 - smoothstep(0.0, 0.55, solto(v, 0.35));
      vec3 cor = mix(vec3(0.010, 0.050, 0.175), vec3(0.13, 0.27, 0.62), m.r);
      gl_FragColor = vec4(cor * a, a);
    }`;

  const PONTOS_V = fundo.GLSL + SOLTURA + `
    attribute vec4 a;             // xy: lugar no retrato, zw: sorteio
    uniform float uCelula, uDpr, uDiscreto;
    varying vec4 vCor;
    varying float vRaio, vRedondo;
    void main() {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 1.0;
      vCor = vec4(0.0); vRaio = 1.0; vRedondo = 1.0;
      vec2 h = a.xy;
      vec3 m = amostra(h);
      if (m.g < 0.5) return;

      float s = beira(h), luz = m.r;
      vec2 casa = uCaixa.xy + h * uCaixa.zw + ondular(h, s);
      float raio = uCelula * mix(0.20, 0.46, smoothstep(0.0, 0.7, luz));
      vec3 cor = mix(vec3(0.16, 0.34, 0.80), vec3(0.96, 0.98, 1.0), smoothstep(0.02, 0.98, luz));
      float alfa = mix(0.70, 1.0, luz) * (1.0 - 0.85 * smoothstep(0.55, 1.0, s) * step(a.z, 0.85));
      vec2 p = casa;

      // uma parte pequena das beiras já vive na figura, mesmo no topo da página
      float ida = max(solto(h, a.w), step(fract(a.z * 7.7), 0.22) * smoothstep(0.35, 0.9, s));
      if (ida > 0.0) {
        // cada ponto tem a sua fibra e procura nela o lado mais próximo de onde estava
        float u = fract(a.z * 57.31 + a.w * 13.7);
        vec2 r = h - vec2(0.5);
        float angulo = atan(r.y, r.x) - fract(u * 5.0) * TAU - uTempo * 0.10 - uGiro;
        float t = angulo / TAU + 0.16 * sin(uTempo * 0.13 + a.w * TAU) + 0.12 * (a.z - 0.5);
        vec3 g = girar(hopfEm(u, t, uTempo));
        vec2 alvo = tela(g);
        p = mix(casa, alvo, ida);
        p += vec2(-1.0, 1.0) * (alvo - casa).yx * 0.35 * sin(ida * PI) * (0.4 + a.z);   // caminho curvo
        float frente = smoothstep(-0.95, 0.95, g.z);
        raio = mix(raio, mix(0.7, 1.45, frente), ida);
        cor = mix(cor, mix(vec3(0.42, 0.62, 1.0), vec3(0.90, 0.95, 1.0), frente), ida);
        alfa = mix(alfa, mix(0.35, 0.95, frente) * mix(1.0, uDiscreto, smoothstep(0.4, 0.95, uDescida)), ida);
        // passa por trás da parte do retrato que ainda está inteira
        vec2 onde = (p - uCaixa.xy) / uCaixa.zw;
        if (onde.x > 0.0 && onde.x < 1.0 && onde.y > 0.0 && onde.y < 1.0) {
          float inteiro = smoothstep(0.3, 0.6, texture2D(uMapa, onde).g)
            * (1.0 - smoothstep(0.0, 0.4, max(solto(onde, 0.35), beira(onde))));
          alfa *= 1.0 - inteiro * smoothstep(0.02, 0.2, ida);
        }
      }
      vCor = vec4(cor, alfa);
      vRedondo = smoothstep(0.0, 0.35, ida);   // quadrado no retrato, redondo na figura
      vRaio = max(raio, 0.55) * uDpr;
      gl_PointSize = vRaio * 2.0 + 2.0;
      gl_Position = vec4(p.x / uTela.x * 2.0 - 1.0, 1.0 - p.y / uTela.y * 2.0, 0.0, 1.0);
    }`;
  const PONTOS_F = `
    precision highp float;
    varying vec4 vCor;
    varying float vRaio, vRedondo;
    void main() {
      vec2 c = abs(gl_PointCoord - 0.5) * (vRaio * 2.0 + 2.0);
      float d = mix(max(c.x, c.y), length(c), vRedondo);
      float a = vCor.a * (1.0 - smoothstep(vRaio - 0.6, vRaio + 0.6, d));
      gl_FragColor = vec4(vCor.rgb * a, a);
    }`;

  const mapa = new Image();
  const COLUNAS = window.innerWidth < 780 ? 92 : 116;
  let corpo, pontos, quadro, grade, textura, total;

  function preparar() {
    const nomes = ['uMapa', 'uCaixa', 'uCelula', 'uDpr', 'uDescida', 'uDiscreto', 'uGrade'];
    corpo = fundo.criarPrograma(CORPO_V, CORPO_F, nomes);
    pontos = fundo.criarPrograma(PONTOS_V, PONTOS_F, nomes);
    quadro = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadro);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0]), gl.STATIC_DRAW);

    // grade reta de pixels
    const linhas = Math.round(COLUNAS * mapa.height / mapa.width), v = [];
    for (let j = 0; j < linhas; j++) {
      for (let i = 0; i < COLUNAS; i++) {
        v.push((i + 0.5) / COLUNAS, (j + 0.5) / linhas, Math.random(), Math.random());
      }
    }
    total = v.length / 4;
    grade = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, grade);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);

    textura = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, textura);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, mapa);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  }

  let descida = -1, antes = 0;
  function desenhar(usar, dpr, parado) {
    const r = caixa.getBoundingClientRect();
    // parado, o retrato fica inteiro e rola junto com a página
    const alvo = parado ? 0 : Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.55)));
    // acompanha a rolagem com um leve atraso, para o movimento não dar trancos
    const agora = performance.now();
    descida = descida < 0 || parado ? alvo : descida + (alvo - descida) * Math.min(1, (agora - antes) / 140);
    antes = agora;
    [[corpo, quadro, gl.TRIANGLE_STRIP, 4], [pontos, grade, gl.POINTS, total]].forEach(function (d) {
      const uni = d[0].uni;
      usar(d[0]);
      gl.uniform4f(uni.uCaixa, r.left, r.top, r.width, r.height);
      gl.uniform1f(uni.uCelula, r.width / COLUNAS);
      gl.uniform1f(uni.uDpr, dpr);
      gl.uniform2f(uni.uGrade, COLUNAS, Math.round(COLUNAS * mapa.height / mapa.width));
      gl.uniform1f(uni.uDescida, descida);
      // em tela estreita os pontos ficam atrás do texto, então perdem mais força
      gl.uniform1f(uni.uDiscreto, window.innerWidth < 780 ? 0.2 : 0.6);
      gl.bindTexture(gl.TEXTURE_2D, textura);
      gl.bindBuffer(gl.ARRAY_BUFFER, d[1]);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      gl.drawArrays(d[2], 0, d[3]);
    });
  }

  mapa.onload = function () {
    try {
      fundo.adicionar({ preparar: preparar, desenhar: desenhar });
      caixa.classList.add('em-pontos'); // esconde a versão fixa
    } catch (e) { console.warn('Retrato em pontos indisponível:', e); }
  };
  mapa.src = 'retrato.jpg';
})();
