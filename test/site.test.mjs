// End-to-end build and check, with a small content (test/support/mini-site.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildSite, runScript, FULL_COURSE, ENABLED } from './support/mini-site.mjs';

const site = buildSite('default');

test('build: generates pages, course map, sitemap and warns that the contact e-mail is missing', () => {
  assert.equal(site.code, 0, site.text);
  assert.match(
    site.text,
    /published lessons: 2 of 4 \| lesson exercises: 4 \| extras: 4 \| errors: 2 \| guides: 2 \| terms: 2/
  );
  assert.match(site.text, /"contactEmail" is empty/);
  assert.ok(!existsSync(join(site.dir, '.well-known/security.txt')));
  const version = /version ([0-9a-f]{10})/.exec(site.text)[1];
  const courseMap = JSON.parse(site.read(`assets/v-${version}/data/course.json`));
  assert.deepEqual(
    courseMap.modules[0].lessons.map(a => [a.slug, a.published, a.exercises]),
    [
      ['erros-sao-normais', true, ['erros-sao-normais.dobro', 'erros-sao-normais.funcao']],
      ['segunda-aula', true, ['segunda-aula.arquivo', 'segunda-aula.ultimo']],
      ['aula-em-breve', false, []],
    ]
  );
  assert.match(site.read('sitemap.xml'), /guias\/depois\/<\/loc><lastmod>2026-12-29<\/lastmod>/);
  assert.ok(!site.read('sitemap.xml').includes('404'));
});

test('build: examples already come with the real output, the explained error and the escaped code', () => {
  const lesson = site.page('python/erros-sao-normais');
  assert.match(lesson, /<pre class="output">Olá\n<\/pre>/);
  assert.match(lesson, /O Python não conhece o nome &quot;nome&quot;/);
  assert.match(lesson, /href="\/codigo-do-zero\/erros-do-python\/nameerror\/">Entenda o NameError/);
  assert.match(lesson, /Nome: <span class="typed">Ana\n<\/span>Oi Ana\n<span class="output-stderr">cuidado\n<\/span>/);
  assert.match(lesson, /este programa não mostra nada na tela/);
  assert.match(lesson, /<figcaption>Saída esperada<\/figcaption>/);
  assert.match(lesson, /plain-code"><code>&lt;b&gt;puro&lt;\/b&gt;/);
  assert.ok(lesson.includes('# Escreva aqui o seu código'));
  const second = site.page('python/segunda-aula');
  assert.match(second, /A saída precisa conter/);
  assert.match(second, /Arquivo <code>total\.txt<\/code> no final/);
  assert.match(second, /Você chegou à última aula publicada/);
});

test('build: the course map marks what is coming soon; exercises go from the easiest to the hardest', () => {
  const courseMap = site.page('python');
  assert.match(courseMap, /module-coming-soon" id="modulo-colecoes"/);
  assert.match(
    courseMap,
    /coming-soon"><span class="lesson-n" aria-hidden="true">03<\/span><span class="lesson-title">Aula em breve/
  );
  const list = site.page('exercicios-de-python-resolvidos');
  const order = [...list.matchAll(/data-extra="extra\.([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(order, ['facil-extra', 'outro-facil', 'dobro-extra', 'com-dicionario']);
  assert.ok(!list.includes('id="vazio"'), 'a topic without exercises does not show up');
  assert.match(
    site.page('exercicios-de-python-resolvidos/facil-extra'),
    /ensinado no módulo <a [^>]*#modulo-condicoes/
  );
  assert.match(site.page('exercicios-de-python-resolvidos/com-dicionario'), /Está começando agora\?/);
  assert.match(site.page('glossario'), /letra-a[\s\S]*Árvore[\s\S]*letra-v[\s\S]*Variável/);
});

test('build with monetization: ads, Pix, affiliates and privacy only show up when configured', () => {
  const enabled = buildSite('enabled', { config: ENABLED, content: FULL_COURSE });
  assert.equal(enabled.code, 0, enabled.text);
  const start = enabled.read('index.html');
  assert.match(start, /corrigidos automaticamente\.<\/p>/, 'without an upcoming lesson, the sentence ends there');
  assert.match(start, /<p class="note">1 aula<\/p>/);
  const guides = enabled.page('guias');
  assert.match(guides, /<aside class="ad-slot" data-ad-slot="1234567890" aria-label="Publicidade" hidden>/);
  assert.match(
    guides,
    /rel="sponsored noopener noreferrer"[^>]*>Livro X<\/a> <span class="badge-affiliate">link de afiliado<\/span><br><span class="note">Um livro\./
  );
  assert.match(guides, /data-open-consent/);
  assert.match(guides, /data-ads="ca-pub-1234567890123456" data-ads-npa data-ga="G-ABCDE12345"/);
  assert.ok(!guides.includes('<script src="https://'), 'no third-party script in the HTML');
  assert.match(enabled.page('sobre'), /id="pix-chave">contato@exemplo\.com/);
  assert.match(enabled.page('privacidade'), /Google AdSense/);
  assert.match(enabled.page('contato'), /mailto:contato@exemplo\.com/);
  assert.match(enabled.read('.well-known/security.txt'), /^Contact: mailto:contato@exemplo\.com/);
  assert.equal(runScript('check.mjs', enabled.env).code, 0);
  const withNothing = site.page('guias');
  assert.ok(!/ad-slot|afiliado|data-open-consent|data-ads|data-ga/.test(withNothing));
});

test('minimal build: custom domain, no errors, guides or glossary; ads without an e-mail raise a warning', () => {
  const nothing = {
    'errors/nameerror.md': null,
    'errors/typeerror.md': null,
    'guides/como-instalar-o-python.md': null,
    'guides/depois.md': null,
    'glossary.md': null,
    'exercises/outro-facil.md': null,
    'exercises/dobro-extra.md': null,
  };
  const course = JSON.stringify({
    title: 'Python do Zero',
    description: 'Curso de teste.',
    modules: [
      { id: 'condicoes', title: 'Condições', description: 'Um.', lessons: ['erros-sao-normais', 'segunda-aula'] },
      { id: 'outro', title: 'Outro', description: 'Dois.', lessons: ['aula-em-breve'] },
    ],
  });
  const r = buildSite('minimal', {
    config: {
      baseUrl: 'https://codigo.example',
      basePath: '',
      adsenseClient: ENABLED.adsenseClient,
      nonPersonalizedAds: false,
    },
    content: { ...nothing, 'courses/python/course.json': course, 'courses/python/lessons/outra-em-breve.md': null },
  });
  assert.equal(r.code, 0, r.text);
  assert.match(r.read('index.html'), /Outra aula já está planejada/);
  assert.match(r.text, /WITHOUT a contact e-mail\. Do not publish like this/);
  for (const p of ['erros-do-python', 'guias', 'glossario']) assert.ok(!existsSync(join(r.dir, p)), p);
  assert.ok(
    !r.page('python/erros-sao-normais').includes('Entenda o NameError'),
    'no link to a page that does not exist'
  );
  assert.match(r.page('sobre'), /<link rel="canonical" href="https:\/\/codigo\.example\/sobre\/">/);
  assert.ok(!r.page('sobre').includes('data-ads-npa'));
  assert.ok(!r.page('exercicios-de-python-resolvidos/facil-extra').includes('nível: Médio'));
});

test('build: stops with a clear message when an example breaks, never ends or when there is a repeated title', () => {
  const guide = (body, title = 'E depois') => ({
    'guides/depois.md': `---\ntitle: ${title}\ndescription: Um guia usado apenas pelos testes automáticos do validador de conteúdo do site.\nsummary: Guia.\norder: 2\nupdated: 2026-12-30\n---\n\nTexto.\n\n${body}`,
  });
  const cases = [
    [guide('```python\nprint(nao_existe)\n```\n'), /guides\/depois\.md:\d+: the example raised an error/],
    [guide('```python error\nprint(123)\n```\n'), /should raise an error and did not/],
    [guide('```python\nwhile True: pass\n```\n'), /example took too long/],
    [guide('', 'Como começar'), /title repeated in \/guias\/depois\//],
  ];
  cases.forEach(([content, expected], i) => {
    const r = buildSite(`broken-${i}`, { content });
    assert.equal(r.code, 1, r.text);
    assert.match(r.text, expected);
  });
});

test('check: approves the generated site and refuses when the folder does not exist', () => {
  const right = runScript('check.mjs', site.env);
  assert.equal(right.code, 0, right.text);
  assert.match(right.text, /All good/);
  const withoutDir = runScript('check.mjs', { OUTPUT: 'test/.tmp/does-not-exist' });
  assert.equal(withoutDir.code, 1);
  assert.match(withoutDir.text, /Run "npm run build" first/);
});

test('check: finds each kind of problem planted in the site', () => {
  const r = buildSite('sabotaged');
  assert.equal(r.code, 0, r.text);
  const swap = (file, from, to) => {
    const text = r.read(file);
    const updated = text.replace(from, to);
    assert.notEqual(updated, text, `the sabotage of ${file} did not work: ${from}`);
    writeFileSync(join(r.dir, file), updated);
  };
  const atEnd = (file, html) => swap(file, '</main>', `${html}</main>`);
  const [about, contact, terms, privacy, progress, glossary, guides, course] = [
    'sobre',
    'contato',
    'termos',
    'privacidade',
    'progresso',
    'glossario',
    'guias',
    'python',
  ].map(p => `${p}/index.html`);

  swap(about, '<html lang="pt-BR"', '<html lang="en"');
  swap(about, /<title>[^<]*<\/title>/, '');
  swap(about, /<meta name="description"[^>]*>/, '');
  swap(about, /<meta property="og:image" [^>]*>/, '');
  swap(about, /<meta name="viewport"[^>]*>/, '');
  swap(about, /<meta name="referrer"[^>]*>/, '');
  swap(about, /<link rel="canonical"[^>]*>/, '<link rel="canonical" href="https://outro.example/">');
  swap(about, /<meta http-equiv="Content-Security-Policy"[^>]*>/, '');
  atEnd(about, '<h1>Outro</h1>');
  swap(contact, 'object-src &#39;none&#39;', 'object-src *');
  swap(
    contact,
    'script-src &#39;self&#39;',
    'script-src &#39;self&#39; &#39;unsafe-inline&#39; &#39;wasm-unsafe-eval&#39; https://cdn.example'
  );
  swap(contact, 'style-src &#39;self&#39;', 'style-src &#39;self&#39; &#39;unsafe-inline&#39;');
  swap('interpretador-python-online/index.html', ' &#39;wasm-unsafe-eval&#39;', '');
  const title = /<title>[^<]*<\/title>/.exec(r.read(guides))[0];
  const description = /<meta name="description"[^>]*>/.exec(r.read(guides))[0];
  swap(terms, /<title>[^<]*<\/title>/, title);
  swap(terms, /<meta name="description"[^>]*>/, description);
  swap(terms, /<h1[\s\S]*?<\/h1>/, '');
  swap(terms, /style-src .*?; (?=img-src)/, '');
  atEnd(
    privacy,
    '<script>alert(1)</script><p style="color:red" onclick="x()">a</p><style>p{}</style><a href="javascript:alert(1)">x</a><script type="application/ld+json">{bad</script>'
  );
  atEnd(
    progress,
    '<img src="https://fora.example/x.png"><a href="http://fora.example/">x</a><a>sem destino</a><a href="mailto:a@b.com">e</a>'
  );
  atEnd(
    glossary,
    '<a href="#nada">x</a><a href="#">topo</a><a href="/fora/">x</a><a href="/codigo-do-zero/nada/">x</a><a href="/codigo-do-zero/guias/#nada">x</a><a href="/codigo-do-zero/guias">ok</a>'
  );
  swap(course, '<link rel="stylesheet"', '<link data-x rel="stylesheet"');
  rmSync(join(r.dir, 'robots.txt'));
  renameSync(join(r.dir, 'icone-192.png'), join(r.dir, 'sw.js'));
  writeFileSync(join(r.dir, 'security.txt'), '');
  swap(
    'sitemap.xml',
    '</urlset>',
    '<url><loc>https://outro.example/</loc></url><url><loc>https://rcjrpaulo.github.io/codigo-do-zero/sumiu/</loc></url></urlset>'
  );
  swap('manifest.webmanifest', '"start_url": "/codigo-do-zero/"', '"start_url": "/"');
  const version = /version ([0-9a-f]{10})/.exec(r.text)[1];
  writeFileSync(
    join(r.dir, `assets/v-${version}/js/course-map.js`),
    'x.innerHTML = y; navigator.serviceWorker.register("a"); alert(1);'
  );

  const c = runScript('check.mjs', { ...r.env });
  assert.equal(c.code, 1);
  for (const expected of [
    `${about}: missing <!doctype html>`,
    `${about}: no <title>`,
    `${about}: no meta description`,
    `${about}: missing og:image`,
    `${about}: missing viewport`,
    `${about}: missing meta referrer`,
    `${about}: canonical "https://outro.example/"`,
    `${about}: no Content-Security-Policy`,
    `${about}: must have exactly one <h1>`,
    `${contact}: CSP without object-src 'none'`,
    `${contact}: script-src too permissive`,
    `${contact}: 'wasm-unsafe-eval' present on a page without Python`,
    `${contact}: CSP allows an external domain`,
    `${contact}: style-src with 'unsafe-inline'`,
    "interpretador-python-online/index.html: 'wasm-unsafe-eval' missing",
    `${terms}: must have exactly one <h1>`,
    'repeated title',
    'repeated description',
    `${privacy}: inline script not allowed`,
    `${privacy}: inline style attribute`,
    `${privacy}: inline <style>`,
    `${privacy}: inline event handler`,
    `${privacy}: URL with a dangerous scheme`,
    `${privacy}: invalid JSON-LD`,
    `${progress}: external resource in <img>`,
    `${progress}: external link without rel`,
    `${progress}: external link without https`,
    `${glossary}: anchor without a target: #nada`,
    `${glossary}: internal link outside the basePath: /fora/`,
    `${glossary}: broken link: /codigo-do-zero/nada/`,
    `${glossary}: anchor does not exist in guias/index.html: #nada`,
    'robots.txt: required file is missing',
    'URL outside the baseUrl: https://outro.example/',
    'URL without a page: https://rcjrpaulo.github.io/codigo-do-zero/sumiu/',
    'missing icon: /codigo-do-zero/icone-192.png',
    'start_url outside the basePath',
    'there is a service worker in the site',
    'use of innerHTML',
    'service worker registration',
    'use of prompt/alert/confirm',
  ])
    assert.ok(c.text.includes(expected), `missing "${expected}" in:\n${c.text}`);
  const withEmail = runScript('check.mjs', {
    ...site.env,
    SITE_CONFIG: r.env.SITE_CONFIG.replace('sabotaged', 'enabled'),
  });
  assert.match(withEmail.text, /security\.txt: must exist if, and only if/);
});
