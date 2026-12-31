// Quem importa quem em src/js/, para a página avisar o navegador de todos os módulos de uma vez.
import { readFileSync } from 'node:fs';
import { posix, join } from 'node:path';
import { RAIZ } from './conteudo.mjs';

const RE_IMPORT = /^(?:import|export)\s[^;]*?from\s+'(\.[^']+)'/gm;

/** O módulo e tudo o que ele importa, direta ou indiretamente (caminhos a partir de src/js/). */
export function modulosDe(entrada) {
  const vistos = new Set([entrada]);
  for (const nome of vistos) {
    const codigo = readFileSync(join(RAIZ, 'src', 'js', nome), 'utf8');
    for (const [, alvo] of codigo.matchAll(RE_IMPORT)) vistos.add(posix.join(posix.dirname(nome), alvo));
  }
  return [...vistos];
}
