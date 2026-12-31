// "Bancadas" de código do site: exemplos das aulas, exercícios com correção e o interpretador livre.
// Regra de ouro: tudo o que vem do programa do aluno entra na página com textContent, nunca como HTML.
import { criarBancada } from './laboratorio/bancada.js';
import { montarExercicio } from './laboratorio/exercicio.js';

const montarComCodigoDaPagina = opcoes => lab => {
  const pre = lab.querySelector('pre.codigo');
  if (pre) criarBancada(lab, { codigo: pre.textContent, ...opcoes(lab) });
};

/** Um montador para cada valor de data-lab. */
const MONTADORES = {
  exemplo: montarComCodigoDaPagina(lab => ({ entradas: lab.dataset.entradas || '', editavel: false })),
  livre: montarComCodigoDaPagina(() => ({
    entradas: 'Ana',
    editavel: true,
    rascunho: 'livre.editor',
    mostrarEntradas: true,
    minLinhas: 10,
  })),
  exercicio: montarExercicio,
};

export function iniciar() {
  for (const lab of document.querySelectorAll('[data-lab]')) {
    try {
      MONTADORES[lab.dataset.lab]?.(lab);
    } catch (e) {
      console.error('Falha ao montar a bancada', e);
    }
  }
}
