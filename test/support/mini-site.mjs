// A small site, with the same format as the real content, to test the build, the check and the screens
// in a few seconds. Each test file uses its own name and rebuilds its folder in test/.tmp/.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const TMP = join(ROOT, 'test', '.tmp');

const fence = (info, text) => `\`\`\`${info}\n${text}\n\`\`\`\n`;
const frontMatter = keys =>
  `---\n${Object.entries(keys)
    .map(([k, v]) => (Array.isArray(v) ? `${k}:\n${v.map(i => `  - ${i}`).join('\n')}` : `${k}: ${v}`))
    .join('\n')}\n---\n\n`;
const description = about =>
  `Página usada só pelos testes automáticos do site, que fala sobre ${about} em poucas linhas.`;

const inner = ({
  starter = 'n = int(input())',
  solution = 'n = int(input())\nprint(n * 2)',
  testCases,
}) => `Mostre o dobro de um número.

${starter ? `:::starter\n${fence('python', starter)}` : ''}:::hint
Multiplique por 2.
:::hint
Use \`print(n * 2)\`.
:::solution
${fence('python', solution)}
Lemos o número e mostramos o dobro.
${testCases}`;
const INPUT_TEST_CASE = `:::test Quatro\n${fence('input', '4')}${fence('output', '8')}`;
const CALL_TEST_CASE = `:::test Chamada\n${fence('call', 'dobro(2)')}${fence('expected', '4')}`;
const FILE_TEST_CASE = `:::test Arquivo\nmode: contains\nseed: 7\n${fence('file notas.txt', '7')}${fence('output', '14')}${fence('expected-file total.txt', '14')}`;
const FILE_SOLUTION = 'n = int(open("notas.txt").read())\nprint(n * 2)\nopen("total.txt", "w").write(str(n * 2))';
const exercise = (id, title, opts) => `:::exercise ${id}\ntitle: ${title}\n\n${inner(opts)}:::end\n\n`;
const QUIZ = `:::quiz
? Quanto é 2 + 2?
- 3
+ 4
= Dois mais dois são quatro.

? O que \`print\` faz?
+ Mostra na tela
- Apaga a tela
= Print mostra.
:::end
`;
const FAQ = ':::faq\nQ: É grátis?\nA: Sim.\n:::end\n';

/** Change for `miniContent`: one lesson per module and no upcoming lesson. */
export const FULL_COURSE = {
  'courses/python/course.json': JSON.stringify({
    title: 'Python do Zero',
    description: 'Curso de teste.',
    modules: [
      { id: 'um', title: 'Um', description: 'Módulo um.', lessons: ['erros-sao-normais'] },
      { id: 'dois', title: 'Dois', description: 'Módulo dois.', lessons: ['segunda-aula'] },
    ],
  }),
  'courses/python/lessons/aula-em-breve.md': null,
  'courses/python/lessons/outra-em-breve.md': null,
};

/** List {path: text} of the small content. `changes` replaces or removes (null) files. */
export function miniContent(changes = {}) {
  const lesson = (title, minutes) => ({
    title,
    description: description(title),
    minutes,
    status: 'complete',
    objectives: ['Um objetivo', 'Outro objetivo'],
  });
  const skeleton = title =>
    frontMatter({
      title,
      description: description(title),
      minutes: 20,
      status: 'skeleton',
      objectives: ['Um', 'Dois'],
      'planned-exercises': ['Um', 'Dois'],
    });
  return Object.fromEntries(
    Object.entries({
      'courses/python/course.json': JSON.stringify({
        title: 'Python do Zero',
        description: 'Curso de teste.',
        modules: [
          {
            id: 'condicoes',
            title: 'Condições',
            description: 'Módulo um.',
            lessons: ['erros-sao-normais', 'segunda-aula', 'aula-em-breve'],
          },
          { id: 'colecoes', title: 'Coleções', description: 'Módulo dois.', lessons: ['outra-em-breve'] },
        ],
      }),
      'courses/python/lessons/erros-sao-normais.md': `${frontMatter(lesson('Erros são normais', 40))}Texto com [link](/python/).

${fence('python', 'print("Olá")')}
${fence('python error=NameError', 'print("antes")\nprint(nome)')}
${fence('python inputs=Ana|20', 'n = input("Nome: ")\nprint("Oi", n)\nimport sys\nprint("cuidado", file=sys.stderr)')}
${fence('python', 'x = 1')}
${fence('python static', 'while True: pass')}
${fence('output', 'Olá')}
${fence('texto', '<b>puro</b>')}
${exercise('dobro', 'Dobro', { testCases: INPUT_TEST_CASE + INPUT_TEST_CASE.replace('Quatro', 'Zero').replace('4', '0').replace('8', '0') })}${exercise('funcao', 'Função dobro', { starter: '', solution: 'def dobro(n):\n    return n * 2', testCases: CALL_TEST_CASE })}${QUIZ}`,
      'courses/python/lessons/segunda-aula.md': `${frontMatter(lesson('Segunda aula', 50))}Leia.

${fence('python', 'print(1)')}
${QUIZ}
${exercise('arquivo', 'Ler arquivo', { solution: FILE_SOLUTION, testCases: FILE_TEST_CASE })}${exercise('ultimo', 'Último', { testCases: INPUT_TEST_CASE })}`,
      'courses/python/lessons/aula-em-breve.md': skeleton('Aula em breve'),
      'courses/python/lessons/outra-em-breve.md': skeleton('Outra em breve'),
      'exercises/topics.json': JSON.stringify([
        { id: 'condicoes', title: 'Condições', description: 'Se e senão.' },
        { id: 'dicionarios', title: 'Dicionários', description: 'Chaves e valores.' },
        { id: 'vazio', title: 'Vazio', description: 'Sem exercício.' },
      ]),
      'exercises/dobro-extra.md':
        frontMatter({
          title: 'Dobro extra',
          description: description('dobro extra'),
          topic: 'condicoes',
          level: 'medium',
        }) + inner({ testCases: INPUT_TEST_CASE }),
      'exercises/facil-extra.md':
        frontMatter({
          title: 'Fácil extra',
          description: description('fácil extra'),
          topic: 'condicoes',
          level: 'easy',
        }) + inner({ testCases: INPUT_TEST_CASE }),
      'exercises/outro-facil.md':
        frontMatter({
          title: 'Outro fácil',
          description: description('outro fácil'),
          topic: 'condicoes',
          level: 'easy',
        }) + inner({ testCases: INPUT_TEST_CASE }),
      'exercises/com-dicionario.md':
        frontMatter({
          title: 'Com dicionário',
          description: description('dicionário'),
          topic: 'dicionarios',
          level: 'hard',
        }) + inner({ testCases: INPUT_TEST_CASE }),
      'errors/nameerror.md': `${frontMatter({ title: 'NameError explicado', description: description('NameError'), error: 'NameError', summary: 'Nome desconhecido.', order: 1 })}Exemplo:\n\n${fence('python error=NameError', 'print(y)')}\n${FAQ}`,
      'errors/typeerror.md': `${frontMatter({ title: 'TypeError explicado', description: description('TypeError'), error: 'TypeError', summary: 'Tipo errado.', order: 2 })}Exemplo:\n\n${fence('python error', '1 + "a"')}`,
      'guides/como-instalar-o-python.md': `${frontMatter({ title: 'Como começar', description: description('como começar'), summary: 'Comece já.', order: 1, updated: '2026-12-30' })}Texto do guia.\n\n${FAQ}`,
      'guides/depois.md': `${frontMatter({ title: 'E depois', description: description('o depois'), summary: 'Siga em frente.', order: 2, updated: '2026-12-29' })}Mais texto, com o mesmo exemplo da aula.\n\n${fence('python', 'print("Olá")')}`,
      'glossary.md': `## Variável\n\nUm nome que guarda um valor para usar depois no programa.\n\n${fence('python', 'idade = 20\nprint(idade)')}\n## Árvore\n\nUma estrutura de dados com galhos, usada em vários programas.\n`,
      ...changes,
    }).filter(([, text]) => text !== null)
  );
}

export function writeContent(name, changes) {
  const dir = join(TMP, `content-${name}`);
  rmSync(dir, { recursive: true, force: true });
  for (const [path, text] of Object.entries(miniContent(changes))) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  return dir;
}

export function writeConfig(name, extra = {}) {
  mkdirSync(TMP, { recursive: true });
  const file = join(TMP, `config-${name}.json`);
  writeFileSync(
    file,
    JSON.stringify({
      name: 'Código do Zero',
      baseUrl: 'https://rcjrpaulo.github.io/codigo-do-zero',
      basePath: '/codigo-do-zero',
      ...extra,
    })
  );
  return file;
}

export function runScript(script, env = {}, args = []) {
  const r = spawnSync(process.execPath, [join(ROOT, 'scripts', script), ...args], {
    env: { ...process.env, ...env },
    encoding: 'utf8',
  });
  return { code: r.status, text: r.stdout + r.stderr };
}

/** Builds the small site and returns how to read its pages. */
export function buildSite(name, { content, config } = {}) {
  const env = {
    CONTENT: writeContent(name, content),
    SITE_CONFIG: writeConfig(name, config),
    OUTPUT: `test/.tmp/site-${name}`,
  };
  const dir = join(ROOT, env.OUTPUT);
  const r = runScript('build.mjs', env);
  // The copy of Pyodide (11 MB per site) is not used by these tests.
  if (r.code === 0)
    for (const p of readdirSync(join(dir, 'assets')))
      if (p.startsWith('pyodide-')) rmSync(join(dir, 'assets', p), { recursive: true });
  return {
    ...r,
    env,
    dir,
    read: file => readFileSync(join(dir, file), 'utf8'),
    page: path => readFileSync(join(dir, path, 'index.html'), 'utf8'),
  };
}
export const ENABLED = {
  contactEmail: 'contato@exemplo.com',
  adsenseClient: 'ca-pub-1234567890123456',
  adsenseSlots: { content: '1234567890' },
  ga4Id: 'G-ABCDE12345',
  pixKey: 'contato@exemplo.com',
  affiliates: {
    book: { label: 'Livro X', url: 'https://loja.example/livro', description: 'Um livro.' },
    pen: { label: 'Caneta', url: 'https://loja.example/caneta' },
  },
};
