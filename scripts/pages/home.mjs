// Home page.
import { esc } from '../../src/js/core/escape.js';
import { published } from './common.mjs';

/** Home page example. The build runs it together with the content ones to show the real output. */
export const HOME_EXAMPLE = 'curso = "Python do Zero"\nprint("Bem-vindo ao", curso)\nprint("2 + 2 =", 2 + 2)';

const questions = pythonSize => [
  [
    'O curso é grátis mesmo?',
    'Sim. Todas as aulas, exercícios, soluções e o certificado são gratuitos, sem período de teste e sem área paga. Se um dia o site tiver anúncios, eles serão identificados como publicidade e só serão carregados com o seu consentimento.',
  ],
  [
    'Preciso instalar o Python ou criar uma conta?',
    'Não. O Python roda dentro do seu navegador e o site não tem cadastro. Seu progresso fica guardado no próprio aparelho.',
  ],
  [
    'Funciona no celular?',
    'Funciona. O editor foi pensado para telas pequenas. Na primeira vez que você roda um código, o navegador baixa o Python (cerca de ' +
      pythonSize +
      ' MB); depois ele fica guardado no aparelho.',
  ],
  [
    'Nunca programei. Consigo acompanhar?',
    'O curso foi escrito para quem está começando do zero. Cada aula ensina uma ideia por vez, com exemplos que você roda e exercícios corrigidos na hora, com dicas quando travar.',
  ],
  [
    'O certificado vale como diploma?',
    'Não. É um certificado de conclusão de curso livre, emitido pelo próprio site, sem vínculo com o MEC e sem verificação por servidor. Ele registra que você concluiu as aulas e os exercícios, e pode ser usado como comprovante de estudo por conta própria.',
  ],
  [
    'Meu código é enviado para algum lugar?',
    'Não. O código que você escreve roda só no seu navegador e não sai do seu aparelho.',
  ],
];

export function homePage({ site, m, course, publishedLessons, numbers: e }) {
  const { config } = site;
  const { url } = m;
  const modules = course.modules.map(({ id, title, description, lessons }) => ({
    id,
    title,
    description,
    total: lessons.length,
    publishedLessons: lessons.filter(published).length,
  }));
  const faq = questions(site.pythonSize).map(([question, answer]) => ({ question, answer }));
  return {
    path: '/',
    title: 'Curso de Python grátis para iniciantes, direto no navegador',
    fullTitle: `${config.name}: curso de Python grátis para iniciantes, no navegador`,
    description:
      'Aprenda a programar do zero com Python. Aulas curtas em português, código rodando no navegador, exercícios corrigidos na hora. Grátis e sem cadastro.',
    className: 'home-page',
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: config.name,
        url: m.abs('/'),
        inLanguage: 'pt-BR',
        description: 'Curso gratuito e interativo de Python em português.',
      },
      m.faqJsonLd(faq),
    ],
    body: () => `
<section class="hero">
<div class="hero-text">
<p class="eyebrow"># curso gratuito · em português · sem cadastro</p>
<h1>Aprenda Python do zero, direto no navegador</h1>
<p class="lead">Para quem nunca programou. Você lê uma explicação curta, escreve o código aqui mesmo e o site corrige na hora. Não precisa instalar nada.</p>
<p class="hero-actions"><a class="button button-primary" href="${esc(url(`/python/${publishedLessons[0].slug}/`))}" data-continue-href>Começar a primeira aula</a> <a class="button button-light" href="${esc(url('/python/'))}">Ver o mapa do curso</a></p>
<p class="continue-notice" data-continue-notice hidden></p>
</div>
<div class="hero-code">
<p class="code-label">Experimente agora: toque em Rodar</p>
${m.codeHtml('python', HOME_EXAMPLE)}
</div>
</section>

<section class="band" aria-labelledby="como-funciona">
<h2 id="como-funciona">Como funciona</h2>
<ol class="steps">
<li><p class="step-num" aria-hidden="true">1</p><h3>Leia uma explicação curta</h3><p>Cada aula ensina uma ideia por vez, em linguagem simples, com exemplos prontos para rodar.</p></li>
<li><p class="step-num" aria-hidden="true">2</p><h3>Escreva e rode o código</h3><p>O Python roda dentro do seu navegador, no celular ou no computador. Mude os exemplos à vontade.</p></li>
<li><p class="step-num" aria-hidden="true">3</p><h3>Receba a correção na hora</h3><p>Os exercícios são testados automaticamente. Se travar, há dicas e a solução comentada.</p></li>
</ol>
</section>

<section class="band" aria-labelledby="o-curso">
<h2 id="o-curso">O curso Python do Zero</h2>
<p>${e.publishedLessons} aulas publicadas, com ${e.lessonExercises} exercícios corrigidos automaticamente${e.skeletonLessons ? `. ${e.skeletonLessons === 1 ? 'Outra aula já está planejada e entra no ar em breve' : `Outras ${e.skeletonLessons} aulas já estão planejadas e entram no ar aos poucos`}` : ''}.</p>
<ol class="modules-grid">
${modules.map((mod, i) => `<li class="module-card${mod.publishedLessons ? '' : ' coming-soon'}"><p class="module-num">módulo[${i + 1}]</p><h3>${mod.publishedLessons ? `<a href="${esc(url(`/python/#modulo-${mod.id}`))}">${esc(mod.title)}</a>` : esc(mod.title)}</h3><p>${esc(mod.description)}</p><p class="note">${mod.publishedLessons ? `${mod.publishedLessons} ${mod.publishedLessons === 1 ? 'aula' : 'aulas'}${mod.total > mod.publishedLessons ? ` (+${mod.total - mod.publishedLessons} em breve)` : ''}` : 'Em breve'}</p></li>`).join('\n')}
</ol>
<p><a class="button button-primary" href="${esc(url('/python/'))}">Abrir o mapa do curso</a></p>
</section>

<section class="band" aria-labelledby="mais">
<h2 id="mais">Mais para praticar e consultar</h2>
<ul class="card-grid">
<li><h3><a href="${esc(url('/exercicios-de-python-resolvidos/'))}">Exercícios de Python resolvidos</a></h3><p>${e.extras} exercícios extras por assunto, cada um com dicas, solução comentada e editor para rodar.</p></li>
<li><h3><a href="${esc(url('/erros-do-python/'))}">Erros comuns do Python</a></h3><p>SyntaxError, NameError, TypeError e outros: o que significam e como resolver, com exemplo.</p></li>
<li><h3><a href="${esc(url('/interpretador-python-online/'))}">Interpretador Python online</a></h3><p>Um editor livre para testar qualquer ideia em Python sem instalar nada.</p></li>
<li><h3><a href="${esc(url('/glossario/'))}">Glossário de programação</a></h3><p>Variável, função, laço, string: as palavras que todo iniciante precisa entender.</p></li>
<li><h3><a href="${esc(url('/guias/'))}">Guias para quem está começando</a></h3><p>Como aprender a programar, para que serve o Python, quanto tempo leva e como instalar.</p></li>
</ul>
</section>

<section class="band fair-play" aria-labelledby="jogo-limpo">
<h2 id="jogo-limpo">Jogo limpo</h2>
<ul>
<li><strong>Grátis de verdade.</strong> Não existe área paga, plano premium nem cobrança no fim.</li>
<li><strong>Sem cadastro.</strong> O site não pede nome, e-mail nem senha.</li>
<li><strong>Seu código não sai do aparelho.</strong> Ele roda no seu navegador. O progresso fica guardado só aí, e você pode exportar ou apagar quando quiser.</li>
<li><strong>Certificado honesto.</strong> É de curso livre, emitido pelo próprio site, sem vínculo com o MEC.</li>
<li><strong>Feito com apoio de IA e testado por máquina.</strong> O material foi elaborado com apoio de inteligência artificial. Todas as soluções e todos os exemplos são executados automaticamente antes de cada publicação.</li>
</ul>
</section>

${m.faqHtml(faq)}
`,
  };
}
