// Automatic grading: compares what the student's program did with what the test case expects.
// Pure logic (no DOM), used in the browser and in `npm run validate`.

export const CODE_LIMIT = 20000; // caracteres
export const INPUTS_LIMIT = 200; // linhas

/** Removes differences nobody can see: \r, trailing spaces and empty lines at the end. */
export function normalizeOutput(text) {
  return String(text ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map(l => l.replace(/[ \t]+$/g, ''))
    .join('\n')
    .replace(/\n+$/g, '');
}

/** "Loose" version: no accents, no capitals, no punctuation and no repeated spaces. */
export function simplify(text) {
  return normalizeOutput(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\n]+/g, ' ')
    .split('\n')
    .map(l => l.trim())
    .filter(l => l !== '')
    .join('\n');
}

export function inputLines(text) {
  const s = String(text ?? '').replace(/\r\n?/g, '\n');
  if (s === '') return [];
  const lines = s.split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  return lines.slice(0, INPUTS_LIMIT);
}

/** Builds the request (JSON) that the Python harness understands. */
export function buildRequest(code, testCase = {}) {
  const request = { code: String(code ?? '').slice(0, CODE_LIMIT), inputs: [...(testCase.input || [])] };
  if (testCase.files && Object.keys(testCase.files).length) request.files = { ...testCase.files };
  if (testCase.expectedFiles && Object.keys(testCase.expectedFiles).length) {
    request.expectedFiles = Object.keys(testCase.expectedFiles);
  }
  if (typeof testCase.seed === 'number') request.seed = testCase.seed;
  if (typeof testCase.call === 'string') {
    request.call = testCase.call;
    request.expected = testCase.expected;
  }
  return request;
}

/**
 * Files that the Run button leaves in the program's folder: those of the first test case that brings files.
 * This way the student can run an exercise that reads a file without always hitting FileNotFoundError.
 */
export function filesToRun(testCases = []) {
  for (const t of testCases) {
    const names = t && t.files ? Object.keys(t.files) : [];
    if (names.length) return { ...t.files };
  }
  return null;
}

function containsInOrder(output, expected) {
  const lines = output.split('\n');
  let pos = 0;
  for (const target of expected.split('\n')) {
    if (target.trim() === '') continue;
    let found = false;
    while (pos < lines.length) {
      if (lines[pos].includes(target.trim())) {
        found = true;
        pos += 1;
        break;
      }
      pos += 1;
    }
    if (!found) return false;
  }
  return true;
}

const fail = (reason, message, extra = {}) => ({ passed: false, reason, message, ...extra });

/** The program did not even reach the end: time, too much output or an error. */
function executionFailure(r) {
  if (!r || r.timedOut) {
    return fail('timeout', 'O programa demorou demais e foi interrompido. Será que existe um laço que nunca termina?');
  }
  if (r.output_truncated) {
    return fail(
      'output-too-big',
      'O programa mostrou texto demais e foi interrompido. Confira se algum laço não está repetindo sem parar.'
    );
  }
  return r.error ? fail('error', errorMessage(r.error), { error: r.error }) : null;
}

function errorMessage(error) {
  if (error.phase !== 'call') return 'O programa parou com um erro antes de terminar.';
  if (error.type !== 'NameError') return 'Seu código rodou, mas deu erro quando o teste usou o que você criou.';
  const name = /name '([^']+)'/.exec(error.message || '');
  return name
    ? `O teste procurou por "${name[1]}" no seu código e não encontrou. Confira se o nome está escrito exatamente assim.`
    : 'O teste não encontrou no seu código o nome pedido no enunciado.';
}

function callFailure(testCase, r) {
  if (typeof testCase.call !== 'string') return null;
  const c = r.call || { equal: false, returned: '', expected: String(testCase.expected) };
  if (c.equal) return null;
  let message = `${testCase.call} deveria devolver ${c.expected}, mas devolveu ${c.returned}.`;
  if (c.returned === 'None' && c.expected !== 'None') {
    message +=
      ' Quando uma função devolve None, quase sempre faltou o return (print() mostra na tela, mas não devolve o valor).';
  }
  return fail('returned', message, { expected: c.expected, actual: c.returned });
}

function outputFailure(testCase, r) {
  if (typeof testCase.output !== 'string') return null;
  const expected = normalizeOutput(testCase.output);
  const actual = normalizeOutput(r.output);
  const passed = testCase.mode === 'contains' ? containsInOrder(actual, expected) : actual === expected;
  return passed ? null : fail('output', outputMessage(testCase.mode, expected, actual), { expected, actual });
}

/** The most useful hint for the difference found, from the most specific to the most general. */
function outputMessage(mode, expected, actual) {
  if (actual === '') return 'O programa rodou, mas não mostrou nada. Faltou usar print()?';
  if (mode === 'contains') return 'A saída precisa conter, nesta ordem, as linhas esperadas.';
  if (simplify(actual) === simplify(expected))
    return 'Quase! O conteúdo está certo, a diferença está só em maiúsculas e minúsculas, acentos, pontuação ou espaços. Compare letra por letra.';
  const [wanted, shown] = [expected.split('\n').length, actual.split('\n').length];
  if (wanted !== shown)
    return (
      `A saída esperada tem ${wanted} linha(s) e a sua tem ${shown}. ` +
      'Lembre: o texto que você coloca dentro de input() não conta, só o que sai com print().'
    );
  return 'A saída do programa ficou diferente da esperada.';
}

function filesFailure(testCase, r) {
  for (const [name, content] of Object.entries(testCase.expectedFiles || {})) {
    const read = r.files ? r.files[name] : null;
    if (read === null || read === undefined)
      return fail('file', `O programa deveria ter criado o arquivo ${name}, mas ele não existe.`);
    const [expected, actual] = [normalizeOutput(content), normalizeOutput(read)];
    if (actual !== expected)
      return fail('file', `O conteúdo do arquivo ${name} ficou diferente do esperado.`, { expected, actual });
  }
  return null;
}

/**
 * Decides whether a test case passed. The checks stop at the first failure.
 * @param testCase   test case of the exercise (input, output, mode, call, expected, expectedFiles)
 * @param r          harness result (or {timedOut:true})
 * @returns {{passed:boolean, reason:string, message:string, expected?:string, actual?:string}}
 */
export function gradeTestCase(testCase, r) {
  return (
    executionFailure(r) ||
    callFailure(testCase, r) ||
    outputFailure(testCase, r) ||
    filesFailure(testCase, r) || { passed: true, reason: 'ok', message: 'Passou.' }
  );
}

/** Joins the harness events (output, prompt, input, stderr) into a single text, as in a terminal. */
export function eventsToText(events) {
  return (events || []).map(e => e[1]).join('');
}
