// A página com editor avisa o navegador de todos os módulos dele; faltar um deixa a abertura mais lenta sem dar erro.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ } from '../scripts/lib/conteudo.mjs';
import { modulosDe } from '../scripts/lib/modulos-js.mjs';

test('modulosDe segue os imports em cadeia, inclusive os de outras pastas, sem repetir', () => {
  const modulos = modulosDe('laboratorio.js');
  assert.deepEqual([...modulos].sort(), [
    'armazenamento.js',
    'dom.js',
    'editor.js',
    'executor.js',
    'laboratorio.js',
    'laboratorio/bancada.js',
    'laboratorio/exercicio.js',
    'laboratorio/saida.js',
    'nucleo/correcao.js',
    'nucleo/erros-python.js',
    'nucleo/progresso.js',
  ]);
  for (const m of modulos) assert.ok(existsSync(join(RAIZ, 'src', 'js', m)), m);
  assert.deepEqual(modulosDe('dom.js'), ['dom.js']);
});
