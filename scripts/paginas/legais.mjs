// Política de Privacidade e Termos de Uso. O texto acompanha o que está ligado em site.config.json.
import { esc } from '../../src/js/nucleo/escape.js';
import { BOTAO_APAGAR, comoFalar, externo } from './comum.mjs';

/** Texto oficial da LGPD (Lei nº 13.709/2018). */
const LGPD = 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm';
const ANPD = 'https://www.gov.br/anpd/pt-br';

export function paginaPrivacidade({ site, m }) {
  const { config } = site;
  const { url } = m;
  const nome = esc(config.nome);
  const contato = comoFalar(site, url);
  const terceiros = config.temConsentimento
    ? `<p>Com o seu consentimento, este site usa os seguintes serviços do Google (Google LLC e Google Ireland Limited):</p>
<ul>
${config.temAnuncios ? `<li><strong>Google AdSense (anúncios).</strong> Só é carregado se você aceitar "Anúncios". O Google recebe seu endereço IP, dados do navegador e do aparelho e a página visitada, e pode usar cookies ou identificadores para medir e limitar a repetição de anúncios. ${config.anunciosNaoPersonalizados ? 'Pedimos sempre <strong>anúncios não personalizados</strong>: eles não usam seu histórico de navegação para escolher o anúncio.' : 'Os anúncios podem ser personalizados conforme as suas configurações no Google.'} Finalidade: manter o site gratuito. Base legal: consentimento (LGPD, art. 7º, I).</li>` : ''}
${config.temEstatisticas ? '<li><strong>Google Analytics 4 (estatísticas).</strong> Só é carregado se você aceitar "Estatísticas". Registra páginas visitadas, tipo de aparelho e região aproximada, com cookies próprios deste site. Finalidade: saber quais aulas são mais usadas e onde as pessoas desistem, para melhorar o conteúdo. Base legal: consentimento (LGPD, art. 7º, I).</li>' : ''}
</ul>
<p>Sem o seu aceite, <strong>nada disso é carregado</strong>: nenhum script, cookie ou requisição para o Google. O Consent Mode do Google fica com tudo negado por padrão. Recusar é tão fácil quanto aceitar e não tira nenhum recurso do site. Você pode mudar de ideia a qualquer momento em "Preferências de privacidade", no rodapé de todas as páginas.</p>
<p>Os dados tratados pelo Google podem ser transferidos para outros países, conforme a ${externo('https://policies.google.com/privacy?hl=pt-BR', 'Política de Privacidade do Google')}. Veja também ${externo('https://policies.google.com/technologies/partner-sites?hl=pt-BR', 'como o Google usa informações de sites parceiros')}.</p>`
    : '<p><strong>Hoje o site não tem anúncios nem ferramentas de estatística.</strong> Nenhum script de terceiros é carregado e nenhum cookie é criado. Se isso mudar, esta página será atualizada antes, e nada de terceiros será carregado sem o seu consentimento explícito, com opção de recusar.</p>';

  return {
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
${BOTAO_APAGAR}

<h2 id="mesmo-endereco">9. Um aviso sobre o endereço github.io</h2>
<p>Enquanto o site estiver em <code>${esc(config.baseUrl.replace(/^https?:\/\//, ''))}</code>, ele divide o mesmo endereço-base (a mesma "origem", para o navegador) com outros sites publicados na mesma conta do GitHub. Tecnicamente, sites da mesma origem enxergam a mesma área de armazenamento local. Para reduzir esse risco, todas as chaves deste site usam o prefixo <code>cdz:</code>, o botão de apagar remove só essas chaves, e tudo o que é lido do armazenamento é conferido antes de ser usado. Essa limitação deixa de existir quando o site passar para um domínio próprio.</p>

<h2 id="seguranca">10. Segurança</h2>
<p>O site não tem login, banco de dados nem servidor próprio, o que reduz muito o que poderia ser atacado. As páginas usam uma política de segurança de conteúdo (CSP) que impede o carregamento de scripts de fora, e a saída dos seus programas é sempre mostrada como texto puro.</p>

<h2 id="mudancas">11. Mudanças nesta política</h2>
<p>Se esta política mudar, a data no topo será atualizada. Mudanças que envolvam novos usos de dados só valem para você depois de um novo consentimento, quando ele for necessário.</p>
</article>`,
  };
}

export function paginaTermos({ site, m }) {
  const { config } = site;
  const { url } = m;
  const nome = esc(config.nome);
  const contato = comoFalar(site, url);
  return {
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
}
