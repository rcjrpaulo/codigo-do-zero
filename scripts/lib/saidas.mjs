// Roda no Pyodide todos os exemplos do conteúdo, para a página já trazer a saída verdadeira de cada um.
import { todosOsExemplos } from './conteudo.mjs';
import { chaveDoExemplo } from './modelos/codigo.mjs';
import { criarPython } from './python.mjs';

/** Glossário e exemplos avulsos não são documentos do conteúdo: entram aqui com o mesmo formato. */
function documentosComExemplos({ curso, extras, erros, guias, glossario }, avulsos) {
  const comoDocumento = (arquivo, blocos) => ({ arquivo, blocos: [{ tipo: 'md', blocos }] });
  return [
    ...curso.modulos.flatMap(mod => mod.aulas),
    ...extras.exercicios,
    ...erros,
    ...guias,
    ...glossario.map(t => comoDocumento(`glossario (${t.termo})`, t.blocos)),
    ...Object.entries(avulsos).map(([arquivo, texto]) =>
      comoDocumento(arquivo, [{ tipo: 'codigo', info: 'python', texto, linha: 1 }])
    ),
  ];
}

/**
 * @param avulsos exemplos escritos direto nas páginas: { onde: código }
 * @returns {Promise<{saidas: Map<string, object>, versaoPython: string}>}
 */
export async function rodarExemplos(conteudo, avulsos = {}) {
  const py = criarPython();
  const saidas = new Map();
  for (const doc of documentosComExemplos(conteudo, avulsos)) {
    for (const ex of todosOsExemplos(doc)) {
      const chave = chaveDoExemplo(ex.codigo, ex.entradas);
      if (saidas.has(chave)) continue;
      const r = await py.executar({ codigo: ex.codigo, entradas: ex.entradas }, { tempoMs: 8000 });
      conferirSaida(r, ex, `${doc.arquivo}:${ex.linha}`);
      saidas.set(chave, r);
    }
  }
  const versao = await py.executar({
    codigo: 'import sys\nprint(f"{sys.version_info.major}.{sys.version_info.minor}")',
  });
  await py.encerrar();
  return { saidas, versaoPython: versao.saida.trim() };
}

function conferirSaida(r, ex, onde) {
  if (r.tempoEsgotado) throw new Error(`${onde}: exemplo demorou demais. Rode "npm run validar".`);
  if (!!r.erro !== !!ex.esperaErro)
    throw new Error(`${onde}: exemplo ${r.erro ? 'deu erro' : 'deveria dar erro e não deu'}. Rode "npm run validar".`);
}
