// The "my progress" page and the button that erases my data from this device.
import {
  courseSummary,
  calculateStreak,
  exportProgress,
  importProgress,
  mergeProgress,
  LIMITS,
} from './core/progress.js';
import { readProgress, saveProgress, allDrafts, saveDraft, readDraft, eraseAll } from './storage.js';
import { loadCourseMap } from './course-map.js';

const BASE = document.documentElement.dataset.base || '';

export function initErase() {
  for (const box of document.querySelectorAll('[data-erase-data]')) {
    const open = box.querySelector('[data-erase]');
    const confirm = box.querySelector('[data-confirm]');
    const status = box.querySelector('[data-erase-status]');
    open.addEventListener('click', () => {
      confirm.hidden = false;
      status.textContent = '';
      box.querySelector('[data-erase-no]').focus();
    });
    box.querySelector('[data-erase-no]').addEventListener('click', () => {
      confirm.hidden = true;
      open.focus();
    });
    box.querySelector('[data-erase-yes]').addEventListener('click', () => {
      const n = eraseAll();
      confirm.hidden = true;
      status.textContent = n
        ? 'Pronto. Tudo o que este site guardou neste navegador foi apagado.'
        : 'Não havia nada guardado por este site neste navegador.';
      open.focus();
    });
  }
}

async function paint() {
  const root = document.querySelector('[data-progress-page]');
  const progress = readProgress();
  const courseMap = await loadCourseMap();
  if (!courseMap) return;
  const r = courseSummary(progress, courseMap);
  const seq = calculateStreak(progress.days);
  const put = (name, text) => {
    const e = root.querySelector(`[data-p="${name}"]`);
    if (e) e.textContent = text;
  };
  put('percent', `${r.percent}%`);
  put('lessons', `${r.completedLessons}/${r.publishedLessons}`);
  put('exercises', `${r.solvedExercises}/${r.totalExercises}`);
  put('streak', String(seq.current));
  put('best', String(seq.best));
  const bar = root.querySelector('[data-p="bar"]');
  if (bar) {
    bar.value = r.percent;
    bar.textContent = `${r.percent}%`;
  }
  let sentence = 'Você ainda não resolveu nenhum exercício neste aparelho. Que tal começar agora?';
  if (r.complete) sentence = 'Você concluiu todas as aulas publicadas. O certificado está liberado.';
  else if (r.solvedExercises > 0)
    sentence = seq.studiedToday
      ? 'Você já estudou hoje. Bom trabalho!'
      : seq.current > 0
        ? 'Estude hoje para manter a sua sequência de dias.'
        : 'Bom ter você de volta. Continue de onde parou.';
  put('sentence', sentence);
  const resume = root.querySelector('[data-p="continue"]');
  if (resume) {
    if (r.complete) {
      resume.textContent = 'Gerar meu certificado';
      resume.href = `${BASE}/certificado/`;
    } else if (r.resume) {
      resume.textContent = r.solvedExercises > 0 ? 'Continuar de onde parei' : 'Começar pela primeira aula';
      resume.href = `${BASE}/python/${r.resume}/`;
    }
  }
  const solvedExtras = courseMap.extras.filter(id => progress.exercises[id]?.ok).length;
  put(
    'extras',
    solvedExtras
      ? `Você resolveu ${solvedExtras} de ${courseMap.extras.length} exercícios extras.`
      : `Você ainda não resolveu exercícios extras. Há ${courseMap.extras.length} esperando.`
  );
}

function download(name, text) {
  const blob = new Blob([text], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

export function initProgress() {
  const root = document.querySelector('[data-progress-page]');
  if (!root) return;
  const status = root.querySelector('[data-file-status]');
  root.querySelector('[data-export]').addEventListener('click', () => {
    const now = new Date();
    download(
      `codigo-do-zero-progresso-${now.toISOString().slice(0, 10)}.json`,
      exportProgress(readProgress(), now, allDrafts())
    );
    status.textContent = 'Arquivo de progresso gerado. Guarde em um lugar seguro.';
  });
  const input = root.querySelector('[data-import]');
  input.addEventListener('change', async () => {
    const file = input.files && input.files[0];
    if (!file) return;
    if (file.size > LIMITS.fileSize * 4) {
      input.value = '';
      status.textContent = 'Importação recusada: o arquivo é grande demais para ser um progresso do Código do Zero.';
      return;
    }
    let text;
    try {
      text = await file.text();
    } catch {
      status.textContent = 'Não foi possível ler o arquivo.';
      return;
    } finally {
      input.value = '';
    }
    const r = importProgress(text);
    if (!r.ok) {
      status.textContent = `Importação recusada: ${r.reason}`;
      return;
    }
    saveProgress(mergeProgress(readProgress(), r.progress));
    let drafts = 0;
    for (const [id, code] of Object.entries(r.drafts)) {
      if (readDraft(id) === null && saveDraft(id, code)) drafts += 1; // never overwrites a local draft
    }
    const n = Object.keys(r.progress.exercises).length;
    status.textContent = `Importação concluída: ${n} ${n === 1 ? 'exercício' : 'exercícios'} no arquivo${drafts ? ` e ${drafts} ${drafts === 1 ? 'rascunho' : 'rascunhos'}` : ''}.${r.discarded ? ` ${r.discarded} ${r.discarded === 1 ? 'item inválido foi ignorado' : 'itens inválidos foram ignorados'}.` : ''}`;
  });
  paint();
  document.addEventListener('cdz:progress', paint);
}
