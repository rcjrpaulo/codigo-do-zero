// Um site pequeno, com o mesmo formato do conteúdo de verdade, para testar o build, o check e as telas
// em poucos segundos. Cada arquivo de teste usa um nome próprio e refaz a sua pasta em test/.tmp/.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
export const TMP = join(RAIZ, 'test', '.tmp');

const cerca = (info, texto) => `\`\`\`${info}\n${texto}\n\`\`\`\n`;
const frente = chaves =>
  `---\n${Object.entries(chaves)
    .map(([k, v]) => (Array.isArray(v) ? `${k}:\n${v.map(i => `  - ${i}`).join('\n')}` : `${k}: ${v}`))
    .join('\n')}\n---\n\n`;
const descricao = sobre =>
  `Página usada só pelos testes automáticos do site, que fala sobre ${sobre} em poucas linhas.`;

const miolo = ({
  inicial = 'n = int(input())',
  solucao = 'n = int(input())\nprint(n * 2)',
  testes,
}) => `Mostre o dobro de um número.

${inicial ? `:::inicial\n${cerca('python', inicial)}` : ''}:::dica
Multiplique por 2.
:::dica
Use \`print(n * 2)\`.
:::solucao
${cerca('python', solucao)}
Lemos o número e mostramos o dobro.
${testes}`;
const TESTE_ENTRADA = `:::teste Quatro\n${cerca('entrada', '4')}${cerca('saida', '8')}`;
const TESTE_CHAMADA = `:::teste Chamada\n${cerca('chamada', 'dobro(2)')}${cerca('esperado', '4')}`;
const TESTE_ARQUIVO = `:::teste Arquivo\nmodo: contem\nsemente: 7\n${cerca('arquivo notas.txt', '7')}${cerca('saida', '14')}${cerca('arquivo-esperado total.txt', '14')}`;
const SOLUCAO_ARQUIVO = 'n = int(open("notas.txt").read())\nprint(n * 2)\nopen("total.txt", "w").write(str(n * 2))';
const exercicio = (id, titulo, op) => `:::exercicio ${id}\ntitulo: ${titulo}\n\n${miolo(op)}:::fim\n\n`;
const QUIZ = `:::quiz
? Quanto é 2 + 2?
- 3
+ 4
= Dois mais dois são quatro.

? O que \`print\` faz?
+ Mostra na tela
- Apaga a tela
= Print mostra.
:::fim
`;
const FAQ = ':::faq\nP: É grátis?\nR: Sim.\n:::fim\n';

/** Troca para `miniConteudo`: uma aula por módulo e nenhuma aula "em breve". */
export const CURSO_COMPLETO = {
  'cursos/python/curso.json': JSON.stringify({
    titulo: 'Python do Zero',
    descricao: 'Curso de teste.',
    modulos: [
      { id: 'um', titulo: 'Um', descricao: 'Módulo um.', aulas: ['erros-sao-normais'] },
      { id: 'dois', titulo: 'Dois', descricao: 'Módulo dois.', aulas: ['segunda-aula'] },
    ],
  }),
  'cursos/python/aulas/aula-em-breve.md': null,
  'cursos/python/aulas/outra-em-breve.md': null,
};

/** Lista {caminho: texto} do conteúdo pequeno. `trocas` substitui ou remove (null) arquivos. */
export function miniConteudo(trocas = {}) {
  const aula = (titulo, minutos) => ({
    titulo,
    descricao: descricao(titulo),
    minutos,
    status: 'completo',
    objetivos: ['Um objetivo', 'Outro objetivo'],
  });
  const esqueleto = titulo =>
    frente({
      titulo,
      descricao: descricao(titulo),
      minutos: 20,
      status: 'esqueleto',
      objetivos: ['Um', 'Dois'],
      'exercicios-planejados': ['Um', 'Dois'],
    });
  return Object.fromEntries(
    Object.entries({
      'cursos/python/curso.json': JSON.stringify({
        titulo: 'Python do Zero',
        descricao: 'Curso de teste.',
        modulos: [
          {
            id: 'condicoes',
            titulo: 'Condições',
            descricao: 'Módulo um.',
            aulas: ['erros-sao-normais', 'segunda-aula', 'aula-em-breve'],
          },
          { id: 'colecoes', titulo: 'Coleções', descricao: 'Módulo dois.', aulas: ['outra-em-breve'] },
        ],
      }),
      'cursos/python/aulas/erros-sao-normais.md': `${frente(aula('Erros são normais', 40))}Texto com [link](/python/).

${cerca('python', 'print("Olá")')}
${cerca('python erro=NameError', 'print("antes")\nprint(nome)')}
${cerca('python entradas=Ana|20', 'n = input("Nome: ")\nprint("Oi", n)\nimport sys\nprint("cuidado", file=sys.stderr)')}
${cerca('python', 'x = 1')}
${cerca('python estatico', 'while True: pass')}
${cerca('saida', 'Olá')}
${cerca('texto', '<b>puro</b>')}
${exercicio('dobro', 'Dobro', { testes: TESTE_ENTRADA + TESTE_ENTRADA.replace('Quatro', 'Zero').replace('4', '0').replace('8', '0') })}${exercicio('funcao', 'Função dobro', { inicial: '', solucao: 'def dobro(n):\n    return n * 2', testes: TESTE_CHAMADA })}${QUIZ}`,
      'cursos/python/aulas/segunda-aula.md': `${frente(aula('Segunda aula', 50))}Leia.

${cerca('python', 'print(1)')}
${QUIZ}
${exercicio('arquivo', 'Ler arquivo', { solucao: SOLUCAO_ARQUIVO, testes: TESTE_ARQUIVO })}${exercicio('ultimo', 'Último', { testes: TESTE_ENTRADA })}`,
      'cursos/python/aulas/aula-em-breve.md': esqueleto('Aula em breve'),
      'cursos/python/aulas/outra-em-breve.md': esqueleto('Outra em breve'),
      'exercicios/assuntos.json': JSON.stringify([
        { id: 'condicoes', titulo: 'Condições', descricao: 'Se e senão.' },
        { id: 'dicionarios', titulo: 'Dicionários', descricao: 'Chaves e valores.' },
        { id: 'vazio', titulo: 'Vazio', descricao: 'Sem exercício.' },
      ]),
      'exercicios/dobro-extra.md':
        frente({ titulo: 'Dobro extra', descricao: descricao('dobro extra'), assunto: 'condicoes', nivel: 'medio' }) +
        miolo({ testes: TESTE_ENTRADA }),
      'exercicios/facil-extra.md':
        frente({ titulo: 'Fácil extra', descricao: descricao('fácil extra'), assunto: 'condicoes', nivel: 'facil' }) +
        miolo({ testes: TESTE_ENTRADA }),
      'exercicios/outro-facil.md':
        frente({ titulo: 'Outro fácil', descricao: descricao('outro fácil'), assunto: 'condicoes', nivel: 'facil' }) +
        miolo({ testes: TESTE_ENTRADA }),
      'exercicios/com-dicionario.md':
        frente({
          titulo: 'Com dicionário',
          descricao: descricao('dicionário'),
          assunto: 'dicionarios',
          nivel: 'dificil',
        }) + miolo({ testes: TESTE_ENTRADA }),
      'erros/nameerror.md': `${frente({ titulo: 'NameError explicado', descricao: descricao('NameError'), erro: 'NameError', resumo: 'Nome desconhecido.', ordem: 1 })}Exemplo:\n\n${cerca('python erro=NameError', 'print(y)')}\n${FAQ}`,
      'erros/typeerror.md': `${frente({ titulo: 'TypeError explicado', descricao: descricao('TypeError'), erro: 'TypeError', resumo: 'Tipo errado.', ordem: 2 })}Exemplo:\n\n${cerca('python erro', '1 + "a"')}`,
      'guias/como-instalar-o-python.md': `${frente({ titulo: 'Como começar', descricao: descricao('como começar'), resumo: 'Comece já.', ordem: 1, atualizado: '2026-12-30' })}Texto do guia.\n\n${FAQ}`,
      'guias/depois.md': `${frente({ titulo: 'E depois', descricao: descricao('o depois'), resumo: 'Siga em frente.', ordem: 2, atualizado: '2026-12-29' })}Mais texto, com o mesmo exemplo da aula.\n\n${cerca('python', 'print("Olá")')}`,
      'glossario.md': `## Variável\n\nUm nome que guarda um valor para usar depois no programa.\n\n${cerca('python', 'idade = 20\nprint(idade)')}\n## Árvore\n\nUma estrutura de dados com galhos, usada em vários programas.\n`,
      ...trocas,
    }).filter(([, texto]) => texto !== null)
  );
}

export function gravarConteudo(nome, trocas) {
  const pasta = join(TMP, `conteudo-${nome}`);
  rmSync(pasta, { recursive: true, force: true });
  for (const [caminho, texto] of Object.entries(miniConteudo(trocas))) {
    mkdirSync(dirname(join(pasta, caminho)), { recursive: true });
    writeFileSync(join(pasta, caminho), texto);
  }
  return pasta;
}

export function gravarConfig(nome, extra = {}) {
  mkdirSync(TMP, { recursive: true });
  const arquivo = join(TMP, `config-${nome}.json`);
  writeFileSync(
    arquivo,
    JSON.stringify({
      nome: 'Código do Zero',
      baseUrl: 'https://rcjrpaulo.github.io/codigo-do-zero',
      basePath: '/codigo-do-zero',
      ...extra,
    })
  );
  return arquivo;
}

export function rodarScript(script, env = {}, args = []) {
  const r = spawnSync(process.execPath, [join(RAIZ, 'scripts', script), ...args], {
    env: { ...process.env, ...env },
    encoding: 'utf8',
  });
  return { codigo: r.status, texto: r.stdout + r.stderr };
}

/** Constrói o site pequeno e devolve como ler as páginas dele. */
export function construir(nome, { conteudo, config } = {}) {
  const env = {
    CONTEUDO: gravarConteudo(nome, conteudo),
    SITE_CONFIG: gravarConfig(nome, config),
    SAIDA: `test/.tmp/site-${nome}`,
  };
  const pasta = join(RAIZ, env.SAIDA);
  const r = rodarScript('build.mjs', env);
  // A cópia do Pyodide (11 MB por site) não é usada por estes testes.
  if (r.codigo === 0)
    for (const p of readdirSync(join(pasta, 'assets')))
      if (p.startsWith('pyodide-')) rmSync(join(pasta, 'assets', p), { recursive: true });
  return {
    ...r,
    env,
    pasta,
    ler: arquivo => readFileSync(join(pasta, arquivo), 'utf8'),
    pagina: caminho => readFileSync(join(pasta, caminho, 'index.html'), 'utf8'),
  };
}
export const LIGADO = {
  emailContato: 'contato@exemplo.com',
  adsenseClient: 'ca-pub-1234567890123456',
  adsenseSlots: { conteudo: '1234567890' },
  ga4Id: 'G-ABCDE12345',
  pixChave: 'contato@exemplo.com',
  afiliados: {
    livro: { rotulo: 'Livro X', url: 'https://loja.example/livro', descricao: 'Um livro.' },
    caneta: { rotulo: 'Caneta', url: 'https://loja.example/caneta' },
  },
};
