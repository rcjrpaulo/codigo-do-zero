# Testes

| Nível | Onde | O que prova |
| --- | --- | --- |
| Regra | `correcao`, `progresso`, `escape`, `markdown`, `config-csp`, `armazenamento` | funções puras, com o caso que passa e o que é recusado |
| Python | `python`, `harness` | mensagens de erro reais do Pyodide e as linhas de `src/py/harness.py` |
| Conteúdo | `conteudo`, `conteudo-recusas`, `validar` | cada formato lido e cada erro de formato apontado |
| Página | `laboratorio`, `paginas`, `consentimento`, `py-worker` | telas no jsdom, com Worker e canvas de mentira |
| Site gerado | `site`, `modelos`, `versao` | build e check pela linha de comando, num site pequeno, e o endereço dos arquivos |
| Conteúdo real | `npm run validar` | todas as soluções e exemplos publicados, no Pyodide |
| Ponta a ponta | `npm run e2e` | Chrome real: Python, laço infinito, progresso, importação hostil, consentimento |

```bash
npm test                                  # tudo
node --test test/correcao.test.mjs        # um arquivo
npm run validar -- if-else                # só o conteúdo cujo caminho contém o trecho
npm run coverage                          # relatório no terminal
```

## Convenções

- `test()` direto, sem `describe`. O nome diz a regra e o caso.
- `construir(nome, { conteudo, config })`, de `test/apoio/mini-site.mjs`, monta um site pequeno em `test/.tmp/`. As trocas em
  `conteudo` servem para provar que o erro é recusado.
- `test/apoio/navegador.mjs` abre a página no jsdom. `WorkerFalso` responde no lugar do Python; `CanvasFalso`, no do certificado.
- Cada página aberta importa cópias novas dos módulos de `src/js` (o gancho acrescenta `?aba=N`).
- No e2e, os passos do primeiro cenário dependem dos anteriores: o progresso feito na aula é exportado e apagado depois.

## Cobertura

Mínimo de 99% em linhas, funções, comandos e ramos (`.c8rc.json`), contando arquivo que nenhum teste carrega. Ficam de
fora o e2e, o servidor local e a captura de tela, que dependem do Chrome. O harness em Python é medido pelo próprio teste dele.

Cobertura mostra o que rodou, não o que foi conferido. Ao mudar uma regra, estrague-a de propósito e veja um teste cair.
