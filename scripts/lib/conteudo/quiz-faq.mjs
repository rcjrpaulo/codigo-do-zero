// Leitura dos blocos :::quiz e :::faq.
import { ErroDeConteudo } from '../frontmatter.mjs';

export function lerQuiz(blocos, arquivo) {
  const perguntas = [];
  let atual = null;
  for (const bloco of blocos) {
    if (bloco.tipo === 'codigo')
      throw new ErroDeConteudo(arquivo, 'o quiz não aceita bloco de código; use `código` na mesma linha', bloco.linha);
    bloco.linhas.forEach((linha, k) => {
      const l = linha.trim();
      if (!l) return;
      const n = bloco.linha + k;
      const marca = l[0];
      const texto = l.slice(1).trim();
      if (l[1] !== ' ' || !texto)
        throw new ErroDeConteudo(
          arquivo,
          `linha de quiz inválida: "${l}" (use "? pergunta", "- errada", "+ certa", "= explicação")`,
          n
        );
      if (marca === '?') {
        atual = { pergunta: texto, opcoes: [], certa: -1, explicacao: '' };
        perguntas.push(atual);
        return;
      }
      if (!atual) throw new ErroDeConteudo(arquivo, 'o quiz precisa começar com uma linha "? pergunta"', n);
      if (marca === '-' || marca === '+') {
        if (marca === '+') {
          if (atual.certa !== -1)
            throw new ErroDeConteudo(arquivo, 'cada pergunta do quiz tem exatamente uma resposta certa ("+")', n);
          atual.certa = atual.opcoes.length;
        }
        atual.opcoes.push(texto);
      } else if (marca === '=') {
        atual.explicacao = atual.explicacao ? `${atual.explicacao} ${texto}` : texto;
      } else {
        throw new ErroDeConteudo(arquivo, `linha de quiz inválida: "${l}"`, n);
      }
    });
  }
  for (const p of perguntas) {
    if (p.opcoes.length < 2 || p.opcoes.length > 5)
      throw new ErroDeConteudo(arquivo, `pergunta de quiz "${p.pergunta}" precisa de 2 a 5 opções`);
    if (p.certa === -1)
      throw new ErroDeConteudo(arquivo, `pergunta de quiz "${p.pergunta}" não tem resposta certa ("+")`);
    if (!p.explicacao) throw new ErroDeConteudo(arquivo, `pergunta de quiz "${p.pergunta}" não tem explicação ("=")`);
  }
  if (!perguntas.length) throw new ErroDeConteudo(arquivo, 'quiz vazio');
  return perguntas;
}

export function lerFaq(blocos, arquivo) {
  const itens = [];
  let atual = null;
  for (const bloco of blocos) {
    if (bloco.tipo === 'codigo') throw new ErroDeConteudo(arquivo, 'a FAQ não aceita bloco de código', bloco.linha);
    for (const linha of bloco.linhas) {
      const l = linha.trim();
      if (!l) continue;
      if (l.startsWith('P:')) {
        atual = { pergunta: l.slice(2).trim(), resposta: '' };
        itens.push(atual);
        continue;
      }
      if (!atual) throw new ErroDeConteudo(arquivo, 'a FAQ precisa começar com uma linha "P: pergunta"', bloco.linha);
      const texto = l.startsWith('R:') ? l.slice(2).trim() : l;
      atual.resposta = atual.resposta ? `${atual.resposta} ${texto}` : texto;
    }
  }
  for (const it of itens)
    if (!it.pergunta || !it.resposta) throw new ErroDeConteudo(arquivo, 'FAQ com pergunta ou resposta vazia');
  if (!itens.length) throw new ErroDeConteudo(arquivo, 'FAQ vazia');
  return itens;
}
