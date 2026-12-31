#!/usr/bin/env node
// npm run build  ->  gera o site estático em dist/
// Variáveis de ambiente (usadas só pelos testes):
//   SITE_CONFIG=/caminho/config.json   usa outro arquivo de configuração
//   SAIDA=pasta                        gera em outra pasta (relativa à raiz do projeto)
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { arquivosDeApoio } from './lib/arquivos-de-apoio.mjs';
import { lerConfig } from './lib/config.mjs';
import { RAIZ, carregarTudo } from './lib/conteudo.mjs';
import { criarModelos } from './lib/modelos.mjs';
import { copiarPyodide, tamanhoComprimidoMB, versaoDoPyodide } from './lib/pyodide.mjs';
import { rodarExemplos } from './lib/saidas.mjs';
import { versaoDosArquivos } from './lib/versao.mjs';
import { publicada } from './paginas/comum.mjs';
import { contar, todasAsPaginas } from './paginas/index.mjs';
import { EXEMPLO_DA_CAPA } from './paginas/inicio.mjs';

const inicio = Date.now();
const DIST = join(RAIZ, process.env.SAIDA || 'dist');
const PASTAS_DO_NAVEGADOR = ['css', 'js', 'py'];

/** Mapa do curso em JSON: o JavaScript das páginas cruza com o progresso guardado no aparelho. */
const montarMapa = ({ curso, extras }) => ({
  curso: curso.titulo,
  modulos: curso.modulos.map(mod => ({
    id: mod.id,
    titulo: mod.titulo,
    aulas: mod.aulas.map(a => ({
      slug: a.slug,
      titulo: a.meta.titulo,
      minutos: a.meta.minutos,
      publicada: publicada(a),
      exercicios: a.exercicios.map(x => x.idGlobal),
    })),
  })),
  extras: extras.exercicios.map(d => d.exercicio.idGlobal),
});

function escrever(caminho, conteudo) {
  const destino = join(DIST, caminho);
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, conteudo);
}

/** Põe a moldura e grava. O corpo é montado aqui para sabermos se a página usa Python (muda a CSP dela). */
function gravarPagina(site, m, p) {
  site.usouPython = false;
  const corpo = p.corpo();
  escrever(
    p.caminho.endsWith('/') ? `${p.caminho}index.html` : p.caminho,
    m.layout({ ...p, corpo, python: p.python || site.usouPython })
  );
}

/** Título e descrição repetidos ou longos demais prejudicam a busca: o build para. */
function conferirMetadados(paginas) {
  const vistos = { titulo: new Map(), descricao: new Map() };
  for (const p of paginas) {
    const campos = { titulo: p.tituloCompleto || p.titulo, descricao: p.descricao };
    for (const [campo, valor] of Object.entries(campos)) {
      if (vistos[campo].has(valor))
        throw new Error(`${campo} repetido em ${p.caminho} e ${vistos[campo].get(valor)}: "${valor}"`);
      vistos[campo].set(valor, p.caminho);
    }
    if (p.descricao.length > 175) throw new Error(`descrição longa demais (${p.descricao.length}) em ${p.caminho}`);
  }
}

const config = lerConfig(process.env.SITE_CONFIG || join(RAIZ, 'site.config.json'));
const versaoPyodide = versaoDoPyodide();
const conteudo = carregarTudo();
const { saidas, versaoPython } = await rodarExemplos(conteudo, { inicio: EXEMPLO_DA_CAPA });
const mapa = montarMapa(conteudo);
const versao = versaoDosArquivos(join(RAIZ, 'src'), PASTAS_DO_NAVEGADOR, [mapa, config]);
const site = {
  config,
  versao,
  saidas,
  versaoPyodide,
  versaoPython,
  tamanhoPython: tamanhoComprimidoMB(),
  limiteSegundos: 15,
  ano: new Date().getFullYear(),
  dataExtenso: '30 de dezembro de 2026',
  errosPublicados: new Set(conteudo.erros.map(e => e.slug)),
  usouPython: false,
};
const m = criarModelos(site);
const paginas = todasAsPaginas({ site, m, conteudo });

rmSync(DIST, { recursive: true, force: true });
for (const p of paginas) gravarPagina(site, m, p);
const ativos = join('assets', `v-${versao}`);
for (const pasta of PASTAS_DO_NAVEGADOR)
  cpSync(join(RAIZ, 'src', pasta), join(DIST, ativos, pasta), { recursive: true });
escrever(join(ativos, 'dados', 'curso.json'), JSON.stringify(mapa));
copiarPyodide(join(DIST, 'assets', `pyodide-${versaoPyodide}`), versaoPyodide);
// Arquivos que vão para a raiz como estão (um CNAME, por exemplo). A pasta é opcional.
if (existsSync(join(RAIZ, 'src', 'estatico'))) cpSync(join(RAIZ, 'src', 'estatico'), DIST, { recursive: true });
for (const [caminho, texto] of arquivosDeApoio(config, paginas, m.abs)) escrever(caminho, texto);
conferirMetadados(paginas);

// ---------- resumo ----------
const numeros = contar(conteudo);
const cor = (n, t) => (process.stdout.isTTY ? `\u001b[${n}m${t}\u001b[0m` : t);
console.log(
  `Build pronto em ${((Date.now() - inicio) / 1000).toFixed(1)}s: ${paginas.length} páginas em ${DIST.replace(RAIZ, '')}/ (versão ${versao})`
);
console.log(
  `  aulas publicadas: ${numeros.aulasPublicadas} de ${numeros.aulasPublicadas + numeros.aulasEsqueleto} | exercícios de aula: ${numeros.exerciciosDeAula} | extras: ${numeros.extras} | erros: ${conteudo.erros.length} | guias: ${conteudo.guias.length} | termos: ${conteudo.glossario.length}`
);
console.log(
  `  Pyodide ${versaoPyodide} (Python ${versaoPython}), cerca de ${site.tamanhoPython} MB comprimido; ${saidas.size} exemplos executados para gerar as saídas`
);
if (!config.emailContato) {
  console.log(cor('1;33', '\n  ATENÇÃO: "emailContato" está vazio em site.config.json.'));
  console.log(
    cor(
      '1;33',
      '  Preencha antes de ligar anúncios ou estatísticas: a Política de Privacidade precisa de um canal de contato (LGPD)'
    )
  );
  console.log(cor('1;33', '  e o arquivo /.well-known/security.txt só é gerado com esse campo preenchido.\n'));
  if (config.temConsentimento)
    console.log(cor('1;31', '  AdSense/GA4 estão configurados SEM e-mail de contato. Não publique assim.\n'));
}
