# Código do Zero

[![Publicar no GitHub Pages](https://github.com/rcjrpaulo/codigo-do-zero/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/rcjrpaulo/codigo-do-zero/actions/workflows/deploy.yml)

**Acesse o site: [rcjrpaulo.github.io/codigo-do-zero](https://rcjrpaulo.github.io/codigo-do-zero/)**

Curso gratuito e interativo de Python em português. O aluno lê uma explicação curta, escreve código e roda
**direto no navegador** (Python de verdade, via Pyodide/WebAssembly), e os exercícios são corrigidos na hora.
Sem cadastro, sem instalar nada, com o progresso guardado no próprio aparelho.

O primeiro curso se chama **Python do Zero**. O site é 100% estático: `npm run build` gera a pasta `dist/`.

## Destaques técnicos

- **Python de verdade no navegador**: CPython em WebAssembly (Pyodide) dentro de um Web Worker, com botão de parar e tempo limite. Laço infinito não trava a aba.
- **Conteúdo testado como código**: `npm run validar` roda a solução de cada exercício contra os testes dele e confirma que o código inicial não passa.
- **Saída real nas páginas**: o build executa cada exemplo e grava o resultado no HTML, que aparece mesmo sem JavaScript.
- **Erros explicados em português**: a mensagem do Python vem com a explicação, a linha e o que tentar.
- **Privacidade verificada por teste**: o progresso fica no aparelho, e o teste no Chrome falha se alguma requisição sair do site.
- **Segurança**: Content-Security-Policy sem script nem estilo embutido, código do aluno com rede e armazenamento restritos, arquivo importado validado, Actions presas ao commit.

**Stack:** JavaScript (módulos ES), Python com Pyodide, Node 22, `node:test`, c8, jsdom, puppeteer-core, ESLint, Prettier, GitHub Actions e GitHub Pages.

## Exemplos

Toque em um print para abrir a página no site.

[![Página inicial](docs/prints/inicio.png)](https://rcjrpaulo.github.io/codigo-do-zero/)

| [Interpretador Python rodando](https://rcjrpaulo.github.io/codigo-do-zero/interpretador-python-online/) | [Aula](https://rcjrpaulo.github.io/codigo-do-zero/python/if-else/) | [Mapa do curso](https://rcjrpaulo.github.io/codigo-do-zero/python/) |
| :---: | :---: | :---: |
| <a href="https://rcjrpaulo.github.io/codigo-do-zero/interpretador-python-online/"><img src="docs/prints/interpretador.png" alt="Interpretador Python rodando" height="360"></a> | <a href="https://rcjrpaulo.github.io/codigo-do-zero/python/if-else/"><img src="docs/prints/aula.png" alt="Aula" height="360"></a> | <a href="https://rcjrpaulo.github.io/codigo-do-zero/python/"><img src="docs/prints/mapa.png" alt="Mapa do curso" height="360"></a> |

## O que tem no site

- **Curso Python do Zero**: 45 aulas em 13 módulos, todas publicadas. Cada aula tem explicação com exemplos executáveis, exercícios com correção
  automática, dicas progressivas, solução comentada e mini-quiz.
- **Exercícios de Python resolvidos**: exercícios extras por assunto, cada um em página própria.
- **Erros comuns do Python**: uma página por erro, com exemplo que reproduz e exemplo consertado.
- **Glossário**, **guias** para iniciantes e **interpretador Python online** (editor livre).
- **Meu progresso** (mapa, barra, sequência de dias, exportar/importar) e **certificado** gerado no navegador.
- Páginas institucionais: Sobre, Contato, Política de Privacidade, Termos de Uso.

## Como rodar

Requisitos: Node 22.22.1 ou mais novo. Para o `npm run e2e`, Google Chrome instalado.

```bash
npm ci               # instala o Pyodide (dependência) e as ferramentas de desenvolvimento (testes, cobertura, lint e e2e)
npm run validar      # roda todas as soluções e exemplos no Pyodide e confere os testes
npm test             # testes unitários (node --test)
npm run coverage     # os mesmos testes, com cobertura: falha abaixo de 99% (linhas, statements, funções e branches)
npm run build        # gera dist/
npm run check        # confere links internos, CSP e metadados de dist/
npm run servir       # serve dist/ em http://localhost:8106<basePath>/ com os cabeçalhos de dist/_headers
npm run e2e          # testes de ponta a ponta no Chrome sem interface (rode depois do build; sobe o servidor sozinho)
```

O site é sempre servido **debaixo do `basePath`** (por padrão `/codigo-do-zero`), igual ao GitHub Pages.

O `npm run e2e` usa o Chrome instalado na máquina (variável `CHROME` para outro caminho), sobe o próprio servidor
na porta 8106 (variável `PORTA`), intercepta todas as requisições e falha se alguma sair da própria origem. Ele
também faz um segundo build em `dist-e2e/` com AdSense e GA4 de mentira, só para provar que nada do Google carrega
antes do aceite. `E2E_RAPIDO=1` pula o teste do tempo limite de 15 s e visita só uma amostra das páginas.
`node scripts/foto.mjs <caminho> <arquivo.png> <largura> <altura>` tira uma captura de tela de uma página servida.

## Desenvolvimento

```bash
npm run lint          # ESLint (lint:fix corrige o que der)
npm run format        # Prettier (format:check só confere)
```

O `npm ci` liga os hooks do Husky: mensagem em Conventional Commits, lint dos arquivos alterados no commit e lint com cobertura no push. As regras do projeto, para pessoas e para agentes de IA, estão no [AGENTS.md](AGENTS.md); as camadas e as decisões, em [docs/agents/architecture.md](docs/agents/architecture.md).

## Como publicar

1. Crie o repositório `codigo-do-zero` no GitHub e faça o push da `main`.
2. No repositório: Settings → Pages → Source: **GitHub Actions**.
3. O workflow `.github/workflows/deploy.yml` confere lint e formatação, valida o conteúdo, roda os testes, faz o build, confere os links e
   publica. Ele roda a cada push na `main` e também pode ser disparado à mão (`workflow_dispatch`).

## Configuração (`site.config.json`)

| Campo | Para que serve |
|---|---|
| `nome` | Nome da marca, usado em títulos e rodapé. |
| `baseUrl` | Endereço completo do site, sem barra no fim. Usado em canonical, sitemap e Open Graph. |
| `basePath` | Caminho debaixo do domínio (`/codigo-do-zero` no GitHub Pages; vazio em domínio próprio). |
| `emailContato` | E-mail de contato. Aparece em Contato e na Política de Privacidade (canal do controlador) e gera `/.well-known/security.txt`. **Preencha antes de ligar anúncios ou estatísticas**: o build avisa em destaque enquanto estiver vazio. |
| `adsenseClient` | ID do AdSense (`ca-pub-...`). Vazio = nenhum anúncio, nenhum script do Google, nenhum espaço reservado. |
| `adsenseSlots` | Objeto opcional `{ "conteudo": "1234567890" }` com o ID do bloco de anúncio (hoje existe uma posição, `conteudo`, no fim do conteúdo de cada página). Sem o ID do bloco, o espaço não é criado. |
| `anunciosNaoPersonalizados` | `true` (padrão): os anúncios são sempre pedidos em modo não personalizado, porque o site também é usado por adolescentes (LGPD, art. 14). Mude para `false` só com orientação jurídica. |
| `ga4Id` | ID do Google Analytics 4 (`G-...`). Vazio = sem estatísticas. |
| `afiliados` | Objeto `{ "chave": { "rotulo": "Texto do link", "url": "https://...", "descricao": "..." } }`. Cada item aparece no bloco "Indicações" da página de guias, sempre com o rótulo "link de afiliado" e `rel="sponsored"`. |
| `pixChave` | Chave Pix para o bloco "Apoie o projeto". Vazio = bloco não aparece. |

Com `adsenseClient` ou `ga4Id` preenchidos, o site passa a mostrar o aviso de consentimento (opt-in, com opções
separadas para anúncios e estatísticas) e o link permanente "Preferências de privacidade" no rodapé. Nada do
Google é carregado antes do aceite. A Content-Security-Policy também é montada a partir do config: os domínios
do Google só entram nela quando esses campos estão preenchidos.

### Trocar para domínio próprio

1. Em `site.config.json`: `baseUrl` = `https://seudominio.com.br` e `basePath` = `""`.
2. Crie `src/estatico/CNAME` com o domínio (o build copia tudo de `src/estatico/` para a raiz de `dist/`).
3. Configure o DNS conforme a documentação do GitHub Pages e faça o push.
4. Se migrar para Cloudflare Pages ou Netlify, o arquivo `dist/_headers` já leva os cabeçalhos de segurança.

## Manutenção

- **Pyodide**: versão fixa em `package.json` (hoje `314.0.8`, Python 3.14). O Dependabot abre PR quando sai
  versão nova; antes de aceitar, rode `npm run validar && npm test && npm run e2e`. Mensagens de erro do Python
  mudam de texto entre versões: se alguma explicação em português parar de casar, ajuste
  `src/js/nucleo/erros-python.js` (os testes em `test/correcao.test.mjs` e `test/python.test.mjs` acusam).
- **Conteúdo**: o guia "Como instalar o Python" cita versões e passos de instalação; revise uma vez por ano.
- **Sem conteúdo que muda com a data**: por isso o workflow não tem `schedule`.

---

## Formato do conteúdo (leia inteiro antes de escrever uma aula)

Todo o conteúdo fica em `conteudo/`. Depois de escrever ou alterar qualquer arquivo, rode:

```bash
npm run validar -- nome-do-arquivo     # confere só os arquivos cujo caminho contém esse trecho
npm run validar                        # confere tudo (obrigatório antes de commitar)
```

O validador roda **de verdade** cada solução de referência contra os testes do exercício, no mesmo Pyodide do
site, e falha se: uma solução não passa, um exercício não tem teste, dica ou solução, o código inicial já passa
nos testes (teste que não testa nada), um exemplo dá erro (ou um exemplo marcado como erro não dá), ou o arquivo
foge do formato abaixo.

```
conteudo/
  cursos/python/curso.json          módulos e a ordem das aulas
  cursos/python/aulas/<slug>.md     uma aula por arquivo (o slug é a URL: /python/<slug>/)
  exercicios/assuntos.json          assuntos dos exercícios extras
  exercicios/<slug>.md              um exercício extra por arquivo (/exercicios-de-python-resolvidos/<slug>/)
  erros/<slug>.md                   uma página por erro do Python (/erros-do-python/<slug>/)
  guias/<slug>.md                   um guia por arquivo (/guias/<slug>/)
  glossario.md                      todos os termos do glossário
```

Nome de arquivo (slug): só letras minúsculas sem acento, números e hífen. Ex.: `if-else.md`.

### Front matter

Todo arquivo `.md` (menos o glossário) começa com um bloco entre duas linhas `---`. É um YAML bem reduzido:

```
---
titulo: Texto do título
descricao: "Texto com dois-pontos: precisa de aspas duplas em volta."
minutos: 25
objetivos:
  - Primeiro item da lista
  - Segundo item
---
```

Só existem dois tipos de valor: texto em uma linha (`chave: valor`) e lista (`chave:` seguida de linhas
`  - item`). Se o texto tiver `:` ou `#`, coloque entre aspas duplas. Chave desconhecida é erro.

### Markdown aceito

O site usa um Markdown próprio e pequeno. O que funciona:

- Títulos `##`, `###` e `####` (nunca `#`: o título da página vem do front matter).
- Parágrafos, `**negrito**`, `*itálico*`, `` `código` ``, `[link](/caminho-interno/)` ou `[link](https://...)`.
  Links internos começam com `/` e **não** levam o basePath (o build coloca). Outros esquemas (`javascript:`
  etc.) fazem o build falhar. Não use `_itálico_` com sublinhado.
- Listas com `- ` ou `1. ` (um nível de sublista, com 2 espaços de recuo).
- Tabelas com `|` (linha de cabeçalho + linha `|---|---|`).
- `---` sozinho na linha vira linha divisória.
- Avisos: um bloco de citação cuja primeira linha começa com `> [!dica]`, `> [!nota]` ou `> [!atencao]`.
- `<kbd>Tab</kbd>` para nome de tecla. **Qualquer outro HTML é mostrado como texto** (tudo é escapado).
- Blocos de código com três crases. O que vem depois das crases decide o que o bloco é:

| Abertura do bloco | O que vira |
|---|---|
| ```` ```python ```` | Exemplo **executável**: o aluno pode rodar e editar. O build roda o código e mostra a saída real embaixo. Precisa rodar sem erro. |
| ```` ```python erro ```` | Exemplo executável que **deve dar erro** (qualquer erro). |
| ```` ```python erro=NameError ```` | Exemplo executável que deve dar exatamente esse tipo de erro. |
| ```` ```python entradas=Ana\|20 ```` | Exemplo executável com o campo Entradas preenchido (uma entrada por `\|`). Use sempre que o exemplo tiver `input()`. |
| ```` ```python estatico ```` | Só mostra o código colorido. Não roda e não é validado (use para trechos incompletos ou laço infinito). |
| ```` ```saida ```` | Quadro de "saída esperada" (texto puro). |
| ```` ``` ```` (sem nada) | Texto puro em fonte de código. |

As opções de `python` podem ser combinadas, com `entradas=` sempre por último:
```` ```python erro=ValueError entradas=abc ````.

**Nunca escreva à mão a saída de um exemplo executável**: o build roda o exemplo e coloca a saída verdadeira.

### Aula (`conteudo/cursos/python/aulas/<slug>.md`)

Front matter:

| Chave | Obrigatória | Regra |
|---|---|---|
| `titulo` | sim | até 70 caracteres |
| `descricao` | sim | 60 a 170 caracteres (vira a meta description) |
| `minutos` | sim | tempo honesto para ler e fazer os exercícios (5 a 180); entra na carga horária do certificado |
| `status` | sim | `completo` ou `esqueleto` |
| `objetivos` | sim | lista com 2 itens ou mais |
| `exercicios-planejados` | só no esqueleto | lista com 2 itens ou mais |

Aula `esqueleto`: o corpo do arquivo é ignorado (use para deixar um roteiro) e a aula não vira página.
Para publicar uma aula, troque para `status: completo`, apague `exercicios-planejados` e escreva o corpo.
A aula também precisa estar listada em `curso.json`, dentro do módulo dela (todas as 45 já estão).

Corpo de uma aula `completo`, nesta ordem:

1. **Explicação** em Markdown, com pelo menos um exemplo executável. Termine com uma seção `## Resumo`.
2. **De 2 a 6 exercícios** (o normal é 3 ou 4), cada um em um bloco `:::exercicio`.
3. **Exatamente um** bloco `:::quiz` com 2 perguntas ou mais (o normal é 3 ou 4).

As linhas que começam com `:::` são diretivas e ficam sempre **no começo da linha, fora de blocos de código**.

#### Exercício

````
:::exercicio id-do-exercicio
titulo: Título curto do exercício

Enunciado em Markdown. Diga exatamente o que o programa deve mostrar.
Pode ter um quadro com a saída esperada:

```saida
Olá, Ana!
```

:::inicial
```python
# código que já aparece no editor (opcional)
```
:::dica
Primeira dica, a mais leve (Markdown).
:::dica
Segunda dica, mais direta. Mínimo de 2 dicas.
:::solucao
```python
nome = input("Qual é o seu nome? ")
print(f"Olá, {nome}!")
```
Explicação da solução em Markdown, depois do código (obrigatória).
:::teste Cumprimenta a Ana
```entrada
Ana
```
```saida
Olá, Ana!
```
:::teste Cumprimenta o João
```entrada
João
```
```saida
Olá, João!
```
:::fim
````

Regras:

- `id-do-exercicio`: letras minúsculas, números e hífen; único dentro da aula. **Nunca mude o id depois de
  publicado**: o progresso dos alunos é guardado por `<slug-da-aula>.<id>`.
- `titulo:` é a primeira linha depois de `:::exercicio`.
- `:::inicial` é opcional (sem ele o editor começa vazio). O código inicial **não pode** passar nos testes.
- `:::dica`: 2 ou mais, da mais leve para a mais direta. Aparecem uma de cada vez.
- `:::solucao`: o primeiro bloco ```` ```python ```` é a solução de referência (o validador roda); o texto em
  volta é a explicação. A solução fica travada no site até o aluno tentar uma vez.
- `:::teste Nome do teste`: 1 ou mais (o ideal é 2 a 4, com valores diferentes, para ninguém passar "chutando"
  a saída). O nome aparece para o aluno. Dentro do teste só entram blocos de código e as linhas de opção:

| Bloco dentro de `:::teste` | Significado |
|---|---|
| ```` ```entrada ```` | Linhas que o programa vai ler com `input()`, uma por linha. Opcional. |
| ```` ```saida ```` | Saída esperada (o que o programa mostra com `print`). |
| ```` ```chamada ```` | Uma expressão Python avaliada **depois** de rodar o código do aluno, ex.: `dobro(4)`. |
| ```` ```esperado ```` | Expressão Python com o valor que a chamada deve devolver, ex.: `8`. Sempre junto com `chamada`. |
| ```` ```arquivo nome.txt ```` | Cria esse arquivo, com esse conteúdo, antes de rodar o programa. |
| ```` ```arquivo-esperado nome.txt ```` | Depois de rodar, o arquivo precisa existir com esse conteúdo. |
| linha `modo: contem` | Em vez de saída idêntica, basta a saída conter as linhas esperadas, na ordem. |
| linha `semente: 42` | Fixa `random.seed(42)` antes de rodar (para exercícios com sorteio). |

Todo teste precisa conferir alguma coisa: `saida`, ou `chamada` + `esperado`, ou `arquivo-esperado`.

Como a correção funciona (escreva os enunciados pensando nisso):

- **O texto dentro de `input("...")` não entra na comparação.** Só conta o que sai com `print()`. Assim o aluno
  pode escrever a pergunta que quiser.
- A comparação de saída ignora espaços no fim das linhas e linhas em branco no fim. Todo o resto conta
  (maiúsculas, acentos, pontuação). Quando a diferença é só essa, o site avisa o aluno.
- Em `chamada`/`esperado` a comparação é por valor e tipo (`True` não é `1`; lista não é tupla); números com
  casas decimais são comparados com tolerância. O que a função imprimir é ignorado nesse tipo de teste.
- Cada teste roda o programa do zero, com tempo limite. Evite saídas com muitos dígitos decimais: peça
  formatação (`:.2f`) ou escolha valores que dão conta exata.

#### Quiz

```
:::quiz
? Texto da pergunta
- Opção errada
+ Opção certa
- Outra opção errada
= Explicação mostrada depois que o aluno responde.

? Segunda pergunta
+ Certa
- Errada
= Explicação.
:::fim
```

Cada pergunta: 2 a 5 opções, exatamente uma com `+`, e uma explicação (`=`). Aceita `` `código` `` na linha,
mas não blocos de código.

### Exercício extra (`conteudo/exercicios/<slug>.md`)

Front matter: `titulo` (até 70), `descricao` (50 a 170), `assunto` (um `id` de `assuntos.json`) e `nivel`
(`facil`, `medio` ou `dificil`). O corpo é o **miolo** de um exercício, sem as linhas `:::exercicio` e `:::fim`
e sem a linha `titulo:` (o título vem do front matter): enunciado, `:::inicial` (opcional), `:::dica` (2+),
`:::solucao`, `:::teste` (1+). Exemplo completo: `conteudo/exercicios/par-ou-impar.md`.

O progresso desses exercícios é guardado como `extra.<slug>`: não renomeie o arquivo depois de publicado.

### Página de erro (`conteudo/erros/<slug>.md`)

Front matter: `titulo` (até 75), `descricao` (60 a 170), `erro` (nome exato do tipo, ex.: `NameError`),
`resumo` (uma frase, até 200) e `ordem` (número; define a ordem na lista). Corpo em Markdown, com pelo menos um
exemplo ```` ```python erro=TipoDoErro ```` que reproduz o erro e um ```` ```python ```` consertado. Pode
terminar com um bloco de perguntas frequentes:

```
:::faq
P: Pergunta?
R: Resposta em uma ou mais linhas.

P: Outra pergunta?
R: Outra resposta.
:::fim
```

O slug precisa ser o nome do erro em minúsculas (`nameerror.md`), porque o site liga a explicação automática de
cada erro à página correspondente (tabela `PAGINAS_DE_ERRO` em `src/js/nucleo/erros-python.js`).

### Guia (`conteudo/guias/<slug>.md`)

Front matter: `titulo` (até 75), `descricao` (60 a 170), `resumo` (até 220; aparece na lista de guias), `ordem`
e `atualizado` (data `AAAA-MM-DD`). Corpo em Markdown; aceita exemplos executáveis e um bloco `:::faq` no fim.

### Glossário (`conteudo/glossario.md`)

Sem front matter. Cada termo é um título `## Termo`, seguido da definição em Markdown (pode ter exemplo
executável). Os termos são ordenados em ordem alfabética no site.

### Guia de escrita

- Público: iniciante absoluto, muitas vezes no celular. Frases curtas, uma ideia por parágrafo, "você".
- Explique o porquê antes do como. Um conceito novo por vez, sempre com exemplo executável curto logo depois.
- Exemplos e exercícios com situações do dia a dia do Brasil (troco, nota, recibo, idade), sem marcas reais.
- Não prometa emprego, salário nem prazo. Não use dados de pessoas reais.
- Conteúdo original: não copie exercícios nem textos de outros sites.
- Nomes de variáveis e funções em português, sem acento, em `snake_case`.
- Só use nos exercícios o que já foi ensinado até aquela aula (a ordem está em `curso.json`).
- Escreva números decimais nos textos com ponto quando forem código e com vírgula quando forem prosa.
