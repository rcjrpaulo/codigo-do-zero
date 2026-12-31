// O que o site publica além das páginas: ícones, manifest, robots, sitemap, cabeçalhos e security.txt.
import { esc } from '../../src/js/nucleo/escape.js';
import { montarHeaders } from './csp.mjs';
import { icone, imagemOg } from './png.mjs';

const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#1b1a2e"/><path d="M19 16h-9v32h9v-5h-4V21h4zM45 16h9v32h-9v-5h4V21h-4z" fill="#ffbe2e"/><path d="M27 18h10v4h4v20h-4v4H27v-4h-4V22h4zm1 5v18h8V23z" fill="#faf7f0" fill-rule="evenodd"/><path d="M29 36l5-9v4l-5 9z" fill="#faf7f0"/></svg>\n`;

/** Arquivo .ico com uma imagem PNG dentro: cabeçalho de 6 bytes, uma entrada de 16 e a imagem. */
function montarIco(png32) {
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
  return Buffer.concat([ico, png32]);
}

const montarManifest = config =>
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
  );

const montarSitemap = (paginas, abs) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paginas
    .filter(p => !p.noindex)
    .map(p => `<url><loc>${esc(abs(p.caminho))}</loc>${p.lastmod ? `<lastmod>${esc(p.lastmod)}</lastmod>` : ''}</url>`)
    .join('\n')}\n</urlset>\n`;

function montarSecurityTxt(config, abs) {
  const expira = new Date(Date.now() + 330 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  return `Contact: mailto:${config.emailContato}\nExpires: ${expira}T00:00:00.000Z\nPreferred-Languages: pt-BR, en\nCanonical: ${abs('/.well-known/security.txt')}\nPolicy: ${abs('/privacidade/')}\n`;
}

/** @returns {Array<[string, string|Buffer]>} pares [caminho, conteúdo] */
export function arquivosDeApoio(config, paginas, abs) {
  const arquivos = [
    ['og.png', imagemOg('CÓDIGO DO ZERO', 'OLÁ, MUNDO!', 'CURSO DE PYTHON GRÁTIS, DIRETO NO NAVEGADOR')],
    ['favicon.ico', montarIco(icone(32))],
    ['icone-180.png', icone(180)],
    ['icone-192.png', icone(192)],
    ['icone-512.png', icone(512)],
    ['favicon.svg', FAVICON_SVG],
    ['manifest.webmanifest', montarManifest(config)],
    ['robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`],
    ['sitemap.xml', montarSitemap(paginas, abs)],
    ['_headers', montarHeaders(config)],
    ['.nojekyll', ''],
  ];
  if (config.emailContato) arquivos.push(['.well-known/security.txt', montarSecurityTxt(config, abs)]);
  return arquivos;
}
