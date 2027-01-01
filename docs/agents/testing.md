# Tests

| Level | Where | What it proves |
| --- | --- | --- |
| Rule | `grading`, `progress`, `escape`, `markdown`, `config-csp`, `storage`, `storage-migration` | pure functions, with the case that passes and what is refused; data saved by the first version still opens |
| Python | `python`, `harness` | real Pyodide error messages and the lines of `src/py/harness.py` |
| Content | `content`, `content-refusals`, `validate` | each format read and each format error pointed out |
| Page | `lab`, `pages`, `consent`, `py-worker` | screens in jsdom, with a fake Worker and canvas |
| Generated site | `site`, `templates`, `version` | build and check from the command line, on a small site, and the address of the files |
| Real content | `npm run validate` | every published solution and example, in Pyodide |
| End to end | `npm run e2e` | real Chrome: Python, infinite loop, progress, old saved data, hostile import, consent |

```bash
npm test                                  # everything
node --test test/grading.test.mjs         # one file
npm run validate -- if-else               # only the content whose path contains the snippet
npm run coverage                          # report in the terminal
```

## Conventions

- `test()` directly, without `describe`. The name tells the rule and the case.
- `buildSite(name, { content, config })`, from `test/support/mini-site.mjs`, builds a small site in `test/.tmp/`. The changes in
  `content` are there to prove that the mistake is refused.
- `test/support/browser.mjs` opens the page in jsdom. `FakeWorker` answers in place of Python; `FakeCanvas`, in place of the certificate canvas.
- Each opened page imports new copies of the modules of `src/js` (the hook adds `?tab=N`).
- Texts that the visitor reads are asserted in Portuguese, as they appear on the page.
- In the e2e, the steps of the first scenario depend on the previous ones: the progress made in the lesson is exported and erased later.

## Coverage

Minimum of 99% in lines, functions, statements and branches (`.c8rc.json`), counting files that no test loads. Left out
are the e2e, the local server and the screen capture, which depend on Chrome. The Python harness is measured by its own test.

Coverage shows what ran, not what was checked. When changing a rule, break it on purpose and watch a test fail.
