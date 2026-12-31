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

const recusarSe = (condicao, arquivo, mensagem) => {
  if (condicao) throw new ErroDeConteudo(arquivo, mensagem);
};

function dataExiste(texto) {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
  if (!d) return false;
  const [ano, mes, dia] = d.slice(1).map(Number);
  const dt = new Date(Date.UTC(ano, mes - 1, dia));
  return dt.getUTCMonth() === mes - 1 && dt.getUTCDate() === dia;
}

/** Um leitor por tipo de campo: confere o texto do front matter e devolve o valor já convertido. */
const LEITORES = {
  lista(valor, regra, chave, arquivo) {
    recusarSe(!Array.isArray(valor), arquivo, `"${chave}" precisa ser uma lista (itens em linhas "  - item")`);
    recusarSe(regra.min && valor.length < regra.min, arquivo, `"${chave}" precisa de pelo menos ${regra.min} item(ns)`);
    return valor;
  },
  inteiro(valor, { min = -Infinity, max = Infinity }, chave, arquivo) {
    recusarSe(!/^\d+$/.test(valor), arquivo, `"${chave}" precisa ser um número inteiro`);
    const n = Number(valor);
    recusarSe(n < min || n > max, arquivo, `"${chave}" precisa estar entre ${min} e ${max}`);
    return n;
  },
  opcoes(valor, regra, chave, arquivo) {
    recusarSe(!regra.opcoes.includes(valor), arquivo, `"${chave}" precisa ser um destes: ${regra.opcoes.join(', ')}`);
    return valor;
  },
  data(valor, regra, chave, arquivo) {
    recusarSe(!dataExiste(valor), arquivo, `"${chave}" precisa ser uma data válida no formato AAAA-MM-DD`);
    return valor;
  },
  texto(valor, regra, chave, arquivo) {
    const tamanho = `"${chave}" tem ${valor.length} caracteres`;
    recusarSe(regra.max && valor.length > regra.max, arquivo, `${tamanho}; o máximo é ${regra.max}`);
    recusarSe(regra.min && valor.length < regra.min, arquivo, `${tamanho}; o mínimo é ${regra.min}`);
    return valor;
  },
};

/**
 * Confere as chaves do front matter contra um esquema.
 * esquema: { chave: { tipo: 'texto'|'lista'|'inteiro'|'opcoes'|'data', obrigatorio?: bool, opcoes?: string[], max?: number, min?: number } }
 */
export function conferirMeta(meta, esquema, arquivo) {
  for (const chave of Object.keys(meta)) {
    recusarSe(
      !Object.hasOwn(esquema, chave),
      arquivo,
      `chave desconhecida no front matter: "${chave}" (aceitas: ${Object.keys(esquema).join(', ')})`
    );
  }
  const saida = {};
  for (const [chave, regra] of Object.entries(esquema)) {
    const valor = meta[chave];
    if (valor === undefined) {
      recusarSe(regra.obrigatorio, arquivo, `falta a chave obrigatória "${chave}" no front matter`);
      continue;
    }
    recusarSe(
      regra.tipo !== 'lista' && Array.isArray(valor),
      arquivo,
      `"${chave}" precisa ser um valor simples, não uma lista`
    );
    saida[chave] = LEITORES[regra.tipo](valor, regra, chave, arquivo);
  }
  return saida;
}
