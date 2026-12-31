// A "bancada": editor, entradas, botões, saída e correção de um bloco de código da página.
import { gravarRascunho, lerRascunho, removerRascunho } from '../armazenamento.js';
import { botao, el } from '../dom.js';
import { criarEditor } from '../editor.js';
import { LIMITE_RODAR_MS, aoMudarEstado, ocupado, parar, pythonCarregado, rodar, testar } from '../executor.js';
import { LIMITE_CODIGO, arquivosParaRodar, linhasDeEntrada, montarPedido } from '../nucleo/correcao.js';
import { criarPainel, mostrarCorrecao } from './saida.js';

const TAMANHO_DO_PYTHON = document.documentElement.dataset.tamanhoPython || 'alguns';
const SEM_PYTHON = 'Não foi possível carregar o Python. Confira sua conexão e tente de novo.';
const usaInput = codigo => /\binput\s*\(/.test(codigo);

function criarCampoDeEntradas(op) {
  const caixa = el('div', 'lab-entradas');
  const area = el('textarea', 'entradas-texto');
  area.id = `entradas-${Math.random().toString(36).slice(2, 8)}`;
  area.rows = Math.max(2, Math.min(6, (op.entradas || '').split('\n').length));
  area.spellcheck = false;
  area.setAttribute('autocapitalize', 'off');
  area.setAttribute('autocomplete', 'off');
  area.maxLength = 4000;
  area.value = op.entradas || '';
  const rotulo = el('label', '', 'Entradas');
  rotulo.htmlFor = area.id;
  rotulo.append(el('span', 'nota', ' (o que o programa vai ler com input(), uma resposta por linha)'));
  caixa.append(rotulo, area);
  caixa.hidden = !(op.mostrarEntradas || op.entradas);
  return { caixa, area };
}

/** Avisa que a pasta do programa já tem os arquivos que o exercício manda ler. */
function criarNotaDeArquivos(arquivos) {
  const nota = el('p', 'nota lab-arquivos');
  nota.hidden = !arquivos;
  if (arquivos) {
    const nomes = Object.keys(arquivos);
    nota.textContent = `Ao tocar em Rodar, a pasta do programa já tem ${nomes.length > 1 ? 'os arquivos' : 'o arquivo'} ${nomes.join(', ')}, igual ao de um dos testes.`;
  }
  return nota;
}

/** Botões que não valem para a bancada ficam null. */
function criarBotoes(op) {
  const botoes = {
    rodar: botao('Rodar', 'botao-rodar'),
    verificar: op.verificar ? botao('Verificar', 'botao-principal botao-verificar') : null,
    parar: botao('Parar', 'botao-perigo botao-parar'),
    editar: op.editavel ? null : botao('Editar', 'botao-leve'),
    restaurar: botao(op.editavel ? 'Recomeçar' : 'Restaurar', 'botao-leve'),
  };
  botoes.parar.hidden = true;
  botoes.restaurar.hidden = true;
  const barra = el('div', 'lab-botoes');
  barra.append(...Object.values(botoes).filter(Boolean));
  return { barra, ...botoes };
}

/**
 * Monta a bancada dentro de `lab`.
 * @param op { codigo, entradas, mostrarEntradas, editavel, rascunho, verificar: {testes, aoConcluir}, minLinhas }
 */
export function criarBancada(lab, op) {
  const b = {
    lab,
    op,
    codigo: op.codigo,
    editor: null,
    preOriginal: lab.querySelector('pre.codigo'),
    estatica: lab.querySelector('[data-estatica]'), // saída gerada no build; some na primeira execução
    entradas: criarCampoDeEntradas(op),
    // Exercício que lê arquivo: o Rodar usa os arquivos do primeiro teste que traz algum.
    arquivos: op.verificar ? arquivosParaRodar(op.verificar.testes) : null,
    botoes: criarBotoes(op),
    estado: el('p', 'lab-estado'),
    painel: criarPainel(),
    resultado: el('div', 'lab-resultado'),
  };
  b.estado.setAttribute('role', 'status');
  b.resultado.setAttribute('aria-live', 'polite');
  b.painel.el.hidden = true;

  lab.append(b.entradas.caixa, criarNotaDeArquivos(b.arquivos), b.botoes.barra, b.estado);
  if (b.estatica) lab.append(b.estatica);
  lab.append(b.painel.el, b.resultado);
  lab.classList.add('lab-pronto');

  aoMudarEstado(e => mostrarEstado(b, e));
  b.botoes.rodar.addEventListener('click', () => executar(b));
  b.botoes.verificar?.addEventListener('click', () => verificar(b));
  b.botoes.parar.addEventListener('click', parar);
  b.botoes.editar?.addEventListener('click', () => {
    ligarEditor(b);
    b.editor.focar();
  });
  b.botoes.restaurar.addEventListener('click', () => restaurar(b));

  b.codigo = (op.rascunho && lerRascunho(op.rascunho)) ?? op.codigo;
  if (op.editavel) ligarEditor(b);
}

/** Troca o código parado da página pelo editor. */
function ligarEditor(b) {
  if (b.editor) return;
  b.editor = criarEditor({
    codigo: b.codigo,
    minLinhas: b.op.minLinhas || 3,
    aoMudar(valor) {
      b.codigo = valor;
      guardarRascunho(b);
      ajustarAoCodigo(b);
    },
  });
  b.preOriginal.replaceWith(b.editor.el);
  if (b.botoes.editar) b.botoes.editar.hidden = true;
  ajustarAoCodigo(b);
}

function ajustarAoCodigo(b) {
  b.botoes.restaurar.hidden = b.codigo === b.op.codigo;
  if (usaInput(b.codigo)) b.entradas.caixa.hidden = false;
}

function guardarRascunho({ op, codigo }) {
  if (!op.rascunho) return;
  if (codigo === op.codigo) removerRascunho(op.rascunho);
  else gravarRascunho(op.rascunho, codigo);
}

function restaurar(b) {
  b.codigo = b.op.codigo;
  if (b.editor) b.editor.valor = b.op.codigo;
  guardarRascunho(b);
  b.entradas.area.value = b.op.entradas || '';
  b.botoes.restaurar.hidden = true;
  b.resultado.textContent = '';
  b.painel.el.hidden = true;
  b.estado.textContent = '';
}

function mostrarEstado({ lab, estado }, e) {
  if (!lab.classList.contains('lab-rodando')) return;
  if (e === 'carregando')
    estado.textContent = `Preparando o Python… Na primeira vez o navegador baixa cerca de ${TAMANHO_DO_PYTHON} MB. Depois fica guardado.`;
  else if (e === 'rodando') estado.textContent = 'Rodando…';
}

function travar({ lab, botoes }, rodando) {
  botoes.rodar.disabled = rodando;
  if (botoes.verificar) botoes.verificar.disabled = rodando;
  botoes.parar.hidden = !rodando;
  lab.classList.toggle('lab-rodando', rodando);
}

function podeRodar({ codigo, estado }) {
  if (codigo.length > LIMITE_CODIGO) estado.textContent = 'O código ficou grande demais para rodar aqui.';
  else if (ocupado())
    estado.textContent = 'Outro código está rodando nesta página. Espere terminar ou toque em Parar nele.';
  else return true;
  return false;
}

/** Limpa a tela, trava os botões, espera `tarefa` e destrava. */
async function ocupar(b, textoDoEstado, tarefa) {
  b.estatica?.remove();
  b.resultado.textContent = '';
  b.editor?.marcarLinha(0);
  travar(b, true);
  b.estado.textContent = pythonCarregado() ? textoDoEstado : 'Preparando o Python…';
  const r = await tarefa();
  travar(b, false);
  b.estado.textContent = '';
  return r;
}

async function executar(b) {
  if (!podeRodar(b)) return;
  const { painel } = b;
  painel.el.hidden = false;
  painel.limpar();
  const pedido = { codigo: b.codigo, entradas: linhasDeEntrada(b.entradas.area.value) };
  if (b.arquivos) pedido.arquivos = b.arquivos;
  const r = await ocupar(b, 'Rodando…', () => rodar(pedido, { aoEvento: (t, s) => painel.evento(t, s) }));

  const parada = motivoDaParada(r);
  if (parada) painel.aviso(parada, r.interrompido ? 'saida-aviso' : 'saida-aviso saida-tempo');
  if (r.erro) {
    const linha = painel.erro(r.erro);
    if (linha) b.editor?.marcarLinha(linha);
    if (r.erro.tipo === 'EOFError') b.entradas.caixa.hidden = false;
  } else if (!parada) painel.vazio();
}

/** Por que o programa não foi até o fim; vazio quando ele terminou sozinho (com ou sem erro). */
function motivoDaParada(r) {
  if (r.tempoEsgotado)
    return `O programa passou de ${LIMITE_RODAR_MS / 1000} segundos e foi interrompido. Se existe um while, confira se a condição dele deixa de ser verdadeira em algum momento.`;
  if (r.interrompido) return 'Programa interrompido por você.';
  if (r.falha)
    return `${SEM_PYTHON} Se o problema continuar, o navegador pode ser antigo demais para rodar WebAssembly.`;
  if (r.saida_cortada)
    return 'O programa mostrou texto demais e foi interrompido. Confira se algum laço não está repetindo sem parar.';
  return '';
}

async function verificar(b) {
  if (!podeRodar(b)) return;
  const { testes, aoConcluir } = b.op.verificar;
  b.painel.el.hidden = true;
  const resultados = await ocupar(b, 'Corrigindo…', () => testar(testes.map(t => montarPedido(b.codigo, t))));
  if (resultados[0]?.falha) {
    b.resultado.append(el('p', 'saida-aviso saida-tempo', SEM_PYTHON));
    return;
  }
  const { tudo, resumo } = mostrarCorrecao(b.resultado, testes, resultados, linha => b.editor.marcarLinha(linha));
  if (!resultados.some(r => r?.interrompido)) aoConcluir(tudo, b.resultado);
  resumo.tabIndex = -1;
  resumo.focus({ preventScroll: true });
  resumo.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
