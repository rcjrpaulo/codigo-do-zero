// Code blocks: highlighting, runnable example and the real output generated in the build.
import { esc } from '../../../src/js/core/escape.js';
import { highlightPython } from '../../../src/js/core/highlight.js';
import { explainError } from '../../../src/js/core/python-errors.js';
import { parsePythonInfo } from '../content/examples.mjs';
import { inline, blocksToMarkdown } from '../markdown.mjs';

export const exampleKey = (code, inputs) => `${code}\u0000${(inputs || []).join('\n')}`;

const EVENT_CLASSES = { input: 'typed', stderr: 'output-stderr' };

function eventHtml([type, text]) {
  const className = EVENT_CLASSES[type];
  return className ? `<span class="${className}">${esc(text)}</span>` : esc(text);
}

export function createCode(site, url) {
  const base = site.config.basePath;

  function errorHtml(error) {
    const e = explainError(error);
    const line = e.line ? ` <span class="error-line">linha ${e.line}</span>` : '';
    const hints = e.hints.length ? `<ul>${e.hints.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : '';
    const page =
      e.page && site.publishedErrors.has(e.page)
        ? `<p><a href="${esc(url(`/erros-do-python/${e.page}/`))}">Entenda o ${esc(e.type)}</a></p>`
        : '';
    return `<pre class="output output-error">${esc(error.text)}</pre><div class="error-explained"><p class="error-title">${esc(e.title)}${line}</p><p>${esc(e.explanation)}</p>${hints}${page}</div>`;
  }

  function staticOutput(r) {
    if (!r) return '';
    const body = (r.events || []).map(eventHtml).join('');
    const html =
      (body ? `<pre class="output">${body}</pre>` : '') + (r.error ? errorHtml(r.error) : '') ||
      '<p class="output-empty">(este programa não mostra nada na tela)</p>';
    return `<div class="lab-output" data-static><p class="output-label">Saída</p>${html}</div>`;
  }

  function codeHtml(info, text) {
    const opts = parsePythonInfo(info);
    if (!opts) {
      if (info.trim() === 'output')
        return `<figure class="output-frame"><figcaption>Saída esperada</figcaption><pre class="output">${esc(text)}</pre></figure>\n`;
      return `<pre class="code plain-code"><code>${esc(text)}</code></pre>\n`;
    }
    const pre = `<pre class="code" tabindex="0"><code class="py">${highlightPython(text)}</code></pre>`;
    if (opts.static) return `${pre}\n`;
    site.usedPython = true;
    const r = site.outputs.get(exampleKey(text, opts.inputs));
    const attrs = [
      'class="lab"',
      'data-lab="example"',
      opts.inputs.length ? `data-inputs="${esc(opts.inputs.join('\n'))}"` : '',
    ]
      .filter(Boolean)
      .join(' ');
    return `<div ${attrs}>${pre}${staticOutput(r)}</div>\n`;
  }

  function md(blocks, extra = {}) {
    return blocksToMarkdown(blocks, { base, code: codeHtml, ...extra });
  }
  const mdInline = text => inline(text, { base });

  return { staticOutput, codeHtml, md, mdInline };
}
