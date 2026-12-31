import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { versaoDosArquivos } from '../scripts/lib/versao.mjs';
import { TMP } from './apoio/mini-site.mjs';

const RAIZ = join(TMP, 'versao');

test('versão dos arquivos: muda com conteúdo, nome ou dados, e se repete quando nada mudou', () => {
  rmSync(RAIZ, { recursive: true, force: true });
  mkdirSync(join(RAIZ, 'js', 'nucleo'), { recursive: true });
  const gravar = (nome, texto) => writeFileSync(join(RAIZ, 'js', nome), texto);
  const versao = (dados = [{ curso: 1 }]) => versaoDosArquivos(RAIZ, ['js'], dados);
  gravar('a.js', 'um');
  gravar('nucleo/b.js', 'dois');
  const primeira = versao();
  assert.match(primeira, /^[0-9a-f]{10}$/);
  assert.equal(versao(), primeira);
  gravar('nucleo/b.js', 'dois!');
  assert.notEqual(versao(), primeira, 'conteúdo de um arquivo numa subpasta');
  gravar('nucleo/b.js', 'dois');
  assert.notEqual(versao([{ curso: 2 }]), primeira, 'dados embutidos pelo build');
  gravar('c.js', '');
  assert.notEqual(versao(), primeira, 'arquivo novo, mesmo vazio');
});
