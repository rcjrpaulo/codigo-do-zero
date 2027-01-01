// Entry point of every page. Loads each part only where it is used.
// This site does not register a service worker.
const root = document.documentElement;
root.classList.add('js');

const has = selector => document.querySelector(selector) !== null;
const failed = e => console.error(e);

if (has('[data-lab]')) import('./lab.js').then(m => m.init()).catch(failed);
if (has('[data-quiz]')) import('./quiz.js').then(m => m.init()).catch(failed);
if (has('article[data-lesson], [data-map-page], [data-continue-href], [data-extra], [data-extra-state]'))
  import('./progress-ui.js').then(m => m.init()).catch(failed);
if (has('[data-progress-page], [data-erase-data]'))
  import('./my-data.js')
    .then(m => {
      m.initErase();
      m.initProgress();
    })
    .catch(failed);
if (has('[data-certificate-page]')) import('./certificate.js').then(m => m.init()).catch(failed);
if (root.dataset.ads || root.dataset.ga) import('./consent.js').then(m => m.init()).catch(failed);

// Copy button (Pix key; Pix is the Brazilian instant payment system).
for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    const target = document.querySelector(button.dataset.copy);
    const notice = button.parentElement.querySelector('.copied');
    if (!target) return;
    try {
      await navigator.clipboard.writeText(target.textContent);
      if (notice) notice.textContent = 'Copiado.';
    } catch {
      if (notice) notice.textContent = 'Selecione e copie a chave manualmente.';
    }
  });
}

// Scrollable tables and blocks only need keyboard focus when they actually scroll.
for (const block of document.querySelectorAll('.scrollable-table')) {
  if (block.scrollWidth <= block.clientWidth) block.removeAttribute('tabindex');
}
