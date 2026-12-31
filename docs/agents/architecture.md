# Arquitetura

O build lê o Markdown, roda cada exemplo no Pyodide e escreve páginas completas: texto, código e saída aparecem sem
JavaScript. No navegador, os scripts acrescentam o editor, a correção e o progresso. A correção que o aluno vê é a mesma que o
`npm run validar` usa para conferir as soluções de referência.

## Camadas e sentido das dependências

```
src/js/nucleo  ◄── src/js                                    (navegador)
      ▲
      ├──── scripts/lib/modelos ◄── scripts/build.mjs ──► scripts/paginas
      │     (dados -> HTML)         (junta e grava)       (o que cada página diz)
      ├──── scripts/lib/conteudo ◄──────┤
      │     (Markdown -> dados)         └──► scripts/lib/{saidas,pyodide,versao,arquivos-de-apoio}.mjs
      └──── scripts/validar.mjs
```

A seta aponta para quem é importado. O ESLint barra `src/js` importando `scripts/` ou `node:`, e `src/js/nucleo` importando algo de
fora dele.

- **`src/js/nucleo/`**: funções puras. `correcao.js` monta o pedido e avalia cada teste; `progresso.js` valida, registra e
  resume; `erros-python.js` é a tabela mensagem do Python → explicação em português (a ordem das regras importa).
- **`src/js/site.js`**: ponto de entrada. Importa cada parte só na página que tem o elemento dela.
- **`src/js/laboratorio.js`**: registro de montadores por `data-lab`. `laboratorio/bancada.js` é o editor com botões,
  `saida.js` mostra resultado e correção, `exercicio.js` cuida de dicas, solução travada e progresso.
- **`src/js/executor.js`**: dono do Worker. Uma execução por vez; parar é encerrar o Worker e criar outro depois.
- **`src/js/py-worker.js` e `src/py/harness.py`**: carregam o Pyodide e executam o código com `input()`, arquivos e semente do teste.
- **`scripts/lib/conteudo/`**: um leitor por formato. Erro de formato diz arquivo e linha, e o build para.
- **`scripts/lib/modelos/`**: recebe dados e devolve HTML. `moldura.mjs` tem cabeçalho, rodapé e `<head>`.
- **`scripts/paginas/`**: cada função devolve a descrição de uma página (`caminho`, `titulo`, `descricao`, `corpo`…). Não
  grava arquivo. `index.mjs` define a ordem do sitemap.

## Como uma execução acontece

1. Rodar chama `rodar(pedido)` no executor, que cria o Worker se preciso.
2. O Worker baixa o Pyodide da própria origem, apaga do escopo rede e armazenamento e executa pelo harness.
3. A saída chega em eventos e aparece aos poucos. Passou de 15 s (8 s por teste), o Worker é encerrado.
4. No Verificar, cada teste vira um pedido, e `avaliarTeste()` compara o resultado na página.

## Onde colocar código novo

| Mudança | Lugar |
| --- | --- |
| Aula, exercício, erro, guia ou termo | `conteudo/`, sem mexer em código |
| Explicação de um erro do Python | `src/js/nucleo/erros-python.js`, com teste em `test/python.test.mjs` |
| Regra de correção | `src/js/nucleo/correcao.js` |
| Opção nova numa diretiva `:::` | leitor em `scripts/lib/conteudo/` e formato no `README.md` |
| Página de texto | `scripts/paginas/institucionais.mjs` ou `legais.mjs`, e a lista em `index.mjs` |
| Comportamento de tela | arquivo em `src/js/`, carregado por `site.js` só onde é usado |

## Decisões

- **Pyodide no Worker, sem `SharedArrayBuffer`**: ele exige cabeçalhos que o GitHub Pages não envia. O custo é recarregar o
  Python depois de um laço infinito.
- **Sem empacotador**: os módulos vão para `dist/assets/v-<resumo>/` como estão. O e2e limita a menos de 25 as
  requisições na abertura de uma aula, então dividir um arquivo de `src/js` em muitos tem preço. As páginas com editor
  avisam o navegador de todos os módulos dele (`modulepreload`, lista montada por `scripts/lib/modulos-js.mjs`).
- **Markdown próprio e pequeno**: escapa tudo e recusa o que não conhece. Conteúdo com erro não chega ao site.
- **Cobertura com c8**: a cobertura nativa do `node:test` ainda é marcada como experimental no Node 22.
- **CSP por `<meta>`**: é menos do que um cabeçalho HTTP, mas é o que o GitHub Pages permite.

## Referências

- [Node.js 22: test runner](https://nodejs.org/docs/latest-v22.x/api/test.html)
- [ESLint: arquivos de configuração](https://eslint.org/docs/latest/use/configure/configuration-files)
- [MDN: módulos JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)
- [web.dev: Core Web Vitals](https://web.dev/articles/vitals)
- [web.dev: CSP restrita](https://web.dev/articles/strict-csp)
- [web.dev: teste automático de acessibilidade](https://web.dev/learn/accessibility/test-automated)
- [GitHub: uso seguro do Actions](https://docs.github.com/en/actions/reference/security/secure-use)
- [Husky: como usar](https://typicode.github.io/husky/how-to.html)
