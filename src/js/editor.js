// Editor de código simples: <textarea> com numeração de linhas, Tab para recuar e Enter que mantém o recuo.
// Pensado para celular: sem dependências, sem quebra automática de linha, fonte de 16px (não dá zoom no iOS).
const RECUO = '    ';
const MAX_LINHAS_VISIVEIS = 24;

function el(tag, classe) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  return e;
}

/**
 * @param {{codigo?: string, rotulo?: string, minLinhas?: number, aoMudar?: (codigo:string)=>void}} op
 */
export function criarEditor(op = {}) {
  const raiz = el('div', 'editor');
  const numeros = el('div', 'editor-linhas');
  numeros.setAttribute('aria-hidden', 'true');
  const marca = el('div', 'editor-marca');
  marca.hidden = true;
  const area = el('textarea', 'editor-texto');
  area.spellcheck = false;
  area.setAttribute('autocapitalize', 'off');
  area.setAttribute('autocomplete', 'off');
  area.setAttribute('autocorrect', 'off');
  area.setAttribute('wrap', 'off');
  area.setAttribute('aria-label', op.rotulo || 'Editor de código Python');
  area.maxLength = 20000;
  const ajuda = el('p', 'editor-ajuda');
  ajuda.id = `ajuda-editor-${Math.random().toString(36).slice(2, 8)}`;
  ajuda.textContent = 'Tab recua o código. Para sair do editor pelo teclado: Esc e depois Tab.';
  area.setAttribute('aria-describedby', ajuda.id);
  const corpo = el('div', 'editor-corpo');
  corpo.append(numeros, marca, area);
  raiz.append(corpo, ajuda);

  const minLinhas = op.minLinhas || 3;
  let sairComTab = false;

  function atualizar() {
    const linhas = area.value.split('\n').length;
    let texto = '';
    for (let i = 1; i <= linhas; i += 1) texto += `${i}\n`;
    numeros.textContent = texto;
    area.rows = Math.max(minLinhas, Math.min(linhas, MAX_LINHAS_VISIVEIS));
    numeros.scrollTop = area.scrollTop;
  }

  function inserir(texto) {
    area.focus();
    // execCommand mantém o desfazer (Ctrl+Z) do navegador; setRangeText é o plano B.
    let ok = false;
    try {
      // Texto vazio = só apagar a seleção ("insertText" com texto vazio apaga caracteres a mais no Chrome).
      if (texto === '') ok = area.selectionStart === area.selectionEnd || document.execCommand('delete');
      else ok = document.execCommand('insertText', false, texto);
    } catch {
      ok = false;
    }
    if (!ok) {
      area.setRangeText(texto, area.selectionStart, area.selectionEnd, 'end');
      area.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  function linhasSelecionadas() {
    const v = area.value;
    const inicio = v.lastIndexOf('\n', area.selectionStart - 1) + 1;
    let fim = v.indexOf('\n', Math.max(area.selectionEnd - 1, area.selectionStart));
    if (fim === -1) fim = v.length;
    return { inicio, fim, texto: v.slice(inicio, fim) };
  }

  function recuarBloco(tirar) {
    const { inicio, fim, texto } = linhasSelecionadas();
    const novo = texto
      .split('\n')
      .map(l => (tirar ? l.replace(/^( {1,4}|\t)/, '') : RECUO + l))
      .join('\n');
    area.setSelectionRange(inicio, fim);
    inserir(novo);
    area.setSelectionRange(inicio, inicio + novo.length);
  }

  area.addEventListener('keydown', ev => {
    if (ev.isComposing) return;
    if (ev.key === 'Escape') {
      sairComTab = true;
      return;
    }
    if (ev.key === 'Tab' && !ev.ctrlKey && !ev.altKey && !ev.metaKey) {
      if (sairComTab) {
        sairComTab = false;
        return;
      } // deixa o foco sair do editor
      ev.preventDefault();
      if (ev.shiftKey) recuarBloco(true);
      else if (
        area.selectionStart !== area.selectionEnd &&
        area.value.slice(area.selectionStart, area.selectionEnd).includes('\n')
      )
        recuarBloco(false);
      else {
        const coluna = area.selectionStart - (area.value.lastIndexOf('\n', area.selectionStart - 1) + 1);
        inserir(' '.repeat(4 - (coluna % 4)));
      }
      return;
    }
    sairComTab = false;
    if (ev.key === 'Enter' && !ev.shiftKey && !ev.ctrlKey && !ev.metaKey) {
      const antes = area.value.slice(0, area.selectionStart);
      const linha = antes.slice(antes.lastIndexOf('\n') + 1);
      let recuo = /^[ \t]*/.exec(linha)[0];
      if (/:\s*(#.*)?$/.test(linha)) recuo += RECUO;
      ev.preventDefault();
      inserir(`\n${recuo}`);
      return;
    }
    if (ev.key === 'Backspace' && area.selectionStart === area.selectionEnd) {
      const antes = area.value.slice(0, area.selectionStart);
      const linha = antes.slice(antes.lastIndexOf('\n') + 1);
      if (linha.length > 0 && /^ +$/.test(linha)) {
        const apagar = linha.length % 4 || 4;
        if (apagar > 1) {
          ev.preventDefault();
          area.setSelectionRange(area.selectionStart - apagar, area.selectionStart);
          inserir('');
        }
      }
    }
  });
  area.addEventListener('input', () => {
    marca.hidden = true;
    atualizar();
    if (op.aoMudar) op.aoMudar(area.value);
  });
  area.addEventListener('scroll', () => {
    numeros.scrollTop = area.scrollTop;
    marca.hidden = true;
  });

  area.value = op.codigo || '';
  atualizar();

  return {
    el: raiz,
    area,
    get valor() {
      return area.value;
    },
    set valor(v) {
      area.value = String(v ?? '');
      marca.hidden = true;
      atualizar();
    },
    focar() {
      area.focus();
    },
    /** Destaca a linha do erro (1 = primeira). */
    marcarLinha(n) {
      if (!Number.isInteger(n) || n < 1) {
        marca.hidden = true;
        return;
      }
      const estilo = window.getComputedStyle(area);
      const altura = parseFloat(estilo.lineHeight) || 24;
      const topo = parseFloat(estilo.paddingTop) || 0;
      const y = topo + (n - 1) * altura - area.scrollTop;
      if (y < 0 || y > area.clientHeight - altura / 2) {
        marca.hidden = true;
        return;
      }
      marca.style.top = `${y}px`;
      marca.style.height = `${altura}px`;
      marca.hidden = false;
    },
  };
}
