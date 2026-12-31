#!/usr/bin/env node
// npm run validar
// Roda DE VERDADE, no mesmo Pyodide do site, tudo o que o conteúdo promete:
//   1. a solução de referência de cada exercício passa em todos os testes dele;
//   2. o código inicial (ou vazio) NÃO passa em todos os testes (senão o teste não testa nada);
//   3. todo exemplo executável (```python) roda sem erro, e todo exemplo marcado com "erro" dá erro;
//   4. a estrutura de cada arquivo está no formato documentado no README.
// Uso: npm run validar            (tudo)
//      npm run validar -- trecho   (só arquivos cujo caminho contém "trecho")
import { carregarTudo, todosOsExemplos } from './lib/conteudo.mjs';
import { criarPython } from './lib/python.mjs';
import { avaliarTeste, montarPedido } from '../src/js/nucleo/correcao.js';

const filtro = process.argv[2] || '';
const cor = (n, t) => (process.stdout.isTTY ? `\u001b[${n}m${t}\u001b[0m` : t);
const falhas = [];
const falhar = (onde, msg) => {
  falhas.push(`${onde}: ${msg}`);
};

let tudo;
try {
  tudo = carregarTudo();
} catch (e) {
  console.error(cor(31, `ERRO DE FORMATO\n  ${e.message}`));
  process.exit(1);
}

const py = criarPython();
const contagem = { aulas: 0, esqueletos: 0, exercicios: 0, testes: 0, exemplos: 0 };

async function conferirExercicio(doc, ex) {
  const onde = `${doc.arquivo} [${ex.id}]`;
  contagem.exercicios += 1;
  let passouComInicial = true;
  for (const teste of ex.testes) {
    contagem.testes += 1;
    const r = await py.executar(montarPedido(ex.solucao.codigo, teste), { tempoMs: 8000 });
    const v = avaliarTeste(teste, r);
    if (!v.passou) {
      let detalhe = v.mensagem;
      if (v.erro) detalhe += `\n${v.erro.texto}`;
      if (v.esperado !== undefined) detalhe += `\n--- esperado ---\n${v.esperado}\n--- obtido ---\n${v.obtido}`;
      falhar(onde, `a solução de referência NÃO passa no teste "${teste.nome}": ${detalhe}`);
    }
    const ri = await py.executar(montarPedido(ex.inicial, teste), { tempoMs: 8000 });
    if (!avaliarTeste(teste, ri).passou) passouComInicial = false;
  }
  if (passouComInicial)
    falhar(onde, 'o código inicial (ou vazio) já passa em todos os testes: os testes não conferem nada');
}

async function conferirExemplos(doc) {
  for (const ex of todosOsExemplos(doc)) {
    contagem.exemplos += 1;
    const onde = `${doc.arquivo}:${ex.linha}`;
    const r = await py.executar({ codigo: ex.codigo, entradas: ex.entradas }, { tempoMs: 8000 });
    if (r.tempoEsgotado) {
      falhar(onde, 'o exemplo demorou demais (laço infinito?). Use ```python estatico se a ideia é só mostrar');
      continue;
    }
    if (r.saida_cortada) {
      falhar(onde, 'o exemplo imprime texto demais');
      continue;
    }
    if (ex.esperaErro) {
      if (!r.erro) falhar(onde, 'o exemplo está marcado com "erro", mas rodou sem erro');
      else if (typeof ex.esperaErro === 'string' && r.erro.tipo !== ex.esperaErro)
        falhar(onde, `o exemplo deveria dar ${ex.esperaErro}, mas deu ${r.erro.tipo}`);
    } else if (r.erro) {
      falhar(onde, `o exemplo dá erro:\n${r.erro.texto}`);
    }
  }
}

const passa = doc => !filtro || doc.arquivo.includes(filtro);

for (const modulo of tudo.curso.modulos) {
  for (const aula of modulo.aulas) {
    if (aula.meta.status === 'esqueleto') {
      contagem.esqueletos += 1;
      continue;
    }
    contagem.aulas += 1;
    if (!passa(aula)) continue;
    for (const ex of aula.exercicios) await conferirExercicio(aula, ex);
    await conferirExemplos(aula);
  }
}
for (const doc of tudo.extras.exercicios) {
  if (!passa(doc)) continue;
  await conferirExercicio(doc, doc.exercicio);
  await conferirExemplos(doc);
}
for (const doc of [...tudo.erros, ...tudo.guias]) {
  if (!passa(doc)) continue;
  await conferirExemplos(doc);
}
if (!filtro || 'conteudo/glossario.md'.includes(filtro)) {
  for (const termo of tudo.glossario)
    await conferirExemplos({
      arquivo: `conteudo/glossario.md (${termo.termo})`,
      blocos: [{ tipo: 'md', blocos: termo.blocos }],
    });
}
await py.encerrar();

console.log(`Python ${py.versao ? `(Pyodide ${py.versao})` : ''}`);
console.log(
  `Aulas completas: ${contagem.aulas} | aulas em esqueleto: ${contagem.esqueletos} | exercícios extras: ${tudo.extras.exercicios.length}`
);
console.log(
  `Conferidos${filtro ? ` (filtro "${filtro}")` : ''}: ${contagem.exercicios} exercícios, ${contagem.testes} testes, ${contagem.exemplos} exemplos executáveis`
);
if (falhas.length) {
  console.error(cor(31, `\n${falhas.length} PROBLEMA(S):`));
  for (const f of falhas) console.error(cor(31, `\n- ${f}`));
  process.exit(1);
}
console.log(cor(32, 'Tudo certo: todas as soluções passam nos testes e todos os exemplos rodam.'));
