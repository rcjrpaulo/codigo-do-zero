// Build e check de ponta a ponta, com um conteúdo pequeno (test/apoio/mini-site.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { construir, rodarScript, CURSO_COMPLETO, LIGADO } from './apoio/mini-site.mjs';

const site = construir('padrao');

test('build: gera páginas, mapa do curso, sitemap e avisa que falta e-mail de contato', () => {
  assert.equal(site.codigo, 0, site.texto);
  assert.match(
    site.texto,
    /aulas publicadas: 2 de 4 \| exercícios de aula: 4 \| extras: 4 \| erros: 2 \| guias: 2 \| termos: 2/
  );
  assert.match(site.texto, /"emailContato" está vazio/);
  assert.ok(!existsSync(join(site.pasta, '.well-known/security.txt')));
  const versao = /versão ([0-9a-f]{10})/.exec(site.texto)[1];
  const mapa = JSON.parse(site.ler(`assets/v-${versao}/dados/curso.json`));
  assert.deepEqual(
    mapa.modulos[0].aulas.map(a => [a.slug, a.publicada, a.exercicios]),
    [
      ['erros-sao-normais', true, ['erros-sao-normais.dobro', 'erros-sao-normais.funcao']],
      ['segunda-aula', true, ['segunda-aula.arquivo', 'segunda-aula.ultimo']],
      ['aula-em-breve', false, []],
    ]
  );
  assert.match(site.ler('sitemap.xml'), /guias\/depois\/<\/loc><lastmod>2026-12-29<\/lastmod>/);
  assert.ok(!site.ler('sitemap.xml').includes('404'));
});

test('build: exemplos já saem com a saída real, o erro explicado e o código escapado', () => {
  const aula = site.pagina('python/erros-sao-normais');
  assert.match(aula, /<pre class="saida">Olá\n<\/pre>/);
  assert.match(aula, /O Python não conhece o nome &quot;nome&quot;/);
  assert.match(aula, /href="\/codigo-do-zero\/erros-do-python\/nameerror\/">Entenda o NameError/);
  assert.match(aula, /Nome: <span class="digitado">Ana\n<\/span>Oi Ana\n<span class="aviso-saida">cuidado\n<\/span>/);
  assert.match(aula, /este programa não mostra nada na tela/);
  assert.match(aula, /<figcaption>Saída esperada<\/figcaption>/);
  assert.match(aula, /codigo-puro"><code>&lt;b&gt;puro&lt;\/b&gt;/);
  assert.ok(aula.includes('# Escreva aqui o seu código'));
  const segunda = site.pagina('python/segunda-aula');
  assert.match(segunda, /A saída precisa conter/);
  assert.match(segunda, /Arquivo <code>total\.txt<\/code> no final/);
  assert.match(segunda, /Você chegou à última aula publicada/);
});

test('build: mapa do curso marca o que está em breve; exercícios saem do mais fácil para o mais difícil', () => {
  const mapa = site.pagina('python');
  assert.match(mapa, /modulo-em-breve" id="modulo-colecoes"/);
  assert.match(
    mapa,
    /em-breve"><span class="aula-n" aria-hidden="true">03<\/span><span class="aula-titulo">Aula em breve/
  );
  const lista = site.pagina('exercicios-de-python-resolvidos');
  const ordem = [...lista.matchAll(/data-extra="extra\.([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(ordem, ['facil-extra', 'outro-facil', 'dobro-extra', 'com-dicionario']);
  assert.ok(!lista.includes('id="vazio"'), 'assunto sem exercício não aparece');
  assert.match(
    site.pagina('exercicios-de-python-resolvidos/facil-extra'),
    /ensinado no módulo <a [^>]*#modulo-condicoes/
  );
  assert.match(site.pagina('exercicios-de-python-resolvidos/com-dicionario'), /Está começando agora\?/);
  assert.match(site.pagina('glossario'), /letra-a[\s\S]*Árvore[\s\S]*letra-v[\s\S]*Variável/);
});

test('build com monetização: anúncio, Pix, afiliados e privacidade só aparecem quando configurados', () => {
  const ligado = construir('ligado', { config: LIGADO, conteudo: CURSO_COMPLETO });
  assert.equal(ligado.codigo, 0, ligado.texto);
  const inicio = ligado.ler('index.html');
  assert.match(inicio, /corrigidos automaticamente\.<\/p>/, 'sem aula em breve, a frase termina ali');
  assert.match(inicio, /<p class="nota">1 aula<\/p>/);
  const guias = ligado.pagina('guias');
  assert.match(guias, /<aside class="ad-slot" data-ad-slot="1234567890" aria-label="Publicidade" hidden>/);
  assert.match(
    guias,
    /rel="sponsored noopener noreferrer"[^>]*>Livro X<\/a> <span class="selo-afiliado">link de afiliado<\/span><br><span class="nota">Um livro\./
  );
  assert.match(guias, /data-abrir-consentimento/);
  assert.match(guias, /data-ads="ca-pub-1234567890123456" data-ads-npa data-ga="G-ABCDE12345"/);
  assert.ok(!guias.includes('<script src="https://'), 'nenhum script de terceiro no HTML');
  assert.match(ligado.pagina('sobre'), /id="pix-chave">contato@exemplo\.com/);
  assert.match(ligado.pagina('privacidade'), /Google AdSense/);
  assert.match(ligado.pagina('contato'), /mailto:contato@exemplo\.com/);
  assert.match(ligado.ler('.well-known/security.txt'), /^Contact: mailto:contato@exemplo\.com/);
  assert.equal(rodarScript('check.mjs', ligado.env).codigo, 0);
  const semNada = site.pagina('guias');
  assert.ok(!/ad-slot|afiliado|data-abrir-consentimento|data-ads|data-ga/.test(semNada));
});

test('build mínimo: domínio próprio, sem erros, guias nem glossário; anúncio sem e-mail gera alerta', () => {
  const nada = {
    'erros/nameerror.md': null,
    'erros/typeerror.md': null,
    'guias/como-instalar-o-python.md': null,
    'guias/depois.md': null,
    'glossario.md': null,
    'exercicios/outro-facil.md': null,
    'exercicios/dobro-extra.md': null,
  };
  const curso = JSON.stringify({
    titulo: 'Python do Zero',
    descricao: 'Curso de teste.',
    modulos: [
      { id: 'condicoes', titulo: 'Condições', descricao: 'Um.', aulas: ['erros-sao-normais', 'segunda-aula'] },
      { id: 'outro', titulo: 'Outro', descricao: 'Dois.', aulas: ['aula-em-breve'] },
    ],
  });
  const r = construir('minimo', {
    config: {
      baseUrl: 'https://codigo.example',
      basePath: '',
      adsenseClient: LIGADO.adsenseClient,
      anunciosNaoPersonalizados: false,
    },
    conteudo: { ...nada, 'cursos/python/curso.json': curso, 'cursos/python/aulas/outra-em-breve.md': null },
  });
  assert.equal(r.codigo, 0, r.texto);
  assert.match(r.ler('index.html'), /Outra aula já está planejada/);
  assert.match(r.texto, /SEM e-mail de contato\. Não publique assim/);
  for (const p of ['erros-do-python', 'guias', 'glossario']) assert.ok(!existsSync(join(r.pasta, p)), p);
  assert.ok(
    !r.pagina('python/erros-sao-normais').includes('Entenda o NameError'),
    'sem link para página que não existe'
  );
  assert.match(r.pagina('sobre'), /<link rel="canonical" href="https:\/\/codigo\.example\/sobre\/">/);
  assert.ok(!r.pagina('sobre').includes('data-ads-npa'));
  assert.ok(!r.pagina('exercicios-de-python-resolvidos/facil-extra').includes('nível: Médio'));
});

test('build: para com mensagem clara quando exemplo quebra, não termina ou quando há título repetido', () => {
  const guia = (corpo, titulo = 'E depois') => ({
    'guias/depois.md': `---\ntitulo: ${titulo}\ndescricao: Um guia usado apenas pelos testes automáticos do validador de conteúdo do site.\nresumo: Guia.\nordem: 2\natualizado: 2026-12-30\n---\n\nTexto.\n\n${corpo}`,
  });
  const casos = [
    [guia('```python\nprint(nao_existe)\n```\n'), /guias\/depois\.md:\d+: exemplo deu erro/],
    [guia('```python erro\nprint(123)\n```\n'), /deveria dar erro e não deu/],
    [guia('```python\nwhile True: pass\n```\n'), /exemplo demorou demais/],
    [guia('', 'Como começar'), /titulo repetido em \/guias\/depois\//],
  ];
  casos.forEach(([conteudo, esperado], i) => {
    const r = construir(`quebrado-${i}`, { conteudo });
    assert.equal(r.codigo, 1, r.texto);
    assert.match(r.texto, esperado);
  });
});

test('check: aprova o site gerado e recusa quando a pasta não existe', () => {
  const certo = rodarScript('check.mjs', site.env);
  assert.equal(certo.codigo, 0, certo.texto);
  assert.match(certo.texto, /Tudo certo/);
  const semPasta = rodarScript('check.mjs', { SAIDA: 'test/.tmp/nao-existe' });
  assert.equal(semPasta.codigo, 1);
  assert.match(semPasta.texto, /Rode "npm run build" antes/);
});

test('check: encontra cada tipo de problema plantado no site', () => {
  const r = construir('sabotado');
  assert.equal(r.codigo, 0, r.texto);
  const trocar = (arquivo, de, para) => {
    const texto = r.ler(arquivo);
    const novo = texto.replace(de, para);
    assert.notEqual(novo, texto, `a sabotagem de ${arquivo} não pegou: ${de}`);
    writeFileSync(join(r.pasta, arquivo), novo);
  };
  const noFim = (arquivo, html) => trocar(arquivo, '</main>', `${html}</main>`);
  const [sobre, contato, termos, privacidade, progresso, glossario, guias, curso] = [
    'sobre',
    'contato',
    'termos',
    'privacidade',
    'progresso',
    'glossario',
    'guias',
    'python',
  ].map(p => `${p}/index.html`);

  trocar(sobre, '<html lang="pt-BR"', '<html lang="en"');
  trocar(sobre, /<title>[^<]*<\/title>/, '');
  trocar(sobre, /<meta name="description"[^>]*>/, '');
  trocar(sobre, /<meta property="og:image" [^>]*>/, '');
  trocar(sobre, /<meta name="viewport"[^>]*>/, '');
  trocar(sobre, /<meta name="referrer"[^>]*>/, '');
  trocar(sobre, /<link rel="canonical"[^>]*>/, '<link rel="canonical" href="https://outro.example/">');
  trocar(sobre, /<meta http-equiv="Content-Security-Policy"[^>]*>/, '');
  noFim(sobre, '<h1>Outro</h1>');
  trocar(contato, 'object-src &#39;none&#39;', 'object-src *');
  trocar(
    contato,
    'script-src &#39;self&#39;',
    'script-src &#39;self&#39; &#39;unsafe-inline&#39; &#39;wasm-unsafe-eval&#39; https://cdn.example'
  );
  trocar(contato, 'style-src &#39;self&#39;', 'style-src &#39;self&#39; &#39;unsafe-inline&#39;');
  trocar('interpretador-python-online/index.html', ' &#39;wasm-unsafe-eval&#39;', '');
  const titulo = /<title>[^<]*<\/title>/.exec(r.ler(guias))[0];
  const descricao = /<meta name="description"[^>]*>/.exec(r.ler(guias))[0];
  trocar(termos, /<title>[^<]*<\/title>/, titulo);
  trocar(termos, /<meta name="description"[^>]*>/, descricao);
  trocar(termos, /<h1[\s\S]*?<\/h1>/, '');
  trocar(termos, /style-src .*?; (?=img-src)/, '');
  noFim(
    privacidade,
    '<script>alert(1)</script><p style="color:red" onclick="x()">a</p><style>p{}</style><a href="javascript:alert(1)">x</a><script type="application/ld+json">{ruim</script>'
  );
  noFim(
    progresso,
    '<img src="https://fora.example/x.png"><a href="http://fora.example/">x</a><a>sem destino</a><a href="mailto:a@b.com">e</a>'
  );
  noFim(
    glossario,
    '<a href="#nada">x</a><a href="#">topo</a><a href="/fora/">x</a><a href="/codigo-do-zero/nada/">x</a><a href="/codigo-do-zero/guias/#nada">x</a><a href="/codigo-do-zero/guias">ok</a>'
  );
  trocar(curso, '<link rel="stylesheet"', '<link data-x rel="stylesheet"');
  rmSync(join(r.pasta, 'robots.txt'));
  renameSync(join(r.pasta, 'icone-192.png'), join(r.pasta, 'sw.js'));
  writeFileSync(join(r.pasta, 'security.txt'), '');
  trocar(
    'sitemap.xml',
    '</urlset>',
    '<url><loc>https://outro.example/</loc></url><url><loc>https://rcjrpaulo.github.io/codigo-do-zero/sumiu/</loc></url></urlset>'
  );
  trocar('manifest.webmanifest', '"start_url": "/codigo-do-zero/"', '"start_url": "/"');
  const versao = /versão ([0-9a-f]{10})/.exec(r.texto)[1];
  writeFileSync(
    join(r.pasta, `assets/v-${versao}/js/mapa.js`),
    'x.innerHTML = y; navigator.serviceWorker.register("a"); alert(1);'
  );

  const c = rodarScript('check.mjs', { ...r.env });
  assert.equal(c.codigo, 1);
  for (const esperado of [
    `${sobre}: falta <!doctype html>`,
    `${sobre}: sem <title>`,
    `${sobre}: sem meta description`,
    `${sobre}: falta og:image`,
    `${sobre}: falta viewport`,
    `${sobre}: falta meta referrer`,
    `${sobre}: canonical "https://outro.example/"`,
    `${sobre}: sem Content-Security-Policy`,
    `${sobre}: precisa ter exatamente um <h1>`,
    `${contato}: CSP sem object-src 'none'`,
    `${contato}: script-src permissivo demais`,
    `${contato}: 'wasm-unsafe-eval' presente em página sem Python`,
    `${contato}: CSP libera domínio externo`,
    `${contato}: style-src com 'unsafe-inline'`,
    "interpretador-python-online/index.html: 'wasm-unsafe-eval' faltando",
    `${termos}: precisa ter exatamente um <h1>`,
    'título repetido',
    'descrição repetida',
    `${privacidade}: script em linha não permitido`,
    `${privacidade}: atributo style em linha`,
    `${privacidade}: <style> em linha`,
    `${privacidade}: manipulador de evento em linha`,
    `${privacidade}: URL com esquema perigoso`,
    `${privacidade}: JSON-LD inválido`,
    `${progresso}: recurso externo em <img>`,
    `${progresso}: link externo sem rel`,
    `${progresso}: link externo sem https`,
    `${glossario}: âncora sem destino: #nada`,
    `${glossario}: link interno fora do basePath: /fora/`,
    `${glossario}: link quebrado: /codigo-do-zero/nada/`,
    `${glossario}: âncora inexistente em guias/index.html: #nada`,
    'robots.txt: arquivo obrigatório ausente',
    'URL fora do baseUrl: https://outro.example/',
    'URL sem página: https://rcjrpaulo.github.io/codigo-do-zero/sumiu/',
    'ícone ausente: /codigo-do-zero/icone-192.png',
    'start_url fora do basePath',
    'há um service worker no site',
    'uso de innerHTML',
    'registro de service worker',
    'uso de prompt/alert/confirm',
  ])
    assert.ok(c.texto.includes(esperado), `faltou "${esperado}" em:\n${c.texto}`);
  const comEmail = rodarScript('check.mjs', {
    ...site.env,
    SITE_CONFIG: r.env.SITE_CONFIG.replace('sabotado', 'ligado'),
  });
  assert.match(comEmail.texto, /security\.txt: deve existir se, e somente se/);
});
