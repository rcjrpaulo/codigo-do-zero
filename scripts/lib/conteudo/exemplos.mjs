// Exemplos de Python escritos no conteúdo: as opções depois de ```python e a lista do que precisa rodar.
import { ErroDeConteudo } from '../frontmatter.mjs';

/**
 * Interpreta o texto depois de ```python em um bloco de código.
 *   python                      exemplo executável; precisa rodar sem erro
 *   python erro                 exemplo que DEVE dar erro (qualquer um)
 *   python erro=NameError       exemplo que DEVE dar exatamente esse erro
 *   python estatico             só mostra o código; não roda nem é validado
 *   python entradas=Ana|20      roda com essas linhas no campo Entradas (separadas por |)
 * As opções podem ser combinadas: "python erro=ValueError entradas=abc".
 */
export function lerInfoPython(info) {
  const m = /^python(?:\s+(.*))?$/.exec(info.trim());
  if (!m) return null;
  const op = { estatico: false, esperaErro: null, entradas: [] };
  let resto = (m[1] || '').trim();
  const ent = /(?:^|\s)entradas=(.*)$/.exec(resto);
  if (ent) {
    op.entradas = ent[1].split('|');
    resto = resto.slice(0, ent.index).trim();
  }
  for (const palavra of resto.split(/\s+/).filter(Boolean)) {
    if (palavra === 'estatico') op.estatico = true;
    else if (palavra === 'erro') op.esperaErro = true;
    else if (/^erro=[A-Za-z]+$/.test(palavra)) op.esperaErro = palavra.slice(5);
    else throw new Error(`opção desconhecida depois de \`\`\`python: "${palavra}"`);
  }
  return op;
}

/** Lista os exemplos Python (blocos ```python) de uma lista de blocos md. */
export function exemplosDe(blocosMd, arquivo) {
  const exemplos = [];
  for (const b of blocosMd) {
    if (b.tipo !== 'codigo') continue;
    let op;
    try {
      op = lerInfoPython(b.info);
    } catch (e) {
      throw new ErroDeConteudo(arquivo, e.message, b.linha);
    }
    if (op && !op.estatico) exemplos.push({ codigo: b.texto, ...op, linha: b.linha });
  }
  return exemplos;
}

/** Todos os exemplos executáveis de um documento, incluindo os que estão em enunciados, dicas e explicações. */
export function todosOsExemplos(doc) {
  const lista = [];
  for (const bloco of doc.blocos) {
    if (bloco.tipo === 'md') lista.push(...exemplosDe(bloco.blocos, doc.arquivo));
    if (bloco.tipo === 'exercicio') {
      lista.push(...exemplosDe(bloco.enunciado, doc.arquivo));
      for (const d of bloco.dicas) lista.push(...exemplosDe(d, doc.arquivo));
      lista.push(...exemplosDe(bloco.solucao.explicacao, doc.arquivo));
    }
  }
  return lista;
}
