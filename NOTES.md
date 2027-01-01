# Project notes

Decisions made, sources consulted and what is still pending or uncertain. Last review: 2026-12-31.

## Decisions

- **Content format**: one Markdown file per lesson, with front matter and `:::` directives (complete specification
  in the README). The Markdown interpreter is our own and small: it escapes everything, does not accept HTML from the author (only `<kbd>`)
  and refuses links that are not internal, `https://`, `http://` or `mailto:`.
- **Skeleton lessons do not become a page.** A lesson with `status: skeleton` appears on the map as "em breve" (coming soon; today all 45 lessons are complete). The
  certificate is unlocked when every exercise of the **published** lessons is solved, and its hours
  are the sum of the `minutes` of those lessons, rounded down to whole hours. When new lessons come in, whoever
  already had the certificate keeps the image they downloaded; to generate another one, they have to do the new lessons.
- **Example output is generated in the build.** The build runs each example in Pyodide and writes the real output into the HTML.
  This way the page shows code and result even without JavaScript, and nobody types output by hand.
- **Grading**: the text inside `input("...")` does not enter the compared output; spaces at the end of a line and empty
  lines at the end are ignored; everything else counts. Function tests compare value and type.
- **Stop and time limit**: Python runs in a Web Worker. To interrupt it, the Worker is terminated
  (`worker.terminate()`) and created again on the next run. We do not use `SharedArrayBuffer` because GitHub Pages does not
  send the COOP/COEP headers it requires. Limits: 15 s per run, 8 s per test case, 60 thousand characters of
  output, 20 thousand characters of code.
- **Pyodide 314.0.8 (Python 3.14)**, exact version in `package.json`, copied by the build to
  `dist/assets/pyodide-314.0.8/` (5 files, about 6.3 MB with gzip, 13.5 MB without). It is only downloaded when the student
  taps Run or Verify. MPL-2.0 license, with the notice copied along.
- **No service worker.** Caching Python is left to the browser's HTTP cache. On `rcjrpaulo.github.io`
  a service worker could interfere with the other sites of the same origin.
- **Fonts**: system fonts only. No font file is downloaded.
- **Authorship**: the content is signed by "Equipe Código do Zero" (the Código do Zero team). The about page says that the material was prepared
  with the support of artificial intelligence and tested automatically.
- **e2e outside CI**: `npm run e2e` needs a Chrome and has not been tested in the GitHub Actions environment. The
  workflow runs lint, `validate`, tests with coverage, `build` and `check`; the e2e runs on the machine of whoever maintains the site.
- **Names in English since 2026-12-31**: code, saved keys and content markers used to be in Portuguese. What people had saved is moved
  to the new keys on the next visit (`src/js/storage-migration.js`), and old exported files can still be imported.

## Security

- **There is no backend, database, login or form sent to a server.** It is a security decision: there is
  nothing to break into on the server side, and no student data kept outside their device. No port or
  service is opened by this project.
- **CSP on every page**, through `<meta http-equiv>`: `default-src 'self'`, `script-src 'self'`,
  `style-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-src 'none'`. There is no
  inline script or style (the exercise data goes in `<script type="application/json">`, which does not execute).
- **Why `'wasm-unsafe-eval'`**: Pyodide is the Python interpreter compiled to WebAssembly, and the browser
  only compiles WebAssembly when the CSP has that word in `script-src`. It allows **only** the compilation of
  WebAssembly. JavaScript `eval()` and `new Function()` stay blocked, because we do not use `'unsafe-eval'`.
  The word only enters the pages that have a code editor; the others keep `script-src 'self'`.
- **Google domains in the CSP** only appear when `adsenseClient` or `ga4Id` are filled in. With AdSense
  on, `style-src` gets `'unsafe-inline'` (AdSense injects inline styles) and `img-src` accepts `https:`.
- **What GitHub Pages does not let us configure**: HTTP headers. So these have no effect there: `frame-ancestors`
  (it does not work in `<meta>`), `X-Frame-Options`, `X-Content-Type-Options`, `Permissions-Policy`, our own `HSTS`
  (GitHub already forces HTTPS on `github.io`) or `Referrer-Policy` by header (we use `<meta name="referrer">`).
  The build generates `dist/_headers` with all of this, ready for Cloudflare Pages or Netlify. Practical consequence on
  GitHub Pages: the site can be placed inside an `<iframe>` by another site (clickjacking); since there is no login
  or sensitive action, the risk is low.
- **Student code**: runs only in their browser, inside the Worker, which cannot see the page, `localStorage`
  or cookies. After Python loads, the Worker erases the network and storage functions from its own scope
  (`fetch`, `XMLHttpRequest`, `WebSocket`, `indexedDB`, `caches`, `Worker` and others). **This is one more
  barrier, not a vault**: the CSP of a Worker can only come by HTTP header, and on GitHub Pages
  it has no CSP. Someone who convinces a student to paste malicious code could still make their browser
  request an external address. That code does not reach progress, name or cookies. With hosting that respects
  `_headers`, the CSP applies inside the Worker and this gap closes. The interpreter warns people not to paste
  code they do not understand.
- **Program output and error messages** enter the page only through `textContent`. `npm run check` fails if
  any script of the site uses `innerHTML`, `eval`, `document.write`, `alert`/`prompt` or the global clearing of
  `localStorage`.
- **Everything that comes from `localStorage`, from an imported file or from the course map is validated** before use: ids
  by regular expression, real dates, limits of size and quantity, objects always rebuilt (never
  reused), `__proto__`/`constructor`/`prototype` refused. No URL parameter is read.
- **Dependency chain**: 1 production dependency (`pyodide`) plus the development ones (tests, lint and hooks),
  exact versions, `package-lock.json` in the repository, `npm ci` and `npm audit --audit-level=high` in CI,
  weekly Dependabot for npm and GitHub Actions. No third-party script at runtime.
- **GitHub Actions**: no permissions by default and `contents: read` only where needed; `pages: write` and `id-token: write` only in the
  publishing job; no `pull_request_target`, no secrets, no outside text interpolated in `run:`. The official actions
  are pinned by commit hash, with the version in a comment, and Dependabot keeps them up to date.
- **`/.well-known/security.txt`** is generated when `contactEmail` is filled in.

## Shared origin on github.io

On `rcjrpaulo.github.io/<repository>`, all the sites of the same owner are in the **same origin**. For the browser,
`localStorage` and IndexedDB are a single space, shared among them. What was done:

- every key of this site starts with `cdz:` (`cdz:progress`, `cdz:name`, `cdz:consent`,
  `cdz:draft:<id>`);
- "Apagar meus dados deste aparelho" (erase my data from this device) removes only the keys with that prefix, never the whole storage;
- any value read is treated as untrusted (another site of the same origin may have written there) and goes
  through validation before being used;
- the site does not register a service worker and does not use IndexedDB, `sessionStorage` or cookies of its own;
- with analytics on, the Analytics cookie uses the prefix `cdz` and the path `/codigo-do-zero`.

The tests (`test/storage.test.mjs` and the e2e) prove the first three items. The privacy policy
explains this in section 9. **The real solution is a custom domain**: then the site has an origin of its own.

## LGPD (Brazilian data protection law)

- With the default configuration the site neither collects nor sends personal data, loads nothing from third parties and creates no
  cookies. The e2e intercepts every request and fails if any leaves the origin.
- AdSense and GA4 only load after explicit consent, with separate options (ads / analytics), a refuse
  button as prominent as the accept one, no pre-checked box, a fixed "Preferências de privacidade" (privacy preferences) link
  in the footer and Consent Mode v2 with everything denied by default. The choice stays only in the browser.
- Ads are always requested as **non-personalized** (`nonPersonalizedAds: true`), because the audience
  includes teenagers (art. 14). The policy says so.
- The privacy policy identifies the controller by `contactEmail`. **While this field is empty the
  build gives a prominent warning** and the policy says that the contact channel has not been published yet.
- The name typed for the certificate stays only on the device (`cdz:name`) and in the generated image. The share link
  points to the course page, with no data in the URL.

## Sources consulted

- Current stable Python version (3.15.3, of 2026-12-08) and supported series:
  https://www.python.org/downloads/ (consulted on 2026-12-31).
- Installation on Windows, the Python install manager and the end of the old installer from 3.16 on:
  https://docs.python.org/3/using/windows.html (consulted on 2026-12-31).
- Installation on macOS, Linux, Android and iOS: https://docs.python.org/3/using/index.html and child pages, and
  what Python is and what it is used for: https://www.python.org/about/ and
  https://docs.python.org/3/faq/general.html. These addresses are cited in the guides, written on 2026-12-30;
  in the review of 2026-12-31 only the two pages above were reopened and checked.
- Error messages: checked by running each example in Pyodide 314.0.8 itself (Python 3.14). The exact text of the
  messages changes between Python versions.
- LGPD (Law 13.709/2018), articles 7 (I and IX), 8 (§ 5), 14 and 18: compiled text at
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm (consulted on 2026-12-31). The
  privacy policy was written from that text, without legal advice.

## Pending or uncertain

- **All 45 lessons are written** (2026-12-31): 218 exercises and 729 test cases running in the validator. The lessons of
  modules 5 to 13 were written by AI and checked only by the automated tests; none was read by a person
  from beginning to end. They deserve a human read, above all the final projects.
- **Run button in exercises with a file**: Run leaves in the program folder the files of the first test case
  that brings any (`filesToRun` in `src/js/core/grading.js`) and shows the name above the buttons. The random
  seed is not fixed on Run, on purpose: real randomness on each run.
- **Examples with random numbers or sets** have a different output on each build; the HTML of those parts is not identical
  between builds.
- **Empty `contactEmail`**: fill it in before publishing with ads or analytics.
- **Time estimates**: the `minutes` of each lesson and the ranges of the guide "Quanto tempo leva" (how long it takes) are our
  estimates, not the result of research. The guide says so.
- **Real AdSense has not been tested.** The test uses a fake ID and blocks the requests to Google; it proves
  that nothing loads before consent, but not that the ads show up under this CSP. When turning AdSense on, open the
  browser console and adjust `scripts/lib/csp.mjs` if any Google domain is blocked.
- **Size of Python on GitHub Pages**: the 6.3 MB or so hold if the server compresses `.wasm` and `.zip`. Without
  compression it is about 13.5 MB on the first run. It has not been measured on the real GitHub Pages.
- **Browsers**: tested only in desktop Chrome (headless) at phone and computer sizes.
  iPhone Safari and Firefox have not been tested. Module workers require Safari 15 or newer.
- **Legal text** (privacy policy and terms): written in plain language from the law, without
  review by a lawyer.
