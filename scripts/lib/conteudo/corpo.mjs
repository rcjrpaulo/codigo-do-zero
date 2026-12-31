// Leitura do corpo de um documento: separa o Markdown das diretivas ":::".
import { ErroDeConteudo } from '../frontmatter.mjs';
import { separarCercas } from '../markdown.mjs';
import { temTexto } from './comum.mjs';
import { montarExercicio } from './exercicio.mjs';
import { lerFaq, lerQuiz } from './quiz-faq.mjs';

const RE_DIRETIVA = /^:::([a-z-]+)(?:\s+(.*?))?\s*$/;

function fichas(corpo, linhaInicial) {
  const saida = [];
  for (const bloco of separarCercas(corpo, linhaInicial)) {
    if (bloco.tipo === 'codigo') {
      saida.push(bloco);
      continue;
    }
    let atual = null;
    bloco.linhas.forEach((linha, k) => {
      const d = RE_DIRETIVA.exec(linha);
      if (d) {
        saida.push({ tipo: 'diretiva', nome: d[1], arg: d[2] || '', linha: bloco.linha + k });
        atual = null;
        return;
      }
      if (!atual) {
        atual = { tipo: 'linhas', linhas: [], linha: bloco.linha + k };
        saida.push(atual);
      }
      atual.linhas.push(linha);
    });
  }
  return saida;
}

const SECOES_DO_EXERCICIO = ['inicial', 'dica', 'solucao', 'teste'];

/** Bloco recém-aberto: { tipo, linha, blocos } ou, no exercício, { tipo, linha, id, secoes }. */
function abrir(f, arquivo) {
  if (f.nome === 'exercicio')
    return {
      tipo: 'exercicio',
      id: f.arg,
      linha: f.linha,
      secoes: [{ nome: 'cabecalho', blocos: [], linha: f.linha }],
    };
  if (f.nome === 'quiz' || f.nome === 'faq') return { tipo: f.nome, linha: f.linha, blocos: [] };
  throw new ErroDeConteudo(
    arquivo,
    `diretiva ":::${f.nome}" fora de lugar (aqui só cabem :::exercicio <id>, :::quiz e :::faq)`,
    f.linha
  );
}

function fechar(aberto, arquivo) {
  if (aberto.tipo === 'quiz') return { tipo: 'quiz', perguntas: lerQuiz(aberto.blocos, arquivo) };
  if (aberto.tipo === 'faq') return { tipo: 'faq', itens: lerFaq(aberto.blocos, arquivo) };
  return { tipo: 'exercicio', ...montarExercicio(aberto.id, aberto.secoes, arquivo, aberto.linha) };
}

function abrirSecao(aberto, f, arquivo) {
  if (aberto.tipo !== 'exercicio' || !SECOES_DO_EXERCICIO.includes(f.nome))
    throw new ErroDeConteudo(
      arquivo,
      `diretiva ":::${f.nome}" inesperada dentro de :::${aberto.tipo} aberto na linha ${aberto.linha} (faltou :::fim?)`,
      f.linha
    );
  aberto.secoes.push({ nome: f.nome, arg: f.arg, blocos: [], linha: f.linha });
}

function lerFichas(corpo, arquivo, linhaInicial) {
  try {
    return fichas(corpo, linhaInicial);
  } catch (e) {
    throw new ErroDeConteudo(arquivo, e.message);
  }
}

/**
 * Lê o corpo de um documento e devolve a lista de blocos de primeiro nível:
 *   {tipo:'md', blocos}, {tipo:'exercicio', ...}, {tipo:'quiz', perguntas}, {tipo:'faq', itens}
 */
export function lerCorpo(corpo, arquivo, linhaInicial = 1) {
  const saida = [];
  let md = null;
  let aberto = null;
  for (const f of lerFichas(corpo, arquivo, linhaInicial)) {
    if (f.tipo !== 'diretiva' && aberto) {
      (aberto.secoes?.at(-1) ?? aberto).blocos.push(f);
    } else if (f.tipo !== 'diretiva') {
      if (!md) {
        md = { tipo: 'md', blocos: [] };
        saida.push(md);
      }
      md.blocos.push(f);
    } else if (!aberto) {
      md = null;
      aberto = abrir(f, arquivo);
    } else if (f.nome === 'fim') {
      saida.push(fechar(aberto, arquivo));
      aberto = null;
    } else {
      abrirSecao(aberto, f, arquivo);
    }
  }
  if (aberto)
    throw new ErroDeConteudo(arquivo, `:::${aberto.tipo} aberto na linha ${aberto.linha} e nunca fechado com :::fim`);
  return saida.filter(b => b.tipo !== 'md' || temTexto(b.blocos));
}
