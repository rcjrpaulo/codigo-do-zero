// The site's code "workbenches": lesson examples, graded exercises and the free interpreter.
// Golden rule: everything that comes from the student's program enters the page through textContent, never as HTML.
import { createWorkbench } from './lab/workbench.js';
import { buildExercise } from './lab/exercise.js';

const buildWithPageCode = options => lab => {
  const pre = lab.querySelector('pre.code');
  if (pre) createWorkbench(lab, { code: pre.textContent, ...options(lab) });
};

/** One builder for each data-lab value. */
const BUILDERS = {
  example: buildWithPageCode(lab => ({ inputs: lab.dataset.inputs || '', editable: false })),
  free: buildWithPageCode(() => ({
    inputs: 'Ana',
    editable: true,
    draft: 'free.editor',
    showInputs: true,
    minLines: 10,
  })),
  exercise: buildExercise,
};

export function init() {
  for (const lab of document.querySelectorAll('[data-lab]')) {
    try {
      BUILDERS[lab.dataset.lab]?.(lab);
    } catch (e) {
      console.error('Failed to build the workbench', e);
    }
  }
}
