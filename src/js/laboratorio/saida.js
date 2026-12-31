// O que a bancada mostra: a saída "ao vivo", a explicação dos erros e o resultado da correção.
import { el } from '../dom.js';
import { avaliarTeste } from '../nucleo/correcao.js';
import { explicarErro } from '../nucleo/erros-python.js';

const dados = document.documentElement.dataset;
const PAGINAS_ERRO = new Set((dados.paginasErro || '').split(' ').filter(Boolean));
const LIMITE_TELA = 60000;

function linkDaPagina(e) {
  const p = el('p');
  const a = el('a', '', `Entenda o ${e.tipo}`);
  a.href = `${dados.base || ''}/erros-do-python/${e.pagina}/`;
  p.append(a);
  return p;
}

/** O erro como o Python mostrou, seguido da explicação em português. Devolve também a linha do erro. */
function blocoDoErro(erro, textoCru) {
  const cru = el('pre', 'saida saida-erro', textoCru);
  cru.tabIndex = 0;
  const e = explicarErro(erro);
  const caixa = el('div', 'erro-explicado');
  const titulo = el('p', 'erro-titulo', e.titulo);
  if (e.linha) titulo.append(' ', el('span', 'erro-linha', `linha ${e.linha}`));
  caixa.append(titulo, el('p', '', e.explicacao));
  if (e.dicas.length) {
    const ul = el('ul');
    ul.append(...e.dicas.map(d => el('li', '', d)));
    caixa.append(ul);
  }
  if (e.pagina && PAGINAS_ERRO.has(e.pagina)) caixa.append(linkDaPagina(e));
  return { partes: [cru, caixa], linha: e.linha };
}

export function criarPainel() {
  const raiz = el('div', 'lab-saida');
  raiz.setAttribute('aria-live', 'polite');
  raiz.append(el('p', 'rotulo-saida', 'Saída'));
  const pre = el('pre', 'saida');
  pre.tabIndex = 0;
  const extra = el('div', 'lab-saida-extra');
  raiz.append(pre, extra);
  let total = 0;
  let cortou = false;
  return {
    el: raiz,
    limpar() {
      pre.textContent = '';
      extra.textContent = '';
      total = 0;
      cortou = false;
      pre.hidden = false;
    },
    evento(tipo, texto) {
      if (cortou) return;
      total += texto.length;
      if (total > LIMITE_TELA) {
        cortou = true;
        return;
      }
      if (tipo === 'saida' || tipo === 'pergunta') {
        const ultimo = pre.lastChild;
        if (ultimo && ultimo.nodeType === Node.TEXT_NODE) ultimo.appendData(texto);
        else pre.append(document.createTextNode(texto));
      } else {
        pre.append(el('span', tipo === 'entrada' ? 'digitado' : 'aviso-saida', texto));
      }
      pre.scrollTop = pre.scrollHeight;
    },
    aviso(texto, classe = 'saida-aviso') {
      extra.append(el('p', classe, texto));
    },
    erro(erro) {
      const { partes, linha } = blocoDoErro(erro, erro.texto || `${erro.tipo}: ${erro.mensagem}`);
      extra.append(...partes);
      return linha;
    },
    vazio() {
      if (!pre.textContent) {
        pre.hidden = true;
        extra.prepend(el('p', 'saida-vazia', '(este programa não mostrou nada na tela)'));
      }
    },
  };
}

// ---------- correção ----------

const SITUACOES = { ok: 'Passou', 'nao-rodou': 'Não rodou' };

function julgar(teste, r) {
  if (r?.naoRodou) return { passou: false, motivo: 'nao-rodou', mensagem: '' };
  if (r?.interrompido) return { passou: false, motivo: 'tempo', mensagem: 'Você interrompeu a correção.' };
  return avaliarTeste(teste, r);
}

function comparacao(teste, v) {
  const dl = el('dl');
  const par = (termo, texto) => {
    const pre = el('pre', 'saida', texto);
    pre.tabIndex = 0;
    const dd = el('dd');
    dd.append(pre);
    dl.append(el('dt', '', termo), dd);
  };
  if (teste.entrada && teste.entrada.length) par('Entradas usadas', teste.entrada.join('\n'));
  if (v.esperado !== undefined) par('Esperado', v.esperado || '(nada)');
  if (v.obtido !== undefined) par('Seu programa mostrou', v.obtido || '(nada)');
  return dl;
}

function detalhes(teste, v, { aberto, marcarLinha }) {
  const det = el('details', 'teste-detalhe');
  det.open = aberto;
  det.append(el('summary', '', 'Ver detalhes'), comparacao(teste, v));
  if (v.erro) {
    const { partes, linha } = blocoDoErro(v.erro, v.erro.texto || '');
    det.append(...partes);
    if (aberto && linha && v.erro.fase === 'programa') marcarLinha(linha);
  }
  return det;
}

function itemDeTeste(teste, v, op) {
  const li = el('li', v.passou ? 'teste-ok' : 'teste-falhou');
  const cabecalho = el('p', 'teste-cabecalho');
  cabecalho.append(
    el('span', 'teste-marca', SITUACOES[v.motivo] || 'Não passou'),
    ' ',
    el('span', 'teste-nome', teste.nome)
  );
  li.append(cabecalho);
  if (!v.passou && v.motivo !== 'nao-rodou') li.append(el('p', 'teste-mensagem', v.mensagem), detalhes(teste, v, op));
  return li;
}

function textoDoResumo(passou, total) {
  if (passou < total)
    return `Ainda não. Seu código passou em ${passou} de ${total} ${total === 1 ? 'teste' : 'testes'}.`;
  return total === 1 ? 'Muito bem! Seu código passou no teste.' : `Muito bem! Seu código passou nos ${total} testes.`;
}

/**
 * Põe o resultado em `caixa`. Só o primeiro teste que falhou vem aberto, com a linha do erro marcada no editor.
 * @returns {{tudo: boolean, resumo: HTMLElement}}
 */
export function mostrarCorrecao(caixa, testes, resultados, marcarLinha) {
  const vereditos = testes.map((t, i) => julgar(t, resultados[i]));
  const passou = vereditos.filter(v => v.passou).length;
  const tudo = passou === testes.length;
  const primeiraFalha = vereditos.findIndex(v => !v.passou && v.motivo !== 'nao-rodou');
  const resumo = el('p', `resumo-testes ${tudo ? 'resumo-ok' : 'resumo-falhou'}`, textoDoResumo(passou, testes.length));
  const lista = el('ol', 'lista-testes');
  lista.append(...testes.map((t, i) => itemDeTeste(t, vereditos[i], { aberto: i === primeiraFalha, marcarLinha })));
  caixa.append(resumo, lista);
  return { tudo, resumo };
}
