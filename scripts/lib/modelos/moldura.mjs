// Moldura de todas as páginas: <head>, topo, migalhas e rodapé.
import { esc, jsonParaHtml } from '../../../src/js/nucleo/escape.js';
import { montarCsp } from '../csp.mjs';
import { modulosDe } from '../modulos-js.mjs';

const MENU = [
  ['/python/', 'Curso'],
  ['/exercicios-de-python-resolvidos/', 'Exercícios'],
  ['/erros-do-python/', 'Erros comuns'],
  ['/guias/', 'Guias'],
  ['/interpretador-python-online/', 'Interpretador'],
  ['/progresso/', 'Meu progresso'],
];

// O editor é importado em cadeia; sem este aviso o navegador só descobre cada arquivo depois de baixar o anterior.
const MODULOS_DO_LABORATORIO = modulosDe('laboratorio.js');

export function criarMoldura(site, { url, abs, ativo }, anuncio) {
  const { config, versao } = site;
  const base = config.basePath;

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

  /** O que o JavaScript das páginas precisa saber do build. */
  function atributosDoHtml() {
    return [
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
  }

  const precarga = p =>
    p.corpo.includes('data-lab=')
      ? MODULOS_DO_LABORATORIO.map(m => `\n<link rel="modulepreload" href="${esc(ativo(`js/${m}`))}">`).join('')
      : '';

  function cabeca(p) {
    const titulo = p.tituloCompleto || `${p.titulo} | ${config.nome}`;
    const canonica = abs(p.caminho);
    const python = !!p.python;
    const jsonld = [...(p.jsonld || [])];
    if (p.migalhas && p.migalhas.length) jsonld.push(migalhasJsonLd(p.migalhas, p.caminho));
    return `<meta charset="utf-8">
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
<script type="module" src="${esc(ativo('js/site.js'))}"></script>${precarga(p)}
${jsonld.map(j => `<script type="application/ld+json">${jsonParaHtml(j)}</script>`).join('\n')}`;
  }

  function topo(caminho) {
    return `<header class="topo">
<div class="largura topo-linha">
<a class="marca" href="${esc(url('/'))}"><span class="marca-simbolo" aria-hidden="true">[0]</span><span class="marca-nome">${esc(config.nome)}</span></a>
<nav class="menu" aria-label="Principal"><ul>${MENU.map(([c, t]) => `<li><a href="${esc(url(c))}"${caminho.startsWith(c) ? ' aria-current="true"' : ''}>${esc(t)}</a></li>`).join('')}</ul></nav>
</div>
</header>`;
  }

  function rodape() {
    return `<footer class="rodape">
<div class="largura rodape-grade">
<div><p class="marca marca-rodape"><span class="marca-simbolo" aria-hidden="true">[0]</span><span class="marca-nome">${esc(config.nome)}</span></p><p>Curso de Python gratuito, em português, que roda no seu navegador. Sem cadastro.</p><p class="nota">Material elaborado com apoio de inteligência artificial e testado automaticamente: todas as soluções rodam nos testes antes de cada publicação.</p></div>
<nav aria-label="Aprender"><h2>Aprender</h2><ul><li><a href="${esc(url('/python/'))}">Curso Python do Zero</a></li><li><a href="${esc(url('/exercicios-de-python-resolvidos/'))}">Exercícios resolvidos</a></li><li><a href="${esc(url('/erros-do-python/'))}">Erros comuns do Python</a></li><li><a href="${esc(url('/glossario/'))}">Glossário</a></li><li><a href="${esc(url('/guias/'))}">Guias para iniciantes</a></li><li><a href="${esc(url('/interpretador-python-online/'))}">Interpretador Python online</a></li></ul></nav>
<nav aria-label="Você"><h2>Você</h2><ul><li><a href="${esc(url('/progresso/'))}">Meu progresso</a></li><li><a href="${esc(url('/certificado/'))}">Certificado</a></li></ul></nav>
<nav aria-label="O site"><h2>O site</h2><ul><li><a href="${esc(url('/sobre/'))}">Sobre</a></li><li><a href="${esc(url('/contato/'))}">Contato</a></li><li><a href="${esc(url('/privacidade/'))}">Política de Privacidade</a></li><li><a href="${esc(url('/termos/'))}">Termos de Uso</a></li>${config.temConsentimento ? '<li><button type="button" class="link-botao" data-abrir-consentimento>Preferências de privacidade</button></li>' : ''}</ul></nav>
</div>
<p class="largura rodape-fim">© ${site.ano} Equipe ${esc(config.nome)}. Curso livre, sem vínculo com o MEC.</p>
</footer>`;
  }

  /**
   * @param p { caminho, titulo, tituloCompleto?, descricao, corpo, migalhas?, jsonld?, tipoOg?, noindex?, classe?, semAnuncio? }
   */
  function layout(p) {
    return `<!doctype html>
<html lang="pt-BR" ${atributosDoHtml()}>
<head>
${cabeca(p)}
</head>
<body class="${esc(p.classe || '')}">
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
${topo(p.caminho)}
<main id="conteudo" class="largura">
${migalhasHtml(p.migalhas)}
${p.corpo}
${p.semAnuncio ? '' : anuncio('conteudo')}
</main>
${rodape()}
</body>
</html>
`;
  }

  return layout;
}
