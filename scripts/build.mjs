#!/usr/bin/env node
// npm run build  ->  gera o site estático em dist/
// Variáveis de ambiente (usadas só pelos testes):
//   SITE_CONFIG=/caminho/config.json   usa outro arquivo de configuração
//   SAIDA=pasta                        gera em outra pasta (relativa à raiz do projeto)
import { mkdirSync, writeFileSync, readFileSync, rmSync, cpSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { esc } from '../src/js/nucleo/escape.js';
import { lerConfig } from './lib/config.mjs';
import { carregarTudo, todosOsExemplos, RAIZ } from './lib/conteudo.mjs';
import { criarPython } from './lib/python.mjs';
import { criarModelos, chaveDoExemplo } from './lib/modelos.mjs';
import { paginasFixas } from './lib/paginas-fixas.mjs';
import { montarHeaders } from './lib/csp.mjs';
import { imagemOg, icone } from './lib/png.mjs';
import { textoDeBlocos } from './lib/markdown.mjs';

const inicio = Date.now();
const config = lerConfig(process.env.SITE_CONFIG || join(RAIZ, 'site.config.json'));
const DIST = join(RAIZ, process.env.SAIDA || 'dist');
const pkg = JSON.parse(readFileSync(join(RAIZ, 'package.json'), 'utf8'));
const versaoPyodide = pkg.dependencies.pyodide;
if (!/^\d+\.\d+\.\d+$/.test(versaoPyodide))
  throw new Error('A versão do pyodide em package.json precisa ser fixa (sem ^ ou ~).');
const LIMITE_SEGUNDOS = 15;
const NIVEIS = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' };
const MODULO_DO_ASSUNTO = { dicionarios: 'colecoes' };

// ---------- conteúdo ----------
const tudo = carregarTudo();
const { curso, extras, erros, guias, glossario } = tudo;

// ---------- roda todos os exemplos para embutir a saída real ----------
const py = criarPython();
const saidas = new Map();
const docs = [
  ...curso.modulos.flatMap(mod => mod.aulas.filter(a => a.meta.status === 'completo')),
  ...extras.exercicios,
  ...erros,
  ...guias,
  ...glossario.map(t => ({ arquivo: `glossario (${t.termo})`, blocos: [{ tipo: 'md', blocos: t.blocos }] })),
  {
    arquivo: 'inicio',
    blocos: [
      {
        tipo: 'md',
        blocos: [
          {
            tipo: 'codigo',
            info: 'python',
            texto: 'curso = "Python do Zero"\nprint("Bem-vindo ao", curso)\nprint("2 + 2 =", 2 + 2)',
            linha: 1,
          },
        ],
      },
    ],
  },
];
for (const doc of docs) {
  for (const ex of todosOsExemplos(doc)) {
    const chave = chaveDoExemplo(ex.codigo, ex.entradas);
    if (saidas.has(chave)) continue;
    const r = await py.executar({ codigo: ex.codigo, entradas: ex.entradas }, { tempoMs: 8000 });
    if (r.tempoEsgotado) throw new Error(`${doc.arquivo}:${ex.linha}: exemplo demorou demais. Rode "npm run validar".`);
    if (!!r.erro !== !!ex.esperaErro)
      throw new Error(
        `${doc.arquivo}:${ex.linha}: exemplo ${r.erro ? 'deu erro' : 'deveria dar erro e não deu'}. Rode "npm run validar".`
      );
    saidas.set(chave, r);
  }
}
const rv = await py.executar({ codigo: 'import sys\nprint(f"{sys.version_info.major}.{sys.version_info.minor}")' });
const versaoPython = rv.saida.trim();
await py.encerrar();

// ---------- arquivos do Pyodide ----------
const ARQUIVOS_PYODIDE = [
  'pyodide.mjs',
  'pyodide.asm.mjs',
  'pyodide.asm.wasm',
  'python_stdlib.zip',
  'pyodide-lock.json',
];
const pastaPyodide = join(RAIZ, 'node_modules', 'pyodide');
let bytesComprimidos = 0;
for (const f of ARQUIVOS_PYODIDE) {
  const conteudo = readFileSync(join(pastaPyodide, f));
  bytesComprimidos += f.endsWith('.zip') ? conteudo.length : gzipSync(conteudo, { level: 6 }).length;
}
const tamanhoPython = String(Math.ceil(bytesComprimidos / 1e6));

// ---------- mapa do curso (usado pelo JS de progresso) ----------
const aulasEmOrdem = curso.modulos.flatMap(mod => mod.aulas);
const publicadas = aulasEmOrdem.filter(a => a.meta.status === 'completo');
const mapa = {
  curso: curso.titulo,
  modulos: curso.modulos.map(mod => ({
    id: mod.id,
    titulo: mod.titulo,
    aulas: mod.aulas.map(a => ({
      slug: a.slug,
      titulo: a.meta.titulo,
      minutos: a.meta.minutos,
      publicada: a.meta.status === 'completo',
      exercicios: a.exercicios.map(x => x.idGlobal),
    })),
  })),
  extras: extras.exercicios.map(d => d.exercicio.idGlobal),
};

// ---------- versão dos arquivos estáticos ----------
function listar(pasta, prefixo = '') {
  return readdirSync(pasta)
    .sort()
    .flatMap(nome => {
      const c = join(pasta, nome);
      return statSync(c).isDirectory() ? listar(c, `${prefixo}${nome}/`) : [`${prefixo}${nome}`];
    });
}
const hash = createHash('sha256');
for (const pasta of ['css', 'js', 'py'])
  for (const f of listar(join(RAIZ, 'src', pasta))) hash.update(f).update(readFileSync(join(RAIZ, 'src', pasta, f)));
hash.update(JSON.stringify(mapa)).update(JSON.stringify(config));
const versao = hash.digest('hex').slice(0, 10);

const site = {
  config,
  versao,
  saidas,
  versaoPyodide,
  versaoPython,
  tamanhoPython,
  limiteSegundos: LIMITE_SEGUNDOS,
  ano: new Date().getFullYear(),
  dataExtenso: '30 de dezembro de 2026',
  errosPublicados: new Set(erros.map(e => e.slug)),
  usouPython: false,
};
const m = criarModelos(site);
const { url, abs } = m;

// ---------- saída ----------
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
const paginas = [];
function escrever(caminho, conteudo) {
  const destino = join(DIST, caminho);
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, conteudo);
}
/** Registra e grava uma página. `corpo` é uma função para sabermos se ela usou Python. */
function pagina(p) {
  site.usouPython = false;
  const corpo = p.corpo();
  const html = m.layout({ ...p, corpo, python: p.python || site.usouPython });
  const arquivo = p.caminho.endsWith('/') ? `${p.caminho}index.html` : p.caminho;
  escrever(arquivo, html);
  paginas.push({
    caminho: p.caminho,
    titulo: p.tituloCompleto || p.titulo,
    descricao: p.descricao,
    noindex: !!p.noindex,
    lastmod: p.lastmod,
  });
}

const cursoRef = { '@type': 'Course', name: curso.titulo, url: abs('/python/') };
const horasCurso = Math.max(1, Math.floor(publicadas.reduce((n, a) => n + a.meta.minutos, 0) / 60));
const totalExerciciosAula = publicadas.reduce((n, a) => n + a.exercicios.length, 0);

// ---------- páginas fixas ----------
const dadosFixos = {
  primeiraAula: publicadas[0].slug,
  estatisticas: {
    aulasPublicadas: publicadas.length,
    aulasEsqueleto: aulasEmOrdem.length - publicadas.length,
    exerciciosDeAula: totalExerciciosAula,
    extras: extras.exercicios.length,
  },
  modulos: curso.modulos.map(mod => ({
    id: mod.id,
    titulo: mod.titulo,
    descricao: mod.descricao,
    total: mod.aulas.length,
    publicadas: mod.aulas.filter(a => a.meta.status === 'completo').length,
  })),
};
for (const p of paginasFixas(site, m, dadosFixos)) pagina(p);

// ---------- mapa do curso ----------
pagina({
  caminho: '/python/',
  titulo: 'Python do Zero: curso de Python grátis para iniciantes',
  descricao:
    `Curso de Python grátis em português, do zero. ${publicadas.length} aulas com ${totalExerciciosAula} exercícios corrigidos na hora, direto no navegador. Sem cadastro e com certificado.`.slice(
      0,
      170
    ),
  migalhas: [['/python/', 'Python do Zero']],
  jsonld: [
    {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: curso.titulo,
      description: curso.descricao,
      url: abs('/python/'),
      inLanguage: 'pt-BR',
      provider: m.organizacao,
      isAccessibleForFree: true,
      educationalLevel: 'Iniciante',
      teaches: 'Lógica de programação e fundamentos da linguagem Python',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL', category: 'Free' },
      hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: `PT${horasCurso}H` },
      syllabusSections: curso.modulos
        .filter(mod => mod.aulas.some(a => a.meta.status === 'completo'))
        .map(mod => ({ '@type': 'Syllabus', name: mod.titulo, description: mod.descricao })),
    },
  ],
  corpo: () => `<div data-pagina-mapa>
<header class="curso-topo">
<p class="sobretitulo"># curso gratuito</p>
<h1>Python do Zero</h1>
<p class="lide">${esc(curso.descricao)}</p>
<ul class="aula-meta"><li>${publicadas.length} aulas publicadas</li><li>${totalExerciciosAula} exercícios</li><li>cerca de ${horasCurso} horas</li><li>grátis, sem cadastro</li></ul>
<div class="painel-mapa">
<label class="barra-rotulo" for="barra-mapa">Seu progresso <span data-mapa="percentual"></span></label>
<progress id="barra-mapa" class="barra" max="100" value="0" data-mapa="barra">0%</progress>
<p class="status" data-mapa="frase">Seu progresso fica guardado neste aparelho, sem cadastro.</p>
<p class="linha-botoes"><a class="botao botao-principal" href="${esc(url(`/python/${publicadas[0].slug}/`))}" data-mapa="continuar">Começar pela primeira aula</a> <a class="botao botao-leve" href="${esc(url('/progresso/'))}">Meu progresso</a></p>
</div>
</header>
${curso.modulos
  .map((mod, im) => {
    const temPublicada = mod.aulas.some(a => a.meta.status === 'completo');
    return `<section class="modulo${temPublicada ? '' : ' modulo-em-breve'}" id="modulo-${esc(mod.id)}" aria-labelledby="titulo-${esc(mod.id)}">
<p class="modulo-num">módulo[${im + 1}]</p>
<h2 id="titulo-${esc(mod.id)}">${esc(mod.titulo)}</h2>
<p>${esc(mod.descricao)}</p>
<ol class="lista-aulas">
${mod.aulas
  .map(a => {
    const n = aulasEmOrdem.indexOf(a) + 1;
    if (a.meta.status !== 'completo')
      return `<li class="aula-item em-breve"><span class="aula-n" aria-hidden="true">${String(n).padStart(2, '0')}</span><span class="aula-titulo">${esc(a.meta.titulo)}</span><span class="aula-info">em breve</span></li>`;
    return `<li class="aula-item" data-aula="${esc(a.slug)}"><span class="aula-n" aria-hidden="true">${String(n).padStart(2, '0')}</span><a class="aula-titulo" href="${esc(url(`/python/${a.slug}/`))}">${esc(a.meta.titulo)}</a><span class="aula-info">${a.meta.minutos} min · ${a.exercicios.length} exercícios</span><span class="aula-estado" data-estado></span></li>`;
  })
  .join('\n')}
</ol>
</section>`;
  })
  .join('\n')}
<section class="faixa" aria-labelledby="depois">
<h2 id="depois">Ao terminar</h2>
<p>Quando você concluir todas as aulas publicadas, poderá gerar o <a href="${esc(url('/certificado/'))}">certificado de conclusão</a> (curso livre, sem vínculo com o MEC). Para treinar mais, veja os <a href="${esc(url('/exercicios-de-python-resolvidos/'))}">exercícios de Python resolvidos</a>.</p>
</section>
</div>`,
});

// ---------- aulas ----------
publicadas.forEach((aula, i) => {
  const n = aulasEmOrdem.indexOf(aula) + 1;
  const im = curso.modulos.findIndex(mod => mod.id === aula.modulo.id) + 1;
  const anterior = publicadas[i - 1];
  const proxima = publicadas[i + 1];
  const caminho = `/python/${aula.slug}/`;
  pagina({
    caminho,
    titulo: aula.meta.titulo,
    tituloCompleto: `${aula.meta.titulo} | Python do Zero`,
    descricao: aula.meta.descricao,
    tipoOg: 'article',
    migalhas: [
      ['/python/', 'Python do Zero'],
      [caminho, aula.meta.titulo],
    ],
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'LearningResource',
        name: aula.meta.titulo,
        description: aula.meta.descricao,
        url: abs(caminho),
        inLanguage: 'pt-BR',
        learningResourceType: 'Aula com exercícios',
        educationalLevel: 'Iniciante',
        isAccessibleForFree: true,
        timeRequired: `PT${aula.meta.minutos}M`,
        teaches: aula.meta.objetivos,
        isPartOf: cursoRef,
        position: n,
        author: m.organizacao,
        publisher: m.organizacao,
      },
    ],
    corpo: () => {
      const { html } = m.corpoDoDocumento(aula, { tituloExercicios: 'Exercícios' });
      return `<article class="aula" data-aula="${esc(aula.slug)}">
<header class="aula-topo">
<p class="sobretitulo">módulo[${im}] ${esc(aula.modulo.titulo)} · aula ${n}</p>
<h1>${esc(aula.meta.titulo)}</h1>
<p class="lide">${esc(aula.meta.descricao)}</p>
<ul class="aula-meta"><li>cerca de ${aula.meta.minutos} min</li><li>${aula.exercicios.length} exercícios</li><li>${aula.quiz.perguntas.length} perguntas de quiz</li><li class="aula-concluida" data-aula-estado hidden>aula concluída</li></ul>
<div class="objetivos"><h2 id="objetivos">Nesta aula você vai</h2><ul>${aula.meta.objetivos.map(o => `<li>${esc(o)}</li>`).join('')}</ul></div>
</header>
${html}
<section class="aula-fim" data-aula-fim>
<p class="status" data-aula-frase>Resolva os exercícios desta aula para marcar como concluída.</p>
<nav class="aula-nav" aria-label="Aulas">
${anterior ? `<a class="aula-nav-item" rel="prev" href="${esc(url(`/python/${anterior.slug}/`))}"><span class="nota">Aula anterior</span><span>${esc(anterior.meta.titulo)}</span></a>` : '<span></span>'}
${proxima ? `<a class="aula-nav-item proxima" rel="next" href="${esc(url(`/python/${proxima.slug}/`))}"><span class="nota">Próxima aula</span><span>${esc(proxima.meta.titulo)}</span></a>` : `<a class="aula-nav-item proxima" href="${esc(url('/python/'))}"><span class="nota">Você chegou à última aula publicada</span><span>Ver o mapa do curso</span></a>`}
</nav>
</section>
</article>`;
    },
  });
});

// ---------- exercícios extras ----------
const porAssunto = extras.assuntos
  .map(a => ({
    ...a,
    itens: extras.exercicios
      .filter(d => d.meta.assunto === a.id)
      .sort(
        (x, y) =>
          Object.keys(NIVEIS).indexOf(x.meta.nivel) - Object.keys(NIVEIS).indexOf(y.meta.nivel) ||
          x.meta.titulo.localeCompare(y.meta.titulo, 'pt-BR')
      ),
  }))
  .filter(a => a.itens.length);
pagina({
  caminho: '/exercicios-de-python-resolvidos/',
  titulo: 'Exercícios de Python resolvidos, por assunto',
  descricao: `${extras.exercicios.length} exercícios de Python resolvidos e comentados, separados por assunto. Tente no editor da página, receba a correção na hora e veja a solução.`,
  migalhas: [['/exercicios-de-python-resolvidos/', 'Exercícios resolvidos']],
  jsonld: [
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Exercícios de Python resolvidos',
      numberOfItems: extras.exercicios.length,
      itemListElement: porAssunto
        .flatMap(a => a.itens)
        .map((d, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: d.meta.titulo,
          url: abs(`/exercicios-de-python-resolvidos/${d.slug}/`),
        })),
    },
  ],
  corpo: () => `<div data-pagina-exercicios>
<header class="curso-topo">
<p class="sobretitulo"># para praticar</p>
<h1>Exercícios de Python resolvidos</h1>
<p class="lide">${extras.exercicios.length} exercícios extras, separados por assunto. Cada um tem enunciado, editor para você tentar, correção automática, dicas e solução comentada.</p>
<p>O melhor jeito de usar: tente resolver antes de abrir a solução. Se ainda não conhece o assunto, comece pelo <a href="${esc(url('/python/'))}">curso Python do Zero</a>.</p>
<nav class="indice-assuntos" aria-label="Assuntos"><ul>${porAssunto.map(a => `<li><a href="#${esc(a.id)}">${esc(a.titulo)} <span class="nota">(${a.itens.length})</span></a></li>`).join('')}</ul></nav>
</header>
${porAssunto
  .map(
    a => `<section class="modulo" id="${esc(a.id)}" aria-labelledby="t-${esc(a.id)}">
<h2 id="t-${esc(a.id)}">${esc(a.titulo)}</h2>
<p>${esc(a.descricao)}</p>
<ul class="lista-exercicios">
${a.itens.map(d => `<li class="aula-item" data-extra="${esc(d.exercicio.idGlobal)}"><a class="aula-titulo" href="${esc(url(`/exercicios-de-python-resolvidos/${d.slug}/`))}">${esc(d.meta.titulo)}</a><span class="selo selo-${esc(d.meta.nivel)}">${NIVEIS[d.meta.nivel]}</span><span class="aula-estado" data-estado></span><span class="aula-resumo">${esc(d.meta.descricao)}</span></li>`).join('\n')}
</ul>
</section>`
  )
  .join('\n')}
</div>`,
});
for (const doc of extras.exercicios) {
  const assunto = extras.assuntos.find(a => a.id === doc.meta.assunto);
  const caminho = `/exercicios-de-python-resolvidos/${doc.slug}/`;
  const irmaos = extras.exercicios.filter(d => d.meta.assunto === doc.meta.assunto && d !== doc).slice(0, 6);
  const modulo = curso.modulos.find(mod => mod.id === (MODULO_DO_ASSUNTO[assunto.id] || assunto.id));
  const aulaDoModulo = modulo?.aulas.find(a => a.meta.status === 'completo');
  pagina({
    caminho,
    titulo: `${doc.meta.titulo}: exercício de Python resolvido`,
    descricao: doc.meta.descricao,
    tipoOg: 'article',
    migalhas: [
      ['/exercicios-de-python-resolvidos/', 'Exercícios resolvidos'],
      [caminho, doc.meta.titulo],
    ],
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'LearningResource',
        name: `${doc.meta.titulo}: exercício de Python resolvido`,
        description: doc.meta.descricao,
        url: abs(caminho),
        inLanguage: 'pt-BR',
        learningResourceType: 'Exercício resolvido',
        educationalLevel: NIVEIS[doc.meta.nivel],
        isAccessibleForFree: true,
        about: assunto.titulo,
        author: m.organizacao,
        publisher: m.organizacao,
      },
    ],
    corpo: () => `<article class="aula pagina-exercicio">
<header class="aula-topo">
<p class="sobretitulo"># exercício resolvido · ${esc(assunto.titulo)}</p>
<h1>${esc(doc.meta.titulo)}</h1>
<ul class="aula-meta"><li>nível: ${NIVEIS[doc.meta.nivel]}</li><li>${doc.exercicio.testes.length} testes automáticos</li><li class="aula-concluida" data-extra-estado hidden>resolvido</li></ul>
</header>
<h2 class="so-leitor">Enunciado</h2>
${m.exercicioHtml(doc.exercicio, { semTitulo: true, solucaoLivre: true })}
<section class="relacionados" aria-labelledby="relacionados">
<h2 id="relacionados">Continue praticando</h2>
${aulaDoModulo ? `<p>Quer revisar a teoria? Este assunto é ensinado no módulo <a href="${esc(url(`/python/#modulo-${modulo.id}`))}">${esc(modulo.titulo)}</a> do curso Python do Zero.</p>` : `<p>Está começando agora? O <a href="${esc(url('/python/'))}">curso Python do Zero</a> ensina do zero, passo a passo.</p>`}
${irmaos.length ? `<ul>${irmaos.map(d => `<li><a href="${esc(url(`/exercicios-de-python-resolvidos/${d.slug}/`))}">${esc(d.meta.titulo)}</a> <span class="nota">(${NIVEIS[d.meta.nivel]})</span></li>`).join('')}</ul>` : ''}
<p><a href="${esc(url(`/exercicios-de-python-resolvidos/#${assunto.id}`))}">Todos os exercícios de ${esc(assunto.titulo.toLowerCase())}</a></p>
</section>
</article>`,
  });
}

// ---------- erros comuns ----------
if (erros.length) {
  pagina({
    caminho: '/erros-do-python/',
    titulo: 'Erros comuns do Python e como resolver',
    descricao:
      'Os erros mais comuns do Python explicados em português: SyntaxError, NameError, TypeError, IndentationError e outros, com exemplo e solução.',
    migalhas: [['/erros-do-python/', 'Erros comuns do Python']],
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Erros comuns do Python',
        itemListElement: erros.map((d, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: d.meta.erro,
          url: abs(`/erros-do-python/${d.slug}/`),
        })),
      },
    ],
    corpo: () => `<header class="curso-topo">
<p class="sobretitulo"># sem pânico</p>
<h1>Erros comuns do Python e como resolver</h1>
<p class="lide">Mensagem de erro não é bronca: é uma pista. Escolha o erro que apareceu para você e veja o que ele significa, um exemplo que causa o erro e como consertar.</p>
<p>Novo por aqui? A aula <a href="${esc(url('/python/erros-sao-normais/'))}">Erros são normais</a> ensina a ler qualquer mensagem do Python.</p>
</header>
<ul class="grade-cartoes grade-erros">
${erros.map(d => `<li><h2><a href="${esc(url(`/erros-do-python/${d.slug}/`))}"><code>${esc(d.meta.erro)}</code></a></h2><p>${esc(d.meta.resumo)}</p></li>`).join('\n')}
</ul>`,
  });
  for (const doc of erros) {
    const caminho = `/erros-do-python/${doc.slug}/`;
    let faqs = [];
    const outros = erros.filter(d => d !== doc);
    pagina({
      caminho,
      titulo: doc.meta.titulo,
      descricao: doc.meta.descricao,
      tipoOg: 'article',
      migalhas: [
        ['/erros-do-python/', 'Erros comuns do Python'],
        [caminho, doc.meta.erro],
      ],
      get jsonld() {
        return [
          {
            '@context': 'https://schema.org',
            '@type': 'TechArticle',
            headline: doc.meta.titulo,
            description: doc.meta.descricao,
            url: abs(caminho),
            inLanguage: 'pt-BR',
            proficiencyLevel: 'Beginner',
            author: m.organizacao,
            publisher: m.organizacao,
          },
          ...(faqs.length ? [m.faqJsonLd(faqs)] : []),
        ];
      },
      corpo: () => {
        const r = m.corpoDoDocumento(doc);
        faqs = r.faqs;
        return `<article class="aula">
<header class="aula-topo">
<p class="sobretitulo"># erros comuns do Python</p>
<h1>${esc(doc.meta.titulo)}</h1>
<p class="lide">${esc(doc.meta.resumo)}</p>
</header>
${r.html}
<section class="relacionados" aria-labelledby="outros-erros">
<h2 id="outros-erros">Outros erros comuns</h2>
<ul class="lista-compacta">${outros.map(d => `<li><a href="${esc(url(`/erros-do-python/${d.slug}/`))}"><code>${esc(d.meta.erro)}</code></a></li>`).join('')}</ul>
<p>Para aprender a ler qualquer mensagem de erro, veja a aula <a href="${esc(url('/python/erros-sao-normais/'))}">Erros são normais</a>. Para testar um código, use o <a href="${esc(url('/interpretador-python-online/'))}">interpretador Python online</a>.</p>
</section>
</article>`;
      },
    });
  }
}

// ---------- guias ----------
if (guias.length) {
  pagina({
    caminho: '/guias/',
    titulo: 'Guias para quem está começando a programar',
    descricao:
      'Guias diretos para iniciantes: como aprender a programar do zero, para que serve o Python, quanto tempo leva, como instalar e como buscar o primeiro emprego.',
    migalhas: [['/guias/', 'Guias']],
    corpo: () => `<header class="curso-topo">
<p class="sobretitulo"># antes de começar</p>
<h1>Guias para quem está começando</h1>
<p class="lide">Respostas diretas para as dúvidas mais comuns de quem quer aprender a programar, sem promessa milagrosa.</p>
</header>
<ul class="grade-cartoes">
${guias.map(d => `<li><h2><a href="${esc(url(`/guias/${d.slug}/`))}">${esc(d.meta.titulo)}</a></h2><p>${esc(d.meta.resumo)}</p></li>`).join('\n')}
</ul>
${m.afiliados()}`,
  });
  for (const doc of guias) {
    const caminho = `/guias/${doc.slug}/`;
    let faqs = [];
    const [ano, mes, dia] = doc.meta.atualizado.split('-');
    pagina({
      caminho,
      titulo: doc.meta.titulo,
      descricao: doc.meta.descricao,
      tipoOg: 'article',
      lastmod: doc.meta.atualizado,
      migalhas: [
        ['/guias/', 'Guias'],
        [caminho, doc.meta.titulo],
      ],
      get jsonld() {
        return [
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: doc.meta.titulo,
            description: doc.meta.descricao,
            url: abs(caminho),
            inLanguage: 'pt-BR',
            dateModified: doc.meta.atualizado,
            datePublished: doc.meta.atualizado,
            image: abs('/og.png'),
            author: m.organizacao,
            publisher: m.organizacao,
          },
          ...(faqs.length ? [m.faqJsonLd(faqs)] : []),
        ];
      },
      corpo: () => {
        const r = m.corpoDoDocumento(doc);
        faqs = r.faqs;
        return `<article class="aula">
<header class="aula-topo">
<p class="sobretitulo"># guia</p>
<h1>${esc(doc.meta.titulo)}</h1>
<p class="lide">${esc(doc.meta.resumo)}</p>
<p class="nota">Por Equipe ${esc(config.nome)} · atualizado em ${esc(`${dia}/${mes}/${ano}`)}</p>
</header>
${r.html}
<section class="relacionados" aria-labelledby="outros-guias">
<h2 id="outros-guias">Leia também</h2>
<ul>${guias
          .filter(d => d !== doc)
          .map(d => `<li><a href="${esc(url(`/guias/${d.slug}/`))}">${esc(d.meta.titulo)}</a></li>`)
          .join('')}</ul>
<p><a class="botao botao-principal" href="${esc(url('/python/'))}">Começar o curso Python do Zero</a></p>
</section>
${m.afiliados()}
</article>`;
      },
    });
  }
}

// ---------- glossário ----------
if (glossario.length) {
  const letras = [...new Set(glossario.map(t => t.termo[0].normalize('NFD')[0].toUpperCase()))];
  pagina({
    caminho: '/glossario/',
    titulo: 'Glossário de programação para iniciantes',
    descricao: `Glossário de programação em português, com ${glossario.length} termos explicados de forma simples: variável, função, laço, string, lista, bug e muito mais.`,
    migalhas: [['/glossario/', 'Glossário']],
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'DefinedTermSet',
        name: 'Glossário de programação para iniciantes',
        url: abs('/glossario/'),
        inLanguage: 'pt-BR',
        hasDefinedTerm: glossario.map(t => ({
          '@type': 'DefinedTerm',
          name: t.termo,
          description: t.definicao.slice(0, 300),
          url: abs(`/glossario/#${t.slug}`),
        })),
      },
    ],
    corpo: () => `<header class="curso-topo">
<p class="sobretitulo"># dicionário de quem programa</p>
<h1>Glossário de programação para iniciantes</h1>
<p class="lide">${glossario.length} palavras que aparecem o tempo todo em aulas, vídeos e mensagens de erro, explicadas em português simples.</p>
<nav class="indice-letras" aria-label="Letras"><ul>${letras.map(l => `<li><a href="#letra-${esc(l.toLowerCase())}">${esc(l)}</a></li>`).join('')}</ul></nav>
</header>
<div class="glossario">
${letras
  .map(
    l => `<section aria-labelledby="letra-${esc(l.toLowerCase())}"><h2 id="letra-${esc(l.toLowerCase())}" class="letra">${esc(l)}</h2><dl>
${glossario
  .filter(t => t.termo[0].normalize('NFD')[0].toUpperCase() === l)
  .map(
    t => `<div class="termo" id="${esc(t.slug)}"><dt>${esc(t.termo)}</dt><dd class="prosa">${m.md(t.blocos)}</dd></div>`
  )
  .join('\n')}
</dl></section>`
  )
  .join('\n')}
</div>
<p>Quer ver essas ideias funcionando? Comece o <a href="${esc(url('/python/'))}">curso Python do Zero</a>.</p>`,
  });
}

// ---------- arquivos estáticos ----------
const pastaAtivos = join(DIST, 'assets', `v-${versao}`);
for (const pasta of ['css', 'js', 'py'])
  cpSync(join(RAIZ, 'src', pasta), join(pastaAtivos, pasta), { recursive: true });
escrever(`assets/v-${versao}/dados/curso.json`, JSON.stringify(mapa));
const destinoPyodide = join(DIST, 'assets', `pyodide-${versaoPyodide}`);
mkdirSync(destinoPyodide, { recursive: true });
for (const f of ARQUIVOS_PYODIDE) cpSync(join(pastaPyodide, f), join(destinoPyodide, f));
writeFileSync(
  join(destinoPyodide, 'LICENCA.txt'),
  `Pyodide ${versaoPyodide}\nhttps://github.com/pyodide/pyodide\nLicença: Mozilla Public License 2.0 (https://www.mozilla.org/MPL/2.0/)\nInclui o CPython (licença PSF: https://docs.python.org/3/license.html).\nArquivos copiados sem alteração do pacote npm "pyodide".\n`
);
if (existsSync(join(RAIZ, 'src', 'estatico'))) cpSync(join(RAIZ, 'src', 'estatico'), DIST, { recursive: true });

escrever('og.png', imagemOg('CÓDIGO DO ZERO', 'OLÁ, MUNDO!', 'CURSO DE PYTHON GRÁTIS, DIRETO NO NAVEGADOR'));
const png32 = icone(32);
const ico = Buffer.alloc(22);
ico.writeUInt16LE(0, 0);
ico.writeUInt16LE(1, 2);
ico.writeUInt16LE(1, 4);
ico[6] = 32;
ico[7] = 32;
ico[8] = 0;
ico[9] = 0;
ico.writeUInt16LE(1, 10);
ico.writeUInt16LE(24, 12);
ico.writeUInt32LE(png32.length, 14);
ico.writeUInt32LE(22, 18);
escrever('favicon.ico', Buffer.concat([ico, png32]));
escrever('icone-180.png', icone(180));
escrever('icone-192.png', icone(192));
escrever('icone-512.png', icone(512));
escrever(
  'favicon.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#1b1a2e"/><path d="M19 16h-9v32h9v-5h-4V21h4zM45 16h9v32h-9v-5h4V21h-4z" fill="#ffbe2e"/><path d="M27 18h10v4h4v20h-4v4H27v-4h-4V22h4zm1 5v18h8V23z" fill="#faf7f0" fill-rule="evenodd"/><path d="M29 36l5-9v4l-5 9z" fill="#faf7f0"/></svg>\n`
);
escrever(
  'manifest.webmanifest',
  JSON.stringify(
    {
      name: `${config.nome}: curso de Python grátis`,
      short_name: config.nome,
      description: 'Curso gratuito e interativo de Python em português.',
      lang: 'pt-BR',
      dir: 'ltr',
      start_url: `${config.basePath}/`,
      scope: `${config.basePath}/`,
      display: 'standalone',
      background_color: '#1b1a2e',
      theme_color: '#1b1a2e',
      icons: [
        { src: `${config.basePath}/icone-192.png`, sizes: '192x192', type: 'image/png' },
        { src: `${config.basePath}/icone-512.png`, sizes: '512x512', type: 'image/png' },
        { src: `${config.basePath}/icone-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2
  )
);
escrever('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`);
escrever(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paginas
    .filter(p => !p.noindex)
    .map(p => `<url><loc>${esc(abs(p.caminho))}</loc>${p.lastmod ? `<lastmod>${esc(p.lastmod)}</lastmod>` : ''}</url>`)
    .join('\n')}\n</urlset>\n`
);
escrever('_headers', montarHeaders(config));
escrever('.nojekyll', '');
if (config.emailContato) {
  const expira = new Date(Date.now() + 330 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  escrever(
    '.well-known/security.txt',
    `Contact: mailto:${config.emailContato}\nExpires: ${expira}T00:00:00.000Z\nPreferred-Languages: pt-BR, en\nCanonical: ${abs('/.well-known/security.txt')}\nPolicy: ${abs('/privacidade/')}\n`
  );
}

// ---------- conferências finais ----------
const vistos = { titulo: new Map(), descricao: new Map() };
for (const p of paginas) {
  for (const campo of ['titulo', 'descricao']) {
    if (vistos[campo].has(p[campo]))
      throw new Error(`${campo} repetido em ${p.caminho} e ${vistos[campo].get(p[campo])}: "${p[campo]}"`);
    vistos[campo].set(p[campo], p.caminho);
  }
  if (p.descricao.length > 175) throw new Error(`descrição longa demais (${p.descricao.length}) em ${p.caminho}`);
}

const cor = (n, t) => (process.stdout.isTTY ? `\u001b[${n}m${t}\u001b[0m` : t);
console.log(
  `Build pronto em ${((Date.now() - inicio) / 1000).toFixed(1)}s: ${paginas.length} páginas em ${DIST.replace(RAIZ, '')}/ (versão ${versao})`
);
console.log(
  `  aulas publicadas: ${publicadas.length} de ${aulasEmOrdem.length} | exercícios de aula: ${totalExerciciosAula} | extras: ${extras.exercicios.length} | erros: ${erros.length} | guias: ${guias.length} | termos: ${glossario.length}`
);
console.log(
  `  Pyodide ${versaoPyodide} (Python ${versaoPython}), cerca de ${tamanhoPython} MB comprimido; ${saidas.size} exemplos executados para gerar as saídas`
);
if (!config.emailContato) {
  console.log(cor('1;33', '\n  ATENÇÃO: "emailContato" está vazio em site.config.json.'));
  console.log(
    cor(
      '1;33',
      '  Preencha antes de ligar anúncios ou estatísticas: a Política de Privacidade precisa de um canal de contato (LGPD)'
    )
  );
  console.log(cor('1;33', '  e o arquivo /.well-known/security.txt só é gerado com esse campo preenchido.\n'));
  if (config.temConsentimento)
    console.log(cor('1;31', '  AdSense/GA4 estão configurados SEM e-mail de contato. Não publique assim.\n'));
}
