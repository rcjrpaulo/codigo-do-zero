// Páginas que são quase só JavaScript: progresso, certificado, interpretador e a página 404.
import { esc } from '../../src/js/nucleo/escape.js';
import { BOTAO_APAGAR } from './comum.mjs';

export function paginaProgresso({ m }) {
  const { url } = m;
  return {
    caminho: '/progresso/',
    titulo: 'Meu progresso',
    descricao:
      'Acompanhe seu progresso no curso Python do Zero: aulas concluídas, sequência de dias de estudo, e exporte ou importe seus dados quando quiser.',
    migalhas: [['/progresso/', 'Meu progresso']],
    corpo: () => `<div class="texto-longo" data-pagina-progresso>
<h1>Meu progresso</h1>
<p class="lide">Tudo o que aparece aqui está guardado <strong>só neste aparelho</strong>. O site não tem cadastro e não envia seu progresso para lugar nenhum.</p>
<noscript><p class="aviso-noscript">Esta página precisa de JavaScript para ler o progresso guardado no seu navegador.</p></noscript>
<section class="painel-progresso" aria-labelledby="resumo-titulo">
<h2 id="resumo-titulo">Resumo</h2>
<ul class="cartoes-numero">
<li><p class="numero" data-p="percentual">0%</p><p>do curso</p></li>
<li><p class="numero" data-p="aulas">0</p><p>aulas concluídas</p></li>
<li><p class="numero" data-p="exercicios">0</p><p>exercícios resolvidos</p></li>
<li><p class="numero" data-p="sequencia">0</p><p>dias seguidos</p></li>
<li><p class="numero" data-p="melhor">0</p><p>melhor sequência</p></li>
</ul>
<label class="barra-rotulo" for="barra-curso">Progresso no curso Python do Zero</label>
<progress id="barra-curso" class="barra" max="100" value="0" data-p="barra">0%</progress>
<p class="status" data-p="frase"></p>
<p><a class="botao botao-principal" href="${esc(url('/python/'))}" data-p="continuar">Ir para o curso</a> <a class="botao botao-leve" href="${esc(url('/certificado/'))}">Certificado</a></p>
</section>
<section aria-labelledby="extras-titulo">
<h2 id="extras-titulo">Exercícios extras</h2>
<p data-p="extras">Você ainda não resolveu exercícios extras.</p>
<p><a href="${esc(url('/exercicios-de-python-resolvidos/'))}">Ver os exercícios de Python resolvidos</a></p>
</section>
<section aria-labelledby="levar-titulo">
<h2 id="levar-titulo">Guardar uma cópia ou levar para outro aparelho</h2>
<p>O botão Exportar baixa um arquivo com o seu progresso e os seus rascunhos de código. Em outro aparelho ou navegador, use Importar e escolha esse arquivo. A importação <strong>junta</strong> com o que já existe, sem apagar nada.</p>
<p class="linha-botoes"><button type="button" class="botao" data-exportar>Exportar progresso</button> <label class="botao botao-leve rotulo-arquivo">Importar progresso<input type="file" accept="application/json,.json" data-importar class="so-leitor"></label></p>
<p class="status" role="status" data-status-arquivo></p>
</section>
<section aria-labelledby="apagar-titulo">
<h2 id="apagar-titulo">Apagar meus dados</h2>
<p>Remove tudo o que este site guardou neste navegador. Se quiser manter uma cópia, exporte antes.</p>
${BOTAO_APAGAR}
</section>
</div>`,
  };
}

export function paginaCertificado({ site, m }) {
  const { config } = site;
  const { url } = m;
  const nome = esc(config.nome);
  return {
    caminho: '/certificado/',
    titulo: 'Certificado de conclusão do curso Python do Zero',
    descricao:
      'Gere seu certificado de conclusão do curso livre Python do Zero. Ele é criado no seu navegador, com o seu nome, a data e a carga horária estimada.',
    migalhas: [
      ['/python/', 'Python do Zero'],
      ['/certificado/', 'Certificado'],
    ],
    classe: 'pagina-certificado',
    corpo:
      () => `<div class="texto-longo" data-pagina-certificado data-url-curso="${esc(m.abs('/python/'))}" data-marca="${nome}">
<h1>Certificado de conclusão</h1>
<p class="lide">Quando você conclui todas as aulas publicadas do curso Python do Zero, pode gerar aqui o seu certificado, com o nome que você digitar.</p>
<div class="resumo-caixa">
<h2 id="o-que-e">O que este certificado é (e o que não é)</h2>
<ul>
<li>É um certificado de conclusão de <strong>curso livre</strong>, emitido pelo próprio ${nome}.</li>
<li><strong>Não tem vínculo com o MEC</strong> nem com instituição de ensino, e não equivale a diploma ou curso técnico.</li>
<li>É gerado no seu navegador e <strong>não tem verificação por servidor</strong>: o site não tem cadastro, então ninguém consegue consultar a autenticidade dele.</li>
<li>A carga horária é uma <strong>estimativa</strong> do tempo de leitura e prática das aulas concluídas, arredondada para baixo.</li>
<li>O nome que você digitar fica só no seu aparelho.</li>
</ul>
</div>
<noscript><p class="aviso-noscript">O certificado é desenhado no seu navegador e precisa de JavaScript.</p></noscript>
<section class="cert-estado" aria-live="polite">
<p class="status" data-cert="estado">Conferindo o seu progresso…</p>
<progress class="barra" max="100" value="0" data-cert="barra" aria-label="Progresso no curso">0%</progress>
<p data-cert="falta"></p>
</section>
<form class="cert-form" data-cert="form" hidden>
<label for="cert-nome">Seu nome, como deve aparecer no certificado</label>
<input id="cert-nome" name="nome" type="text" maxlength="60" autocomplete="name" spellcheck="false" required>
<button type="submit" class="botao botao-principal">Gerar certificado</button>
</form>
<div class="cert-resultado" data-cert="resultado" hidden>
<img class="cert-imagem" data-cert="imagem" alt="" width="1600" height="1131">
<p class="linha-botoes"><button type="button" class="botao botao-principal" data-cert="baixar">Baixar imagem</button> <button type="button" class="botao" data-cert="imprimir">Imprimir ou salvar em PDF</button> <button type="button" class="botao botao-leve" data-cert="compartilhar">Compartilhar</button></p>
<p class="status" role="status" data-cert="status"></p>
<p class="nota">O botão Compartilhar envia apenas o link do curso e um texto. Nenhum dado seu vai no link.</p>
</div>
<p><a href="${esc(url('/python/'))}">Voltar para o mapa do curso</a></p>
</div>`,
  };
}

export function paginaInterpretador({ site, m }) {
  const { url } = m;
  return {
    caminho: '/interpretador-python-online/',
    titulo: 'Interpretador Python online grátis',
    descricao:
      'Interpretador Python online, grátis e sem cadastro. Escreva e rode código Python no navegador, no celular ou no computador, sem instalar nada.',
    migalhas: [['/interpretador-python-online/', 'Interpretador Python online']],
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
        provider: m.organizacao,
      },
    ],
    corpo: () => `<div class="texto-longo">
<h1>Interpretador Python online</h1>
<p class="lide">Escreva seu código Python, toque em <strong>Rodar</strong> e veja o resultado. Funciona no celular e no computador, sem instalar nada e sem cadastro.</p>
<div class="lab lab-livre" data-lab="livre">
<pre class="codigo" tabindex="0"><code class="py"># Escreva seu código aqui
nome = input("Qual é o seu nome? ")
print("Olá,", nome)

for numero in range(1, 4):
    print(numero, "x 7 =", numero * 7)</code></pre>
<noscript><p class="aviso-noscript">O interpretador precisa de JavaScript para rodar o Python no seu navegador.</p></noscript>
</div>
<div class="prosa">
<h2 id="como-usar">Como usar</h2>
<ul>
<li><strong>Rodar:</strong> executa o programa. Na primeira vez, o navegador baixa o Python (cerca de ${esc(site.tamanhoPython)} MB) e guarda em cache.</li>
<li><strong>Entradas:</strong> se o programa usa <code>input()</code>, escreva no campo Entradas o que seria digitado, uma resposta por linha, antes de rodar.</li>
<li><strong>Parar:</strong> interrompe um programa que travou ou entrou em laço infinito. Programas que passam de ${site.limiteSegundos} segundos são interrompidos sozinhos.</li>
<li>O código fica salvo como rascunho neste aparelho. Ele não é enviado para lugar nenhum.</li>
<li><strong>Cuidado com código copiado:</strong> não cole aqui um código que você não entende só porque alguém pediu. Ele roda no seu navegador.</li>
</ul>
<h2 id="o-que-roda">O que dá para rodar</h2>
<p>É o Python ${esc(site.versaoPython)} de verdade (CPython compilado para WebAssembly pelo projeto Pyodide), com a biblioteca padrão: <code>math</code>, <code>random</code>, <code>datetime</code>, <code>json</code>, <code>re</code>, <code>collections</code> e muitos outros módulos.</p>
<p>O que não funciona aqui: bibliotecas que precisam ser instaladas (como requests, pandas e pygame), janelas gráficas, acesso à internet e aos arquivos do seu aparelho. Arquivos criados com <code>open()</code> existem só enquanto o programa roda.</p>
<h2 id="aprender">Quer aprender Python?</h2>
<p>O <a href="${esc(url('/python/'))}">curso Python do Zero</a> começa do absoluto zero, com exercícios corrigidos na hora. Se apareceu uma mensagem de erro que você não entendeu, veja a lista de <a href="${esc(url('/erros-do-python/'))}">erros comuns do Python</a>. Para treinar, há os <a href="${esc(url('/exercicios-de-python-resolvidos/'))}">exercícios de Python resolvidos</a>.</p>
</div>
</div>`,
  };
}

export function paginaNaoEncontrada({ m }) {
  const { url } = m;
  return {
    caminho: '/404.html',
    titulo: 'Página não encontrada',
    descricao:
      'A página que você procurou não existe ou mudou de endereço. Volte para o início do Código do Zero ou abra o mapa do curso de Python.',
    noindex: true,
    semAnuncio: true,
    corpo: () => `<div class="texto-longo pagina-404">
<p class="sobretitulo"># erro 404</p>
<h1>Página não encontrada</h1>
<pre class="codigo codigo-puro"><code>&gt;&gt;&gt; abrir(pagina)
PaginaNaoEncontrada: esse endereço não existe (ou mudou de lugar)</code></pre>
<p>Não foi você: o endereço pode ter sido digitado errado ou a página pode ter mudado.</p>
<p class="linha-botoes"><a class="botao botao-principal" href="${esc(url('/'))}">Ir para o início</a> <a class="botao botao-leve" href="${esc(url('/python/'))}">Mapa do curso</a></p>
</div>`,
  };
}
