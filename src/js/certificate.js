// Certificate generated in the browser (canvas). The typed name never leaves the device.
import { courseSummary, estimatedHours, cleanName, isValidDate, localDate } from './core/progress.js';
import { readProgress, readName, saveName } from './storage.js';
import { loadCourseMap } from './course-map.js';

const L = 1600;
const A = 1131;
const INK = '#1b1a2e';
const PAPER = '#faf7f0';
const YELLOW = '#ffbe2e';
const PURPLE = '#4a46d6';
const GRAY = '#5d5b78';
const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const SERIF = 'Georgia, "Times New Roman", Times, serif';
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';
const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

export function longDate(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  return `${d} de ${MONTHS[m - 1]} de ${a}`;
}

function wrap(ctx, text, maxWidth) {
  const lines = [];
  let current = '';
  for (const word of text.split(' ')) {
    const attempt = current ? `${current} ${word}` : word;
    if (ctx.measureText(attempt).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else current = attempt;
  }
  if (current) lines.push(current);
  return lines;
}

/** Draws the certificate. All text goes in through fillText (plain text). */
export function draw(canvas, d) {
  canvas.width = L;
  canvas.height = A;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, L, A);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.strokeRect(40, 40, L - 80, A - 80);
  ctx.strokeStyle = YELLOW;
  ctx.lineWidth = 4;
  ctx.strokeRect(62, 62, L - 124, A - 124);
  ctx.fillStyle = YELLOW;
  ctx.fillRect(62, 62, L - 124, 14);

  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.font = `700 40px ${MONO}`;
  ctx.fillStyle = PURPLE;
  ctx.fillText('[0]', 120, 170);
  ctx.fillStyle = INK;
  ctx.font = `800 36px ${SANS}`;
  ctx.fillText(d.brand, 210, 168);

  ctx.textAlign = 'center';
  ctx.fillStyle = GRAY;
  ctx.font = `700 30px ${SANS}`;
  ctx.fillText('C E R T I F I C A D O   D E   C O N C L U S Ã O', L / 2, 300);
  ctx.fillStyle = INK;
  ctx.font = `400 30px ${SANS}`;
  ctx.fillText('Certificamos que', L / 2, 380);

  let size = 84;
  ctx.font = `700 ${size}px ${SERIF}`;
  while (ctx.measureText(d.name).width > L - 320 && size > 36) {
    size -= 4;
    ctx.font = `700 ${size}px ${SERIF}`;
  }
  ctx.fillText(d.name, L / 2, 490);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(300, 520);
  ctx.lineTo(L - 300, 520);
  ctx.stroke();

  ctx.font = `400 32px ${SANS}`;
  const sentence = `concluiu o curso livre ${d.course}, com ${d.lessons} aulas e ${d.exercises} exercícios práticos corrigidos automaticamente.`;
  let y = 590;
  for (const line of wrap(ctx, sentence, L - 420)) {
    ctx.fillText(line, L / 2, y);
    y += 46;
  }

  ctx.font = `700 34px ${SANS}`;
  ctx.fillText(`Carga horária estimada: ${d.hours} ${d.hours === 1 ? 'hora' : 'horas'}`, L / 2, y + 44);
  ctx.font = `400 30px ${SANS}`;
  ctx.fillText(`Concluído em ${d.data}`, L / 2, y + 96);

  ctx.font = `700 26px ${SANS}`;
  ctx.fillText(`Equipe ${d.brand}`, L / 2, 900);
  ctx.strokeStyle = GRAY;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(L / 2 - 180, 866);
  ctx.lineTo(L / 2 + 180, 866);
  ctx.stroke();

  ctx.fillStyle = GRAY;
  ctx.font = `400 21px ${SANS}`;
  const footer =
    'Curso livre, sem vínculo com o MEC. Certificado emitido pelo próprio site e gerado no navegador do aluno, sem verificação por servidor. A carga horária é uma estimativa do tempo de estudo.';
  y = 968;
  for (const line of wrap(ctx, footer, L - 300)) {
    ctx.fillText(line, L / 2, y);
    y += 30;
  }
  ctx.font = `400 21px ${MONO}`;
  ctx.fillText(d.url, L / 2, y + 6);
}

/** Converts the generated image (data URL) into a PNG file for the download button. */
function pngBlob(dataUrl) {
  const binary = atob(dataUrl.slice(dataUrl.indexOf(',') + 1));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: 'image/png' });
}

/** Date of the last exercise solved among those of the published lessons (today, if none is valid). */
function completionDate(progress, courseMap) {
  const ids = new Set(courseMap.modules.flatMap(m => m.lessons.filter(a => a.published).flatMap(a => a.exercises)));
  const dates = Object.entries(progress.exercises)
    .filter(([id, e]) => ids.has(id) && isValidDate(e.date))
    .map(([, e]) => e.date)
    .sort();
  return dates.at(-1) || localDate();
}

/** Shows how much is left or unlocks the form. Returns the certificate data, or null if something is still missing. */
function checkCompletion(screen, courseMap) {
  const progress = readProgress();
  const r = courseSummary(progress, courseMap);
  screen.bar.value = r.percent;
  screen.bar.textContent = `${r.percent}%`;
  screen.form.hidden = !r.complete;
  if (!r.complete) {
    screen.result.hidden = true;
    screen.state.textContent = `Você concluiu ${r.completedLessons} de ${r.publishedLessons} aulas (${r.solvedExercises} de ${r.totalExercises} exercícios).`;
    screen.missing.textContent =
      'O certificado é liberado quando todos os exercícios de todas as aulas publicadas estiverem resolvidos neste aparelho. Se você estudou em outro aparelho, importe o progresso em "Meu progresso".';
    return null;
  }
  screen.state.textContent =
    'Parabéns! Você concluiu todas as aulas publicadas. Digite seu nome para gerar o certificado.';
  screen.missing.textContent = '';
  return {
    lessons: r.completedLessons,
    exercises: r.solvedExercises,
    hours: estimatedHours(r.completedMinutes),
    data: longDate(completionDate(progress, courseMap)),
    course: courseMap.course,
  };
}

/** Draws the certificate and shows it on the page. Returns the image, or null if the name is not usable. */
function generate(screen, courseData, { brand, courseUrl }) {
  const name = cleanName(screen.field.value);
  if (name.length < 2) {
    screen.status.textContent = '';
    screen.field.focus();
    screen.state.textContent = 'Digite o nome que deve aparecer no certificado.';
    return null;
  }
  screen.field.value = name;
  saveName(name);
  const canvas = document.createElement('canvas');
  draw(canvas, { ...courseData, name, brand, url: courseUrl.replace(/^https?:\/\//, '') });
  const dataUrl = canvas.toDataURL('image/png');
  screen.image.src = dataUrl;
  screen.image.alt = `Certificado de conclusão do curso ${courseData.course} em nome de ${name}, com carga horária estimada de ${courseData.hours} horas. Curso livre, sem vínculo com o MEC.`;
  screen.result.hidden = false;
  screen.status.textContent = 'Certificado gerado.';
  screen.result.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  return pngBlob(dataUrl);
}

function download(blob) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'certificado-python-do-zero.png';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

/** Only the course link is shared: no personal data goes in the URL. */
async function share(status, course, { brand, courseUrl }) {
  const text = `Concluí o curso gratuito ${course}, do ${brand}.`;
  if (navigator.share) {
    try {
      await navigator.share({ title: brand, text: text, url: courseUrl });
      status.textContent = '';
      return;
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(`${text} ${courseUrl}`);
    status.textContent = 'Texto e link do curso copiados. Cole onde quiser compartilhar.';
  } catch {
    status.textContent = `Copie o link do curso: ${courseUrl}`;
  }
}

export async function init() {
  const root = document.querySelector('[data-certificate-page]');
  if (!root) return;
  const screen = { field: root.querySelector('#cert-name') };
  for (const node of root.querySelectorAll('[data-cert]')) screen[node.dataset.cert] = node;
  const { base = '' } = document.documentElement.dataset;
  const site = {
    courseUrl: root.dataset.courseUrl || `${window.location.origin}${base}/python/`,
    brand: root.dataset.brand || 'Código do Zero',
  };

  const courseMap = await loadCourseMap();
  if (!courseMap) {
    screen.state.textContent = 'Não foi possível carregar os dados do curso. Recarregue a página.';
    return;
  }

  let currentBlob = null;
  let courseData = checkCompletion(screen, courseMap);
  document.addEventListener('cdz:progress', () => {
    courseData = checkCompletion(screen, courseMap);
  });
  screen.field.value = readName();

  screen.form.addEventListener('submit', ev => {
    ev.preventDefault();
    courseData = checkCompletion(screen, courseMap);
    if (courseData) currentBlob = generate(screen, courseData, site) || currentBlob;
  });
  screen.download.addEventListener('click', () => {
    if (!currentBlob) return;
    download(currentBlob);
    screen.status.textContent = 'Imagem baixada.';
  });
  screen.print.addEventListener('click', () => window.print());
  screen.share.addEventListener('click', () =>
    share(screen.status, courseData ? courseData.course : 'Python do Zero', site)
  );
}
