// Lê e confere a ESTRUTURA de todo o conteúdo (aulas, exercícios extras, páginas de erro,
// guias e glossário). Não roda Python: isso é com scripts/validar.mjs.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { separarFrontMatter, conferirMeta, ErroDeConteudo } from './frontmatter.mjs';
import { RE_SLUG } from './conteudo/comum.mjs';
import { lerCorpo } from './conteudo/corpo.mjs';
import { ESQUEMAS } from './conteudo/esquemas.mjs';
import { exemplosDe } from './conteudo/exemplos.mjs';
import { lerGlossario } from './conteudo/glossario.mjs';

export { lerCorpo } from './conteudo/corpo.mjs';
export { lerInfoPython, todosOsExemplos } from './conteudo/exemplos.mjs';

export const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
// A variável de ambiente CONTEUDO troca a pasta de conteúdo (usada só pelos testes do validador).
export const PASTA_CONTEUDO = process.env.CONTEUDO ? resolve(process.env.CONTEUDO) : join(RAIZ, 'conteudo');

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
export const carregarGlossario = () => lerGlossario(join(PASTA_CONTEUDO, 'glossario.md'));

export function carregarTudo() {
  const curso = carregarCurso();
  const extras = carregarExerciciosExtras();
  const erros = carregarErros();
  const guias = carregarGuias();
  const glossario = carregarGlossario();
  return { curso, extras, erros, guias, glossario };
}
