// Editor de código simples: <textarea> com numeração de linhas, Tab para recuar e Enter que mantém o recuo.
// Pensado para celular: sem dependências, sem quebra automática de linha, fonte de 16px (não dá zoom no iOS).
import { el } from './dom.js';

const RECUO = '    ';
const MAX_LINHAS_VISIVEIS = 24;

function criarElementos(rotulo) {
  const raiz = el('div', 'editor');
  const numeros = el('div', 'editor-linhas');
  numeros.setAttribute('aria-hidden', 'true');
  const marca = el('div', 'editor-marca');
  marca.hidden = true;
  const area = el('textarea', 'editor-texto');
  area.spellcheck = false;
  const atributos = {
    autocapitalize: 'off',
    autocomplete: 'off',
    autocorrect: 'off',
    wrap: 'off',
    'aria-label': rotulo || 'Editor de código Python',
  };
  for (const [nome, valor] of Object.entries(atributos)) area.setAttribute(nome, valor);
  area.maxLength = 20000;
  const ajuda = el('p', 'editor-ajuda', 'Tab recua o código. Para sair do editor pelo teclado: Esc e depois Tab.');
  ajuda.id = `ajuda-editor-${Math.random().toString(36).slice(2, 8)}`;
  area.setAttribute('aria-describedby', ajuda.id);
  const corpo = el('div', 'editor-corpo');
  corpo.append(numeros, marca, area);
  raiz.append(corpo, ajuda);
  return { raiz, numeros, marca, area };
}

/** Posição da linha `n` (1 = primeira) na área visível, ou null quando ela não aparece. */
function posicaoDaLinha(area, n) {
  if (!Number.isInteger(n) || n < 1) return null;
  const estilo = window.getComputedStyle(area);
  const altura = parseFloat(estilo.lineHeight) || 24;
  const y = (parseFloat(estilo.paddingTop) || 0) + (n - 1) * altura - area.scrollTop;
  return y < 0 || y > area.clientHeight - altura / 2 ? null : { y, altura };
}

// ---------- teclado ----------

const inicioDaLinha = area => area.value.slice(0, area.selectionStart).lastIndexOf('\n') + 1;
const linhaAteOCursor = area => area.value.slice(inicioDaLinha(area), area.selectionStart);
const semSelecao = area => area.selectionStart === area.selectionEnd;

/** Troca a seleção por `texto` pelo comando do navegador, que mantém o desfazer (Ctrl+Z). */
function inserirComDesfazer(area, texto) {
  try {
    if (texto !== '') return document.execCommand('insertText', false, texto);
    // Texto vazio = só apagar a seleção ("insertText" com texto vazio apaga caracteres a mais no Chrome).
    return semSelecao(area) || document.execCommand('delete');
  } catch {
    return false;
  }
}

function inserir(area, texto) {
  area.focus();
  if (inserirComDesfazer(area, texto)) return;
  // Plano B, sem desfazer: o evento avisa o editor, como o comando do navegador faria.
  area.setRangeText(texto, area.selectionStart, area.selectionEnd, 'end');
  area.dispatchEvent(new Event('input', { bubbles: true }));
}

/** Recua (ou tira o recuo de) todas as linhas tocadas pela seleção. */
function recuarBloco(area, tirar) {
  const v = area.value;
  const inicio = inicioDaLinha(area);
  const quebra = v.indexOf('\n', Math.max(area.selectionEnd - 1, area.selectionStart));
  const fim = quebra === -1 ? v.length : quebra;
  const novo = v
    .slice(inicio, fim)
    .split('\n')
    .map(l => (tirar ? l.replace(/^( {1,4}|\t)/, '') : RECUO + l))
    .join('\n');
  area.setSelectionRange(inicio, fim);
  inserir(area, novo);
  area.setSelectionRange(inicio, inicio + novo.length);
}

function tab(area, ev) {
  ev.preventDefault();
  const variasLinhas = area.value.slice(area.selectionStart, area.selectionEnd).includes('\n');
  if (ev.shiftKey || variasLinhas) recuarBloco(area, ev.shiftKey);
  else inserir(area, ' '.repeat(4 - (linhaAteOCursor(area).length % 4)));
}

/** Nova linha com o mesmo recuo da anterior, e um nível a mais depois de ":". */
function enter(area, ev) {
  if (ev.shiftKey || ev.ctrlKey || ev.metaKey) return;
  const linha = linhaAteOCursor(area);
  const recuo = /^[ \t]*/.exec(linha)[0] + (/:\s*(#.*)?$/.test(linha) ? RECUO : '');
  ev.preventDefault();
  inserir(area, `\n${recuo}`);
}

/** No meio do recuo, apaga até a parada anterior de quatro espaços. */
function backspace(area, ev) {
  if (!semSelecao(area)) return;
  const linha = linhaAteOCursor(area);
  if (!/^ +$/.test(linha)) return;
  const apagar = linha.length % 4 || 4;
  if (apagar === 1) return;
  ev.preventDefault();
  area.setSelectionRange(area.selectionStart - apagar, area.selectionStart);
  inserir(area, '');
}

/** Esc seguido de Tab deixa o foco sair do editor: sem isso, quem usa só o teclado ficaria preso nele. */
function ligarTeclado(area) {
  let sairComTab = false;
  area.addEventListener('keydown', ev => {
    if (ev.isComposing) return;
    const escapou = sairComTab;
    sairComTab = ev.key === 'Escape';
    if (ev.key === 'Tab' && !ev.ctrlKey && !ev.altKey && !ev.metaKey) {
      if (!escapou) tab(area, ev);
    } else if (ev.key === 'Enter') enter(area, ev);
    else if (ev.key === 'Backspace') backspace(area, ev);
  });
}

// ---------- editor ----------

/**
 * @param {{codigo?: string, rotulo?: string, minLinhas?: number, aoMudar?: (codigo:string)=>void}} op
 */
export function criarEditor(op = {}) {
  const { raiz, numeros, marca, area } = criarElementos(op.rotulo);
  const minLinhas = op.minLinhas || 3;

  function atualizar() {
    const linhas = area.value.split('\n').length;
    numeros.textContent = Array.from({ length: linhas }, (_, i) => `${i + 1}\n`).join('');
    area.rows = Math.max(minLinhas, Math.min(linhas, MAX_LINHAS_VISIVEIS));
    numeros.scrollTop = area.scrollTop;
  }

  ligarTeclado(area);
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
      const posicao = posicaoDaLinha(area, n);
      marca.hidden = !posicao;
      if (!posicao) return;
      marca.style.top = `${posicao.y}px`;
      marca.style.height = `${posicao.altura}px`;
    },
  };
}
