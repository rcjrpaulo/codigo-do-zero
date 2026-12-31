# Código do Zero: guia para agentes

Curso gratuito de Python em português. A pessoa lê uma explicação curta, escreve código e roda no próprio navegador
(CPython compilado para WebAssembly, pelo Pyodide), e o exercício é corrigido na hora. O site é estático: não há
servidor, banco nem login. Está no ar em https://rcjrpaulo.github.io/codigo-do-zero/.

Quem usa é iniciante absoluto, muitas vezes adolescente e no celular. Os piores defeitos são corrigir errado um código certo,
perder o progresso guardado, travar a aba num laço infinito e mandar dado para fora do aparelho.

## O que ler

| Arquivo | Quando ler |
| --- | --- |
| `docs/agents/architecture.md` | Antes de criar ou mover código |
| `docs/agents/testing.md` | Antes de escrever ou mudar teste |
| `docs/agents/content.md` | Antes de mexer em `conteudo/` ou nos textos de `scripts/paginas/` |
| `docs/agents/skills/*.md` | Procedimentos de planejar, implementar, revisar, testar e simplificar (`/plan`, `/implement`…) |
| `README.md` | Configuração do site, publicação e formato completo do conteúdo |
| `NOTAS.md` | Decisões, limites do GitHub Pages e o que ainda não foi conferido |

## Restrições absolutas

1. **O id de um exercício publicado não muda** (`<aula>.<id>` ou `extra.<slug>`): é a chave do progresso guardado.
2. **O que vem do programa do aluno entra na página só com `textContent`.** O `npm run check` falha com `innerHTML`, `eval` e parecidos.
3. **localStorage, arquivo importado e mapa do curso são entrada externa**: passam por `src/js/nucleo/progresso.js` ou
   `src/js/mapa.js`, que recriam o objeto só com o que é válido.
4. **Chave de localStorage começa com `cdz:`**, e apagar remove só essas: a origem `github.io` é dividida com outros sites.
5. **O Python do aluno roda no Web Worker**, com botão de parar e tempo limite, nunca na página.
6. **O Python só é baixado quando a pessoa toca em Rodar ou Verificar** (são megabytes, e muita gente usa dados móveis).
7. **Sem script, estilo ou `on…=` embutido no HTML.** `'wasm-unsafe-eval'` só entra na CSP das páginas com editor.
8. **Anúncios e estatísticas só com ID configurado e depois do aceite**; anúncio é não personalizado, porque há adolescentes.
9. **URL publicada não muda.** A saída de exemplo não se escreve à mão: o build roda o código.
10. **Uma dependência de produção: `pyodide`.** Ferramenta nova entra em `devDependencies`, com versão exata.

## Stack

Node 22, módulos ES, JavaScript sem framework e sem empacotador: o navegador recebe os arquivos de `src/` como estão.
Pyodide para o Python. Testes com `node:test`, cobertura com c8, telas com jsdom, ponta a ponta com puppeteer-core e o
Chrome instalado. ESLint (flat config), Prettier, Husky e lint-staged.

## Estrutura

```
conteudo/              aulas, exercícios, erros, guias e glossário em Markdown
src/js/nucleo/         correção, progresso, explicação de erros, realce: sem tela, usado também pelo build
src/js/                scripts das páginas; laboratorio/ é o editor com Rodar e Verificar
src/py/harness.py      o que executa e mede o código do aluno dentro do Pyodide
src/css/               folha única
scripts/lib/conteudo/  leitores de cada formato de conteudo/
scripts/lib/modelos/   dados -> HTML: moldura, blocos, exercício
scripts/paginas/       descrição e texto de cada página
scripts/e2e/           passos do teste no Chrome
scripts/               build, validar, check, servidor, e2e, foto
test/                  testes e apoio/ (site pequeno e navegador de mentira)
```

## Comandos

```bash
npm run lint          # ESLint
npm run format:check  # Prettier
npm run validar       # roda soluções e exemplos no Pyodide (-- trecho confere só alguns arquivos)
npm test              # todos os testes
npm run coverage      # testes com cobertura mínima de 99%
npm run build         # gera dist/
npm run check         # links, CSP, metadados e código proibido no dist/
npm run e2e           # Chrome de verdade, depois do build; não roda no CI
```

## Lint, formatação e hooks

- Limites: 400 linhas por arquivo, 80 por função, complexidade 15. As folgas estão em `eslint.config.mjs`, com o motivo:
  a tabela de `erros-python.js` e o tamanho de função em `scripts/paginas/` e `scripts/lib/modelos/`.
- O Prettier não toca em `conteudo/`, Markdown nem HTML (`.prettierignore`).
- `commit-msg` exige Conventional Commits; `pre-commit` arruma só os arquivos alterados; `pre-push` roda lint e cobertura.

## Git e publicação

- Branch a partir da `main` e PR; o `ci.yml` confere. Push na `main` publica no GitHub Pages (`deploy.yml`).
- Mensagens em português, explicando o porquê. `git config blame.ignoreRevsFile .git-blame-ignore-revs` tira do blame o
  commit de formatação.

## Segurança

- A CSP sai de `scripts/lib/csp.mjs`, por `<meta>`, porque o GitHub Pages não aceita cabeçalhos próprios.
- O Worker apaga do próprio escopo rede e armazenamento antes de rodar código do aluno (`src/js/py-worker.js`).
- `site.config.json` é validado no build. Ele é público: não guarde segredo nele.
- O deploy para se o `npm audit` achar falha alta. Actions ficam presas ao SHA do commit.

## Definition of Done

- [ ] `npm run lint`, `format:check`, `validar`, `coverage`, `build` e `check` passam
- [ ] Mexeu em `src/`, no CSS ou na CSP: `npm run e2e` passa
- [ ] Mexeu na correção ou no progresso: há teste do caso que reprova e do dado guardado que já existe
- [ ] Refatoração: HTML do `dist/` igual ao de antes, menos o resumo em `/assets/v-<resumo>/` e as saídas com sorteio
- [ ] `README.md`, `NOTAS.md` e `docs/agents/` continuam verdadeiros
