// Leitura do bloco :::exercicio: enunciado, código inicial, dicas, solução e testes.
import { ErroDeConteudo } from '../frontmatter.mjs';
import { RE_SLUG, temTexto } from './comum.mjs';

const RE_NOME_ARQUIVO = /^[A-Za-z0-9_][A-Za-z0-9_.-]{0,40}$/;

/** Linha solta dentro de :::teste: "modo: ..." ou "semente: ...". */
function lerOpcaoDoTeste(teste, texto, arquivo, linha) {
  const m = /^(modo|semente):\s*(.+)$/.exec(texto);
  if (!m)
    throw new ErroDeConteudo(
      arquivo,
      `linha inesperada dentro de :::teste: "${texto}" (só "modo: exata|contem" e "semente: número", o resto vai em blocos de código)`,
      linha
    );
  const [, nome, valor] = m;
  if (nome === 'modo') {
    if (!['exata', 'contem'].includes(valor))
      throw new ErroDeConteudo(arquivo, 'modo de teste precisa ser "exata" ou "contem"', linha);
    teste.modo = valor;
  } else {
    if (!/^\d{1,9}$/.test(valor)) throw new ErroDeConteudo(arquivo, 'semente precisa ser um número inteiro', linha);
    teste.semente = Number(valor);
  }
}

function lerArquivoDoTeste(destino, tipo, nome, bloco, arquivo) {
  if (!RE_NOME_ARQUIVO.test(nome))
    throw new ErroDeConteudo(arquivo, `nome de arquivo inválido em \`\`\`${tipo}: "${nome}"`, bloco.linha);
  destino[nome] = bloco.texto;
}

function lerBlocoDoTeste(teste, bloco, arquivo) {
  const [tipo, ...resto] = bloco.info.split(/\s+/);
  const nome = resto.join(' ');
  if (tipo === 'entrada') teste.entrada = bloco.texto === '' ? [] : bloco.texto.split('\n');
  else if (tipo === 'saida') teste.saida = bloco.texto;
  else if (tipo === 'chamada') teste.chamada = bloco.texto.trim();
  else if (tipo === 'esperado') teste.esperado = bloco.texto.trim();
  else if (tipo === 'arquivo') lerArquivoDoTeste(teste.arquivos, tipo, nome, bloco, arquivo);
  else if (tipo === 'arquivo-esperado') lerArquivoDoTeste(teste.arquivosEsperados, tipo, nome, bloco, arquivo);
  else
    throw new ErroDeConteudo(
      arquivo,
      `bloco desconhecido dentro de :::teste: \`\`\`${bloco.info} (aceitos: entrada, saida, chamada, esperado, arquivo <nome>, arquivo-esperado <nome>)`,
      bloco.linha
    );
}

function lerTeste(nome, blocos, arquivo, linha) {
  const teste = { nome: nome || '', entrada: [], modo: 'exata', arquivos: {}, arquivosEsperados: {} };
  for (const bloco of blocos) {
    if (bloco.tipo === 'codigo') lerBlocoDoTeste(teste, bloco, arquivo);
    else
      bloco.linhas.forEach((l, k) => {
        if (l.trim()) lerOpcaoDoTeste(teste, l.trim(), arquivo, bloco.linha + k);
      });
  }
  if ((teste.chamada === undefined) !== (teste.esperado === undefined)) {
    throw new ErroDeConteudo(arquivo, 'teste com ```chamada precisa também de ```esperado (e vice-versa)', linha);
  }
  if (teste.saida === undefined && teste.chamada === undefined && !Object.keys(teste.arquivosEsperados).length) {
    throw new ErroDeConteudo(
      arquivo,
      'teste sem nada para conferir: inclua ```saida, ou ```chamada + ```esperado, ou ```arquivo-esperado',
      linha
    );
  }
  return teste;
}

const ehPython = b => b.tipo === 'codigo' && /^python\b/.test(b.info);

/** Um leitor por seção: põe em `ex` o que a seção traz. */
const LEITORES = {
  /** Título na primeira linha com texto; o resto é o enunciado. */
  cabecalho(ex, sec) {
    ex.enunciado = sec.blocos.map(b => (b.tipo === 'linhas' ? { ...b, linhas: [...b.linhas] } : b));
    const linhas = ex.enunciado[0]?.linhas;
    if (!linhas) return;
    while (linhas.length && linhas[0].trim() === '') linhas.shift();
    const t = /^titulo:\s*(.+)$/.exec(linhas[0] || '');
    if (!t) return;
    ex.titulo = t[1].trim().replace(/^"(.*)"$/, '$1');
    linhas.shift();
  },
  inicial(ex, sec, arquivo) {
    const codigos = sec.blocos.filter(b => b.tipo === 'codigo');
    if (codigos.length !== 1 || !ehPython(codigos[0]))
      throw new ErroDeConteudo(arquivo, ':::inicial precisa de exatamente um bloco ```python', sec.linha);
    ex.inicial = codigos[0].texto;
  },
  dica(ex, sec, arquivo) {
    if (!temTexto(sec.blocos)) throw new ErroDeConteudo(arquivo, ':::dica vazia', sec.linha);
    ex.dicas.push(sec.blocos);
  },
  solucao(ex, sec, arquivo) {
    if (ex.solucao) throw new ErroDeConteudo(arquivo, 'exercício com mais de uma :::solucao', sec.linha);
    const referencia = sec.blocos.find(ehPython);
    if (!referencia)
      throw new ErroDeConteudo(
        arquivo,
        ':::solucao precisa de um bloco ```python com a solução de referência',
        sec.linha
      );
    ex.solucao = { codigo: referencia.texto, explicacao: sec.blocos.filter(b => b !== referencia) };
  },
  teste(ex, sec, arquivo) {
    ex.testes.push(lerTeste(sec.arg, sec.blocos, arquivo, sec.linha));
  },
};

/** O que todo exercício precisa ter, na ordem em que o autor escreve: [falta?, mensagem]. */
const EXIGENCIAS = [
  [ex => !ex.titulo, 'falta "titulo: ..." na primeira linha'],
  [ex => !temTexto(ex.enunciado), 'falta o enunciado'],
  [ex => ex.dicas.length < 2, 'precisa de pelo menos 2 dicas (:::dica), da mais leve para a mais direta'],
  [ex => !ex.solucao, 'falta a :::solucao'],
  [ex => !ex.solucao.codigo.trim(), 'solução vazia'],
  [ex => !temTexto(ex.solucao.explicacao), 'a solução precisa de uma explicação em texto depois do código'],
  [ex => !ex.testes.length, 'precisa de pelo menos 1 teste (:::teste)'],
];

export function montarExercicio(id, secoes, arquivo, linha) {
  if (!RE_SLUG.test(id) || id.length > 50)
    throw new ErroDeConteudo(
      arquivo,
      `id de exercício inválido: "${id}" (use letras minúsculas, números e hífen)`,
      linha
    );
  const ex = { id, titulo: '', enunciado: [], inicial: '', dicas: [], solucao: null, testes: [], linha };
  for (const sec of secoes) LEITORES[sec.nome](ex, sec, arquivo);
  const falta = EXIGENCIAS.find(([falhou]) => falhou(ex));
  if (falta) throw new ErroDeConteudo(arquivo, `exercício "${id}": ${falta[1]}`, linha);
  ex.testes.forEach((t, n) => {
    if (!t.nome) t.nome = `Teste ${n + 1}`;
  });
  return ex;
}
