// Escapador único do projeto. Usado no build (Node) e no navegador.
const MAPA = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escapa texto para uso em conteúdo HTML e em valores de atributo entre aspas. */
export function esc(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, c => MAPA[c]);
}

/**
 * Devolve a URL só se ela for de um tipo permitido; senão devolve null.
 * Permitidos: caminho interno ("/..."), âncora ("#..."), https://, http:// e mailto:.
 * Barra dupla ("//host") e qualquer outro esquema (javascript:, data:, vbscript:) são recusados.
 */
export function urlSegura(url) {
  if (typeof url !== 'string') return null;
  const limpa = url.trim();
  if (!limpa || limpa.length > 2000) return null;
  // Caracteres de controle e espaços dentro do esquema são truque clássico ("java\nscript:").
  // eslint-disable-next-line no-control-regex -- procurar caracteres de controle é o objetivo
  if (/[\u0000-\u001f\u007f]/.test(limpa)) return null;
  if (limpa.startsWith('#')) return limpa;
  if (limpa.startsWith('/')) return limpa.startsWith('//') || limpa.startsWith('/\\') ? null : limpa;
  if (/^https?:\/\/[^\s/?#]+/i.test(limpa)) return limpa;
  if (/^mailto:[^\s]+@[^\s]+$/i.test(limpa)) return limpa;
  return null;
}

/** JSON seguro para colocar dentro de <script type="application/json"> ou JSON-LD. */
export function jsonParaHtml(dados) {
  return JSON.stringify(dados)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
