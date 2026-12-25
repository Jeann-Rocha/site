/* ============================================================
   LEITOR DE PDF
   leitor.html?arquivo=notas/Álgebra.pdf&titulo=Álgebra#page=12
   Só abre arquivos .pdf deste site. As páginas são desenhadas pelo PDF.js
   (pasta pdfjs/); aqui ficam os controles, a busca, o painel e a tela cheia.
   ============================================================ */
const { t, titulo: tituloNoIdioma, ingles } = window.idioma;
const $ = (id) => document.getElementById(id);
const leitor = $('leitor'), rolagem = $('rolagem'), aviso = $('aviso');
const estreita = matchMedia('(max-width: 900px)');
const toque = matchMedia('(pointer: coarse)');

const parametros = new URLSearchParams(location.search);
const base = new URL('.', location.href);
const arquivo = encontrarArquivo(parametros.get('arquivo'));

function encontrarArquivo(caminho) {
  if (!caminho) return null;
  // % e # fazem parte do nome do arquivo, não do endereço
  const url = new URL(caminho.split('/').map(encodeURIComponent).join('/'), base);
  const valido = url.origin === base.origin && url.pathname.startsWith(base.pathname) &&
    /\.pdf$/i.test(url.pathname);
  return valido ? url : null;
}

function nomeDoArquivo(url) {
  return decodeURIComponent(url.pathname.split('/').pop())
    .replace(/\.pdf$/i, '').replace(/_{3}/g, ' — ').replace(/_+/g, ' ');
}

const memoria = {
  ler(chave) { try { return localStorage.getItem('leitor.' + chave); } catch (e) { return null; } },
  gravar(chave, valor) { try { localStorage.setItem('leitor.' + chave, valor); } catch (e) { /* sem armazenamento */ } }
};

// ---------- voltar ao site ----------
const voltar = $('voltar');
if (arquivo) {
  const pasta = arquivo.pathname.slice(base.pathname.length).split('/')[0];
  if (['notas', 'monitorias', 'projetos'].includes(pasta)) voltar.href = pasta + '.html';
}
voltar.addEventListener('click', (e) => {
  // quem veio de uma página do site volta ao ponto exato em que estava
  const daqui = document.referrer.startsWith(base.href) && !document.referrer.includes('leitor.html');
  if (!daqui || history.length < 2 || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  history.back();
});

function falhar(mensagem) {
  aviso.hidden = false;
  aviso.replaceChildren();
  const p = document.createElement('p');
  p.textContent = mensagem;
  aviso.append(p);
  if (arquivo) {
    const a = document.createElement('a');
    a.href = arquivo.href;
    a.textContent = t('Abrir no leitor do navegador');
    aviso.append(a);
  }
  leitor.querySelectorAll('button, input, select').forEach((el) => { el.disabled = true; });
}

if (arquivo) {
  const titulo = tituloNoIdioma(parametros.get('titulo') || nomeDoArquivo(arquivo));
  $('titulo').textContent = titulo;
  $('titulo').title = titulo;
  document.title = titulo + ' — Jeann Rocha';
  $('original').href = arquivo.href;
  iniciar(titulo).catch((erro) => {
    console.error(erro);
    falhar(t(erro && erro.status === 404 ? 'Este PDF não foi encontrado.' : 'Não foi possível abrir este PDF.'));
  });
} else {
  falhar(t('Nenhum PDF foi escolhido.'));
}

async function iniciar(titulo) {
  const pdfjs = await import('./pdfjs/pdf.min.mjs');
  const web = await import('./pdfjs/pdf_viewer.mjs'); // depende do anterior já carregado
  const recurso = (caminho) => new URL('pdfjs/' + caminho, base).href;
  pdfjs.GlobalWorkerOptions.workerSrc = recurso('pdf.worker.min.mjs');

  const eventos = new web.EventBus();
  const links = new web.PDFLinkService({
    eventBus: eventos,
    externalLinkTarget: web.LinkTarget.BLANK,
    ignoreDestinationZoom: true
  });
  const busca = new web.PDFFindController({ eventBus: eventos, linkService: links });
  const visor = new web.PDFViewer({
    container: rolagem,
    viewer: $('paginas'),
    eventBus: eventos,
    linkService: links,
    findController: busca,
    l10n: new web.GenericL10n(ingles ? 'en-US' : 'pt-BR'),
    annotationMode: pdfjs.AnnotationMode.ENABLE,
    removePageBorders: true
  });
  links.setViewer(visor);

  // ---------- abertura ----------
  const tarefa = pdfjs.getDocument({
    url: arquivo.href,
    standardFontDataUrl: recurso('standard_fonts/'),
    iccUrl: recurso('iccs/'),
    wasmUrl: recurso('wasm/')
  });
  tarefa.onProgress = ({ loaded, total }) => {
    const barra = aviso.querySelector('progress');
    if (barra && total) barra.value = Math.min(1, loaded / total);
  };
  const pdf = await tarefa.promise;
  const chavePagina = 'pagina.' + decodeURIComponent(arquivo.pathname.slice(base.pathname.length));

  eventos.on('pagesinit', () => {
    visor.currentScaleValue = 'auto';
    const pedida = Number((location.hash.match(/page=(\d+)/) || [])[1]);
    const guardada = Number(memoria.ler(chavePagina));
    const valida = (n) => n > 1 && n <= pdf.numPages;
    if (valida(pedida)) {
      visor.currentPageNumber = pedida;
    } else if (valida(guardada)) {
      visor.currentPageNumber = guardada;
      oferecer(t('Continuando da página {n}. Ir ao início', { n: guardada }), () => { visor.currentPageNumber = 1; });
    }
  });
  eventos.on('pagerendered', () => {
    aviso.hidden = true;
    if (window.fundo) window.fundo.descansar();
  }, { once: true });

  $('total').textContent = pdf.numPages;
  visor.setDocument(pdf);
  links.setDocument(pdf);
  rolagem.focus({ preventScroll: true });

  // ---------- páginas ----------
  const campo = $('pagina');
  let gravacao = 0;

  function atualizarPagina() {
    const n = visor.currentPageNumber;
    if (document.activeElement !== campo) campo.value = n;
    botoes('anterior').forEach((b) => { b.disabled = n <= 1; });
    botoes('proxima').forEach((b) => { b.disabled = n >= pdf.numPages; });
    marcarNoPainel(n);
    clearTimeout(gravacao);
    gravacao = setTimeout(() => {
      memoria.gravar(chavePagina, n);
      history.replaceState(history.state, '', n > 1 ? '#page=' + n : location.pathname + location.search);
    }, 400);
  }
  eventos.on('pagechanging', atualizarPagina);

  function irParaCampo() {
    const n = parseInt(campo.value, 10);
    if (n) visor.currentPageNumber = Math.min(pdf.numPages, Math.max(1, n));
    campo.value = visor.currentPageNumber;
  }
  campo.addEventListener('focus', () => campo.select());
  campo.addEventListener('blur', irParaCampo);
  campo.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { irParaCampo(); rolagem.focus({ preventScroll: true }); }
  });

  window.addEventListener('hashchange', () => {
    const n = Number((location.hash.match(/page=(\d+)/) || [])[1]);
    if (n >= 1 && n <= pdf.numPages) visor.currentPageNumber = n;
  });

  // Depois de um salto (link do texto ou sumário), oferece a volta ao ponto de partida
  let local = null, esconder = 0;
  eventos.on('updateviewarea', ({ location: l }) => { local = l; });

  function oferecer(texto, acao) {
    const b = $('retorno');
    b.textContent = texto;
    b.hidden = false;
    b.onclick = () => { b.hidden = true; acao(); rolagem.focus({ preventScroll: true }); };
    clearTimeout(esconder);
    esconder = setTimeout(() => { b.hidden = true; }, 15000);
  }

  const irAoDestino = links.goToDestination.bind(links);
  links.goToDestination = async (destino) => {
    const origem = local;
    await irAoDestino(destino);
    if (!origem || visor.currentPageNumber === origem.pageNumber) return;
    oferecer(t('Voltar à página {n}', { n: origem.pageNumber }), () => visor.scrollPageIntoView({
      pageNumber: origem.pageNumber,
      destArray: [null, { name: 'XYZ' }, origem.left, origem.top, null],
      ignoreDestinationZoom: true
    }));
  };

  // ---------- zoom ----------
  const MENOR = 0.25, MAIOR = 6;
  const zoom = $('zoom');

  eventos.on('scalechanging', ({ scale, presetValue }) => {
    const texto = Math.round(scale * 100) + '%';
    $('zoom-texto').textContent = texto;
    zoom.options[0].textContent = texto;
    const valor = presetValue || String(scale);
    zoom.value = [...zoom.options].some((o) => o.value === valor) ? valor : 'atual';
  });
  zoom.addEventListener('change', () => {
    visor.currentScaleValue = zoom.value;
    rolagem.focus({ preventScroll: true });
  });

  function ampliar(passos) {
    const s = visor.currentScale;
    if (passos > 0 ? s < MAIOR : s > MENOR) visor.updateScale({ steps: passos, drawingDelay: 300 });
  }

  // O PDF.js arredonda a escala; o que sobra passa para o gesto seguinte
  let sobra = 1;
  function ampliarEm(fator, x, y) {
    const atual = visor.currentScale;
    const alvo = Math.min(MAIOR, Math.max(MENOR, atual * fator * sobra));
    const nova = Math.round(alvo * 100) / 100;
    sobra = alvo / nova;
    if (nova !== atual) visor.updateScale({ scaleFactor: nova / atual, drawingDelay: 300, origin: [x, y] });
  }

  rolagem.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const pixels = e.deltaMode === 0 ? e.deltaY : e.deltaY * 30;
    ampliarEm(Math.exp(-Math.max(-60, Math.min(60, pixels)) / 200), e.clientX, e.clientY);
  }, { passive: false });

  let distancia = 0;
  const medirPinca = ([a, b]) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  rolagem.addEventListener('touchstart', (e) => {
    distancia = e.touches.length === 2 ? medirPinca(e.touches) : 0;
    sobra = 1;
  }, { passive: true });
  rolagem.addEventListener('touchmove', (e) => {
    if (e.touches.length !== 2 || !distancia) return;
    e.preventDefault();
    const nova = medirPinca(e.touches);
    const [a, b] = e.touches;
    ampliarEm(nova / distancia, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
    distancia = nova;
  }, { passive: false });

  // Ajustes automáticos acompanham o tamanho da janela e do painel
  let larguraAnterior = 0, alturaAnterior = 0;
  new ResizeObserver(() => {
    const { clientWidth: l, clientHeight: a } = rolagem;
    if (l === larguraAnterior && a === alturaAnterior) return;
    larguraAnterior = l; alturaAnterior = a;
    if (!visor.pagesCount) return;
    if (['auto', 'page-width', 'page-fit'].includes(visor.currentScaleValue)) {
      visor.currentScaleValue = visor.currentScaleValue;
    }
    visor.update();
  }).observe(rolagem);

  // ---------- busca ----------
  const caixaBusca = $('busca'), textoBusca = $('busca-texto'), conta = $('busca-conta');

  function procurar(tipo, anterior) {
    eventos.dispatch('find', {
      source: caixaBusca, type: tipo, query: textoBusca.value,
      caseSensitive: false, entireWord: false, matchDiacritics: false,
      highlightAll: true, findPrevious: Boolean(anterior)
    });
  }
  function contar({ current, total }) {
    if (!textoBusca.value) conta.textContent = '';
    else if (total) conta.textContent = t('{a} de {b}', { a: current || 1, b: total });
  }
  eventos.on('updatefindmatchescount', ({ matchesCount }) => contar(matchesCount));
  eventos.on('updatefindcontrolstate', ({ state, matchesCount }) => {
    if (state === web.FindState.PENDING) conta.textContent = t('Buscando…');
    else if (state === web.FindState.NOT_FOUND) conta.textContent = textoBusca.value ? t('Nada') : '';
    else contar(matchesCount);
  });
  textoBusca.addEventListener('input', () => procurar(''));
  caixaBusca.addEventListener('submit', (e) => { e.preventDefault(); procurar('again'); });
  textoBusca.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.shiftKey) { e.preventDefault(); procurar('again', true); }
  });

  function abrirBusca(aberta) {
    caixaBusca.hidden = !aberta;
    botoes('buscar').forEach((b) => b.setAttribute('aria-expanded', aberta));
    if (aberta) {
      abrirMenu(false);
      if (estreita.matches) abrirPainel(false);
      textoBusca.focus();
      textoBusca.select();
      if (textoBusca.value) procurar('');
    } else {
      eventos.dispatch('findbarclose', { source: caixaBusca });
      rolagem.focus({ preventScroll: true });
    }
  }

  // ---------- painel: miniaturas e sumário ----------
  const painel = $('painel'), listaPaginas = $('lista-paginas'), listaSumario = $('lista-sumario');
  const miniaturas = [], secoes = [];
  let fila = Promise.resolve();

  async function desenharMiniatura(item, n) {
    const pagina = await pdf.getPage(n);
    const largura = 120 * Math.min(devicePixelRatio || 1, 2);
    const vista = pagina.getViewport({ scale: largura / pagina.getViewport({ scale: 1 }).width });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(vista.width);
    canvas.height = Math.round(vista.height);
    await pagina.render({ canvas, viewport: vista }).promise;
    const folha = document.createElement('span');
    folha.className = 'miniatura-folha' + (ilustrada(canvas) ? ' ilustrada' : '');
    folha.append(canvas);
    item.firstElementChild.replaceWith(folha);
  }

  async function criarMiniaturas() {
    const { width, height } = (await pdf.getPage(1)).getViewport({ scale: 1 });
    const visiveis = new Set();
    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) { visiveis.delete(target); return; }
        visiveis.add(target);
        fila = fila.then(async () => {
          // numa rolagem rápida, pula as que já saíram da tela
          if (!visiveis.has(target) || target.dataset.pronta) return;
          target.dataset.pronta = '1';
          observador.unobserve(target);
          await desenharMiniatura(target, Number(target.dataset.pagina));
        }).catch((erro) => console.warn('Miniatura:', erro));
      });
    }, { root: listaPaginas, rootMargin: '200px 0px' });

    for (let n = 1; n <= pdf.numPages; n++) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'miniatura';
      item.dataset.pagina = n;
      item.setAttribute('aria-label', t('Página {n}', { n }));
      const vazia = document.createElement('span');
      vazia.className = 'miniatura-vazia';
      vazia.style.aspectRatio = width + ' / ' + height;
      item.append(vazia, String(n));
      item.addEventListener('click', () => { visor.currentPageNumber = n; aposEscolher(); });
      miniaturas.push(item);
    }
    listaPaginas.append(...miniaturas);
    miniaturas.forEach((item) => observador.observe(item));
  }

  async function paginaDoDestino(destino) {
    try {
      const d = typeof destino === 'string' ? await pdf.getDestination(destino) : destino;
      if (!d) return null;
      return typeof d[0] === 'number' ? d[0] + 1 : (await pdf.getPageIndex(d[0])) + 1;
    } catch (e) { return null; }
  }

  function montarSumario(itens) {
    const ul = document.createElement('ul');
    itens.forEach((item) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      const nome = document.createElement('span'), numero = document.createElement('span');
      nome.textContent = item.title;
      b.append(nome, numero);
      b.addEventListener('click', () => { if (item.dest) { links.goToDestination(item.dest); aposEscolher(); } });
      li.append(b);
      const secao = { botao: b, pagina: null };
      secoes.push(secao);
      paginaDoDestino(item.dest).then((n) => {
        secao.pagina = n;
        numero.textContent = n || '';
        marcarNoPainel(visor.currentPageNumber);
      });
      if (item.items.length) li.append(montarSumario(item.items));
      ul.append(li);
    });
    return ul;
  }

  let montado = false;
  async function montarPainel() {
    if (montado) return;
    montado = true;
    const sumario = await pdf.getOutline();
    if (sumario && sumario.length) {
      listaSumario.append(montarSumario(sumario));
      $('aba-sumario').hidden = false;
      escolherAba('sumario');
    }
    await criarMiniaturas();
    marcarNoPainel(visor.currentPageNumber);
  }

  function escolherAba(nome) {
    painel.querySelectorAll('[role=tab]').forEach((aba) => {
      const ativa = aba.dataset.aba === nome;
      aba.setAttribute('aria-selected', ativa);
      aba.tabIndex = ativa ? 0 : -1;
      $('lista-' + aba.dataset.aba).hidden = !ativa;
    });
    marcarNoPainel(visor.currentPageNumber);
  }
  painel.querySelectorAll('[role=tab]').forEach((aba) => {
    aba.addEventListener('click', () => escolherAba(aba.dataset.aba));
    aba.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const outra = [...painel.querySelectorAll('[role=tab]:not([hidden])')].find((a) => a !== aba);
      if (outra) { escolherAba(outra.dataset.aba); outra.focus(); }
    });
  });

  function marcarNoPainel(n) {
    if (painel.hidden) return;
    let secao = null;
    secoes.forEach((s) => { if (s.pagina && s.pagina <= n) secao = s; });
    [[miniaturas[n - 1], listaPaginas], [secao && secao.botao, listaSumario]].forEach(([item, lista]) => {
      const antigo = lista.querySelector('[aria-current]');
      if (antigo === item) return;
      if (antigo) antigo.removeAttribute('aria-current');
      if (!item) return;
      item.setAttribute('aria-current', 'true');
      if (!lista.hidden) mostrarNaLista(item, lista);
    });
  }
  // só rola a lista do painel, nunca o documento
  function mostrarNaLista(item, lista) {
    const a = item.getBoundingClientRect(), b = lista.getBoundingClientRect();
    if (a.top < b.top || a.bottom > b.bottom) lista.scrollTop += a.top - b.top - (b.height - a.height) / 2;
  }

  function abrirPainel(aberto) {
    painel.hidden = !aberto;
    botoes('painel').forEach((b) => b.setAttribute('aria-expanded', aberto));
    if (aberto) montarPainel().catch((erro) => console.warn('Painel:', erro));
    if (aberto) marcarNoPainel(visor.currentPageNumber);
  }
  function aposEscolher() { if (estreita.matches) abrirPainel(false); }

  // ---------- menu ----------
  const menu = $('menu');
  function abrirMenu(aberto) {
    menu.hidden = !aberto;
    botoes('menu').forEach((b) => b.setAttribute('aria-expanded', aberto));
  }
  document.addEventListener('pointerdown', (e) => {
    if (!menu.hidden && !e.target.closest('#menu, [data-acao=menu]')) abrirMenu(false);
  });
  menu.addEventListener('click', () => abrirMenu(false));

  // ---------- papel azul ----------
  // Página escura no original é capa ou foto: não deve virar negativo
  const amostra = document.createElement('canvas');
  amostra.width = amostra.height = 16;
  const pincel = amostra.getContext('2d', { willReadFrequently: true });
  function ilustrada(canvas) {
    pincel.drawImage(canvas, 0, 0, 16, 16);
    const d = pincel.getImageData(0, 0, 16, 16).data;
    let soma = 0;
    for (let i = 0; i < d.length; i += 4) soma += 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
    return soma / 256 < 140;
  }
  eventos.on('pagerendered', ({ source }) => {
    const canvas = source.div.querySelector('.canvasWrapper canvas');
    if (canvas) source.div.classList.toggle('ilustrada', ilustrada(canvas));
  });

  function pintarDeAzul(azul) {
    leitor.classList.toggle('azul', azul);
    botoes('azul').forEach((b) => b.setAttribute('aria-pressed', azul));
  }
  pintarDeAzul(memoria.ler('azul') === '1');

  // ---------- baixar e imprimir ----------
  function baixar() {
    const a = document.createElement('a');
    a.href = arquivo.href;
    a.download = titulo.replace(/[\\/:*?"<>|]/g, '-') + '.pdf';
    a.click();
  }

  let quadro = null;
  async function imprimir() {
    // no celular quem imprime é o leitor do próprio aparelho
    if (toque.matches) { window.open(arquivo.href, '_blank', 'noopener'); return; }
    if (quadro) { quadro.contentWindow.print(); return; }
    const dados = await pdf.getData();
    const novo = document.createElement('iframe');
    novo.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0';
    novo.src = URL.createObjectURL(new Blob([dados], { type: 'application/pdf' }));
    novo.onload = () => {
      try {
        novo.contentWindow.focus();
        novo.contentWindow.print();
        quadro = novo;
      } catch (e) { // navegador que não deixa imprimir de dentro da página
        novo.remove();
        window.open(arquivo.href, '_blank', 'noopener');
      }
    };
    document.body.append(novo);
  }

  // ---------- tela cheia ----------
  let zoomAntes = 'auto', descanso = 0;
  const cheia = () => leitor.classList.contains('cheia');

  function mostrarBarras() {
    leitor.classList.remove('sem-barras');
    clearTimeout(descanso);
    if (!cheia()) return;
    descanso = setTimeout(() => {
      const emUso = !menu.hidden || !caixaBusca.hidden || !painel.hidden ||
        leitor.querySelector('.leitor-barra :focus-visible, .leitor-controles :focus-visible') ||
        // no toque, o último botão tocado continua em :hover
        (!toque.matches && leitor.querySelector('.leitor-barra:hover, .leitor-controles:hover'));
      if (emUso) mostrarBarras();
      else leitor.classList.add('sem-barras');
    }, 2500);
  }

  function aplicarTelaCheia(ativa) {
    if (ativa === cheia()) return;
    leitor.classList.toggle('cheia', ativa);
    botoes('cheia').forEach((b) => {
      const nome = t(ativa ? 'Sair da tela cheia' : 'Tela cheia');
      b.setAttribute('aria-label', nome);
      b.title = nome + ' (F)';
    });
    const pagina = visor.currentPageNumber;
    if (ativa) {
      zoomAntes = visor.currentScaleValue;
      if (!estreita.matches) visor.currentScaleValue = 'page-fit';
    } else if (!estreita.matches) {
      visor.currentScaleValue = zoomAntes;
    }
    visor.currentPageNumber = pagina;
    mostrarBarras();
    rolagem.focus({ preventScroll: true });
  }

  async function alternarTelaCheia() {
    if (cheia()) {
      if (document.fullscreenElement) await document.exitFullscreen();
      aplicarTelaCheia(false);
      return;
    }
    // no iPhone não há tela cheia para páginas: aí só escondemos as barras
    const raiz = document.documentElement;
    if (raiz.requestFullscreen) await raiz.requestFullscreen().catch(() => {});
    aplicarTelaCheia(true);
  }
  document.addEventListener('fullscreenchange', () => aplicarTelaCheia(Boolean(document.fullscreenElement)));
  leitor.addEventListener('pointermove', (e) => { if (cheia() && e.pointerType === 'mouse') mostrarBarras(); });
  leitor.addEventListener('focusin', () => { if (cheia()) mostrarBarras(); });
  rolagem.addEventListener('click', (e) => {
    if (!cheia() || e.target.closest('a') || !toque.matches) return;
    if (leitor.classList.contains('sem-barras')) mostrarBarras();
    else { clearTimeout(descanso); leitor.classList.add('sem-barras'); }
  });

  // ---------- botões e teclado ----------
  function botoes(acao) { return leitor.querySelectorAll('[data-acao="' + acao + '"]'); }

  const ACOES = {
    painel: () => abrirPainel(painel.hidden),
    buscar: () => abrirBusca(caixaBusca.hidden),
    'busca-anterior': () => procurar('again', true),
    'busca-proxima': () => procurar('again'),
    'busca-fechar': () => abrirBusca(false),
    menu: () => abrirMenu(menu.hidden),
    anterior: () => visor.previousPage(),
    proxima: () => visor.nextPage(),
    menos: () => ampliar(-1),
    aumentar: () => ampliar(1),
    girar: () => { visor.pagesRotation = (visor.pagesRotation + 90) % 360; },
    duas: () => {
      const duas = visor.spreadMode === web.SpreadMode.NONE;
      visor.spreadMode = duas ? web.SpreadMode.ODD : web.SpreadMode.NONE;
      visor.currentScaleValue = duas ? 'page-fit' : 'auto';
      botoes('duas').forEach((b) => b.setAttribute('aria-pressed', duas));
    },
    azul: () => {
      const azul = !leitor.classList.contains('azul');
      pintarDeAzul(azul);
      memoria.gravar('azul', azul ? '1' : '0');
    },
    baixar: baixar,
    imprimir: () => imprimir().catch(() => window.open(arquivo.href, '_blank', 'noopener')),
    cheia: alternarTelaCheia
  };
  leitor.addEventListener('click', (e) => {
    const b = e.target.closest('[data-acao]');
    if (b) ACOES[b.dataset.acao]();
  });

  document.addEventListener('keydown', (e) => {
    const comando = e.ctrlKey || e.metaKey;
    const tecla = e.key.toLowerCase();
    const executar = (acao) => { e.preventDefault(); ACOES[acao](); };

    if (comando && !e.altKey) {
      if (tecla === 'f') { e.preventDefault(); abrirBusca(true); }
      else if (tecla === 'p') executar('imprimir');
      else if (tecla === 's') executar('baixar');
      else if (tecla === '+' || tecla === '=') executar('aumentar');
      else if (tecla === '-') executar('menos');
      else if (tecla === '0') { e.preventDefault(); visor.currentScaleValue = 'auto'; }
      return;
    }
    if (tecla === 'escape') {
      if (!menu.hidden) abrirMenu(false);
      else if (!caixaBusca.hidden) abrirBusca(false);
      else if (cheia()) alternarTelaCheia();
      return;
    }
    if (e.altKey || e.target.closest('input, select, [role=tab]')) return;
    const larga = rolagem.scrollWidth > rolagem.clientWidth + 1; // com zoom, as setas movem a página
    if (tecla === 'f') executar('cheia');
    else if (tecla === '+' || tecla === '=') executar('aumentar');
    else if (tecla === '-') executar('menos');
    else if (tecla === 'arrowright' && !larga) executar('proxima');
    else if (tecla === 'arrowleft' && !larga) executar('anterior');
    else if (tecla === 'home') { e.preventDefault(); visor.currentPageNumber = 1; }
    else if (tecla === 'end') { e.preventDefault(); visor.currentPageNumber = pdf.numPages; }
  });

  atualizarPagina();
}
