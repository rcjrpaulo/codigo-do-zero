// Pedaços do gerador que o site de hoje quase não usa, mas que precisam continuar certos: imagens e saídas prontas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inflateSync } from 'node:zlib';
import { criarTela, texto, paraPng, icone, imagemOg } from '../scripts/lib/png.mjs';
import { criarModelos, chaveDoExemplo } from '../scripts/lib/modelos.mjs';
import { conferirConfig } from '../scripts/lib/config.mjs';

const PRETO = [0, 0, 0];
/** Desenha com escala 1 e devolve as linhas da tela com "#" nos pontos acesos. */
function desenho(str, largura = 5) {
  const t = criarTela(largura, 12);
  const usada = texto(t, str, 0, 3, 1, PRETO);
  return {
    usada,
    linhas: Array.from({ length: 12 }, (_, y) =>
      Array.from({ length: largura }, (__, x) => (t.dados[(y * largura + x) * 3] === 0 ? '#' : '.')).join('')
    ),
  };
}

test('fonte de pixels: letra, acento acima, cedilha abaixo e caractere desconhecido em branco', () => {
  assert.deepEqual(desenho('t').linhas.slice(3, 10), ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..']);
  assert.deepEqual(desenho('Á').linhas.slice(0, 2), ['...#.', '..#..']);
  assert.deepEqual(desenho('Ç').linhas.slice(10, 12), ['..#..', '.#...']);
  assert.ok(desenho('漢').linhas.every(l => l === '.....'));
  assert.equal(desenho('AB', 11).usada, 11);
});

test('PNG: assinatura, tamanho e pontos conferem depois de descomprimir', () => {
  const t = criarTela(2, 1, [1, 2, 3]);
  const png = paraPng(t);
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [2, 1]);
  const tam = png.readUInt32BE(33);
  assert.equal(png.subarray(37, 41).toString(), 'IDAT');
  assert.deepEqual([...inflateSync(png.subarray(41, 41 + tam))], [0, 1, 2, 3, 1, 2, 3]);
  assert.equal(icone(32).readUInt32BE(16), 32);
  assert.deepEqual([imagemOg('A', 'B', 'C').readUInt32BE(16), imagemOg('A', 'B', 'C').readUInt32BE(20)], [1200, 630]);
});

test('saída pronta: sem resultado não mostra nada; erro sem linha e sem dicas fica só com a explicação', () => {
  const config = conferirConfig({ baseUrl: 'https://a.example', basePath: '' });
  const m = criarModelos({ config, versao: 'x', saidas: new Map(), errosPublicados: new Set() });
  assert.equal(m.saidaEstatica(undefined), '');
  const html = m.saidaEstatica({ erro: { tipo: 'AssertionError', mensagem: '', linha: null, texto: '<b>' } });
  assert.match(html, /<pre class="saida saida-erro">&lt;b&gt;<\/pre>/);
  assert.ok(!/<ul>|erro-linha|Entenda o/.test(html), html);
  assert.equal(chaveDoExemplo('x'), 'x\u0000');
});
