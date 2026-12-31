// Páginas sobre o site: Sobre e Contato.
import { esc } from '../../src/js/nucleo/escape.js';
import { externo } from './comum.mjs';

export function paginaSobre({ site, m }) {
  const { config } = site;
  const { url } = m;
  const nome = esc(config.nome);
  return {
    caminho: '/sobre/',
    titulo: 'Sobre o Código do Zero',
    descricao:
      'Conheça o Código do Zero: quem faz, como o Python roda no seu navegador, como o conteúdo é produzido e testado e como o site se mantém.',
    migalhas: [['/sobre/', 'Sobre']],
    corpo: () => `<article class="prosa texto-longo">
<h1>Sobre o ${nome}</h1>
<p class="lide">O ${nome} é um site gratuito para aprender a programar em português, começando do zero. O primeiro curso é o <a href="${esc(url('/python/'))}">Python do Zero</a>.</p>

<h2 id="por-que">Por que este site existe</h2>
<p>Muita gente quer aprender a programar e esbarra logo no começo: instalar programas, configurar o computador, ou nem ter um computador, só o celular. Aqui a ideia é tirar essas barreiras. Você abre a página, lê, escreve o código e roda. Só isso.</p>

<h2 id="como-funciona">Como o Python roda no navegador</h2>
<p>O site usa o ${externo('https://pyodide.org/', 'Pyodide')}, uma versão do Python oficial (CPython ${esc(site.versaoPython)}) compilada para WebAssembly. Na primeira vez que você roda um código, o navegador baixa o Python (cerca de ${esc(site.tamanhoPython)} MB) e guarda em cache. A partir daí, tudo acontece no seu aparelho: o código que você escreve <strong>não é enviado para nenhum servidor</strong>.</p>
<p>É Python de verdade, com a biblioteca padrão. O que não existe aqui são as bibliotecas que precisam ser instaladas à parte e o acesso aos arquivos do seu aparelho. Quando quiser dar esse passo, veja o guia <a href="${esc(url('/guias/como-instalar-o-python/'))}">como instalar o Python</a>.</p>

<h2 id="conteudo">Como o conteúdo é feito</h2>
<p>O material foi <strong>elaborado com apoio de inteligência artificial</strong> e é <strong>testado automaticamente</strong>. Antes de cada publicação, um programa executa:</p>
<ul>
<li>a solução de referência de cada exercício contra todos os testes daquele exercício;</li>
<li>cada exemplo de código das aulas, para garantir que roda (ou que dá o erro que a aula diz que dá);</li>
<li>a saída mostrada embaixo de cada exemplo, que é gerada pela execução real do código, e não digitada à mão.</li>
</ul>
<p>Se qualquer um desses itens falha, o site não é publicado. Isso não elimina a chance de erro de explicação: se você encontrar algo errado ou confuso, avise pela <a href="${esc(url('/contato/'))}">página de contato</a>.</p>
<p>O conteúdo é assinado pela Equipe ${nome}. Não usamos depoimentos, números de alunos nem selos inventados.</p>

<h2 id="dinheiro">Como o site se mantém</h2>
<p>O curso é gratuito e continua gratuito. ${config.temAnuncios ? 'O site exibe anúncios, sempre identificados como publicidade e carregados só depois do seu consentimento.' : 'Hoje o site não tem anúncios. Se passar a ter, eles serão identificados como publicidade e só serão carregados com o seu consentimento.'} ${config.afiliados.length ? 'Algumas indicações são links de afiliado, sempre identificados.' : 'Se houver links de afiliado no futuro, eles serão identificados um a um.'}</p>
${m.apoio()}

<h2 id="certificado">Sobre o certificado</h2>
<p>O <a href="${esc(url('/certificado/'))}">certificado</a> é de conclusão de <strong>curso livre</strong>. Ele é gerado no seu navegador, emitido pelo próprio site, <strong>sem vínculo com o MEC</strong> e sem verificação por servidor (o site não tem cadastro nem banco de dados, então não há como alguém consultar a autenticidade). A carga horária é uma estimativa do tempo de leitura e prática das aulas concluídas.</p>

<h2 id="creditos">Créditos e licenças</h2>
<ul>
<li>${externo('https://pyodide.org/', 'Pyodide')} ${esc(site.versaoPyodide)}, licença MPL-2.0, hospedado junto com o site.</li>
<li>${externo('https://www.python.org/', 'Python')} (CPython), licença PSF.</li>
</ul>
<p>"Python" é uma marca registrada da Python Software Foundation. O ${nome} é um projeto independente, sem ligação com a fundação.</p>
</article>`,
  };
}

export function paginaContato({ site, m }) {
  const { config } = site;
  const { url } = m;
  return {
    caminho: '/contato/',
    titulo: 'Contato',
    descricao:
      'Fale com a Equipe Código do Zero para avisar de um erro em uma aula, tirar uma dúvida sobre o site ou tratar de privacidade e dados pessoais.',
    migalhas: [['/contato/', 'Contato']],
    corpo: () => `<article class="prosa texto-longo">
<h1>Contato</h1>
${
  config.emailContato
    ? `<p class="lide">Escreva para <a href="mailto:${esc(config.emailContato)}">${esc(config.emailContato)}</a>.</p>
<p>Use esse e-mail para avisar de um erro em uma aula ou exercício, sugerir melhorias, tratar de privacidade e dados pessoais (LGPD) ou relatar um problema de segurança.</p>`
    : '<p class="lide">O canal de contato por e-mail ainda está sendo preparado e será publicado nesta página.</p>'
}
<h2 id="antes">Antes de escrever</h2>
<ul>
<li><strong>Encontrou um erro em uma aula?</strong> Diga o nome da aula e do exercício e o que aconteceu. Se puder, copie a mensagem que apareceu.</li>
<li><strong>Dúvida de programação?</strong> O site não oferece atendimento individual. As dicas e a solução comentada de cada exercício costumam resolver, e a página de <a href="${esc(url('/erros-do-python/'))}">erros comuns</a> explica as mensagens do Python.</li>
<li><strong>Privacidade.</strong> O site não tem cadastro e não guarda seus dados em servidor. Veja a <a href="${esc(url('/privacidade/'))}">Política de Privacidade</a>. Para apagar o que está guardado no seu aparelho, use o botão que fica nela.</li>
</ul>
<p>Por favor, não envie por e-mail documentos nem dados pessoais além do necessário para a sua mensagem.</p>
</article>`,
  };
}
