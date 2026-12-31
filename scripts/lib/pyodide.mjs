// Os arquivos do Pyodide que vão para o site, copiados do pacote npm sem alteração.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { RAIZ } from './conteudo.mjs';

const ARQUIVOS_PYODIDE = [
  'pyodide.mjs',
  'pyodide.asm.mjs',
  'pyodide.asm.wasm',
  'python_stdlib.zip',
  'pyodide-lock.json',
];
const ORIGEM = join(RAIZ, 'node_modules', 'pyodide');

/** Versão exata do package.json: ela entra no endereço dos arquivos e no texto das páginas. */
export function versaoDoPyodide() {
  const pkg = JSON.parse(readFileSync(join(RAIZ, 'package.json'), 'utf8'));
  const versao = pkg.dependencies.pyodide;
  if (!/^\d+\.\d+\.\d+$/.test(versao))
    throw new Error('A versão do pyodide em package.json precisa ser fixa (sem ^ ou ~).');
  return versao;
}

/** Quanto o aluno baixa na primeira execução, em MB, com o servidor comprimindo (o .zip já vem comprimido). */
export function tamanhoComprimidoMB() {
  const bytes = ARQUIVOS_PYODIDE.map(f => {
    const conteudo = readFileSync(join(ORIGEM, f));
    return f.endsWith('.zip') ? conteudo.length : gzipSync(conteudo, { level: 6 }).length;
  });
  return String(Math.ceil(bytes.reduce((a, b) => a + b, 0) / 1e6));
}

export function copiarPyodide(destino, versao) {
  mkdirSync(destino, { recursive: true });
  for (const f of ARQUIVOS_PYODIDE) cpSync(join(ORIGEM, f), join(destino, f));
  writeFileSync(
    join(destino, 'LICENCA.txt'),
    `Pyodide ${versao}\nhttps://github.com/pyodide/pyodide\nLicença: Mozilla Public License 2.0 (https://www.mozilla.org/MPL/2.0/)\nInclui o CPython (licença PSF: https://docs.python.org/3/license.html).\nArquivos copiados sem alteração do pacote npm "pyodide".\n`
  );
}
