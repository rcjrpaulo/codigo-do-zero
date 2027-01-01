# Architecture

The build reads the Markdown, runs each example in Pyodide and writes complete pages: text, code and output show up without
JavaScript. In the browser, the scripts add the editor, the grading and the progress. The grading that the student sees is the same one
that `npm run validate` uses to check the reference solutions.

## Layers and direction of the dependencies

```
src/js/core  ◄── src/js                                      (browser)
      ▲
      ├──── scripts/lib/templates ◄── scripts/build.mjs ──► scripts/pages
      │     (data -> HTML)            (joins and writes)    (what each page says)
      ├──── scripts/lib/content ◄───────┤
      │     (Markdown -> data)          └──► scripts/lib/{outputs,pyodide,version,support-files}.mjs
      └──── scripts/validate.mjs
```

The arrow points to what is imported. ESLint blocks `src/js` from importing `scripts/` or `node:`, and `src/js/core` from importing anything
outside itself.

- **`src/js/core/`**: pure functions. `grading.js` builds the request and grades each test case; `progress.js` validates, records and
  summarizes, and translates the format of the first version of the site; `python-errors.js` is the table from Python message to explanation in Portuguese (the order of the rules matters).
- **`src/js/site.js`**: entry point. Imports each part only on the page that has its element.
- **`src/js/storage.js`**: the only access to localStorage. When it loads, `storage-migration.js` moves data saved under the old
  Portuguese keys to the current ones.
- **`src/js/lab.js`**: registry of builders by `data-lab`. `lab/workbench.js` is the editor with buttons,
  `output.js` shows result and grading, `exercise.js` takes care of hints, locked solution and progress.
- **`src/js/runner.js`**: owner of the Worker. One run at a time; stopping means terminating the Worker and creating another one later.
- **`src/js/py-worker.js` and `src/py/harness.py`**: load Pyodide and run the code with `input()`, files and the seed of the test case.
- **`scripts/lib/content/`**: one reader per format. A format error tells the file and line, and the build stops.
- **`scripts/lib/templates/`**: receives data and returns HTML. `layout.mjs` has the header, footer and `<head>`.
- **`scripts/pages/`**: each function returns the description of a page (`path`, `title`, `description`, `body`…). It does not
  write files. `index.mjs` defines the sitemap order.

## How a run happens

1. Run calls `run(request)` in the runner, which creates the Worker if needed.
2. The Worker downloads Pyodide from our own origin, erases network and storage from its scope and executes through the harness.
3. The output arrives in events and shows up little by little. Past 15 s (8 s per test case), the Worker is terminated.
4. On Verify, each test case becomes a request, and `gradeTestCase()` compares the result in the page.

## Where to put new code

| Change | Place |
| --- | --- |
| Lesson, exercise, error, guide or term | `content/`, without touching code |
| Explanation of a Python error | `src/js/core/python-errors.js`, with a test in `test/python.test.mjs` |
| Grading rule | `src/js/core/grading.js` |
| New option in a `:::` directive | reader in `scripts/lib/content/` and format in `README.md` |
| Text page | `scripts/pages/institutional.mjs` or `legal.mjs`, and the list in `index.mjs` |
| Screen behavior | a file in `src/js/`, loaded by `site.js` only where it is used |

## Decisions

- **Pyodide in the Worker, without `SharedArrayBuffer`**: it requires headers that GitHub Pages does not send. The cost is reloading
  Python after an infinite loop.
- **No bundler**: the modules go to `dist/assets/v-<digest>/` as they are. The e2e limits the requests made when a lesson opens
  to fewer than 25, so splitting a file of `src/js` into many has a price. The pages with an editor tell the browser
  about all of its modules (`modulepreload`, a list built by `scripts/lib/js-modules.mjs`).
- **Own, small Markdown**: it escapes everything and refuses what it does not know. Content with an error does not reach the site.
- **Coverage with c8**: the native coverage of `node:test` is still marked as experimental in Node 22.
- **CSP through `<meta>`**: it is less than an HTTP header, but it is what GitHub Pages allows.

## References

- [Node.js 22: test runner](https://nodejs.org/docs/latest-v22.x/api/test.html)
- [ESLint: configuration files](https://eslint.org/docs/latest/use/configure/configuration-files)
- [MDN: JavaScript modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)
- [web.dev: Core Web Vitals](https://web.dev/articles/vitals)
- [web.dev: strict CSP](https://web.dev/articles/strict-csp)
- [web.dev: automated accessibility testing](https://web.dev/learn/accessibility/test-automated)
- [GitHub: secure use of Actions](https://docs.github.com/en/actions/reference/security/secure-use)
- [Husky: how to](https://typicode.github.io/husky/how-to.html)
