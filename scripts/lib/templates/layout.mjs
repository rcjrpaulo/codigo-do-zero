// Layout of every page: <head>, header, breadcrumbs and footer.
import { esc, jsonForHtml } from '../../../src/js/core/escape.js';
import { buildCsp } from '../csp.mjs';
import { modulesOf } from '../js-modules.mjs';

const MENU = [
  ['/python/', 'Curso'],
  ['/exercicios-de-python-resolvidos/', 'Exercícios'],
  ['/erros-do-python/', 'Erros comuns'],
  ['/guias/', 'Guias'],
  ['/interpretador-python-online/', 'Interpretador'],
  ['/progresso/', 'Meu progresso'],
];

// The editor is imported in a chain; without this the browser only finds each file after downloading the previous one.
const LAB_MODULES = modulesOf('lab.js');

export function createLayout(site, { url, abs, asset }, ad) {
  const { config, version } = site;
  const base = config.basePath;

  function breadcrumbsHtml(list) {
    if (!list || !list.length) return '';
    const items = [['/', 'Início'], ...list];
    return `<nav class="breadcrumbs" aria-label="Você está em"><ol>${items.map(([c, t], i) => (i === items.length - 1 ? `<li aria-current="page">${esc(t)}</li>` : `<li><a href="${esc(url(c))}">${esc(t)}</a></li>`)).join('')}</ol></nav>`;
  }
  const breadcrumbsJsonLd = (list, path) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [['/', 'Início'], ...list].map(([c, t], i, all) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t,
      item: abs(i === all.length - 1 ? path : c),
    })),
  });

  /** What the JavaScript of the pages needs to know from the build. */
  function htmlAttributes() {
    return [
      `data-base="${esc(base)}"`,
      `data-assets="${esc(`${base}/assets/v-${version}/`)}"`,
      `data-pyodide="${esc(`${base}/assets/pyodide-${site.pyodideVersion}/`)}"`,
      `data-python-size="${esc(site.pythonSize)}"`,
      `data-error-pages="${esc([...site.publishedErrors].join(' '))}"`,
      config.hasAds ? `data-ads="${esc(config.adsenseClient)}"` : '',
      config.hasAds && config.nonPersonalizedAds ? 'data-ads-npa' : '',
      config.hasAnalytics ? `data-ga="${esc(config.ga4Id)}"` : '',
    ]
      .filter(Boolean)
      .join(' ');
  }

  const preload = p =>
    p.body.includes('data-lab=')
      ? LAB_MODULES.map(m => `\n<link rel="modulepreload" href="${esc(asset(`js/${m}`))}">`).join('')
      : '';

  function head(p) {
    const title = p.fullTitle || `${p.title} | ${config.name}`;
    const canonical = abs(p.path);
    const python = !!p.python;
    const jsonld = [...(p.jsonld || [])];
    if (p.breadcrumbs && p.breadcrumbs.length) jsonld.push(breadcrumbsJsonLd(p.breadcrumbs, p.path));
    return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${esc(buildCsp(config, { python }))}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title>
<meta name="description" content="${esc(p.description)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(canonical)}">`}
<meta property="og:type" content="${esc(p.ogType || 'website')}">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${esc(config.name)}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(abs('/og.png'))}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(config.name)}: curso de Python grátis, direto no navegador">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(p.title)}">
<meta name="twitter:description" content="${esc(p.description)}">
<meta name="twitter:image" content="${esc(abs('/og.png'))}">
<meta name="theme-color" content="#1b1a2e">
<link rel="icon" href="${esc(url('/favicon.svg'))}" type="image/svg+xml">
<link rel="icon" href="${esc(url('/favicon.ico'))}" sizes="32x32">
<link rel="apple-touch-icon" href="${esc(url('/icone-180.png'))}">
<link rel="manifest" href="${esc(url('/manifest.webmanifest'))}">
<link rel="stylesheet" href="${esc(asset('css/site.css'))}">
<script type="module" src="${esc(asset('js/site.js'))}"></script>${preload(p)}
${jsonld.map(j => `<script type="application/ld+json">${jsonForHtml(j)}</script>`).join('\n')}`;
  }

  function top(path) {
    return `<header class="header">
<div class="width header-row">
<a class="brand" href="${esc(url('/'))}"><span class="brand-symbol" aria-hidden="true">[0]</span><span class="brand-name">${esc(config.name)}</span></a>
<nav class="menu" aria-label="Principal"><ul>${MENU.map(([c, t]) => `<li><a href="${esc(url(c))}"${path.startsWith(c) ? ' aria-current="true"' : ''}>${esc(t)}</a></li>`).join('')}</ul></nav>
</div>
</header>`;
  }

  function footer() {
    return `<footer class="footer">
<div class="width footer-grid">
<div><p class="brand brand-footer"><span class="brand-symbol" aria-hidden="true">[0]</span><span class="brand-name">${esc(config.name)}</span></p><p>Curso de Python gratuito, em português, que roda no seu navegador. Sem cadastro.</p><p class="note">Material elaborado com apoio de inteligência artificial e testado automaticamente: todas as soluções rodam nos testes antes de cada publicação.</p></div>
<nav aria-label="Aprender"><h2>Aprender</h2><ul><li><a href="${esc(url('/python/'))}">Curso Python do Zero</a></li><li><a href="${esc(url('/exercicios-de-python-resolvidos/'))}">Exercícios resolvidos</a></li><li><a href="${esc(url('/erros-do-python/'))}">Erros comuns do Python</a></li><li><a href="${esc(url('/glossario/'))}">Glossário</a></li><li><a href="${esc(url('/guias/'))}">Guias para iniciantes</a></li><li><a href="${esc(url('/interpretador-python-online/'))}">Interpretador Python online</a></li></ul></nav>
<nav aria-label="Você"><h2>Você</h2><ul><li><a href="${esc(url('/progresso/'))}">Meu progresso</a></li><li><a href="${esc(url('/certificado/'))}">Certificado</a></li></ul></nav>
<nav aria-label="O site"><h2>O site</h2><ul><li><a href="${esc(url('/sobre/'))}">Sobre</a></li><li><a href="${esc(url('/contato/'))}">Contato</a></li><li><a href="${esc(url('/privacidade/'))}">Política de Privacidade</a></li><li><a href="${esc(url('/termos/'))}">Termos de Uso</a></li>${config.hasConsent ? '<li><button type="button" class="link-button" data-open-consent>Preferências de privacidade</button></li>' : ''}</ul></nav>
</div>
<p class="width footer-end">© ${site.year} Equipe ${esc(config.name)}. Curso livre, sem vínculo com o MEC.</p>
</footer>`;
  }

  /**
   * @param p { path, title, fullTitle?, description, body, breadcrumbs?, jsonld?, ogType?, noindex?, className?, withoutAds? }
   */
  function layout(p) {
    return `<!doctype html>
<html lang="pt-BR" ${htmlAttributes()}>
<head>
${head(p)}
</head>
<body class="${esc(p.className || '')}">
<a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
${top(p.path)}
<main id="conteudo" class="width">
${breadcrumbsHtml(p.breadcrumbs)}
${p.body}
${p.withoutAds ? '' : ad('content')}
</main>
${footer()}
</body>
</html>
`;
  }

  return layout;
}
