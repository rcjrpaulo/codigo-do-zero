// Progresso na interface: mapa do curso, "continuar de onde parei", estado das aulas e dos exercícios.
import { resumoDoCurso, calcularSequencia, registrarVisita } from './nucleo/progresso.js';
import { lerProgresso, gravarProgresso } from './armazenamento.js';
import { carregarMapa } from './mapa.js';

const BASE = document.documentElement.dataset.base || '';
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

/** Escreve no elemento, se ele existir na página, e o devolve. */
function escreverEm(raiz, seletor, texto) {
  const no = raiz.querySelector(seletor);
  if (no) no.textContent = texto;
  return no;
}

function tituloDaAula(mapa, slug) {
  return mapa.modulos.flatMap(mod => mod.aulas).find(a => a.slug === slug).titulo;
}

function fraseDaSequencia(seq) {
  if (seq.atual >= 2)
    return ` Sequência: ${seq.atual} dias seguidos${seq.estudouHoje ? '' : ' (estude hoje para não perder)'}.`;
  if (seq.atual === 1 && seq.estudouHoje) return ' Você já estudou hoje.';
  return '';
}

function pintarAulaNoMapa(li, aula) {
  li.classList.toggle('concluida', aula.concluida);
  li.classList.toggle('iniciada', !aula.concluida && aula.feitos > 0);
  const parcial = aula.feitos > 0 ? `${aula.feitos} de ${aula.total}` : '';
  escreverEm(li, '[data-estado]', aula.concluida ? 'concluída' : parcial);
}

const fraseDoMapa = (r, seq) =>
  `${plural(r.aulasConcluidas, 'aula concluída', 'aulas concluídas')} de ${r.aulasPublicadas} e ${plural(r.exerciciosFeitos, 'exercício resolvido', 'exercícios resolvidos')} de ${r.exerciciosTotal}.${fraseDaSequencia(seq)}`;

/** O botão principal vira "Continuar" ou "Gerar meu certificado". Sem progresso, fica como veio do build. */
function apontarContinuar(link, resumo) {
  if (resumo.completo) {
    link.textContent = 'Gerar meu certificado';
    link.href = `${BASE}/certificado/`;
  } else if (resumo.exerciciosFeitos > 0 && resumo.continuar) {
    link.textContent = 'Continuar de onde parei';
    link.href = `${BASE}/python/${resumo.continuar}/`;
  }
}

function pintarMapa(mapa, resumo, seq) {
  const raiz = document.querySelector('[data-pagina-mapa]');
  if (!raiz) return;
  for (const aula of resumo.modulos.flatMap(mod => mod.aulas)) {
    const li = raiz.querySelector(`[data-aula="${CSS.escape(aula.slug)}"]`);
    if (li) pintarAulaNoMapa(li, aula);
  }
  const comecou = resumo.exerciciosFeitos > 0;
  const barra = escreverEm(raiz, '[data-mapa="barra"]', `${resumo.percentual}%`);
  if (barra) barra.value = resumo.percentual;
  escreverEm(raiz, '[data-mapa="percentual"]', comecou ? `${resumo.percentual}%` : '');
  escreverEm(
    raiz,
    '[data-mapa="frase"]',
    comecou ? fraseDoMapa(resumo, seq) : 'Seu progresso fica guardado neste aparelho, sem cadastro.'
  );
  const continuar = raiz.querySelector('[data-mapa="continuar"]');
  if (continuar) apontarContinuar(continuar, resumo);
}

function pintarInicio(mapa, resumo, seq) {
  const link = document.querySelector('[data-continuar-href]');
  if (!link || resumo.exerciciosFeitos === 0) return;
  const aviso = document.querySelector('[data-continuar-aviso]');
  apontarContinuar(link, resumo);
  if (aviso) {
    aviso.hidden = false;
    aviso.textContent = `${resumo.completo ? 'Você concluiu todas as aulas publicadas.' : `Próxima aula: ${tituloDaAula(mapa, resumo.continuar)}.`} ${resumo.percentual}% do curso feito.${fraseDaSequencia(seq)}`;
  }
}

function pintarAula(mapa, resumo) {
  const artigo = document.querySelector('article[data-aula]');
  if (!artigo) return;
  const slug = artigo.dataset.aula;
  const aula = resumo.modulos.flatMap(m => m.aulas).find(a => a.slug === slug);
  if (!aula) return;
  const selo = artigo.querySelector('[data-aula-estado]');
  const frase = artigo.querySelector('[data-aula-frase]');
  if (selo) selo.hidden = !aula.concluida;
  if (frase) {
    frase.textContent = aula.concluida
      ? resumo.completo
        ? 'Aula concluída. Você terminou todas as aulas publicadas: o certificado está liberado.'
        : 'Aula concluída. Pode seguir para a próxima.'
      : aula.feitos > 0
        ? `Você resolveu ${aula.feitos} de ${aula.total} exercícios desta aula.`
        : 'Resolva os exercícios desta aula para marcar como concluída.';
    frase.classList.toggle('status-ok', aula.concluida);
  }
}

function pintarExtras(progresso) {
  for (const li of document.querySelectorAll('[data-extra]')) {
    const feito = !!progresso.exercicios[li.dataset.extra]?.ok;
    li.classList.toggle('concluida', feito);
    const estado = li.querySelector('[data-estado]');
    if (estado) estado.textContent = feito ? 'resolvido' : '';
  }
  const selo = document.querySelector('[data-extra-estado]');
  const secao = document.querySelector('.pagina-exercicio [data-exercicio]');
  if (selo && secao) selo.hidden = !progresso.exercicios[secao.dataset.exercicio]?.ok;
}

async function pintar() {
  const progresso = lerProgresso();
  pintarExtras(progresso);
  const mapa = await carregarMapa();
  if (!mapa) return;
  const resumo = resumoDoCurso(progresso, mapa);
  const seq = calcularSequencia(progresso.dias);
  pintarMapa(mapa, resumo, seq);
  pintarInicio(mapa, resumo, seq);
  pintarAula(mapa, resumo);
}

export function iniciar() {
  const artigo = document.querySelector('article[data-aula]');
  if (artigo) gravarProgresso(registrarVisita(lerProgresso(), artigo.dataset.aula));
  pintar();
  document.addEventListener('cdz:progresso', pintar);
  window.addEventListener('storage', ev => {
    if (!ev.key || ev.key.startsWith('cdz:')) pintar();
  });
}
