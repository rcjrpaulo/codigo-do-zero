# Content

The complete format is in `README.md` (section "Formato do conteúdo", in Portuguese): read all of it before writing a lesson. `npm run validate` runs
everything in Pyodide, and the build stops if there is a format error. The markers (`:::exercise`, `level: easy`…) are in English; what the
student reads, Python code included, is in Portuguese.

## Rules that the validator enforces

- The reference solution passes every test case, and the starter code does **not** (otherwise the test checks nothing).
- A `python` example runs without errors; a `python error=NameError` example raises exactly that error.
- Each exercise has at least two hints, a solution with an explanation and a test case that checks something.

## Care that it does not take for you

- **Do not change a published exercise id or file name**: the saved progress and the URL depend on them.
- Changing the statement or the test cases of an exercise already solved does not take the "Resolvido" (solved) badge from anyone.
- Only use what has already been taught up to that lesson. The order is in `content/courses/python/course.json`.
- Random numbers and sets (`set`) give a different output on each build. Use them only when they are the subject.
- The sum of the `minutes` of the lessons appears on the certificate: an honest estimate.

## Texts

- Beginners, on a phone: short sentences, one idea per paragraph, "você", examples from everyday life in Brazil.
- No promise of a job, salary or deadline. The certificate is from a free course with no link to the MEC (the Brazilian Ministry of Education), and the pages say so.
- The texts of the fixed pages are in `scripts/pages/`. Title and description are not repeated (the build stops).
- Changed what the site saves or loads: update the privacy policy in `scripts/pages/legal.mjs`.
