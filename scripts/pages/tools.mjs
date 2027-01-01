// Pages that are almost only JavaScript: progress, certificate, interpreter and the 404 page.
import { esc } from '../../src/js/core/escape.js';
import { ERASE_BUTTON } from './common.mjs';

export function progressPage({ m }) {
  const { url } = m;
  return {
    path: '/progresso/',
    title: 'Meu progresso',
    description:
      'Acompanhe seu progresso no curso Python do Zero: aulas concluídas, sequência de dias de estudo, e exporte ou importe seus dados quando quiser.',
    breadcrumbs: [['/progresso/', 'Meu progresso']],
    body: () => `<div class="long-text" data-progress-page>
<h1>Meu progresso</h1>
<p class="lead">Tudo o que aparece aqui está guardado <strong>só neste aparelho</strong>. O site não tem cadastro e não envia seu progresso para lugar nenhum.</p>
<noscript><p class="noscript-notice">Esta página precisa de JavaScript para ler o progresso guardado no seu navegador.</p></noscript>
<section class="progress-panel" aria-labelledby="resumo-titulo">
<h2 id="resumo-titulo">Resumo</h2>
<ul class="number-cards">
<li><p class="number" data-p="percent">0%</p><p>do curso</p></li>
<li><p class="number" data-p="lessons">0</p><p>aulas concluídas</p></li>
<li><p class="number" data-p="exercises">0</p><p>exercícios resolvidos</p></li>
<li><p class="number" data-p="streak">0</p><p>dias seguidos</p></li>
<li><p class="number" data-p="best">0</p><p>melhor sequência</p></li>
</ul>
<label class="bar-label" for="course-bar">Progresso no curso Python do Zero</label>
<progress id="course-bar" class="bar" max="100" value="0" data-p="bar">0%</progress>
<p class="status" data-p="sentence"></p>
<p><a class="button button-primary" href="${esc(url('/python/'))}" data-p="continue">Ir para o curso</a> <a class="button button-light" href="${esc(url('/certificado/'))}">Certificado</a></p>
</section>
<section aria-labelledby="extras-titulo">
<h2 id="extras-titulo">Exercícios extras</h2>
<p data-p="extras">Você ainda não resolveu exercícios extras.</p>
<p><a href="${esc(url('/exercicios-de-python-resolvidos/'))}">Ver os exercícios de Python resolvidos</a></p>
</section>
<section aria-labelledby="levar-titulo">
<h2 id="levar-titulo">Guardar uma cópia ou levar para outro aparelho</h2>
<p>O botão Exportar baixa um arquivo com o seu progresso e os seus rascunhos de código. Em outro aparelho ou navegador, use Importar e escolha esse arquivo. A importação <strong>junta</strong> com o que já existe, sem apagar nada.</p>
<p class="button-row"><button type="button" class="button" data-export>Exportar progresso</button> <label class="button button-light file-label">Importar progresso<input type="file" accept="application/json,.json" data-import class="sr-only"></label></p>
<p class="status" role="status" data-file-status></p>
</section>
<section aria-labelledby="apagar-titulo">
<h2 id="apagar-titulo">Apagar meus dados</h2>
<p>Remove tudo o que este site guardou neste navegador. Se quiser manter uma cópia, exporte antes.</p>
${ERASE_BUTTON}
</section>
</div>`,
  };
}

export function certificatePage({ site, m }) {
  const { config } = site;
  const { url } = m;
  const name = esc(config.name);
  return {
    path: '/certificado/',
    title: 'Certificado de conclusão do curso Python do Zero',
    description:
      'Gere seu certificado de conclusão do curso livre Python do Zero. Ele é criado no seu navegador, com o seu nome, a data e a carga horária estimada.',
    breadcrumbs: [
      ['/python/', 'Python do Zero'],
      ['/certificado/', 'Certificado'],
    ],
    className: 'certificate-page',
    body: () => `<div class="long-text" data-certificate-page data-course-url="${esc(m.abs('/python/'))}" data-brand="${name}">
<h1>Certificado de conclusão</h1>
<p class="lead">Quando você conclui todas as aulas publicadas do curso Python do Zero, pode gerar aqui o seu certificado, com o nome que você digitar.</p>
<div class="summary-box">
<h2 id="o-que-e">O que este certificado é (e o que não é)</h2>
<ul>
<li>É um certificado de conclusão de <strong>curso livre</strong>, emitido pelo próprio ${name}.</li>
<li><strong>Não tem vínculo com o MEC</strong> nem com instituição de ensino, e não equivale a diploma ou curso técnico.</li>
<li>É gerado no seu navegador e <strong>não tem verificação por servidor</strong>: o site não tem cadastro, então ninguém consegue consultar a autenticidade dele.</li>
<li>A carga horária é uma <strong>estimativa</strong> do tempo de leitura e prática das aulas concluídas, arredondada para baixo.</li>
<li>O nome que você digitar fica só no seu aparelho.</li>
</ul>
</div>
<noscript><p class="noscript-notice">O certificado é desenhado no seu navegador e precisa de JavaScript.</p></noscript>
<section class="cert-state" aria-live="polite">
<p class="status" data-cert="state">Conferindo o seu progresso…</p>
<progress class="bar" max="100" value="0" data-cert="bar" aria-label="Progresso no curso">0%</progress>
<p data-cert="missing"></p>
</section>
<form class="cert-form" data-cert="form" hidden>
<label for="cert-name">Seu nome, como deve aparecer no certificado</label>
<input id="cert-name" name="name" type="text" maxlength="60" autocomplete="name" spellcheck="false" required>
<button type="submit" class="button button-primary">Gerar certificado</button>
</form>
<div class="cert-result" data-cert="result" hidden>
<img class="cert-image" data-cert="image" alt="" width="1600" height="1131">
<p class="button-row"><button type="button" class="button button-primary" data-cert="download">Baixar imagem</button> <button type="button" class="button" data-cert="print">Imprimir ou salvar em PDF</button> <button type="button" class="button button-light" data-cert="share">Compartilhar</button></p>
<p class="status" role="status" data-cert="status"></p>
<p class="note">O botão Compartilhar envia apenas o link do curso e um texto. Nenhum dado seu vai no link.</p>
</div>
<p><a href="${esc(url('/python/'))}">Voltar para o mapa do curso</a></p>
</div>`,
  };
}

export function interpreterPage({ site, m }) {
  const { url } = m;
  return {
    path: '/interpretador-python-online/',
    title: 'Interpretador Python online grátis',
    description:
      'Interpretador Python online, grátis e sem cadastro. Escreva e rode código Python no navegador, no celular ou no computador, sem instalar nada.',
    breadcrumbs: [['/interpretador-python-online/', 'Interpretador Python online']],
    python: true,
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Interpretador Python online',
        url: m.abs('/interpretador-python-online/'),
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Qualquer navegador moderno',
        inLanguage: 'pt-BR',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
        provider: m.organization,
      },
    ],
    body: () => `<div class="long-text">
<h1>Interpretador Python online</h1>
<p class="lead">Escreva seu código Python, toque em <strong>Rodar</strong> e veja o resultado. Funciona no celular e no computador, sem instalar nada e sem cadastro.</p>
<div class="lab lab-free" data-lab="free">
<pre class="code" tabindex="0"><code class="py"># Escreva seu código aqui
nome = input("Qual é o seu nome? ")
print("Olá,", nome)

for numero in range(1, 4):
    print(numero, "x 7 =", numero * 7)</code></pre>
<noscript><p class="noscript-notice">O interpretador precisa de JavaScript para rodar o Python no seu navegador.</p></noscript>
</div>
<div class="prose">
<h2 id="como-usar">Como usar</h2>
<ul>
<li><strong>Rodar:</strong> executa o programa. Na primeira vez, o navegador baixa o Python (cerca de ${esc(site.pythonSize)} MB) e guarda em cache.</li>
<li><strong>Entradas:</strong> se o programa usa <code>input()</code>, escreva no campo Entradas o que seria digitado, uma resposta por linha, antes de rodar.</li>
<li><strong>Parar:</strong> interrompe um programa que travou ou entrou em laço infinito. Programas que passam de ${site.limitSeconds} segundos são interrompidos sozinhos.</li>
<li>O código fica salvo como rascunho neste aparelho. Ele não é enviado para lugar nenhum.</li>
<li><strong>Cuidado com código copiado:</strong> não cole aqui um código que você não entende só porque alguém pediu. Ele roda no seu navegador.</li>
</ul>
<h2 id="o-que-roda">O que dá para rodar</h2>
<p>É o Python ${esc(site.pythonVersion)} de verdade (CPython compilado para WebAssembly pelo projeto Pyodide), com a biblioteca padrão: <code>math</code>, <code>random</code>, <code>datetime</code>, <code>json</code>, <code>re</code>, <code>collections</code> e muitos outros módulos.</p>
<p>O que não funciona aqui: bibliotecas que precisam ser instaladas (como requests, pandas e pygame), janelas gráficas, acesso à internet e aos arquivos do seu aparelho. Arquivos criados com <code>open()</code> existem só enquanto o programa roda.</p>
<h2 id="aprender">Quer aprender Python?</h2>
<p>O <a href="${esc(url('/python/'))}">curso Python do Zero</a> começa do absoluto zero, com exercícios corrigidos na hora. Se apareceu uma mensagem de erro que você não entendeu, veja a lista de <a href="${esc(url('/erros-do-python/'))}">erros comuns do Python</a>. Para treinar, há os <a href="${esc(url('/exercicios-de-python-resolvidos/'))}">exercícios de Python resolvidos</a>.</p>
</div>
</div>`,
  };
}

export function notFoundPage({ m }) {
  const { url } = m;
  return {
    path: '/404.html',
    title: 'Página não encontrada',
    description:
      'A página que você procurou não existe ou mudou de endereço. Volte para o início do Código do Zero ou abra o mapa do curso de Python.',
    noindex: true,
    withoutAds: true,
    body: () => `<div class="long-text page-404">
<p class="eyebrow"># erro 404</p>
<h1>Página não encontrada</h1>
<pre class="code plain-code"><code>&gt;&gt;&gt; abrir(pagina)
PaginaNaoEncontrada: esse endereço não existe (ou mudou de lugar)</code></pre>
<p>Não foi você: o endereço pode ter sido digitado errado ou a página pode ter mudado.</p>
<p class="button-row"><a class="button button-primary" href="${esc(url('/'))}">Ir para o início</a> <a class="button button-light" href="${esc(url('/python/'))}">Mapa do curso</a></p>
</div>`,
  };
}
