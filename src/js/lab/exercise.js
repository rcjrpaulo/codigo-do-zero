// An exercise on the page: hints in order, solution locked until the first attempt, and saved progress.
import { saveProgress, readProgress } from '../storage.js';
import { el } from '../dom.js';
import { recordExercise } from '../core/progress.js';
import { createWorkbench } from './workbench.js';

function readData(section) {
  const block = section.querySelector('script.exercise-data');
  if (!block) return null;
  try {
    const d = JSON.parse(block.textContent);
    if (!d || typeof d.id !== 'string' || !Array.isArray(d.testCases) || !d.testCases.length) return null;
    return d;
  } catch {
    return null;
  }
}

/** The next hint only appears after the previous one is opened. */
function chainHints(hints) {
  hints.forEach((hint, i) => {
    if (i > 0) hint.hidden = true;
    hint.addEventListener('toggle', () => {
      if (hint.open && hints[i + 1]) hints[i + 1].hidden = false;
    });
  });
}

/**
 * Solution unlocked after the first attempt (on the solved exercise pages it is always open).
 * Returns the function that unlocks it.
 */
function prepareSolution(section, solution, id) {
  const notice = el('p', 'solution-notice');
  notice.setAttribute('role', 'status');
  solution?.after(notice);
  const tried = () => (readProgress().exercises[id]?.tries || 0) > 0;
  if (solution && !section.hasAttribute('data-solution-unlocked')) {
    if (!tried()) solution.classList.add('locked');
    solution.addEventListener('toggle', () => {
      if (solution.open && !tried()) {
        solution.open = false;
        notice.textContent = 'Tente pelo menos uma vez com o botão Verificar. Depois disso a solução fica liberada.';
      } else if (solution.open) {
        // closing because of the lock above also fires "toggle": the notice must stay on screen
        notice.textContent = '';
      }
    });
  }
  return () => {
    solution?.classList.remove('locked');
    notice.textContent = '';
  };
}

function markSolved(section) {
  section.classList.add('solved');
  if (section.querySelector('.badge-solved')) return;
  const target = section.querySelector('.exercise-header') || section;
  target.prepend(el('p', 'badge-solved', 'Resolvido'));
}

/** Link to what comes next: another exercise, the quiz or the commented solution. */
function nextStep(section, solution) {
  const next = section.nextElementSibling;
  const a = el('a', 'button button-light', 'Ver a solução comentada');
  a.href = `#${section.id}`;
  if (next?.matches('[data-exercise]')) {
    a.textContent = 'Ir para o próximo exercício';
    a.href = `#${next.id}`;
  } else if (next?.matches('.quiz')) {
    a.textContent = 'Ir para o mini-quiz';
    a.href = '#quiz-titulo';
  } else {
    a.addEventListener('click', () => {
      if (solution) solution.open = true;
    });
  }
  const p = el('p', 'next-step');
  p.append(a);
  return p;
}

export function buildExercise(lab) {
  const section = lab.closest('[data-exercise]');
  const d = section && readData(section);
  if (!d) return;
  const label = lab.querySelector('.code-label');
  if (label) label.textContent = 'Seu código';
  const hints = [...section.querySelectorAll('details.hint')];
  chainHints(hints);
  const solution = section.querySelector('details.solution');
  const unlockSolution = prepareSolution(section, solution, d.id);
  if (readProgress().exercises[d.id]?.ok) markSolved(section);

  createWorkbench(lab, {
    code: typeof d.starter === 'string' ? d.starter : '',
    inputs: (d.testCases.find(t => t.input?.length)?.input ?? []).join('\n'),
    showInputs: lab.hasAttribute('data-uses-input'),
    editable: true,
    draft: d.id,
    minLines: 5,
    verify: {
      testCases: d.testCases,
      onComplete(everything, box) {
        saveProgress(recordExercise(readProgress(), d.id, everything));
        unlockSolution();
        if (everything) {
          markSolved(section);
          box.append(nextStep(section, solution));
        } else if (hints.length && !hints[0].open) {
          box.append(el('p', 'note', 'Travou? Abra a Dica 1 logo abaixo.'));
        }
      },
    },
  });
}
