/* ============================================================
   PORTUGUÊS / INGLÊS
   O site é escrito em português, no HTML. Quando a pessoa escolhe inglês,
   este script troca cada texto pelo que está em TEXTOS, logo abaixo. O que
   não estiver na lista continua em português.

   Ao mudar um texto no HTML, mude também a chave dele aqui: ela é o texto
   em português exatamente como está na página, com as marcações de dentro
   (<a>, <strong>...). Quebras de linha e espaços a mais não contam.

   Fica no <head>, sem defer e antes dos outros scripts, que usam
   idioma.t('texto em português'). O botão do cabeçalho é criado aqui.
   Para mandar um link já em inglês, acrescente ?lang=en ao endereço.
   ============================================================ */
(function () {
  'use strict';

  const TEXTOS = {
    // ---------- menu, rodapé e fundo ----------
    'Principal': 'Main',
    'Início': 'Home',
    'Sobre': 'About',
    'Notas': 'Notes',
    'Monitorias': 'Teaching',
    'Projetos': 'Projects',
    'Tangentes': 'Tangents',
    'Contato': 'Contact',
    'Voltar ao topo': 'Back to top',
    'Pausar animação': 'Pause animation',
    'Retomar animação': 'Resume animation',
    'A figura ao fundo é a <strong>fibração de Hopf</strong>: a esfera tridimensional decomposta em círculos, cada um entrelaçado com todos os outros.':
      'The figure in the background is the <strong>Hopf fibration</strong>: the three-dimensional sphere decomposed into circles, each one linked with all the others.',
    'A figura ao fundo é uma esfera traçada por <strong>loxodromias</strong>: curvas que cortam todos os meridianos com o mesmo ângulo.':
      'The figure in the background is a sphere traced by <strong>loxodromes</strong>: curves that cross every meridian at the same angle.',
    'A figura ao fundo é uma <strong>faixa de Möbius</strong>: uma superfície com um lado só e uma única borda.':
      'The figure in the background is a <strong>Möbius strip</strong>: a surface with only one side and a single edge.',
    'A figura ao fundo é a deformação entre o <strong>catenoide</strong> e o <strong>helicoide</strong>: duas superfícies mínimas que se transformam uma na outra sem esticar.':
      'The figure in the background is the deformation between the <strong>catenoid</strong> and the <strong>helicoid</strong>: two minimal surfaces that turn into each other without stretching.',
    'A figura ao fundo é um <strong>nó de trevo</strong>: o nó mais simples que não se desfaz sem cortar o fio.':
      'The figure in the background is a <strong>trefoil knot</strong>: the simplest knot that cannot be undone without cutting the string.',
    'A figura ao fundo é uma <strong>garrafa de Klein</strong>: uma superfície fechada que não separa dentro e fora.':
      'The figure in the background is a <strong>Klein bottle</strong>: a closed surface that does not separate inside from outside.',
    'A figura ao fundo é a <strong>superfície das tangentes</strong> de uma hélice: formada só por retas, ela pode ser desenrolada num plano sem esticar.':
      'The figure in the background is the <strong>tangent surface</strong> of a helix: made only of straight lines, it can be unrolled onto a plane without stretching.',

    // ---------- início ----------
    'Jeann Rocha — Matemática': 'Jeann Rocha — Mathematics',
    'Site pessoal de Jeann Rocha, mestrando em Matemática no IMPA e em Matemática Aplicada e Ciência de Dados na FGV EMAp: notas de estudo, monitorias e projetos.':
      'Personal website of Jeann Rocha, master’s student in Mathematics at IMPA and in Applied Mathematics and Data Science at FGV EMAp: study notes, teaching and projects.',
    'Mestrando em Matemática no IMPA e em Matemática Aplicada e Ciência de Dados na FGV EMAp.':
      'Master’s student in Mathematics at IMPA and in Applied Mathematics and Data Science at FGV EMAp.',
    'Faço os dois mestrados ao mesmo tempo, depois de me graduar em Matemática Aplicada pela FGV EMAp. Aqui ficam minhas notas de estudo, os materiais das monitorias e os projetos de que participei.':
      'I am doing both master’s degrees at the same time, after a bachelor’s in Applied Mathematics at FGV EMAp. Here you will find my study notes, the materials from the courses I assisted and the projects I took part in.',
    'Embora a matemática seja minha paixão, também gosto de escrever poemas, desenhar, fazer trocadilhos, praticar esportes, jogar com os amigos e tocar violão. Ah, e eu fiz um <a href="tangentes.html#rap">RAP DE ANÁLISE!!!</a>':
      'Although mathematics is my passion, I also enjoy writing poems, drawing, making puns, playing sports, gaming with friends and playing the guitar. Oh, and I made an <a href="tangentes.html#rap">ANALYSIS RAP!!!</a>',
    'E-mail': 'Email',
    'Retrato de Jeann Rocha': 'Portrait of Jeann Rocha',
    'Formação': 'Education',
    '2023 a 2026': '2023 to 2026',
    'Em andamento': 'In progress',
    'Graduação em Matemática Aplicada': 'Bachelor’s in Applied Mathematics',
    'Mestrado em Matemática': 'Master’s in Mathematics',
    'Mestrado em Matemática Aplicada e Ciência de Dados': 'Master’s in Applied Mathematics and Data Science',
    'Notas de estudo': 'Study notes',
    'Fui monitor em seis semestres seguidos da graduação. Listas, simulados e soluções de quatro disciplinas estão reunidos aqui.':
      'I was a teaching assistant for six consecutive semesters as an undergraduate. Problem sets, practice exams and solutions from four courses are gathered here.',
    'Ver os materiais': 'See the materials',
    'Iniciação científica, trabalho de conclusão, programa de mentoria e trabalhos em grupo.':
      'Undergraduate research, final thesis, mentoring program and group work.',
    'Ver os projetos': 'See the projects',
    'O que eu faço além da matemática: por enquanto, um poema e um rap.': 'What I do besides mathematics: for now, a poem and a rap.',
    'Sair pela tangente': 'Go off on a tangent',

    // ---------- sobre ----------
    'Sobre — Jeann Rocha': 'About — Jeann Rocha',
    'Formação e trajetória de Jeann Rocha.': 'Education and background of Jeann Rocha.',
    'Sobre mim': 'About me',
    'Graduado em Matemática Aplicada, faço hoje dois mestrados ao mesmo tempo, um no IMPA e outro na FGV EMAp.':
      'With a bachelor’s in Applied Mathematics, I am now doing two master’s degrees at the same time, one at IMPA and the other at FGV EMAp.',
    'IMPA, em andamento': 'IMPA, in progress',
    'FGV EMAp, em andamento': 'FGV EMAp, in progress',
    'FGV EMAp, 2023 a 2026': 'FGV EMAp, 2023 to 2026',
    'Ensino médio': 'High school',
    'Trajetória': 'Background',
    'Cheguei à matemática universitária com uma trajetória em olimpíadas.':
      'I came to university mathematics from a background in olympiads.',
    'Na graduação, fui monitor em seis semestres seguidos, fiz iniciação científica e participei do programa de mentoria. Os <a href="monitorias.html">materiais das monitorias</a> e os <a href="projetos.html">projetos</a> estão neste site.':
      'As an undergraduate, I was a teaching assistant for six consecutive semesters, did undergraduate research and took part in the mentoring program. The <a href="monitorias.html">teaching materials</a> and the <a href="projetos.html">projects</a> are on this site.',
    'Programação': 'Programming',
    'LaTeX, Python, C, C++, R, Matlab e Julia.': 'LaTeX, Python, C, C++, R, Matlab and Julia.',
    'Na minha opinião, em tempos de Inteligência Artificial, saber programar tem se tornado cada vez mais um gosto pessoal do que uma necessidade. Não é uma crítica, apenas um comentário!':
      'In my opinion, in times of Artificial Intelligence, knowing how to program is becoming more a matter of personal taste than a necessity. That is not a criticism, just a remark!',
    'Fora da matemática': 'Outside mathematics',
    'Apesar da paixão pela matemática, nem tudo é teorema: escrevo poemas, pratico esportes, jogo com os amigos e toco violão. Também gosto de desenhar e de fazer trocadilhos (quando reclamam deles, eu saio pela <a href="tangentes.html">tangente</a>).':
      'Despite my passion for mathematics, not everything is a theorem: I write poems, play sports, game with friends and play the guitar. I also like drawing and making puns (when people complain about them, I go off on a <a href="tangentes.html">tangent</a>).',
    'Às vezes as coisas se misturam, e foi assim que eu fiz um <a href="tangentes.html#rap">RAP DE ANÁLISE!!!</a>':
      'Sometimes things mix, and that is how I made an <a href="tangentes.html#rap">ANALYSIS RAP!!!</a>',

    // ---------- notas ----------
    'Notas de estudo — Jeann Rocha': 'Study notes — Jeann Rocha',
    'Notas de estudo escritas por Jeann Rocha, em PDF.': 'Study notes written by Jeann Rocha, in PDF.',
    'Anotações que escrevi enquanto estudava e um livro de desafios, em PDF e livres para consulta.':
      'Notes I wrote while studying and a book of challenges, in PDF and free to read. The files are in Portuguese.',
    'Abrir PDF': 'Open PDF',
    'Teoria da Medida': 'Measure Theory',
    '132 páginas, com Gabriel Matos': '132 pages, with Gabriel Matos',
    '2026, 132 páginas, com Gabriel Matos': '2026, 132 pages, with Gabriel Matos',
    'Da integral de Riemann às leis dos grandes números: funções mensuráveis, medidas, integral de Lebesgue, espaços <em>L<sup>p</sup></em>, modos de convergência, decomposição e geração de medidas, medida produto e probabilidade.':
      'From the Riemann integral to the laws of large numbers: measurable functions, measures, the Lebesgue integral, <em>L<sup>p</sup></em> spaces, modes of convergence, decomposition and generation of measures, product measure and probability.',
    'Álgebra': 'Algebra',
    'Dos grupos de permutações à teoria de Galois: ações de grupos e teoremas de Sylow, anéis, polinômios, domínios euclidianos, extensões de corpos e corpos de decomposição. Com exercícios em cada capítulo.':
      'From permutation groups to Galois theory: group actions and the Sylow theorems, rings, polynomials, Euclidean domains, field extensions and splitting fields. With exercises in every chapter.',
    'Análise Complexa': 'Complex Analysis',
    'Funções holomorfas, séries de potências, integração ao longo de curvas, fórmula integral de Cauchy, singularidades e séries de Laurent, teorema dos resíduos, cálculo de integrais, índice de um ponto e a esfera de Riemann.':
      'Holomorphic functions, power series, integration along curves, Cauchy’s integral formula, singularities and Laurent series, the residue theorem, evaluation of integrals, winding numbers and the Riemann sphere.',
    'Transcrição e adaptação das notas de aula do professor César Camacho, do Programa de Mentoria.':
      'Transcribed and adapted from the lecture notes of Professor César Camacho, from the mentoring program.',
    'Desafio Mestre Kame: Análise Real na Reta': 'The Master Roshi Challenge: Real Analysis on the Line',
    '2026, 101 páginas, projeto independente': '2026, 101 pages, independent project',
    'Um jeito lúdico de ensinar Análise Real a estudantes do ensino fundamental, do ensino médio e da graduação. Goku e Kuririn treinam com o Mestre Kame, e quem lê treina junto: são 481 desafios, da lógica às séries de funções.':
      'A playful way to teach Real Analysis to middle school, high school and undergraduate students. Goku and Krillin train with Master Roshi, and the reader trains along: there are 481 challenges, from logic to series of functions.',
    'O treino tem seis sagas. Cada uma termina numa luta final que usa tudo o que foi aprendido e vale uma Esfera do Dragão. A sétima fica para o desafio mais difícil do livro.':
      'The training has six sagas. Each one ends in a final fight that uses everything learned so far and is worth a Dragon Ball. The seventh is reserved for the hardest challenge in the book.',
    'Versão minha, baseada no material original de Alan Pereira.': 'My own version, based on the original material by Alan Pereira.',

    // ---------- monitorias ----------
    'Monitorias — Jeann Rocha': 'Teaching — Jeann Rocha',
    'Materiais das disciplinas em que Jeann Rocha atuou como monitor.': 'Materials from the courses in which Jeann Rocha was a teaching assistant.',
    'Disciplinas em que fui monitor, com os materiais de cada curso e também os que preparei.':
      'Courses in which I was a teaching assistant, with the materials from each one and also those I prepared. The PDF files are in Portuguese unless the title is in English.',
    'Cálculo em uma Variável': 'Single-Variable Calculus',
    'Análise Real': 'Real Analysis',
    'Probabilidade': 'Probability',
    'Topologia': 'Topology',
    'Profa. Sônia Maria Durães': 'Prof. Sônia Maria Durães',
    'Listas': 'Problem sets',
    'Bibliografia': 'Bibliography',
    'Materiais extras': 'Extra materials',
    'Notas de aula': 'Lecture notes',
    'Simulados': 'Practice exams',
    'Provas': 'Exams',
    'Anotações': 'Notes',
    'Lista 0 (Revisão)': 'Problem Set 0 (Review)',
    'Lista 5 (Extra)': 'Problem Set 5 (Extra)',
    'Lista do Monitor de Revisão': 'TA Review Problem Set',
    '1. Conjuntos Numéricos': '1. Number Sets',
    '2. Sequências de Números Reais': '2. Sequences of Real Numbers',
    '3. Limites de Funções': '3. Limits of Functions',
    '4. Funções Contínuas': '4. Continuous Functions',
    '5. Exemplo': '5. Example',
    '6. Derivadas e Integrais': '6. Derivatives and Integrals',
    '7. Integral de Riemann': '7. The Riemann Integral',
    '8. Séries': '8. Series',
    'Solucionário Parcial das Listas': 'Partial Solutions to the Problem Sets',
    'Apostila do Ralph e Morgado': 'Ralph and Morgado’s Course Notes',
    'Simulado para o 1º Teste': 'Practice for Test 1',
    'Simulado para o 2º Teste': 'Practice for Test 2',

    // ---------- listas em texto (viewer.html) ----------
    'Visualizador — Jeann Rocha': 'Viewer — Jeann Rocha',
    'Listas das monitorias de Jeann Rocha.': 'Problem sets from the courses Jeann Rocha assisted.',
    'Voltar às monitorias': 'Back to teaching',
    'Carregando…': 'Loading…',
    'Arquivo não especificado ou inválido.': 'File missing or invalid.',
    'Não foi possível carregar o arquivo (HTTP {n}).': 'The file could not be loaded (HTTP {n}).',
    'Erro:': 'Error:',

    // ---------- projetos ----------
    'Projetos — Jeann Rocha': 'Projects — Jeann Rocha',
    'Projetos de Jeann Rocha: iniciação científica, mentoria e trabalhos em grupo.':
      'Projects by Jeann Rocha: undergraduate research, mentoring and group work.',
    'Iniciação científica, programa de mentoria e trabalhos em grupo.':
      'Undergraduate research, mentoring program and group work.',
    'Trajetórias simuladas do movimento browniano': 'Simulated paths of Brownian motion',
    'Trajetórias simuladas do movimento browniano. Em creme, uma delas e o maior valor que ela já atingiu.':
      'Simulated paths of Brownian motion. In cream, one of them and the highest value it has reached so far.',
    'Movimento Browniano, Cálculo Estocástico e Dependência de Caminhos': 'Brownian Motion, Stochastic Calculus and Path Dependence',
    'Iniciação científica, 2025.2 a 2026.1': 'Undergraduate research, 2025.2 to 2026.1',
    'Investigação dos fundamentos do cálculo estocástico clássico e de sua generalização funcional, para compreender como a dependência do passado pode ser incorporada de forma consistente na modelagem de sistemas estocásticos.':
      'A study of the foundations of classical stochastic calculus and of its functional generalization, to understand how dependence on the past can be consistently incorporated into the modeling of stochastic systems.',
    'Relatório': 'Report',
    'TCC (em inglês)': 'Undergraduate thesis (in English)',
    'Orientador': 'Advisor',
    'Curvas de nível de uma função elíptica': 'Level curves of an elliptic function',
    'Módulo e fase da função ℘ de Weierstrass, que se repete em cada célula do reticulado.':
      'Modulus and phase of the Weierstrass ℘ function, which repeats in every cell of the lattice.',
    'Funções Elípticas': 'Elliptic Functions',
    'Programa de mentoria, 2025.2': 'Mentoring program, 2025.2',
    'Estudo da representação das funções elípticas por séries e produtos, de seus polos e zeros e do papel dos reticulados complexos em sua estrutura.':
      'A study of how elliptic functions are represented by series and products, of their poles and zeros, and of the role complex lattices play in their structure.',
    'Livro': 'Book',
    'Gráfico comparando as distribuições Poisson e Binomial Negativa': 'Chart comparing the Poisson and Negative Binomial distributions',
    'Mesma média, dispersões diferentes: Poisson em creme, Binomial Negativa em azul.':
      'Same mean, different dispersions: Poisson in cream, Negative Binomial in blue.',
    'Sobredispersão em modelos de contagem': 'Overdispersion in Count Models',
    'Trabalho de Modelagem Estatística, 2025.1': 'Statistical Modeling coursework, 2025.1',
    'Comparação entre modelos Poisson, Binomial Negativa e Poisson Inflado de Zeros nos dados <em>RecreationDemand</em>, com teste formal de sobredispersão e análise do excesso de zeros.':
      'A comparison of Poisson, Negative Binomial and Zero-Inflated Poisson models on the <em>RecreationDemand</em> data, with a formal overdispersion test and an analysis of the excess zeros.',
    'Enunciado': 'Assignment',
    'Pontos no espaço reunidos em quatro grupos': 'Points in space gathered into four clusters',
    'Ilustração com pontos simulados: a projeção num plano revela os grupos.':
      'Illustration with simulated points: projecting onto a plane reveals the clusters.',
    'Clusterização de Textos': 'Text Clustering',
    'Trabalho de Álgebra Linear, 2023.2': 'Linear Algebra coursework, 2023.2',
    'Agrupamento de textos por tema, sem categorias predefinidas. Cada texto vira um vetor, a decomposição em valores singulares reduz a dimensão e os grupos aparecem por semelhança.':
      'Grouping texts by topic, with no predefined categories. Each text becomes a vector, the singular value decomposition reduces the dimension, and the clusters emerge by similarity.',

    // ---------- tangentes ----------
    'Tangentes — Jeann Rocha': 'Tangents — Jeann Rocha',
    'O que Jeann Rocha faz além da matemática: poemas e o RAP de Análise.': 'What Jeann Rocha does besides mathematics: poems and the Analysis RAP.',
    'A tangente toca a curva num ponto e segue o próprio caminho. Aqui fica o que eu faço além da matemática: por enquanto, um poema e um rap.':
      'A tangent touches the curve at one point and goes its own way. Here is what I do besides mathematics: for now, a poem and a rap.',
    'A Estrela': 'The Star',
    'Poema': 'Poem',
    'De repente vi uma estrela<br> Uma estrela ali no mar<br> Mas aos poucos eu me afastava<br> E ela continuava lá.':
      'Suddenly I saw a star<br> A star out on the sea<br> But slowly I was drifting off<br> And there it still would be.',
    'Gritei em desespero<br> Pois caía sem parar<br> E via aquela estrela<br> Ela continuava lá.':
      'I cried out in despair<br> For I fell endlessly<br> And I could see that star<br> There it still would be.',
    'E aos poucos escurecia<br> E a estrela a se apagar<br> A um simples piscar de olhos<br> Ela não estava mais lá.':
      'And slowly it was growing dark<br> The star was fading from me<br> In the simple blink of an eye<br> It was no longer there to see.',
    'Não sabia o que era isso<br> Sentia a pressão aumentar<br> Foi aí que percebi<br> Eu estava a me afogar...':
      'I did not know what this was<br> I felt the pressure on me<br> It was then I realized<br> I was drowning in the sea...',
    'RAP de Análise': 'Analysis RAP',
    'Projeto independente, feito só por mim': 'Independent project, made entirely by me',
    'Um rap sobre Análise Real, em quatro partes. Levei 3 horas para compor.':
      'A rap about Real Analysis, in four parts and in Portuguese. It took me 3 hours to write.',
    'Observação: a voz não é a minha (por enquanto).': 'Note: the voice is not mine (for now).',
    'Ouvir': 'Play',
    'Pausar': 'Pause',
    'Ouvir a parte {n}': 'Play part {n}',
    'Pausar a parte {n}': 'Pause part {n}',
    'Posição na parte {n}': 'Position in part {n}',
    '{a} de {b}': '{a} of {b}',

    // ---------- contato ----------
    'Contato — Jeann Rocha': 'Contact — Jeann Rocha',
    'Como entrar em contato com Jeann Rocha.': 'How to get in touch with Jeann Rocha.',
    'Escreva quando quiser, sobre matemática, projetos ou dúvidas das monitorias. O <span style="white-space: nowrap">e-mail</span> é o melhor caminho.':
      'Write whenever you like, about mathematics, projects or questions on the courses I assisted. Email is the best way.',
    'Currículo completo': 'Full CV',
    'Onde estudo': 'Where I study',
    'e': 'and',

    // ---------- leitor de PDF ----------
    'Leitor — Jeann Rocha': 'Reader — Jeann Rocha',
    'Leitor de PDF do site de Jeann Rocha.': 'PDF reader of Jeann Rocha’s website.',
    'Leitor': 'Reader',
    'Voltar ao site': 'Back to the site',
    'Páginas e sumário': 'Pages and contents',
    'Buscar no documento': 'Search the document',
    'Páginas em azul': 'Blue pages',
    'Imprimir': 'Print',
    'Baixar': 'Download',
    'Tela cheia': 'Full screen',
    'Tela cheia (F)': 'Full screen (F)',
    'Sair da tela cheia': 'Exit full screen',
    'Sair da tela cheia (F)': 'Exit full screen (F)',
    'Mais opções': 'More options',
    'Página e zoom': 'Page and zoom',
    'Página anterior': 'Previous page',
    'Próxima página': 'Next page',
    'Página': 'Page',
    'de': 'of',
    'Diminuir': 'Zoom out',
    'Aumentar': 'Zoom in',
    'Automático': 'Automatic',
    'Ajustar à largura': 'Fit width',
    'Página inteira': 'Whole page',
    'Ocorrência anterior': 'Previous match',
    'Próxima ocorrência': 'Next match',
    'Fechar busca': 'Close search',
    'Duas páginas lado a lado': 'Two pages side by side',
    'Girar': 'Rotate',
    'Abrir no leitor do navegador': 'Open in the browser’s reader',
    'Navegação do documento': 'Document navigation',
    'Páginas': 'Pages',
    'Sumário': 'Contents',
    'Documento': 'Document',
    'Abrindo…': 'Opening…',
    'Buscando…': 'Searching…',
    'Nada': 'No matches',
    'Página {n}': 'Page {n}',
    'Voltar à página {n}': 'Back to page {n}',
    'Continuando da página {n}. Ir ao início': 'Continuing from page {n}. Go to the start',
    'Este PDF não foi encontrado.': 'This PDF was not found.',
    'Não foi possível abrir este PDF.': 'This PDF could not be opened.',
    'Nenhum PDF foi escolhido.': 'No PDF was chosen.'
  };

  // Textos que só mudam no número: [português, inglês, e o inverso do inglês]
  const PADROES = [
    [/^Lista (\d+)$/, 'Problem Set $1', /^Problem Set (\d+)$/, 'Lista $1'],
    [/^Lista do Monitor (\d+)$/, 'TA Problem Set $1', /^TA Problem Set (\d+)$/, 'Lista do Monitor $1'],
    [/^Teste (\d+)$/, 'Test $1', /^Test (\d+)$/, 'Teste $1'],
    [/^Parte (\d+)$/, 'Part $1', /^Part (\d+)$/, 'Parte $1'],
    [/^Simulado para a (\d)ª Prova(.*)$/, 'Practice for Exam $1$2', /^Practice for Exam (\d)(.*)$/, 'Simulado para a $1ª Prova$2'],
    [/^Soluções da (\d)ª Prova$/, 'Solutions to Exam $1', /^Solutions to Exam (\d)$/, 'Soluções da $1ª Prova'],
    [/^((?:\d{4}, )?\d+) páginas$/, '$1 pages', /^((?:\d{4}, )?\d+) pages$/, '$1 páginas']
  ];

  // ---------- escolha ----------
  function ler() { try { return localStorage.getItem('idioma'); } catch (e) { return null; } }
  function gravar(valor) { try { localStorage.setItem('idioma', valor); } catch (e) { /* sem armazenamento */ } }

  const pedido = new URLSearchParams(location.search).get('lang');
  if (pedido === 'en' || pedido === 'pt') gravar(pedido);
  const ingles = (pedido || ler()) === 'en';

  function alternar() {
    gravar(ingles ? 'pt' : 'en');
    if (!pedido) { location.reload(); return; }
    const url = new URL(location.href); // o ?lang= do link venceria a nova escolha
    url.searchParams.delete('lang');
    history.replaceState(history.state, '', url);
    location.reload();
  }

  // ---------- tradução ----------
  const limpar = function (s) { return s.replace(/\s+/g, ' ').trim(); };

  function buscar(texto) {
    if (Object.hasOwn(TEXTOS, texto)) return TEXTOS[texto];
    const padrao = PADROES.find(function (p) { return p[0].test(texto); });
    return padrao ? texto.replace(padrao[0], padrao[1]) : null;
  }

  function t(texto, valores) {
    const frase = (ingles && buscar(texto)) || texto;
    return valores ? frase.replace(/\{(\w+)\}/g, function (_, nome) { return valores[nome]; }) : frase;
  }

  // O título do leitor vem no endereço, no idioma em que o link foi aberto
  function titulo(texto) {
    return texto.split(' · ').map(function (parte) {
      if (ingles) return t(parte);
      const chave = Object.keys(TEXTOS).find(function (k) { return TEXTOS[k] === parte; });
      const padrao = PADROES.find(function (p) { return p[2].test(parte); });
      return chave || (padrao ? parte.replace(padrao[2], padrao[3]) : parte);
    }).join(' · ');
  }

  function traduzir(el) {
    if (/^(script|style|svg|canvas)$/i.test(el.tagName)) {
      if (el.tagName === 'CANVAS') traduzirAtributos(el);
      return;
    }
    traduzirAtributos(el);
    if (el.children.length) {
      const inteiro = buscar(limpar(el.innerHTML));
      if (inteiro) { el.innerHTML = inteiro; return; }
    }
    Array.from(el.childNodes).forEach(function (no) {
      if (no.nodeType === 1) { traduzir(no); return; }
      if (no.nodeType !== 3 || !no.data.trim()) return;
      const novo = buscar(limpar(no.data));
      if (novo) no.data = no.data.match(/^\s*/)[0] + novo + no.data.match(/\s*$/)[0];
    });
  }
  function traduzirAtributos(el) {
    ['aria-label', 'title', 'placeholder', 'alt'].forEach(function (nome) {
      const novo = el.hasAttribute(nome) && buscar(limpar(el.getAttribute(nome)));
      if (novo) el.setAttribute(nome, novo);
    });
  }

  // ---------- botão ----------
  function criarBotao() {
    const cabecalho = document.querySelector('.header-inner');
    if (cabecalho) {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'idioma';
      botao.dataset.idioma = '';
      cabecalho.append(botao);
    }
    document.querySelectorAll('[data-idioma]').forEach(function (botao) {
      botao.textContent = ingles ? 'Português' : 'English';
      botao.lang = ingles ? 'pt-BR' : 'en';
      botao.title = ingles ? 'Ver o site em português' : 'View the site in English';
      botao.addEventListener('click', alternar);
    });
  }

  // ---------- ao abrir a página ----------
  const espera = document.createElement('style');
  if (ingles) {
    document.documentElement.lang = 'en';
    espera.textContent = 'body > * { visibility: hidden; }'; // para o português não piscar antes
    document.head.append(espera);
  }
  // "interactive" vem depois do HTML e antes dos scripts com defer
  document.addEventListener('readystatechange', function () {
    if (document.readyState !== 'interactive') return;
    if (ingles) {
      const descricao = document.querySelector('meta[name=description]');
      if (descricao) descricao.content = t(descricao.content);
      document.title = t(document.title);
      traduzir(document.body);
    }
    criarBotao();
    espera.remove();
  });

  window.idioma = { ingles: ingles, t: t, titulo: titulo };
})();
