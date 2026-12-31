// Todas as páginas do site, na ordem do sitemap. Cada uma é uma descrição (caminho, título, corpo...);
// quem põe a moldura e grava em disco é scripts/build.mjs.
import { publicada } from './comum.mjs';
import { paginasDoCurso } from './curso.mjs';
import { paginasDeErros } from './erros.mjs';
import { paginasDeExercicios } from './exercicios.mjs';
import { paginaCertificado, paginaInterpretador, paginaNaoEncontrada, paginaProgresso } from './ferramentas.mjs';
import { paginasDoGlossario } from './glossario.mjs';
import { paginasDeGuias } from './guias.mjs';
import { paginaInicial } from './inicio.mjs';
import { paginaContato, paginaSobre } from './institucionais.mjs';
import { paginaPrivacidade, paginaTermos } from './legais.mjs';

/** Contagens que aparecem em mais de uma página e no resumo do build. */
export function contar({ curso, extras }) {
  const aulas = curso.modulos.flatMap(mod => mod.aulas);
  const publicadas = aulas.filter(publicada);
  return {
    aulasPublicadas: publicadas.length,
    aulasEsqueleto: aulas.length - publicadas.length,
    exerciciosDeAula: publicadas.reduce((n, a) => n + a.exercicios.length, 0),
    extras: extras.exercicios.length,
  };
}

/** @param {{site: object, m: object, conteudo: object}} entrada m = modelos de HTML; conteudo = carregarTudo() */
export function todasAsPaginas({ site, m, conteudo }) {
  const aulasEmOrdem = conteudo.curso.modulos.flatMap(mod => mod.aulas);
  const publicadas = aulasEmOrdem.filter(publicada);
  const ctx = { site, m, ...conteudo, aulasEmOrdem, publicadas, numeros: contar(conteudo) };
  return [
    paginaInicial(ctx),
    paginaSobre(ctx),
    paginaContato(ctx),
    paginaPrivacidade(ctx),
    paginaTermos(ctx),
    paginaProgresso(ctx),
    paginaCertificado(ctx),
    paginaInterpretador(ctx),
    paginaNaoEncontrada(ctx),
    ...paginasDoCurso(ctx),
    ...paginasDeExercicios(ctx),
    ...paginasDeErros(ctx),
    ...paginasDeGuias(ctx),
    ...paginasDoGlossario(ctx),
  ];
}
