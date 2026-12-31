// Front matter: um subconjunto bem pequeno de YAML, de propósito.
//   chave: valor            (texto; aspas duplas em volta são opcionais e removidas)
//   chave:                  (lista)
//     - item
//     - outro item
// Nada de objetos aninhados, âncoras ou múltiplas linhas. Qualquer coisa fora disso é erro.

export class ErroDeConteudo extends Error {
  constructor(arquivo, mensagem, linha) {
    super(`${arquivo}${linha ? `:${linha}` : ''}: ${mensagem}`);
    this.arquivo = arquivo;
  }
}

function tirarAspas(v) {
  const t = v.trim();
  if (t.length >= 2 && t.startsWith('"') && t.endsWith('"')) return t.slice(1, -1).replace(/\\"/g, '"');
  return t;
}

/** @returns {{meta: Record<string, string|string[]>, corpo: string, linhaDoCorpo: number}} */
export function separarFrontMatter(texto, arquivo = '<texto>') {
  const linhas = String(texto).replace(/\r\n?/g, '\n').split('\n');
  if (linhas[0].trim() !== '---')
    throw new ErroDeConteudo(arquivo, 'o arquivo precisa começar com uma linha "---" (front matter)', 1);
  const fim = linhas.indexOf('---', 1);
  if (fim === -1) throw new ErroDeConteudo(arquivo, 'front matter sem a linha "---" de fechamento', 1);
  const meta = Object.create(null);
  let listaAtual = null;
  for (let i = 1; i < fim; i += 1) {
    const linha = linhas[i];
    if (linha.trim() === '' || linha.trim().startsWith('#')) continue;
    const item = /^\s+-\s+(.*)$/.exec(linha);
    if (item) {
      if (!listaAtual) throw new ErroDeConteudo(arquivo, 'item de lista sem uma chave antes', i + 1);
      const valor = tirarAspas(item[1]);
      if (!valor) throw new ErroDeConteudo(arquivo, 'item de lista vazio', i + 1);
      meta[listaAtual].push(valor);
      continue;
    }
    const par = /^([a-z][a-z0-9-]*):(.*)$/.exec(linha);
    if (!par) throw new ErroDeConteudo(arquivo, `linha de front matter inválida: "${linha}"`, i + 1);
    const [, chave, resto] = par;
    if (chave in meta) throw new ErroDeConteudo(arquivo, `chave repetida no front matter: ${chave}`, i + 1);
    if (resto.trim() === '') {
      meta[chave] = [];
      listaAtual = chave;
    } else {
      meta[chave] = tirarAspas(resto);
      listaAtual = null;
    }
  }
  return { meta: { ...meta }, corpo: linhas.slice(fim + 1).join('\n'), linhaDoCorpo: fim + 2 };
}

/**
 * Confere as chaves do front matter contra um esquema.
 * esquema: { chave: { tipo: 'texto'|'lista'|'inteiro'|'opcoes'|'data', obrigatorio?: bool, opcoes?: string[], max?: number, min?: number } }
 */
export function conferirMeta(meta, esquema, arquivo) {
  const saida = {};
  for (const chave of Object.keys(meta)) {
    if (!Object.hasOwn(esquema, chave))
      throw new ErroDeConteudo(
        arquivo,
        `chave desconhecida no front matter: "${chave}" (aceitas: ${Object.keys(esquema).join(', ')})`
      );
  }
  for (const [chave, regra] of Object.entries(esquema)) {
    const valor = meta[chave];
    if (valor === undefined) {
      if (regra.obrigatorio) throw new ErroDeConteudo(arquivo, `falta a chave obrigatória "${chave}" no front matter`);
      continue;
    }
    if (regra.tipo === 'lista') {
      if (!Array.isArray(valor))
        throw new ErroDeConteudo(arquivo, `"${chave}" precisa ser uma lista (itens em linhas "  - item")`);
      if (regra.min && valor.length < regra.min)
        throw new ErroDeConteudo(arquivo, `"${chave}" precisa de pelo menos ${regra.min} item(ns)`);
      saida[chave] = valor;
      continue;
    }
    if (Array.isArray(valor))
      throw new ErroDeConteudo(arquivo, `"${chave}" precisa ser um valor simples, não uma lista`);
    if (regra.tipo === 'inteiro') {
      if (!/^\d+$/.test(valor)) throw new ErroDeConteudo(arquivo, `"${chave}" precisa ser um número inteiro`);
      const n = Number(valor);
      if ((regra.min !== undefined && n < regra.min) || (regra.max !== undefined && n > regra.max)) {
        throw new ErroDeConteudo(arquivo, `"${chave}" precisa estar entre ${regra.min} e ${regra.max}`);
      }
      saida[chave] = n;
    } else if (regra.tipo === 'opcoes') {
      if (!regra.opcoes.includes(valor))
        throw new ErroDeConteudo(arquivo, `"${chave}" precisa ser um destes: ${regra.opcoes.join(', ')}`);
      saida[chave] = valor;
    } else if (regra.tipo === 'data') {
      const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
      const dt = d ? new Date(Date.UTC(Number(d[1]), Number(d[2]) - 1, Number(d[3]))) : null;
      if (!dt || dt.getUTCMonth() !== Number(d[2]) - 1 || dt.getUTCDate() !== Number(d[3]))
        throw new ErroDeConteudo(arquivo, `"${chave}" precisa ser uma data válida no formato AAAA-MM-DD`);
      saida[chave] = valor;
    } else {
      if (regra.max && valor.length > regra.max)
        throw new ErroDeConteudo(arquivo, `"${chave}" tem ${valor.length} caracteres; o máximo é ${regra.max}`);
      if (regra.min && valor.length < regra.min)
        throw new ErroDeConteudo(arquivo, `"${chave}" tem ${valor.length} caracteres; o mínimo é ${regra.min}`);
      saida[chave] = valor;
    }
  }
  return saida;
}
