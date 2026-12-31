// Leitura do glossário, que é um arquivo só, sem front matter.
import { existsSync, readFileSync } from 'node:fs';
import { ErroDeConteudo } from '../frontmatter.mjs';
import { separarCercas, slugificar, textoDeBlocos } from '../markdown.mjs';

/** Glossário: cada "## Termo" abre um verbete; o texto até o próximo "##" é a definição. */
export function lerGlossario(caminho) {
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
