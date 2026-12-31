// Versão que entra no endereço dos arquivos do navegador (assets/v-<versão>/).
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

function listar(pasta, prefixo = '') {
  return readdirSync(pasta)
    .sort()
    .flatMap(nome => {
      const c = join(pasta, nome);
      return statSync(c).isDirectory() ? listar(c, `${prefixo}${nome}/`) : [`${prefixo}${nome}`];
    });
}

/**
 * Resumo do nome e do conteúdo dos arquivos das pastas, mais os dados que o build embute neles.
 * Mudou algo, muda o endereço: o cache do navegador nunca entrega um arquivo antigo.
 */
export function versaoDosArquivos(raiz, pastas, dados = []) {
  const hash = createHash('sha256');
  for (const pasta of pastas)
    for (const f of listar(join(raiz, pasta))) hash.update(f).update(readFileSync(join(raiz, pasta, f)));
  for (const d of dados) hash.update(JSON.stringify(d));
  return hash.digest('hex').slice(0, 10);
}
