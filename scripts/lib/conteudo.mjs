// Lê e confere a ESTRUTURA de todo o conteúdo (aulas, exercícios extras, páginas de erro,
// guias e glossário). Não roda Python: isso é com scripts/validar.mjs.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { separarFrontMatter, conferirMeta, ErroDeConteudo } from './frontmatter.mjs';
import { separarCercas, textoDeBlocos, slugificar } from './markdown.mjs';

export const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
// A variável de ambiente CONTEUDO troca a pasta de conteúdo (usada só pelos testes do validador).
export const PASTA_CONTEUDO = process.env.CONTEUDO ? resolve(process.env.CONTEUDO) : join(RAIZ, 'conteudo');
const RE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const RE_DIRETIVA = /^:::([a-z-]+)(?:\s+(.*?))?\s*$/;
const RE_NOME_ARQUIVO = /^[A-Za-z0-9_][A-Za-z0-9_.-]{0,40}$/;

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

const temTexto = blocos => blocos.some(b => b.tipo === 'codigo' || b.linhas.some(l => l.trim() !== ''));

function lerQuiz(blocos, arquivo) {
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

function lerFaq(blocos, arquivo) {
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

function lerTeste(nome, blocos, arquivo, linha) {
  const teste = { nome: nome || '', entrada: [], modo: 'exata', arquivos: {}, arquivosEsperados: {} };
  for (const bloco of blocos) {
    if (bloco.tipo === 'linhas') {
      bloco.linhas.forEach((l, k) => {
        if (!l.trim()) return;
        const m = /^(modo|semente):\s*(.+)$/.exec(l.trim());
        if (!m)
          throw new ErroDeConteudo(
            arquivo,
            `linha inesperada dentro de :::teste: "${l.trim()}" (só "modo: exata|contem" e "semente: número", o resto vai em blocos de código)`,
            bloco.linha + k
          );
        if (m[1] === 'modo') {
          if (!['exata', 'contem'].includes(m[2]))
            throw new ErroDeConteudo(arquivo, 'modo de teste precisa ser "exata" ou "contem"', bloco.linha + k);
          teste.modo = m[2];
        } else {
          if (!/^\d{1,9}$/.test(m[2]))
            throw new ErroDeConteudo(arquivo, 'semente precisa ser um número inteiro', bloco.linha + k);
          teste.semente = Number(m[2]);
        }
      });
      continue;
    }
    const [tipo, ...resto] = bloco.info.split(/\s+/);
    const arg = resto.join(' ');
    if (tipo === 'entrada') teste.entrada = bloco.texto === '' ? [] : bloco.texto.split('\n');
    else if (tipo === 'saida') teste.saida = bloco.texto;
    else if (tipo === 'chamada') teste.chamada = bloco.texto.trim();
    else if (tipo === 'esperado') teste.esperado = bloco.texto.trim();
    else if (tipo === 'arquivo' || tipo === 'arquivo-esperado') {
      if (!RE_NOME_ARQUIVO.test(arg))
        throw new ErroDeConteudo(arquivo, `nome de arquivo inválido em \`\`\`${tipo}: "${arg}"`, bloco.linha);
      (tipo === 'arquivo' ? teste.arquivos : teste.arquivosEsperados)[arg] = bloco.texto;
    } else {
      throw new ErroDeConteudo(
        arquivo,
        `bloco desconhecido dentro de :::teste: \`\`\`${bloco.info} (aceitos: entrada, saida, chamada, esperado, arquivo <nome>, arquivo-esperado <nome>)`,
        bloco.linha
      );
    }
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

function montarExercicio(id, secoes, arquivo, linha, tituloPadrao) {
  if (!RE_SLUG.test(id) || id.length > 50)
    throw new ErroDeConteudo(
      arquivo,
      `id de exercício inválido: "${id}" (use letras minúsculas, números e hífen)`,
      linha
    );
  const ex = {
    id,
    titulo: tituloPadrao || '',
    enunciado: [],
    inicial: '',
    dicas: [],
    solucao: null,
    testes: [],
    linha,
  };
  for (const sec of secoes) {
    if (sec.nome === 'cabecalho') {
      const blocos = sec.blocos.map(b => (b.tipo === 'linhas' ? { ...b, linhas: [...b.linhas] } : b));
      const primeiro = blocos[0];
      if (primeiro && primeiro.tipo === 'linhas') {
        while (primeiro.linhas.length && primeiro.linhas[0].trim() === '') primeiro.linhas.shift();
        const t = /^titulo:\s*(.+)$/.exec(primeiro.linhas[0] || '');
        if (t) {
          ex.titulo = t[1].trim().replace(/^"(.*)"$/, '$1');
          primeiro.linhas.shift();
        }
      }
      ex.enunciado = blocos;
    } else if (sec.nome === 'inicial') {
      const cod = sec.blocos.filter(b => b.tipo === 'codigo');
      if (cod.length !== 1 || !/^python\b/.test(cod[0].info))
        throw new ErroDeConteudo(arquivo, ':::inicial precisa de exatamente um bloco ```python', sec.linha);
      ex.inicial = cod[0].texto;
    } else if (sec.nome === 'dica') {
      if (!temTexto(sec.blocos)) throw new ErroDeConteudo(arquivo, ':::dica vazia', sec.linha);
      ex.dicas.push(sec.blocos);
    } else if (sec.nome === 'solucao') {
      if (ex.solucao) throw new ErroDeConteudo(arquivo, 'exercício com mais de uma :::solucao', sec.linha);
      const k = sec.blocos.findIndex(b => b.tipo === 'codigo' && /^python\b/.test(b.info));
      if (k === -1)
        throw new ErroDeConteudo(
          arquivo,
          ':::solucao precisa de um bloco ```python com a solução de referência',
          sec.linha
        );
      const explicacao = sec.blocos.filter((_, n) => n !== k);
      ex.solucao = { codigo: sec.blocos[k].texto, explicacao };
    } else if (sec.nome === 'teste') {
      ex.testes.push(lerTeste(sec.arg, sec.blocos, arquivo, sec.linha));
    }
  }
  const onde = `exercício "${id}"`;
  if (!ex.titulo) throw new ErroDeConteudo(arquivo, `${onde}: falta "titulo: ..." na primeira linha`, linha);
  if (!temTexto(ex.enunciado)) throw new ErroDeConteudo(arquivo, `${onde}: falta o enunciado`, linha);
  if (ex.dicas.length < 2)
    throw new ErroDeConteudo(
      arquivo,
      `${onde}: precisa de pelo menos 2 dicas (:::dica), da mais leve para a mais direta`,
      linha
    );
  if (!ex.solucao) throw new ErroDeConteudo(arquivo, `${onde}: falta a :::solucao`, linha);
  if (!ex.solucao.codigo.trim()) throw new ErroDeConteudo(arquivo, `${onde}: solução vazia`, linha);
  if (!temTexto(ex.solucao.explicacao))
    throw new ErroDeConteudo(arquivo, `${onde}: a solução precisa de uma explicação em texto depois do código`, linha);
  if (!ex.testes.length) throw new ErroDeConteudo(arquivo, `${onde}: precisa de pelo menos 1 teste (:::teste)`, linha);
  ex.testes.forEach((t, n) => {
    if (!t.nome) t.nome = `Teste ${n + 1}`;
  });
  return ex;
}

/**
 * Lê o corpo de um documento e devolve a lista de blocos de primeiro nível:
 *   {tipo:'md', blocos}, {tipo:'exercicio', ...}, {tipo:'quiz', perguntas}, {tipo:'faq', itens}
 */
export function lerCorpo(corpo, arquivo, linhaInicial = 1) {
  let lista;
  try {
    lista = fichas(corpo, linhaInicial);
  } catch (e) {
    throw new ErroDeConteudo(arquivo, e.message);
  }
  const saida = [];
  let md = null;
  let aberto = null; // {tipo, id, linha, secoes:[{nome,arg,blocos,linha}], blocos:[]}
  const SECOES = ['inicial', 'dica', 'solucao', 'teste'];
  for (const f of lista) {
    if (f.tipo === 'diretiva') {
      if (!aberto) {
        md = null;
        if (f.nome === 'exercicio')
          aberto = {
            tipo: 'exercicio',
            id: f.arg,
            linha: f.linha,
            secoes: [{ nome: 'cabecalho', blocos: [], linha: f.linha }],
          };
        else if (f.nome === 'quiz' || f.nome === 'faq') aberto = { tipo: f.nome, linha: f.linha, blocos: [] };
        else
          throw new ErroDeConteudo(
            arquivo,
            `diretiva ":::${f.nome}" fora de lugar (aqui só cabem :::exercicio <id>, :::quiz e :::faq)`,
            f.linha
          );
        continue;
      }
      if (f.nome === 'fim') {
        if (aberto.tipo === 'exercicio')
          saida.push({ tipo: 'exercicio', ...montarExercicio(aberto.id, aberto.secoes, arquivo, aberto.linha) });
        else if (aberto.tipo === 'quiz') saida.push({ tipo: 'quiz', perguntas: lerQuiz(aberto.blocos, arquivo) });
        else saida.push({ tipo: 'faq', itens: lerFaq(aberto.blocos, arquivo) });
        aberto = null;
        continue;
      }
      if (aberto.tipo === 'exercicio' && SECOES.includes(f.nome)) {
        aberto.secoes.push({ nome: f.nome, arg: f.arg, blocos: [], linha: f.linha });
        continue;
      }
      throw new ErroDeConteudo(
        arquivo,
        `diretiva ":::${f.nome}" inesperada dentro de :::${aberto.tipo} aberto na linha ${aberto.linha} (faltou :::fim?)`,
        f.linha
      );
    }
    if (aberto) {
      (aberto.tipo === 'exercicio' ? aberto.secoes[aberto.secoes.length - 1].blocos : aberto.blocos).push(f);
    } else {
      if (!md) {
        md = { tipo: 'md', blocos: [] };
        saida.push(md);
      }
      md.blocos.push(f);
    }
  }
  if (aberto)
    throw new ErroDeConteudo(arquivo, `:::${aberto.tipo} aberto na linha ${aberto.linha} e nunca fechado com :::fim`);
  return saida.filter(b => b.tipo !== 'md' || temTexto(b.blocos));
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

const ESQUEMAS = {
  aula: {
    titulo: { tipo: 'texto', obrigatorio: true, max: 70 },
    descricao: { tipo: 'texto', obrigatorio: true, min: 60, max: 170 },
    minutos: { tipo: 'inteiro', obrigatorio: true, min: 5, max: 180 },
    status: { tipo: 'opcoes', obrigatorio: true, opcoes: ['completo', 'esqueleto'] },
    objetivos: { tipo: 'lista', obrigatorio: true, min: 2 },
    'exercicios-planejados': { tipo: 'lista' },
  },
  exercicio: {
    titulo: { tipo: 'texto', obrigatorio: true, max: 70 },
    descricao: { tipo: 'texto', obrigatorio: true, min: 50, max: 170 },
    assunto: { tipo: 'texto', obrigatorio: true },
    nivel: { tipo: 'opcoes', obrigatorio: true, opcoes: ['facil', 'medio', 'dificil'] },
  },
  erro: {
    titulo: { tipo: 'texto', obrigatorio: true, max: 75 },
    descricao: { tipo: 'texto', obrigatorio: true, min: 60, max: 170 },
    erro: { tipo: 'texto', obrigatorio: true },
    resumo: { tipo: 'texto', obrigatorio: true, max: 200 },
    ordem: { tipo: 'inteiro', obrigatorio: true, min: 1, max: 999 },
  },
  guia: {
    titulo: { tipo: 'texto', obrigatorio: true, max: 75 },
    descricao: { tipo: 'texto', obrigatorio: true, min: 60, max: 170 },
    resumo: { tipo: 'texto', obrigatorio: true, max: 220 },
    ordem: { tipo: 'inteiro', obrigatorio: true, min: 1, max: 999 },
    atualizado: { tipo: 'data', obrigatorio: true },
  },
};

function lerDocumento(caminho, tipo) {
  const arquivo = caminho.replace(RAIZ, '');
  const slug = basename(caminho, '.md');
  if (!RE_SLUG.test(slug) || slug.length > 60)
    throw new ErroDeConteudo(
      arquivo,
      'nome de arquivo inválido: use só letras minúsculas sem acento, números e hífen, terminando em .md'
    );
  const { meta: bruta, corpo, linhaDoCorpo } = separarFrontMatter(readFileSync(caminho, 'utf8'), arquivo);
  const meta = conferirMeta(bruta, ESQUEMAS[tipo], arquivo);
  return { arquivo, slug, meta, corpo, linhaDoCorpo };
}

const arquivosMd = pasta =>
  existsSync(pasta)
    ? readdirSync(pasta)
        .filter(f => f.endsWith('.md'))
        .sort()
        .map(f => join(pasta, f))
    : [];

function lerJson(caminho) {
  try {
    return JSON.parse(readFileSync(caminho, 'utf8'));
  } catch (e) {
    throw new ErroDeConteudo(caminho.replace(RAIZ, ''), `JSON inválido: ${e.message}`);
  }
}

export function carregarCurso() {
  const pasta = join(PASTA_CONTEUDO, 'cursos', 'python');
  const curso = lerJson(join(pasta, 'curso.json'));
  const arq = 'conteudo/cursos/python/curso.json';
  for (const chave of ['titulo', 'descricao', 'modulos'])
    if (!curso[chave]) throw new ErroDeConteudo(arq, `falta "${chave}"`);
  const arquivos = new Map(arquivosMd(join(pasta, 'aulas')).map(c => [basename(c, '.md'), c]));
  const usados = new Set();
  const idsModulo = new Set();
  const modulos = curso.modulos.map((m, im) => {
    if (!RE_SLUG.test(m.id || '') || idsModulo.has(m.id))
      throw new ErroDeConteudo(arq, `módulo ${im + 1}: id inválido ou repetido`);
    idsModulo.add(m.id);
    if (!m.titulo || !m.descricao || !Array.isArray(m.aulas) || !m.aulas.length)
      throw new ErroDeConteudo(arq, `módulo "${m.id}": faltam titulo, descricao ou aulas`);
    const aulas = m.aulas.map(slug => {
      if (usados.has(slug)) throw new ErroDeConteudo(arq, `aula "${slug}" aparece mais de uma vez`);
      if (!arquivos.has(slug))
        throw new ErroDeConteudo(
          arq,
          `aula "${slug}" está em curso.json mas não existe conteudo/cursos/python/aulas/${slug}.md`
        );
      usados.add(slug);
      return lerAula(arquivos.get(slug), m);
    });
    return { id: m.id, titulo: m.titulo, descricao: m.descricao, aulas };
  });
  for (const slug of arquivos.keys())
    if (!usados.has(slug))
      throw new ErroDeConteudo(
        `conteudo/cursos/python/aulas/${slug}.md`,
        'a aula existe mas não está listada em curso.json'
      );
  return { slug: 'python', titulo: curso.titulo, descricao: curso.descricao, modulos };
}

function conferirIdsUnicos(doc) {
  const ids = new Set();
  for (const b of doc.blocos) {
    if (b.tipo !== 'exercicio') continue;
    if (ids.has(b.id)) throw new ErroDeConteudo(doc.arquivo, `id de exercício repetido: "${b.id}"`);
    ids.add(b.id);
    b.idGlobal = `${doc.slug}.${b.id}`;
  }
}

function lerAula(caminho, modulo) {
  const doc = lerDocumento(caminho, 'aula');
  doc.modulo = { id: modulo.id, titulo: modulo.titulo };
  if (doc.meta.status === 'esqueleto') {
    if (!doc.meta['exercicios-planejados'] || doc.meta['exercicios-planejados'].length < 2) {
      throw new ErroDeConteudo(
        doc.arquivo,
        'aula em esqueleto precisa de "exercicios-planejados" com pelo menos 2 itens'
      );
    }
    doc.blocos = [];
    doc.exercicios = [];
    return doc;
  }
  doc.blocos = lerCorpo(doc.corpo, doc.arquivo, doc.linhaDoCorpo);
  conferirIdsUnicos(doc);
  doc.exercicios = doc.blocos.filter(b => b.tipo === 'exercicio');
  const quizzes = doc.blocos.filter(b => b.tipo === 'quiz');
  if (doc.exercicios.length < 2 || doc.exercicios.length > 6)
    throw new ErroDeConteudo(doc.arquivo, `aula completa precisa de 2 a 6 exercícios (tem ${doc.exercicios.length})`);
  if (quizzes.length !== 1) throw new ErroDeConteudo(doc.arquivo, 'aula completa precisa de exatamente um :::quiz');
  if (quizzes[0].perguntas.length < 2)
    throw new ErroDeConteudo(doc.arquivo, 'o quiz da aula precisa de pelo menos 2 perguntas');
  doc.quiz = quizzes[0];
  const exemplos = doc.blocos.filter(b => b.tipo === 'md').flatMap(b => exemplosDe(b.blocos, doc.arquivo));
  if (!exemplos.length)
    throw new ErroDeConteudo(
      doc.arquivo,
      'aula completa precisa de pelo menos um exemplo executável (bloco ```python)'
    );
  if (doc.blocos[0]?.tipo !== 'md')
    throw new ErroDeConteudo(doc.arquivo, 'a aula precisa começar com a explicação, antes do primeiro exercício');
  return doc;
}

export function carregarExerciciosExtras() {
  const pasta = join(PASTA_CONTEUDO, 'exercicios');
  const assuntos = lerJson(join(pasta, 'assuntos.json'));
  const arq = 'conteudo/exercicios/assuntos.json';
  if (!Array.isArray(assuntos) || !assuntos.length) throw new ErroDeConteudo(arq, 'precisa ser uma lista de assuntos');
  const ids = new Set();
  for (const a of assuntos) {
    if (!RE_SLUG.test(a.id || '') || ids.has(a.id) || !a.titulo || !a.descricao)
      throw new ErroDeConteudo(arq, `assunto inválido ou repetido: ${JSON.stringify(a)}`);
    ids.add(a.id);
  }
  const exercicios = arquivosMd(pasta).map(caminho => {
    const doc = lerDocumento(caminho, 'exercicio');
    if (!ids.has(doc.meta.assunto))
      throw new ErroDeConteudo(doc.arquivo, `assunto "${doc.meta.assunto}" não existe em assuntos.json`);
    const corpo = `:::exercicio ${doc.slug}\ntitulo: ${doc.meta.titulo}\n\n${doc.corpo}\n:::fim\n`;
    const blocos = lerCorpo(corpo, doc.arquivo, doc.linhaDoCorpo - 3);
    if (blocos.length !== 1 || blocos[0].tipo !== 'exercicio')
      throw new ErroDeConteudo(
        doc.arquivo,
        'o arquivo de exercício extra tem conteúdo fora do formato (enunciado, :::inicial, :::dica, :::solucao, :::teste)'
      );
    anexarExercicio(doc, blocos);
    return doc;
  });
  return { assuntos, exercicios };
}

function anexarExercicio(doc, blocos) {
  // O título do exercício extra vem do front matter.
  const ex = blocos[0];
  ex.titulo = doc.meta.titulo;
  ex.idGlobal = `extra.${doc.slug}`;
  doc.blocos = blocos;
  doc.exercicio = ex;
}

function lerPaginasSimples(pasta, tipo) {
  return arquivosMd(join(PASTA_CONTEUDO, pasta))
    .map(caminho => {
      const doc = lerDocumento(caminho, tipo);
      doc.blocos = lerCorpo(doc.corpo, doc.arquivo, doc.linhaDoCorpo);
      if (doc.blocos.some(b => b.tipo === 'exercicio' || b.tipo === 'quiz'))
        throw new ErroDeConteudo(doc.arquivo, `páginas de ${pasta} não aceitam :::exercicio nem :::quiz`);
      if (!doc.blocos.some(b => b.tipo === 'md')) throw new ErroDeConteudo(doc.arquivo, 'página sem texto');
      return doc;
    })
    .sort((a, b) => a.meta.ordem - b.meta.ordem || a.slug.localeCompare(b.slug));
}

export const carregarErros = () => lerPaginasSimples('erros', 'erro');
export const carregarGuias = () => lerPaginasSimples('guias', 'guia');

/** Glossário: cada "## Termo" abre um verbete; o texto até o próximo "##" é a definição. */
export function carregarGlossario() {
  const caminho = join(PASTA_CONTEUDO, 'glossario.md');
  const arquivo = 'conteudo/glossario.md';
  if (!existsSync(caminho)) return [];
  const termos = [];
  let atual = null;
  for (const bloco of separarCercas(readFileSync(caminho, 'utf8'))) {
    if (bloco.tipo === 'codigo') {
      if (!atual) throw new ErroDeConteudo(arquivo, 'bloco de código antes do primeiro termo', bloco.linha);
      atual.blocos.push(bloco);
      continue;
    }
    let grupo = null;
    bloco.linhas.forEach((linha, k) => {
      const t = /^##\s+(.+?)\s*$/.exec(linha);
      if (t) {
        atual = { termo: t[1], slug: slugificar(t[1]), blocos: [] };
        termos.push(atual);
        grupo = null;
        return;
      }
      if (!atual) {
        if (linha.trim())
          throw new ErroDeConteudo(arquivo, 'texto antes do primeiro termo (## Termo)', bloco.linha + k);
        return;
      }
      if (!grupo) {
        grupo = { tipo: 'linhas', linhas: [], linha: bloco.linha + k };
        atual.blocos.push(grupo);
      }
      grupo.linhas.push(linha);
    });
  }
  const vistos = new Set();
  for (const t of termos) {
    if (vistos.has(t.slug)) throw new ErroDeConteudo(arquivo, `termo repetido: ${t.termo}`);
    vistos.add(t.slug);
    t.definicao = textoDeBlocos(t.blocos);
    if (t.definicao.length < 30) throw new ErroDeConteudo(arquivo, `termo "${t.termo}" com definição curta demais`);
  }
  return termos.sort((a, b) => a.termo.localeCompare(b.termo, 'pt-BR'));
}

export function carregarTudo() {
  const curso = carregarCurso();
  const extras = carregarExerciciosExtras();
  const erros = carregarErros();
  const guias = carregarGuias();
  const glossario = carregarGlossario();
  return { curso, extras, erros, guias, glossario };
}
