# Código do Zero: guide for agents

Free Python course in Portuguese. People read a short explanation, write code and run it in their own browser
(CPython compiled to WebAssembly, through Pyodide), and the exercise is graded right away. The site is static: there is no
server, database or login. It is live at https://rcjrpaulo.github.io/codigo-do-zero/.

The users are absolute beginners, often teenagers and on a phone. The worst defects are grading right code as wrong,
losing the saved progress, freezing the tab in an infinite loop and sending data out of the device.

## What to read

| File | When to read it |
| --- | --- |
| `docs/agents/architecture.md` | Before creating or moving code |
| `docs/agents/testing.md` | Before writing or changing a test |
| `docs/agents/content.md` | Before touching `content/` or the texts in `scripts/pages/` |
| `docs/agents/skills/*.md` | Procedures to plan, implement, review, test and simplify (`/plan`, `/implement`…) |
| `README.md` | Site configuration, publishing and the complete content format |
| `NOTES.md` | Decisions, GitHub Pages limits and what has not been checked yet |

## Language

- **Code, comments, tests, commits, this file, `NOTES.md` and `docs/agents/` are in English.** `README.md` is in Portuguese.
- **Everything the visitor reads is in Portuguese**: page text, labels, `aria-label`, messages, titles and descriptions. So is
  the content itself: lessons, exercises and their Python code, test case names, slugs, page anchors and published file names.
- The names used up to the first version (`cdz:progresso`, `exercicios`…) live only in `src/js/storage-migration.js`,
  `src/js/core/progress.js` and their tests: they read what people had already saved.

## Absolute restrictions

1. **The id of a published exercise does not change** (`<lesson>.<id>` or `extra.<slug>`): it is the key of the saved progress.
2. **What comes from the student's program enters the page only through `textContent`.** `npm run check` fails on `innerHTML`, `eval` and the like.
3. **localStorage, an imported file and the course map are external input**: they go through `src/js/core/progress.js` or
   `src/js/course-map.js`, which rebuild the object with only what is valid.
4. **A localStorage key starts with `cdz:`**, and erasing removes only those: the `github.io` origin is shared with other sites.
5. **The student's Python runs in the Web Worker**, with a stop button and a time limit, never in the page.
6. **Python is only downloaded when the person taps Run or Verify** (it is megabytes, and many people use mobile data).
7. **No script, style or `on…=` embedded in the HTML.** `'wasm-unsafe-eval'` only enters the CSP of the pages with an editor.
8. **Ads and analytics only with an ID configured and after consent**; ads are non-personalized, because there are teenagers.
9. **A published URL does not change.** Example output is not written by hand: the build runs the code.
10. **One production dependency: `pyodide`.** A new tool goes into `devDependencies`, with an exact version.

## Stack

Node 22, ES modules, JavaScript without a framework or bundler: the browser receives the files of `src/` as they are.
Pyodide for Python. Tests with `node:test`, coverage with c8, screens with jsdom, end to end with puppeteer-core and the
installed Chrome. ESLint (flat config), Prettier, Husky and lint-staged.

## Structure

```
content/               lessons, exercises, errors, guides and glossary in Markdown
src/js/core/           grading, progress, error explanations, highlighting: no screen, also used by the build
src/js/                page scripts; lab/ is the editor with Run and Verify
src/py/harness.py      what runs and measures the student's code inside Pyodide
src/css/               single style sheet
scripts/lib/content/   readers of each format in content/
scripts/lib/templates/ data -> HTML: layout, blocks, exercise
scripts/pages/         description and text of each page
scripts/e2e/           steps of the Chrome test
scripts/               build, validate, check, server, e2e, screenshot
test/                  tests and support/ (small site and fake browser)
```

## Commands

```bash
npm run lint          # ESLint
npm run format:check  # Prettier
npm run validate      # runs solutions and examples in Pyodide (-- snippet checks only some files)
npm test              # every test
npm run coverage      # tests with a minimum coverage of 99%
npm run build         # generates dist/
npm run check         # links, CSP, metadata and forbidden code in dist/
npm run e2e           # real Chrome, after the build; does not run in CI
```

## Lint, formatting and hooks

- Limits: 400 lines per file, 80 per function, complexity 15. The exceptions are in `eslint.config.mjs`, with the reason:
  the table of `python-errors.js` and the function size in `scripts/pages/` and `scripts/lib/templates/`.
- Prettier does not touch `content/`, Markdown or HTML (`.prettierignore`).
- `commit-msg` requires Conventional Commits; `pre-commit` fixes only the changed files; `pre-push` runs lint and coverage.

## Git and publishing

- Branch from `main` and open a PR; `ci.yml` checks it. A push to `main` publishes to GitHub Pages (`deploy.yml`).
- Messages in English, explaining why. `git config blame.ignoreRevsFile .git-blame-ignore-revs` takes the formatting
  commit out of blame.

## Security

- The CSP comes from `scripts/lib/csp.mjs`, through `<meta>`, because GitHub Pages does not accept custom headers.
- The Worker erases network and storage from its own scope before running student code (`src/js/py-worker.js`).
- `site.config.json` is validated in the build. It is public: do not keep secrets in it.
- The deploy stops if `npm audit` finds a high severity flaw. Actions are pinned to the commit SHA.

## Definition of Done

- [ ] `npm run lint`, `format:check`, `validate`, `coverage`, `build` and `check` pass
- [ ] Touched `src/`, the CSS or the CSP: `npm run e2e` passes
- [ ] Touched grading or progress: there is a test for the failing case and for the saved data that already exists
- [ ] Refactoring: HTML of `dist/` equal to the previous one, except for the digest in `/assets/v-<digest>/` and random outputs
- [ ] `README.md`, `NOTES.md` and `docs/agents/` are still true
