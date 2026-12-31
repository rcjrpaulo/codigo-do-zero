// Ponto de entrada de todas as páginas. Carrega cada parte só onde ela é usada.
// Este site não registra service worker.
const raiz = document.documentElement;
raiz.classList.add('js');

const tem = seletor => document.querySelector(seletor) !== null;
const falhou = e => console.error(e);

if (tem('[data-lab]')) import('./laboratorio.js').then(m => m.iniciar()).catch(falhou);
if (tem('[data-quiz]')) import('./quiz.js').then(m => m.iniciar()).catch(falhou);
if (tem('article[data-aula], [data-pagina-mapa], [data-continuar-href], [data-extra], [data-extra-estado]'))
  import('./trilha.js').then(m => m.iniciar()).catch(falhou);
if (tem('[data-pagina-progresso], [data-apagar-dados]'))
  import('./dados.js')
    .then(m => {
      m.iniciarApagar();
      m.iniciarProgresso();
    })
    .catch(falhou);
if (tem('[data-pagina-certificado]')) import('./certificado.js').then(m => m.iniciar()).catch(falhou);
if (raiz.dataset.ads || raiz.dataset.ga) import('./consentimento.js').then(m => m.iniciar()).catch(falhou);

// Botão "Copiar" (chave Pix).
for (const botao of document.querySelectorAll('[data-copiar]')) {
  botao.addEventListener('click', async () => {
    const alvo = document.querySelector(botao.dataset.copiar);
    const aviso = botao.parentElement.querySelector('.copiado');
    if (!alvo) return;
    try {
      await navigator.clipboard.writeText(alvo.textContent);
      if (aviso) aviso.textContent = 'Copiado.';
    } catch {
      if (aviso) aviso.textContent = 'Selecione e copie a chave manualmente.';
    }
  });
}

// Tabelas e blocos roláveis só precisam de foco por teclado quando realmente rolam.
for (const bloco of document.querySelectorAll('.tabela-rolavel')) {
  if (bloco.scrollWidth <= bloco.clientWidth) bloco.removeAttribute('tabindex');
}
