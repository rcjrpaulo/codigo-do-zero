// Páginas de texto fixo: início, institucionais, progresso, certificado e interpretador.
import { esc } from '../../src/js/nucleo/escape.js';

const LGPD = 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm';
const ANPD = 'https://www.gov.br/anpd/pt-br';
const externo = (href, texto) =>
  `<a href="${esc(href)}" rel="noopener noreferrer" target="_blank">${esc(texto)}<span class="so-leitor"> (abre em nova aba)</span></a>`;

export function paginasFixas(site, m, dados) {
  const { config } = site;
  const nome = esc(config.nome);
  const { url } = m;
  const e = dados.estatisticas;
  const contato = config.emailContato
    ? `<a href="mailto:${esc(config.emailContato)}">${esc(config.emailContato)}</a>`
    : `a <a href="${esc(url('/contato/'))}">página de contato</a>`;
  const botaoApagar = `<div class="apagar-dados" data-apagar-dados>
<button type="button" class="botao botao-perigo" data-apagar>Apagar meus dados deste aparelho</button>
<div class="confirmar" data-confirmar hidden><p>Isso apaga seu progresso, seus rascunhos de código, o nome do certificado e suas preferências de privacidade neste navegador. Não dá para desfazer.</p><button type="button" class="botao botao-perigo" data-apagar-sim>Sim, apagar tudo</button> <button type="button" class="botao botao-leve" data-apagar-nao>Cancelar</button></div>
<p class="status" role="status" data-apagar-status></p>
</div>`;

  const faqInicio = [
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
        site.tamanhoPython +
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

  const inicio = {
    caminho: '/',
    titulo: 'Curso de Python grátis para iniciantes, direto no navegador',
    tituloCompleto: `${config.nome}: curso de Python grátis para iniciantes, no navegador`,
    descricao:
      'Aprenda a programar do zero com Python. Aulas curtas em português, código rodando no navegador, exercícios corrigidos na hora. Grátis e sem cadastro.',
    classe: 'pagina-inicio',
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: config.nome,
        url: m.abs('/'),
        inLanguage: 'pt-BR',
        description: 'Curso gratuito e interativo de Python em português.',
      },
      m.faqJsonLd(faqInicio.map(([pergunta, resposta]) => ({ pergunta, resposta }))),
    ],
    corpo: () => `
<section class="heroi">
<div class="heroi-texto">
<p class="sobretitulo"># curso gratuito · em português · sem cadastro</p>
<h1>Aprenda Python do zero, direto no navegador</h1>
<p class="lide">Para quem nunca programou. Você lê uma explicação curta, escreve o código aqui mesmo e o site corrige na hora. Não precisa instalar nada.</p>
<p class="heroi-acoes"><a class="botao botao-principal" href="${esc(url(`/python/${dados.primeiraAula}/`))}" data-continuar-href>Começar a primeira aula</a> <a class="botao botao-leve" href="${esc(url('/python/'))}">Ver o mapa do curso</a></p>
<p class="continuar-aviso" data-continuar-aviso hidden></p>
</div>
<div class="heroi-codigo">
<p class="rotulo-codigo">Experimente agora: toque em Rodar</p>
${m.codigoHtml('python', 'curso = "Python do Zero"\nprint("Bem-vindo ao", curso)\nprint("2 + 2 =", 2 + 2)')}
</div>
</section>

<section class="faixa" aria-labelledby="como-funciona">
<h2 id="como-funciona">Como funciona</h2>
<ol class="passos">
<li><p class="passo-num" aria-hidden="true">1</p><h3>Leia uma explicação curta</h3><p>Cada aula ensina uma ideia por vez, em linguagem simples, com exemplos prontos para rodar.</p></li>
<li><p class="passo-num" aria-hidden="true">2</p><h3>Escreva e rode o código</h3><p>O Python roda dentro do seu navegador, no celular ou no computador. Mude os exemplos à vontade.</p></li>
<li><p class="passo-num" aria-hidden="true">3</p><h3>Receba a correção na hora</h3><p>Os exercícios são testados automaticamente. Se travar, há dicas e a solução comentada.</p></li>
</ol>
</section>

<section class="faixa" aria-labelledby="o-curso">
<h2 id="o-curso">O curso Python do Zero</h2>
<p>${e.aulasPublicadas} aulas publicadas, com ${e.exerciciosDeAula} exercícios corrigidos automaticamente${e.aulasEsqueleto ? `. ${e.aulasEsqueleto === 1 ? 'Outra aula já está planejada e entra no ar em breve' : `Outras ${e.aulasEsqueleto} aulas já estão planejadas e entram no ar aos poucos`}` : ''}.</p>
<ol class="grade-modulos">
${dados.modulos.map((mod, i) => `<li class="cartao-modulo${mod.publicadas ? '' : ' em-breve'}"><p class="modulo-num">módulo[${i + 1}]</p><h3>${mod.publicadas ? `<a href="${esc(url(`/python/#modulo-${mod.id}`))}">${esc(mod.titulo)}</a>` : esc(mod.titulo)}</h3><p>${esc(mod.descricao)}</p><p class="nota">${mod.publicadas ? `${mod.publicadas} ${mod.publicadas === 1 ? 'aula' : 'aulas'}${mod.total > mod.publicadas ? ` (+${mod.total - mod.publicadas} em breve)` : ''}` : 'Em breve'}</p></li>`).join('\n')}
</ol>
<p><a class="botao botao-principal" href="${esc(url('/python/'))}">Abrir o mapa do curso</a></p>
</section>

<section class="faixa" aria-labelledby="mais">
<h2 id="mais">Mais para praticar e consultar</h2>
<ul class="grade-cartoes">
<li><h3><a href="${esc(url('/exercicios-de-python-resolvidos/'))}">Exercícios de Python resolvidos</a></h3><p>${e.extras} exercícios extras por assunto, cada um com dicas, solução comentada e editor para rodar.</p></li>
<li><h3><a href="${esc(url('/erros-do-python/'))}">Erros comuns do Python</a></h3><p>SyntaxError, NameError, TypeError e outros: o que significam e como resolver, com exemplo.</p></li>
<li><h3><a href="${esc(url('/interpretador-python-online/'))}">Interpretador Python online</a></h3><p>Um editor livre para testar qualquer ideia em Python sem instalar nada.</p></li>
<li><h3><a href="${esc(url('/glossario/'))}">Glossário de programação</a></h3><p>Variável, função, laço, string: as palavras que todo iniciante precisa entender.</p></li>
<li><h3><a href="${esc(url('/guias/'))}">Guias para quem está começando</a></h3><p>Como aprender a programar, para que serve o Python, quanto tempo leva e como instalar.</p></li>
</ul>
</section>

<section class="faixa jogo-limpo" aria-labelledby="jogo-limpo">
<h2 id="jogo-limpo">Jogo limpo</h2>
<ul>
<li><strong>Grátis de verdade.</strong> Não existe área paga, plano premium nem cobrança no fim.</li>
<li><strong>Sem cadastro.</strong> O site não pede nome, e-mail nem senha.</li>
<li><strong>Seu código não sai do aparelho.</strong> Ele roda no seu navegador. O progresso fica guardado só aí, e você pode exportar ou apagar quando quiser.</li>
<li><strong>Certificado honesto.</strong> É de curso livre, emitido pelo próprio site, sem vínculo com o MEC.</li>
<li><strong>Feito com apoio de IA e testado por máquina.</strong> O material foi elaborado com apoio de inteligência artificial. Todas as soluções e todos os exemplos são executados automaticamente antes de cada publicação.</li>
</ul>
</section>

${m.faqHtml(faqInicio.map(([pergunta, resposta]) => ({ pergunta, resposta })))}
`,
  };

  const sobre = {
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

  const contatoPagina = {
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

  const terceiros = config.temConsentimento
    ? `<p>Com o seu consentimento, este site usa os seguintes serviços do Google (Google LLC e Google Ireland Limited):</p>
<ul>
${config.temAnuncios ? `<li><strong>Google AdSense (anúncios).</strong> Só é carregado se você aceitar "Anúncios". O Google recebe seu endereço IP, dados do navegador e do aparelho e a página visitada, e pode usar cookies ou identificadores para medir e limitar a repetição de anúncios. ${config.anunciosNaoPersonalizados ? 'Pedimos sempre <strong>anúncios não personalizados</strong>: eles não usam seu histórico de navegação para escolher o anúncio.' : 'Os anúncios podem ser personalizados conforme as suas configurações no Google.'} Finalidade: manter o site gratuito. Base legal: consentimento (LGPD, art. 7º, I).</li>` : ''}
${config.temEstatisticas ? '<li><strong>Google Analytics 4 (estatísticas).</strong> Só é carregado se você aceitar "Estatísticas". Registra páginas visitadas, tipo de aparelho e região aproximada, com cookies próprios deste site. Finalidade: saber quais aulas são mais usadas e onde as pessoas desistem, para melhorar o conteúdo. Base legal: consentimento (LGPD, art. 7º, I).</li>' : ''}
</ul>
<p>Sem o seu aceite, <strong>nada disso é carregado</strong>: nenhum script, cookie ou requisição para o Google. O Consent Mode do Google fica com tudo negado por padrão. Recusar é tão fácil quanto aceitar e não tira nenhum recurso do site. Você pode mudar de ideia a qualquer momento em "Preferências de privacidade", no rodapé de todas as páginas.</p>
<p>Os dados tratados pelo Google podem ser transferidos para outros países, conforme a ${externo('https://policies.google.com/privacy?hl=pt-BR', 'Política de Privacidade do Google')}. Veja também ${externo('https://policies.google.com/technologies/partner-sites?hl=pt-BR', 'como o Google usa informações de sites parceiros')}.</p>`
    : '<p><strong>Hoje o site não tem anúncios nem ferramentas de estatística.</strong> Nenhum script de terceiros é carregado e nenhum cookie é criado. Se isso mudar, esta página será atualizada antes, e nada de terceiros será carregado sem o seu consentimento explícito, com opção de recusar.</p>';

  const privacidade = {
    caminho: '/privacidade/',
    titulo: 'Política de Privacidade',
    descricao:
      'Política de Privacidade do Código do Zero, em linguagem simples: o site não tem cadastro, seu código e seu progresso ficam só no seu aparelho.',
    migalhas: [['/privacidade/', 'Política de Privacidade']],
    corpo: () => `<article class="prosa texto-longo">
<h1>Política de Privacidade</h1>
<p class="nota">Atualizada em ${esc(site.dataExtenso)}.</p>

<div class="resumo-caixa">
<h2 id="resumo">Resumo em 4 linhas</h2>
<ul>
<li>O site <strong>não tem cadastro</strong> e não pede nome, e-mail, telefone nem documento.</li>
<li>O código que você escreve <strong>roda no seu navegador</strong> e não é enviado para nós nem para ninguém.</li>
<li>Seu progresso fica guardado <strong>só no seu aparelho</strong>, e você pode exportar ou apagar quando quiser.</li>
<li>${config.temConsentimento ? 'Anúncios e estatísticas do Google <strong>só são carregados se você aceitar</strong>.' : 'O site <strong>não tem anúncios, cookies nem rastreadores</strong>.'}</li>
</ul>
</div>

<h2 id="quem">1. Quem é o responsável</h2>
<p>O controlador dos dados, nos termos da Lei Geral de Proteção de Dados (${externo(LGPD, 'Lei nº 13.709/2018, LGPD')}), é a Equipe ${nome}, responsável por este site. O canal para assuntos de privacidade, incluindo o contato do encarregado, é ${contato}.</p>

<h2 id="aparelho">2. O que fica guardado no seu aparelho</h2>
<p>O site usa o armazenamento local do navegador (<code>localStorage</code>) para funcionar. Esses dados <strong>não são enviados para nós</strong>: ficam no seu navegador, e nós não temos acesso a eles.</p>
<div class="tabela-rolavel" tabindex="0" role="region" aria-label="Dados guardados no aparelho"><table>
<thead><tr><th scope="col">O que</th><th scope="col">Para quê</th><th scope="col">Por quanto tempo</th></tr></thead>
<tbody>
<tr><td>Progresso: exercícios resolvidos, número de tentativas, quizzes respondidos, dias em que você estudou e a última aula aberta</td><td>Mostrar o mapa do curso, a sequência de dias, o botão "continuar de onde parei" e liberar o certificado</td><td>Até você apagar</td></tr>
<tr><td>Rascunhos: o código que você escreveu em cada exercício e no interpretador</td><td>Você não perder o que escreveu ao fechar a página</td><td>Até você apagar</td></tr>
<tr><td>Nome do certificado, se você digitar</td><td>Desenhar o certificado de novo sem pedir o nome outra vez</td><td>Até você apagar</td></tr>
<tr><td>Preferências de privacidade</td><td>Lembrar se você aceitou ou recusou anúncios e estatísticas</td><td>Até você mudar ou apagar</td></tr>
</tbody></table></div>
<p>O arquivo de progresso que você exporta fica com você. Quando você importa um arquivo, ele é lido e conferido no próprio navegador, sem envio.</p>
<p>O certificado é desenhado no seu navegador. O nome que você digita não é enviado, e o link de compartilhamento aponta para a página do curso, sem nenhum dado seu.</p>

<h2 id="hospedagem">3. Dados técnicos de acesso (hospedagem)</h2>
<p>O site é hospedado no GitHub Pages, serviço da GitHub, Inc. (Estados Unidos). Como em qualquer site, para entregar as páginas o servidor recebe o seu <strong>endereço IP</strong> e dados técnicos do pedido (data e hora, página, tipo de navegador). O GitHub pode manter esses registros por segurança, conforme a ${externo('https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement', 'declaração de privacidade do GitHub')}. Nós não temos acesso a esses registros e não os usamos para identificar ninguém. Base legal: legítimo interesse em entregar o site com segurança (LGPD, art. 7º, IX). Isso envolve transferência internacional de dados para os Estados Unidos.</p>

<h2 id="terceiros">4. Anúncios e estatísticas</h2>
${terceiros}

<h2 id="compartilhamento">5. Com quem os dados são compartilhados</h2>
<p>Com ninguém${config.temConsentimento ? ', além do Google nas situações do item 4 e somente se você consentir' : ''}. Não vendemos, alugamos nem cedemos dados. Não montamos perfil de quem usa o site.</p>

<h2 id="criancas">6. Crianças e adolescentes</h2>
<p>O curso pode ser usado por adolescentes e, com a ajuda de um responsável, por crianças. Por isso o site foi feito para funcionar <strong>sem pedir nenhum dado pessoal</strong> (LGPD, art. 14). O único dado que alguém pode digitar é o nome para o certificado, que não sai do aparelho. ${config.temAnuncios ? (config.anunciosNaoPersonalizados ? 'Os anúncios são sempre pedidos em modo não personalizado.' : '') : 'Se o site passar a ter anúncios, eles serão não personalizados.'}</p>

<h2 id="direitos">7. Seus direitos</h2>
<p>A LGPD (art. 18) garante a você: confirmar se há tratamento de dados, acessar, corrigir, pedir anonimização, bloqueio ou eliminação, pedir a portabilidade, saber com quem os dados foram compartilhados, ser informado sobre a possibilidade de não consentir e revogar o consentimento.</p>
<p>Como os dados deste site ficam no seu aparelho, você exerce a maior parte desses direitos sozinho, na hora:</p>
<ul>
<li><strong>Acesso e portabilidade:</strong> em <a href="${esc(url('/progresso/'))}">Meu progresso</a>, o botão "Exportar progresso" gera um arquivo com tudo o que está guardado.</li>
<li><strong>Eliminação:</strong> use o botão abaixo, ou limpe os dados do site nas configurações do navegador.</li>
${config.temConsentimento ? '<li><strong>Revogar o consentimento:</strong> "Preferências de privacidade", no rodapé.</li>' : ''}
</ul>
<p>Para qualquer outro pedido, escreva para ${contato}. Respondemos sem custo. Você também tem o direito de reclamar à Autoridade Nacional de Proteção de Dados (${externo(ANPD, 'ANPD')}).</p>

<h2 id="apagar">8. Como apagar seus dados</h2>
<p>O botão abaixo remove tudo o que este site guardou neste navegador.</p>
${botaoApagar}

<h2 id="mesmo-endereco">9. Um aviso sobre o endereço github.io</h2>
<p>Enquanto o site estiver em <code>${esc(config.baseUrl.replace(/^https?:\/\//, ''))}</code>, ele divide o mesmo endereço-base (a mesma "origem", para o navegador) com outros sites publicados na mesma conta do GitHub. Tecnicamente, sites da mesma origem enxergam a mesma área de armazenamento local. Para reduzir esse risco, todas as chaves deste site usam o prefixo <code>cdz:</code>, o botão de apagar remove só essas chaves, e tudo o que é lido do armazenamento é conferido antes de ser usado. Essa limitação deixa de existir quando o site passar para um domínio próprio.</p>

<h2 id="seguranca">10. Segurança</h2>
<p>O site não tem login, banco de dados nem servidor próprio, o que reduz muito o que poderia ser atacado. As páginas usam uma política de segurança de conteúdo (CSP) que impede o carregamento de scripts de fora, e a saída dos seus programas é sempre mostrada como texto puro.</p>

<h2 id="mudancas">11. Mudanças nesta política</h2>
<p>Se esta política mudar, a data no topo será atualizada. Mudanças que envolvam novos usos de dados só valem para você depois de um novo consentimento, quando ele for necessário.</p>
</article>`,
  };

  const termos = {
    caminho: '/termos/',
    titulo: 'Termos de Uso',
    descricao:
      'Termos de Uso do Código do Zero: o que o site oferece, o que é o certificado de curso livre, regras de uso do conteúdo e limites de responsabilidade.',
    migalhas: [['/termos/', 'Termos de Uso']],
    corpo: () => `<article class="prosa texto-longo">
<h1>Termos de Uso</h1>
<p class="nota">Atualizados em ${esc(site.dataExtenso)}.</p>
<p>Ao usar o ${nome}, você concorda com estes termos. Eles são curtos de propósito.</p>

<h2 id="o-que-e">1. O que o site oferece</h2>
<p>O ${nome} é um material de estudo gratuito sobre programação. O acesso é livre, sem cadastro e sem cobrança. O site pode mudar, ficar fora do ar ou ser encerrado sem aviso prévio.</p>

<h2 id="natureza">2. Natureza do curso e do certificado</h2>
<p>O Python do Zero é um <strong>curso livre</strong>. Ele não é curso técnico, de graduação nem de pós-graduação, e <strong>não tem vínculo com o MEC</strong> nem com qualquer instituição de ensino. O certificado é emitido pelo próprio site, gerado no seu navegador com o nome que você digitar, e <strong>não tem verificação por servidor</strong>. A carga horária indicada é uma estimativa. O site não promete emprego, renda nem resultado.</p>

<h2 id="conteudo">3. Uso do conteúdo</h2>
<ul>
<li>Você pode estudar, usar em sala de aula e indicar o material livremente, com link para o site.</li>
<li>Os <strong>códigos de exemplo e as soluções</strong> podem ser copiados e usados nos seus programas, sem necessidade de crédito.</li>
<li>Os <strong>textos</strong> das aulas, exercícios e guias pertencem à Equipe ${nome}. Não é permitido republicar o conteúdo em outro site, aplicativo ou material vendido sem autorização.</li>
</ul>

<h2 id="seu-codigo">4. O código que você escreve</h2>
<p>É seu. Ele roda apenas no seu navegador e não é enviado ao site. Você é responsável pelo que executa. O ambiente do navegador é isolado, mas um programa mal escrito pode deixar a aba lenta: nesse caso, use o botão Parar ou feche a aba.</p>

<h2 id="uso-correto">5. Uso correto</h2>
<p>Não use o site para tentar prejudicar outras pessoas, sobrecarregar o serviço de hospedagem ou burlar medidas de segurança. Se encontrar uma falha de segurança, avise por ${contato}.</p>

<h2 id="garantias">6. Sem garantias</h2>
<p>O conteúdo é revisado e testado automaticamente, mas pode conter erros. Ele é oferecido "como está", para fins educacionais, sem garantia de exatidão, de disponibilidade ou de adequação a um objetivo específico. Na medida permitida pela lei, a Equipe ${nome} não responde por prejuízos decorrentes do uso do material.</p>

<h2 id="publicidade">7. Publicidade e links</h2>
<p>Anúncios, quando existirem, são identificados como publicidade. Links de afiliado, quando existirem, são identificados um a um. Links para outros sites são oferecidos como referência, e não respondemos pelo conteúdo deles.</p>

<h2 id="privacidade">8. Privacidade</h2>
<p>O tratamento de dados está descrito na <a href="${esc(url('/privacidade/'))}">Política de Privacidade</a>.</p>

<h2 id="lei">9. Lei aplicável</h2>
<p>Estes termos seguem as leis brasileiras. Dúvidas: ${contato}.</p>
</article>`,
  };

  const progresso = {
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
${botaoApagar}
</section>
</div>`,
  };

  const certificado = {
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

  const interpretador = {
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

  const naoEncontrada = {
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

  return [inicio, sobre, contatoPagina, privacidade, termos, progresso, certificado, interpretador, naoEncontrada];
}
