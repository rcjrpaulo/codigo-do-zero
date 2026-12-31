// Modelos de HTML do site. Tudo o que é variável passa por esc().
import { esc, jsonParaHtml } from '../../src/js/nucleo/escape.js';
import { realcarPython } from '../../src/js/nucleo/realce.js';
import { explicarErro } from '../../src/js/nucleo/erros-python.js';
import { markdownDeBlocos, inline, textoDeBlocos } from './markdown.mjs';
import { lerInfoPython } from './conteudo.mjs';
import { montarCsp } from './csp.mjs';

export const chaveDoExemplo = (codigo, entradas) => `${codigo}\u0000${(entradas || []).join('\n')}`;

const MENU = [
  ['/python/', 'Curso'],
  ['/exercicios-de-python-resolvidos/', 'Exercícios'],
  ['/erros-do-python/', 'Erros comuns'],
  ['/guias/', 'Guias'],
  ['/interpretador-python-online/', 'Interpretador'],
  ['/progresso/', 'Meu progresso'],
];

export function criarModelos(site) {
  const { config, versao, saidas } = site;
  const base = config.basePath;
  const url = caminho => `${base}${caminho}`;
  const abs = caminho => `${config.baseUrl}${caminho}`;
  const ativo = caminho => `${base}/assets/v-${versao}/${caminho}`;

  // ---------- blocos de código ----------
  function saidaEstatica(r) {
    if (!r) return '';
    let html = '';
    const corpo = (r.eventos || [])
      .map(([tipo, t]) =>
        tipo === 'entrada'
          ? `<span class="digitado">${esc(t)}</span>`
          : tipo === 'aviso'
            ? `<span class="aviso-saida">${esc(t)}</span>`
            : esc(t)
      )
      .join('');
    if (corpo) html += `<pre class="saida">${corpo}</pre>`;
    if (r.erro) {
      const e = explicarErro(r.erro);
      html += `<pre class="saida saida-erro">${esc(r.erro.texto)}</pre>`;
      html += `<div class="erro-explicado"><p class="erro-titulo">${esc(e.titulo)}${e.linha ? ` <span class="erro-linha">linha ${e.linha}</span>` : ''}</p><p>${esc(e.explicacao)}</p>${e.dicas.length ? `<ul>${e.dicas.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}${e.pagina && site.errosPublicados.has(e.pagina) ? `<p><a href="${esc(url(`/erros-do-python/${e.pagina}/`))}">Entenda o ${esc(e.tipo)}</a></p>` : ''}</div>`;
    }
    if (!html) html = '<p class="saida-vazia">(este programa não mostra nada na tela)</p>';
    return `<div class="lab-saida" data-estatica><p class="rotulo-saida">Saída</p>${html}</div>`;
  }

  function codigoHtml(info, texto) {
    const op = lerInfoPython(info);
    if (!op) {
      if (info.trim() === 'saida')
        return `<figure class="quadro-saida"><figcaption>Saída esperada</figcaption><pre class="saida">${esc(texto)}</pre></figure>\n`;
      return `<pre class="codigo codigo-puro"><code>${esc(texto)}</code></pre>\n`;
    }
    const pre = `<pre class="codigo" tabindex="0"><code class="py">${realcarPython(texto)}</code></pre>`;
    if (op.estatico) return `${pre}\n`;
    site.usouPython = true;
    const r = saidas.get(chaveDoExemplo(texto, op.entradas));
    const attrs = [
      'class="lab"',
      'data-lab="exemplo"',
      op.entradas.length ? `data-entradas="${esc(op.entradas.join('\n'))}"` : '',
    ]
      .filter(Boolean)
      .join(' ');
    return `<div ${attrs}>${pre}${saidaEstatica(r)}</div>\n`;
  }

  function md(blocos, extra = {}) {
    return markdownDeBlocos(blocos, { base, codigo: codigoHtml, ...extra });
  }
  const mdInline = texto => inline(texto, { base });

  // ---------- exercício ----------
  function testeHtml(t) {
    const partes = [];
    for (const [nome, conteudo] of Object.entries(t.arquivos))
      partes.push(`<dt>Arquivo <code>${esc(nome)}</code></dt><dd><pre class="saida">${esc(conteudo)}</pre></dd>`);
    if (t.entrada.length)
      partes.push(`<dt>Entradas</dt><dd><pre class="saida">${esc(t.entrada.join('\n'))}</pre></dd>`);
    if (t.saida !== undefined)
      partes.push(
        `<dt>${t.modo === 'contem' ? 'A saída precisa conter' : 'Saída esperada'}</dt><dd><pre class="saida">${esc(t.saida)}</pre></dd>`
      );
    if (t.chamada !== undefined)
      partes.push(
        `<dt>Depois de rodar o seu código</dt><dd><code>${esc(t.chamada)}</code> precisa valer <code>${esc(t.esperado)}</code></dd>`
      );
    for (const [nome, conteudo] of Object.entries(t.arquivosEsperados))
      partes.push(
        `<dt>Arquivo <code>${esc(nome)}</code> no final</dt><dd><pre class="saida">${esc(conteudo)}</pre></dd>`
      );
    return `<li><p class="teste-nome">${esc(t.nome)}</p><dl>${partes.join('')}</dl></li>`;
  }

  function exercicioHtml(ex, op = {}) {
    site.usouPython = true;
    const h = op.semTitulo ? null : op.nivel || 'h3';
    const dados = {
      id: ex.idGlobal,
      inicial: ex.inicial,
      testes: ex.testes.map(t => ({
        nome: t.nome,
        entrada: t.entrada,
        modo: t.modo,
        ...(t.saida !== undefined ? { saida: t.saida } : {}),
        ...(t.chamada !== undefined ? { chamada: t.chamada, esperado: t.esperado } : {}),
        ...(Object.keys(t.arquivos).length ? { arquivos: t.arquivos } : {}),
        ...(Object.keys(t.arquivosEsperados).length ? { arquivosEsperados: t.arquivosEsperados } : {}),
        ...(t.semente !== undefined ? { semente: t.semente } : {}),
      })),
    };
    const usaEntrada = ex.testes.some(t => t.entrada.length);
    return `<section class="exercicio" id="exercicio-${esc(ex.id)}" data-exercicio="${esc(ex.idGlobal)}"${op.solucaoLivre ? ' data-solucao-livre' : ''}>
${h ? `<header class="exercicio-topo"><p class="exercicio-num">Exercício ${op.numero}</p><${h}>${esc(ex.titulo)}</${h}></header>` : ''}
<div class="enunciado prosa">${md(ex.enunciado)}</div>
<div class="lab" data-lab="exercicio"${usaEntrada ? ' data-usa-entrada' : ''}>
<p class="rotulo-codigo">${ex.inicial.trim() ? 'Código inicial' : 'Seu código'}</p>
<pre class="codigo" tabindex="0"><code class="py">${ex.inicial.trim() ? realcarPython(ex.inicial) : '# Escreva aqui o seu código'}</code></pre>
<noscript><p class="aviso-noscript">Para rodar e corrigir o código nesta página, ative o JavaScript do navegador. As dicas e a solução comentada abaixo funcionam sem ele.</p></noscript>
</div>
<details class="testes-lista"><summary>Ver ${ex.testes.length === 1 ? 'o teste' : `os ${ex.testes.length} testes`} da correção</summary><ol>${ex.testes.map(testeHtml).join('')}</ol></details>
<div class="dicas">${ex.dicas.map((d, i) => `<details class="dica"><summary>Dica ${i + 1} de ${ex.dicas.length}</summary><div class="prosa">${md(d)}</div></details>`).join('')}</div>
<details class="solucao"><summary>Solução comentada</summary><div class="solucao-corpo"><pre class="codigo" tabindex="0"><code class="py">${realcarPython(ex.solucao.codigo)}</code></pre><div class="prosa">${md(ex.solucao.explicacao)}</div></div></details>
<script type="application/json" class="dados-exercicio">${jsonParaHtml(dados)}</script>
</section>\n`;
  }

  function quizHtml(quiz, slugAula) {
    return `<section class="quiz" data-quiz="${esc(slugAula)}" aria-labelledby="quiz-titulo">
<h2 id="quiz-titulo">Mini-quiz</h2>
<p class="quiz-intro">Responda para fixar. Não vale nota e você pode tentar de novo.</p>
${quiz.perguntas
  .map(
    (p, i) => `<div class="quiz-pergunta" data-certa="${p.certa}">
<fieldset><legend><span class="quiz-num">${i + 1}.</span> ${mdInline(p.pergunta)}</legend>
${p.opcoes.map((o, k) => `<label class="quiz-opcao"><input type="radio" name="quiz-${i}" value="${k}"> <span>${mdInline(o)}</span></label>`).join('\n')}
</fieldset>
<p class="quiz-retorno" role="status" hidden></p>
<details class="quiz-resposta"><summary>Ver resposta</summary><p><strong>Resposta:</strong> ${mdInline(p.opcoes[p.certa])}. ${mdInline(p.explicacao)}</p></details>
</div>`
  )
  .join('\n')}
</section>\n`;
  }

  function faqHtml(itens, titulo = 'Perguntas frequentes') {
    return `<section class="faq"><h2 id="perguntas-frequentes">${esc(titulo)}</h2>${itens.map(it => `<details><summary>${mdInline(it.pergunta)}</summary><p>${mdInline(it.resposta)}</p></details>`).join('\n')}</section>\n`;
  }
  const faqJsonLd = itens => ({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: itens.map(it => ({
      '@type': 'Question',
      name: textoDeBlocos([{ tipo: 'linhas', linhas: [it.pergunta] }]),
      acceptedAnswer: { '@type': 'Answer', text: textoDeBlocos([{ tipo: 'linhas', linhas: [it.resposta] }]) },
    })),
  });

  /** Renderiza os blocos de primeiro nível de um documento (md, exercicio, quiz, faq). */
  function corpoDoDocumento(doc, op = {}) {
    let html = '';
    let n = 0;
    const faqs = [];
    let abriuExercicios = false;
    for (const b of doc.blocos) {
      if (b.tipo === 'md') html += `<div class="prosa">${md(b.blocos)}</div>\n`;
      else if (b.tipo === 'exercicio') {
        if (!abriuExercicios && op.tituloExercicios) {
          html += `<h2 id="exercicios" class="titulo-secao">${esc(op.tituloExercicios)}</h2>\n<p class="exercicios-intro">Escreva o código, toque em <strong>Verificar</strong> e veja o resultado na hora. Travou? Abra uma dica.</p>\n`;
          abriuExercicios = true;
        }
        n += 1;
        html += exercicioHtml(b, { numero: n, ...op.exercicio });
      } else if (b.tipo === 'quiz') html += quizHtml(b, doc.slug);
      else if (b.tipo === 'faq') {
        html += faqHtml(b.itens);
        faqs.push(...b.itens);
      }
    }
    return { html, faqs };
  }

  // ---------- layout ----------
  function migalhasHtml(lista) {
    if (!lista || !lista.length) return '';
    const itens = [['/', 'Início'], ...lista];
    return `<nav class="migalhas" aria-label="Você está em"><ol>${itens.map(([c, t], i) => (i === itens.length - 1 ? `<li aria-current="page">${esc(t)}</li>` : `<li><a href="${esc(url(c))}">${esc(t)}</a></li>`)).join('')}</ol></nav>`;
  }
  const migalhasJsonLd = (lista, caminho) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [['/', 'Início'], ...lista].map(([c, t], i, todos) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t,
      item: abs(i === todos.length - 1 ? caminho : c),
    })),
  });

  const organizacao = { '@type': 'Organization', name: config.nome, url: abs('/') };

  function anuncio(posicao) {
    if (!config.temAnuncios || !config.adsenseSlots[posicao]) return '';
    return `<aside class="ad-slot" data-ad-slot="${esc(config.adsenseSlots[posicao])}" aria-label="Publicidade" hidden><p class="ad-rotulo">Publicidade</p></aside>`;
  }

  function apoio() {
    if (!config.pixChave) return '';
    return `<section class="apoio" aria-labelledby="apoio-titulo"><h2 id="apoio-titulo">Apoie o projeto</h2><p>O ${esc(config.nome)} é gratuito. Se ele te ajudou e você quiser contribuir com qualquer valor, a chave Pix é:</p><p class="pix"><code id="pix-chave">${esc(config.pixChave)}</code> <button type="button" class="botao botao-leve" data-copiar="#pix-chave">Copiar chave</button> <span class="copiado" role="status"></span></p><p class="nota">A contribuição é voluntária e não dá acesso a nada extra: todo o conteúdo continua aberto para todos.</p></section>`;
  }

  function afiliados() {
    if (!config.afiliados.length) return '';
    return `<section class="afiliados" aria-labelledby="afiliados-titulo"><h2 id="afiliados-titulo">Indicações</h2><p class="nota">Os links abaixo são <strong>links de afiliado</strong>: se você comprar por eles, o site pode receber uma comissão, sem custo extra para você.</p><ul>${config.afiliados.map(a => `<li><a href="${esc(a.url)}" rel="sponsored noopener noreferrer" target="_blank">${esc(a.rotulo)}</a> <span class="selo-afiliado">link de afiliado</span>${a.descricao ? `<br><span class="nota">${esc(a.descricao)}</span>` : ''}</li>`).join('')}</ul></section>`;
  }

  /**
   * @param p { caminho, titulo, tituloCompleto?, descricao, corpo, migalhas?, jsonld?, tipoOg?, noindex?, classe?, semAnuncio? }
   */
  function layout(p) {
    const titulo = p.tituloCompleto || `${p.titulo} | ${config.nome}`;
    const canonica = abs(p.caminho);
    const python = !!p.python;
    const jsonld = [...(p.jsonld || [])];
    if (p.migalhas && p.migalhas.length) jsonld.push(migalhasJsonLd(p.migalhas, p.caminho));
    const dataAttrs = [
      `data-base="${esc(base)}"`,
      `data-ativos="${esc(`${base}/assets/v-${versao}/`)}"`,
      `data-pyodide="${esc(`${base}/assets/pyodide-${site.versaoPyodide}/`)}"`,
      `data-tamanho-python="${esc(site.tamanhoPython)}"`,
      `data-paginas-erro="${esc([...site.errosPublicados].join(' '))}"`,
      config.temAnuncios ? `data-ads="${esc(config.adsenseClient)}"` : '',
      config.temAnuncios && config.anunciosNaoPersonalizados ? 'data-ads-npa' : '',
      config.temEstatisticas ? `data-ga="${esc(config.ga4Id)}"` : '',
    ]
      .filter(Boolean)
      .join(' ');
    return `<!doctype html>
<html lang="pt-BR" ${dataAttrs}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${esc(montarCsp(config, { python }))}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(p.descricao)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(canonica)}">`}
<meta property="og:type" content="${esc(p.tipoOg || 'website')}">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${esc(config.nome)}">
<meta property="og:title" content="${esc(p.titulo)}">
<meta property="og:description" content="${esc(p.descricao)}">
<meta property="og:url" content="${esc(canonica)}">
<meta property="og:image" content="${esc(abs('/og.png'))}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(config.nome)}: curso de Python grátis, direto no navegador">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(p.titulo)}">
<meta name="twitter:description" content="${esc(p.descricao)}">
<meta name="twitter:image" content="${esc(abs('/og.png'))}">
<meta name="theme-color" content="#1b1a2e">
<link rel="icon" href="${esc(url('/favicon.svg'))}" type="image/svg+xml">
<link rel="icon" href="${esc(url('/favicon.ico'))}" sizes="32x32">
<link rel="apple-touch-icon" href="${esc(url('/icone-180.png'))}">
<link rel="manifest" href="${esc(url('/manifest.webmanifest'))}">
<link rel="stylesheet" href="${esc(ativo('css/site.css'))}">
<script type="module" src="${esc(ativo('js/site.js'))}"></script>
${jsonld.map(j => `<script type="application/ld+json">${jsonParaHtml(j)}</script>`).join('\n')}
</head>
<body class="${esc(p.classe || '')}">
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo">
<div class="largura topo-linha">
<a class="marca" href="${esc(url('/'))}"><span class="marca-simbolo" aria-hidden="true">[0]</span><span class="marca-nome">${esc(config.nome)}</span></a>
<nav class="menu" aria-label="Principal"><ul>${MENU.map(([c, t]) => `<li><a href="${esc(url(c))}"${p.caminho.startsWith(c) ? ' aria-current="true"' : ''}>${esc(t)}</a></li>`).join('')}</ul></nav>
</div>
</header>
<main id="conteudo" class="largura">
${migalhasHtml(p.migalhas)}
${p.corpo}
${p.semAnuncio ? '' : anuncio('conteudo')}
</main>
<footer class="rodape">
<div class="largura rodape-grade">
<div><p class="marca marca-rodape"><span class="marca-simbolo" aria-hidden="true">[0]</span><span class="marca-nome">${esc(config.nome)}</span></p><p>Curso de Python gratuito, em português, que roda no seu navegador. Sem cadastro.</p><p class="nota">Material elaborado com apoio de inteligência artificial e testado automaticamente: todas as soluções rodam nos testes antes de cada publicação.</p></div>
<nav aria-label="Aprender"><h2>Aprender</h2><ul><li><a href="${esc(url('/python/'))}">Curso Python do Zero</a></li><li><a href="${esc(url('/exercicios-de-python-resolvidos/'))}">Exercícios resolvidos</a></li><li><a href="${esc(url('/erros-do-python/'))}">Erros comuns do Python</a></li><li><a href="${esc(url('/glossario/'))}">Glossário</a></li><li><a href="${esc(url('/guias/'))}">Guias para iniciantes</a></li><li><a href="${esc(url('/interpretador-python-online/'))}">Interpretador Python online</a></li></ul></nav>
<nav aria-label="Você"><h2>Você</h2><ul><li><a href="${esc(url('/progresso/'))}">Meu progresso</a></li><li><a href="${esc(url('/certificado/'))}">Certificado</a></li></ul></nav>
<nav aria-label="O site"><h2>O site</h2><ul><li><a href="${esc(url('/sobre/'))}">Sobre</a></li><li><a href="${esc(url('/contato/'))}">Contato</a></li><li><a href="${esc(url('/privacidade/'))}">Política de Privacidade</a></li><li><a href="${esc(url('/termos/'))}">Termos de Uso</a></li>${config.temConsentimento ? '<li><button type="button" class="link-botao" data-abrir-consentimento>Preferências de privacidade</button></li>' : ''}</ul></nav>
</div>
<p class="largura rodape-fim">© ${site.ano} Equipe ${esc(config.nome)}. Curso livre, sem vínculo com o MEC.</p>
</footer>
</body>
</html>
`;
  }

  return {
    url,
    abs,
    ativo,
    md,
    mdInline,
    codigoHtml,
    exercicioHtml,
    quizHtml,
    faqHtml,
    faqJsonLd,
    corpoDoDocumento,
    layout,
    organizacao,
    anuncio,
    apoio,
    afiliados,
    saidaEstatica,
  };
}
