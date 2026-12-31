# Notas do projeto

Decisões tomadas, fontes consultadas e o que ainda está pendente ou incerto. Última revisão: 31/12/2026.

## Decisões

- **Formato do conteúdo**: um arquivo Markdown por aula, com front matter e diretivas `:::` (especificação completa
  no README). O interpretador de Markdown é próprio e pequeno: escapa tudo, não aceita HTML do autor (só `<kbd>`)
  e recusa links que não sejam internos, `https://`, `http://` ou `mailto:`.
- **Aulas em esqueleto não viram página.** Uma aula com `status: esqueleto` aparece no mapa como "em breve" (hoje as 45 aulas estão completas). O
  certificado é liberado quando todos os exercícios das aulas **publicadas** estão resolvidos, e a carga horária
  é a soma dos `minutos` dessas aulas, arredondada para baixo em horas inteiras. Quando novas aulas entrarem, quem
  já tinha o certificado continua com a imagem que baixou; para gerar outro, precisa fazer as aulas novas.
- **Saída dos exemplos é gerada no build.** O build roda cada exemplo no Pyodide e grava a saída real no HTML.
  Assim a página mostra código e resultado mesmo sem JavaScript, e ninguém digita saída à mão.
- **Correção**: o texto dentro de `input("...")` não entra na saída comparada; espaços no fim da linha e linhas
  vazias no fim são ignorados; todo o resto conta. Testes de função comparam valor e tipo.
- **Parar e tempo limite**: o Python roda em um Web Worker. Para interromper, o Worker é encerrado
  (`worker.terminate()`) e recriado na próxima execução. Não usamos `SharedArrayBuffer` porque o GitHub Pages não
  envia os cabeçalhos COOP/COEP que ele exige. Limites: 15 s por execução, 8 s por teste, 60 mil caracteres de
  saída, 20 mil caracteres de código.
- **Pyodide 314.0.8 (Python 3.14)**, versão exata em `package.json`, copiado pelo build para
  `dist/assets/pyodide-314.0.8/` (5 arquivos, cerca de 6,3 MB com gzip, 13,5 MB sem). Só é baixado quando o aluno
  toca em Rodar ou Verificar. Licença MPL-2.0, com o aviso copiado junto.
- **Sem service worker.** O cache do Python fica por conta do cache HTTP do navegador. Em `rcjrpaulo.github.io`
  um service worker poderia interferir nos outros sites da mesma origem.
- **Fontes**: só fontes do sistema. Nenhum arquivo de fonte é baixado.
- **Autoria**: o conteúdo é assinado por "Equipe Código do Zero". A página Sobre diz que o material foi elaborado
  com apoio de inteligência artificial e testado automaticamente.
- **e2e fora do CI**: o `npm run e2e` precisa de um Chrome e não foi testado no ambiente do GitHub Actions. O
  workflow roda `validar`, `test`, `build` e `check`; o e2e roda na máquina de quem mantém o site.

## Segurança

- **Não existe backend, banco de dados, login nem formulário enviado a servidor.** É uma decisão de segurança: não
  há o que invadir do lado do servidor, nem dado de aluno guardado fora do aparelho dele. Nenhuma porta ou
  serviço é aberto por este projeto.
- **CSP em todas as páginas**, por `<meta http-equiv>`: `default-src 'self'`, `script-src 'self'`,
  `style-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-src 'none'`. Não há
  script nem estilo em linha (os dados dos exercícios vão em `<script type="application/json">`, que não executa).
- **Por que `'wasm-unsafe-eval'`**: o Pyodide é o interpretador Python compilado para WebAssembly, e o navegador
  só compila WebAssembly quando a CSP tem essa palavra em `script-src`. Ela libera **apenas** a compilação de
  WebAssembly. `eval()` e `new Function()` de JavaScript continuam bloqueados, porque não usamos `'unsafe-eval'`.
  A palavra só entra nas páginas que têm editor de código; as demais ficam com `script-src 'self'`.
- **Domínios do Google na CSP** só aparecem quando `adsenseClient` ou `ga4Id` estão preenchidos. Com AdSense
  ligado, `style-src` ganha `'unsafe-inline'` (o AdSense injeta estilos em linha) e `img-src` aceita `https:`.
- **O que o GitHub Pages não deixa configurar**: cabeçalhos HTTP. Por isso, lá não valem `frame-ancestors`
  (não funciona em `<meta>`), `X-Frame-Options`, `X-Content-Type-Options`, `Permissions-Policy`, `HSTS` próprio
  (o GitHub já força HTTPS em `github.io`) nem `Referrer-Policy` por cabeçalho (usamos a `<meta name="referrer">`).
  O build gera `dist/_headers` com tudo isso, pronto para Cloudflare Pages ou Netlify. Consequência prática no
  GitHub Pages: o site pode ser colocado dentro de um `<iframe>` por outro site (clickjacking); como não há login
  nem ação sensível, o risco é baixo.
- **Código do aluno**: roda só no navegador dele, dentro do Worker, que não enxerga a página, o `localStorage`
  nem cookies. Depois que o Python carrega, o Worker apaga do próprio escopo as funções de rede e de
  armazenamento (`fetch`, `XMLHttpRequest`, `WebSocket`, `indexedDB`, `caches`, `Worker` e outras). **Isso é uma
  barreira a mais, não uma caixa-forte**: a CSP de um Worker só pode vir por cabeçalho HTTP, e no GitHub Pages
  ele fica sem CSP. Alguém que convença o aluno a colar um código malicioso ainda poderia fazer o navegador dele
  pedir um endereço externo. Esse código não alcança progresso, nome nem cookies. Com hospedagem que respeite o
  `_headers`, a CSP passa a valer dentro do Worker e essa brecha fecha. O interpretador avisa para não colar
  código que a pessoa não entende.
- **Saída do programa e mensagens de erro** entram na página só com `textContent`. O `npm run check` falha se
  algum script do site usar `innerHTML`, `eval`, `document.write`, `alert`/`prompt` ou a limpeza geral do
  `localStorage`.
- **Tudo o que vem do `localStorage`, de arquivo importado ou do mapa do curso é validado** antes do uso: ids
  por expressão regular, datas reais, limites de tamanho e de quantidade, objetos sempre recriados (nunca
  reaproveitados), `__proto__`/`constructor`/`prototype` recusados. Nenhum parâmetro de URL é lido.
- **Cadeia de dependências**: 1 dependência de produção (`pyodide`) e 3 de desenvolvimento (`puppeteer-core`, `c8` e `jsdom`),
  versões exatas, `package-lock.json` no repositório, `npm ci` e `npm audit --audit-level=high` no CI,
  Dependabot semanal para npm e GitHub Actions. Nenhum script de terceiros em tempo de execução.
- **GitHub Actions**: `permissions: contents: read` por padrão; `pages: write` e `id-token: write` só no job de
  publicação; sem `pull_request_target`, sem segredos, sem texto de fora interpolado em `run:`. As ações oficiais
  estão fixadas por versão maior (`@v4`, `@v5`, `@v3`), não por hash de commit: o Dependabot mantém atualizado.
  Quem quiser rigor maior pode trocar por hash.
- **`/.well-known/security.txt`** é gerado quando `emailContato` está preenchido.

## Origem compartilhada no github.io

Em `rcjrpaulo.github.io/<repositório>`, todos os sites do mesmo dono ficam na **mesma origem**. Para o navegador,
`localStorage` e IndexedDB são um espaço só, dividido entre eles. O que foi feito:

- todas as chaves deste site começam com `cdz:` (`cdz:progresso`, `cdz:nome`, `cdz:consentimento`,
  `cdz:rascunho:<id>`);
- "Apagar meus dados deste aparelho" remove só as chaves com esse prefixo, nunca o armazenamento inteiro;
- qualquer valor lido é tratado como não confiável (outro site da mesma origem pode ter escrito ali) e passa
  pela validação antes de ser usado;
- o site não registra service worker, não usa IndexedDB, `sessionStorage` nem cookies próprios;
- com estatísticas ligadas, o cookie do Analytics usa prefixo `cdz` e caminho `/codigo-do-zero`.

Os testes (`test/armazenamento.test.mjs` e o e2e) provam os três primeiros itens. A Política de Privacidade
explica isso na seção 9. **A solução de verdade é um domínio próprio**: aí o site passa a ter origem só dele.

## LGPD

- Com a configuração padrão o site não coleta nem envia dado pessoal, não carrega nada de terceiros e não cria
  cookies. O e2e intercepta todas as requisições e falha se alguma sair da origem.
- AdSense e GA4 só carregam depois de aceite explícito, com opções separadas (anúncios / estatísticas), botão de
  recusar com o mesmo destaque do de aceitar, nenhuma caixa pré-marcada, link "Preferências de privacidade" fixo
  no rodapé e Consent Mode v2 com tudo negado por padrão. A escolha fica só no navegador.
- Anúncios são sempre pedidos como **não personalizados** (`anunciosNaoPersonalizados: true`), porque o público
  inclui adolescentes (art. 14). A política diz isso.
- A Política de Privacidade identifica o controlador pelo `emailContato`. **Enquanto esse campo estiver vazio o
  build avisa em destaque** e a política diz que o canal de contato ainda não foi publicado.
- O nome digitado no certificado fica só no aparelho (`cdz:nome`) e na imagem gerada. O link de compartilhar
  aponta para a página do curso, sem nenhum dado na URL.

## Fontes consultadas

- Versão estável atual do Python (3.15.3, de 8/12/2026) e séries com suporte:
  https://www.python.org/downloads/ (consultado em 31/12/2026).
- Instalação no Windows, gerenciador de instalação do Python e fim do instalador antigo a partir do 3.16:
  https://docs.python.org/3/using/windows.html (consultado em 31/12/2026).
- Instalação no macOS, Linux, Android e iOS: https://docs.python.org/3/using/index.html e páginas filhas, e
  o que é o Python e para que é usado: https://www.python.org/about/ e
  https://docs.python.org/3/faq/general.html. Esses endereços são citados nos guias, escritos em 30/12/2026;
  na revisão de 31/12/2026 só as duas páginas acima foram reabertas e conferidas.
- Mensagens de erro: conferidas rodando cada exemplo no próprio Pyodide 314.0.8 (Python 3.14). O texto exato das
  mensagens muda entre versões do Python.
- LGPD (Lei nº 13.709/2018), artigos 7º (I e IX), 8º (§ 5º), 14 e 18: texto compilado em
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm (consultado em 31/12/2026). A
  Política de Privacidade foi escrita a partir desse texto, sem consulta jurídica.

## Pendente ou incerto

- **As 45 aulas estão escritas** (31/12/2026): 218 exercícios e 729 testes rodando no validador. As aulas dos
  módulos 5 a 13 foram escritas por IA e conferidas só pelos testes automáticos; nenhuma foi lida por uma pessoa
  do começo ao fim. Vale uma leitura humana, sobretudo dos projetos finais.
- **Botão Rodar em exercícios com arquivo**: o Rodar deixa na pasta do programa os arquivos do primeiro teste
  que traz algum (`arquivosParaRodar` em `src/js/nucleo/correcao.js`) e mostra o nome acima dos botões. A semente
  dos sorteios não é fixada no Rodar, de propósito: sorteio de verdade a cada execução.
- **Exemplos com sorteio ou conjunto** têm saída diferente a cada build; o HTML desses trechos não é idêntico
  entre builds.
- **`emailContato` vazio**: preencher antes de publicar com anúncios ou estatísticas.
- **Estimativas de tempo**: os `minutos` de cada aula e as faixas do guia "Quanto tempo leva" são estimativas
  nossas, não resultado de pesquisa. O guia diz isso.
- **AdSense real não foi testado.** O teste usa um ID de mentira e bloqueia as requisições ao Google; ele prova
  que nada carrega antes do aceite, mas não que os anúncios aparecem sob esta CSP. Ao ligar o AdSense, abra o
  console do navegador e ajuste `scripts/lib/csp.mjs` se algum domínio do Google for bloqueado.
- **Tamanho do Python no GitHub Pages**: os cerca de 6,3 MB valem se o servidor comprimir `.wasm` e `.zip`. Sem
  compressão são cerca de 13,5 MB na primeira execução. Não foi medido no GitHub Pages de verdade.
- **Navegadores**: testado só no Chrome para computador (sem interface) em tamanho de celular e de computador.
  Safari do iPhone e Firefox não foram testados. Workers em módulo exigem Safari 15 ou mais novo.
- **Texto jurídico** (Política de Privacidade e Termos): escrito em linguagem simples a partir da lei, sem
  revisão de advogado.
