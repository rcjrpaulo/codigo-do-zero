// "Bancadas" de código do site: exemplos das aulas, exercícios com correção e o interpretador livre.
// Regra de ouro: tudo o que vem do programa do aluno entra na página com textContent, nunca como HTML.
import { criarEditor } from './editor.js';
import { rodar, testar, parar, ocupado, aoMudarEstado, pythonCarregado, LIMITE_RODAR_MS } from './executor.js';
import { avaliarTeste, montarPedido, linhasDeEntrada, arquivosParaRodar, LIMITE_CODIGO } from './nucleo/correcao.js';
import { explicarErro } from './nucleo/erros-python.js';
import { registrarExercicio } from './nucleo/progresso.js';
import { lerProgresso, gravarProgresso, lerRascunho, gravarRascunho, removerRascunho } from './armazenamento.js';

const dados = document.documentElement.dataset;
const BASE = dados.base || '';
const PAGINAS_ERRO = new Set((dados.paginasErro || '').split(' ').filter(Boolean));
const LIMITE_TELA = 60000;

function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}
function botao(texto, classe) {
  const b = el('button', `botao ${classe}`, texto);
  b.type = 'button';
  return b;
}

/** Bloco com a explicação de um erro em português. Só textContent. */
function blocoDoErro(erro) {
  const e = explicarErro(erro);
  const caixa = el('div', 'erro-explicado');
  const titulo = el('p', 'erro-titulo', e.titulo);
  if (e.linha) {
    titulo.append(' ');
    titulo.append(el('span', 'erro-linha', `linha ${e.linha}`));
  }
  caixa.append(titulo, el('p', '', e.explicacao));
  if (e.dicas.length) {
    const ul = el('ul');
    for (const d of e.dicas) ul.append(el('li', '', d));
    caixa.append(ul);
  }
  if (e.pagina && PAGINAS_ERRO.has(e.pagina)) {
    const p = el('p');
    const a = el('a', '', `Entenda o ${e.tipo}`);
    a.href = `${BASE}/erros-do-python/${e.pagina}/`;
    p.append(a);
    caixa.append(p);
  }
  return { caixa, linha: e.linha };
}

/** Painel de saída "ao vivo". */
function criarPainel() {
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
      const cru = el('pre', 'saida saida-erro', erro.texto || `${erro.tipo}: ${erro.mensagem}`);
      cru.tabIndex = 0;
      const { caixa, linha } = blocoDoErro(erro);
      extra.append(cru, caixa);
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

const usaInput = codigo => /\binput\s*\(/.test(codigo);

/**
 * Monta a bancada dentro de `lab`.
 * @param op { codigo, entradas, editavel, rascunho, verificar: {testes, aoConcluir}, minLinhas }
 */
function criarBancada(lab, op) {
  const original = op.codigo;
  const preOriginal = lab.querySelector('pre.codigo');
  let editor = null;
  let codigoAtual = original;

  const campoEntradas = el('div', 'lab-entradas');
  const idEntradas = `entradas-${Math.random().toString(36).slice(2, 8)}`;
  const rotulo = el('label', '', 'Entradas');
  rotulo.htmlFor = idEntradas;
  const ajuda = el('span', 'nota', ' (o que o programa vai ler com input(), uma resposta por linha)');
  rotulo.append(ajuda);
  const areaEntradas = el('textarea', 'entradas-texto');
  areaEntradas.id = idEntradas;
  areaEntradas.rows = Math.max(2, Math.min(6, (op.entradas || '').split('\n').length));
  areaEntradas.spellcheck = false;
  areaEntradas.setAttribute('autocapitalize', 'off');
  areaEntradas.setAttribute('autocomplete', 'off');
  areaEntradas.maxLength = 4000;
  areaEntradas.value = op.entradas || '';
  campoEntradas.append(rotulo, areaEntradas);
  campoEntradas.hidden = !(op.mostrarEntradas || op.entradas);

  // Exercício que lê arquivo: o Rodar usa os arquivos do primeiro teste que traz algum.
  const arquivosDoRodar = op.verificar ? arquivosParaRodar(op.verificar.testes) : null;
  const notaArquivos = el('p', 'nota lab-arquivos');
  if (arquivosDoRodar) {
    const nomes = Object.keys(arquivosDoRodar);
    notaArquivos.textContent = `Ao tocar em Rodar, a pasta do programa já tem ${nomes.length > 1 ? 'os arquivos' : 'o arquivo'} ${nomes.join(', ')}, igual ao de um dos testes.`;
  } else notaArquivos.hidden = true;

  const barra = el('div', 'lab-botoes');
  const bRodar = botao('Rodar', 'botao-rodar');
  const bVerificar = op.verificar ? botao('Verificar', 'botao-principal botao-verificar') : null;
  const bParar = botao('Parar', 'botao-perigo botao-parar');
  bParar.hidden = true;
  const bEditar = op.editavel ? null : botao('Editar', 'botao-leve');
  const bRestaurar = botao(op.editavel ? 'Recomeçar' : 'Restaurar', 'botao-leve');
  bRestaurar.hidden = true;
  barra.append(bRodar);
  if (bVerificar) barra.append(bVerificar);
  barra.append(bParar);
  if (bEditar) barra.append(bEditar);
  barra.append(bRestaurar);

  const estado = el('p', 'lab-estado');
  estado.setAttribute('role', 'status');
  const painel = criarPainel();
  const resultado = el('div', 'lab-resultado');
  resultado.setAttribute('aria-live', 'polite');

  const estatica = lab.querySelector('[data-estatica]');
  painel.el.hidden = true;

  function ligarEditor(focar) {
    if (editor) return;
    editor = criarEditor({
      codigo: codigoAtual,
      minLinhas: op.minLinhas || 3,
      aoMudar(valor) {
        codigoAtual = valor;
        bRestaurar.hidden = valor === original;
        if (op.rascunho) {
          if (valor === original) removerRascunho(op.rascunho);
          else gravarRascunho(op.rascunho, valor);
        }
        if (usaInput(valor)) campoEntradas.hidden = false;
      },
    });
    preOriginal.replaceWith(editor.el);
    if (bEditar) bEditar.hidden = true;
    bRestaurar.hidden = codigoAtual === original;
    if (usaInput(codigoAtual)) campoEntradas.hidden = false;
    if (focar) editor.focar();
  }

  lab.append(campoEntradas, notaArquivos, barra, estado);
  if (estatica) lab.append(estatica);
  lab.append(painel.el, resultado);
  lab.classList.add('lab-pronto');

  function travar(rodando) {
    bRodar.disabled = rodando;
    if (bVerificar) bVerificar.disabled = rodando;
    bParar.hidden = !rodando;
    lab.classList.toggle('lab-rodando', rodando);
  }

  const tirarOuvinte = aoMudarEstado(e => {
    if (!lab.classList.contains('lab-rodando')) return;
    if (e === 'carregando')
      estado.textContent = `Preparando o Python… Na primeira vez o navegador baixa cerca de ${dados.tamanhoPython || 'alguns'} MB. Depois fica guardado.`;
    else if (e === 'rodando') estado.textContent = 'Rodando…';
  });
  void tirarOuvinte;

  function codigoValido() {
    if (codigoAtual.length > LIMITE_CODIGO) {
      estado.textContent = 'O código ficou grande demais para rodar aqui.';
      return false;
    }
    if (ocupado()) {
      estado.textContent = 'Outro código está rodando nesta página. Espere terminar ou toque em Parar nele.';
      return false;
    }
    return true;
  }

  function mostrarFalha(r) {
    if (r.tempoEsgotado)
      painel.aviso(
        `O programa passou de ${LIMITE_RODAR_MS / 1000} segundos e foi interrompido. Se existe um while, confira se a condição dele deixa de ser verdadeira em algum momento.`,
        'saida-aviso saida-tempo'
      );
    else if (r.interrompido) painel.aviso('Programa interrompido por você.', 'saida-aviso');
    else if (r.falha)
      painel.aviso(
        'Não foi possível carregar o Python. Confira sua conexão e tente de novo. Se o problema continuar, o navegador pode ser antigo demais para rodar WebAssembly.',
        'saida-aviso saida-tempo'
      );
  }

  async function executar() {
    if (!codigoValido()) return;
    if (estatica) estatica.remove();
    resultado.textContent = '';
    painel.el.hidden = false;
    painel.limpar();
    if (editor) editor.marcarLinha(0);
    travar(true);
    estado.textContent = pythonCarregado() ? 'Rodando…' : 'Preparando o Python…';
    const pedido = { codigo: codigoAtual, entradas: linhasDeEntrada(areaEntradas.value) };
    if (arquivosDoRodar) pedido.arquivos = arquivosDoRodar;
    const r = await rodar(pedido, { aoEvento: (t, s) => painel.evento(t, s) });
    travar(false);
    estado.textContent = '';
    if (r.tempoEsgotado || r.interrompido || r.falha) {
      mostrarFalha(r);
      return;
    }
    if (r.saida_cortada)
      painel.aviso(
        'O programa mostrou texto demais e foi interrompido. Confira se algum laço não está repetindo sem parar.',
        'saida-aviso saida-tempo'
      );
    if (r.erro) {
      const linha = painel.erro(r.erro);
      if (editor && linha) editor.marcarLinha(linha);
      if (r.erro.tipo === 'EOFError') campoEntradas.hidden = false;
    } else if (!r.saida_cortada) {
      painel.vazio();
    }
  }

  function itemDeTeste(teste, r, v, abrir) {
    const li = el('li', v.passou ? 'teste-ok' : 'teste-falhou');
    const cab = el('p', 'teste-cabecalho');
    cab.append(
      el('span', 'teste-marca', v.passou ? 'Passou' : r && r.naoRodou ? 'Não rodou' : 'Não passou'),
      ' ',
      el('span', 'teste-nome', teste.nome)
    );
    li.append(cab);
    if (v.passou || (r && r.naoRodou)) return li;
    li.append(el('p', 'teste-mensagem', v.mensagem));
    const det = el('details', 'teste-detalhe');
    det.open = abrir;
    det.append(el('summary', '', 'Ver detalhes'));
    const dl = el('dl');
    const par = (termo, texto) => {
      const pre = el('pre', 'saida', texto);
      pre.tabIndex = 0;
      const dd = el('dd');
      dd.append(pre);
      dl.append(el('dt', '', termo), dd);
    };
    if (teste.entrada && teste.entrada.length) par('Entradas usadas', teste.entrada.join('\n'));
    if (v.esperado !== undefined) par('Esperado', v.esperado === '' ? '(nada)' : v.esperado);
    if (v.obtido !== undefined) par('Seu programa mostrou', v.obtido === '' ? '(nada)' : v.obtido);
    det.append(dl);
    if (v.erro) {
      const cru = el('pre', 'saida saida-erro', v.erro.texto || '');
      cru.tabIndex = 0;
      const { caixa, linha } = blocoDoErro(v.erro);
      det.append(cru, caixa);
      if (abrir && editor && linha && v.erro.fase === 'programa') editor.marcarLinha(linha);
    }
    li.append(det);
    return li;
  }

  async function verificar() {
    if (!codigoValido()) return;
    const { testes, aoConcluir } = op.verificar;
    resultado.textContent = '';
    painel.el.hidden = true;
    if (estatica) estatica.remove();
    if (editor) editor.marcarLinha(0);
    travar(true);
    estado.textContent = pythonCarregado() ? 'Corrigindo…' : 'Preparando o Python…';
    const resultados = await testar(testes.map(t => montarPedido(codigoAtual, t)));
    travar(false);
    estado.textContent = '';
    if (resultados[0] && resultados[0].falha) {
      resultado.append(
        el('p', 'saida-aviso saida-tempo', 'Não foi possível carregar o Python. Confira sua conexão e tente de novo.')
      );
      return;
    }
    const interrompido = resultados.some(r => r && r.interrompido);
    const vereditos = testes.map((t, i) => {
      const r = resultados[i];
      if (r && r.naoRodou) return { passou: false, motivo: 'nao-rodou', mensagem: '' };
      if (r && r.interrompido) return { passou: false, motivo: 'tempo', mensagem: 'Você interrompeu a correção.' };
      return avaliarTeste(t, r);
    });
    const passou = vereditos.filter(v => v.passou).length;
    const tudo = passou === testes.length;
    const resumo = el('p', tudo ? 'resumo-testes resumo-ok' : 'resumo-testes resumo-falhou');
    resumo.textContent = tudo
      ? testes.length === 1
        ? 'Muito bem! Seu código passou no teste.'
        : `Muito bem! Seu código passou nos ${testes.length} testes.`
      : `Ainda não. Seu código passou em ${passou} de ${testes.length} ${testes.length === 1 ? 'teste' : 'testes'}.`;
    const lista = el('ol', 'lista-testes');
    let abriu = false;
    testes.forEach((t, i) => {
      const abrir = !vereditos[i].passou && !abriu && vereditos[i].motivo !== 'nao-rodou';
      if (abrir) abriu = true;
      lista.append(itemDeTeste(t, resultados[i], vereditos[i], abrir));
    });
    resultado.append(resumo, lista);
    if (!interrompido) aoConcluir(tudo, resultado);
    resumo.tabIndex = -1;
    resumo.focus({ preventScroll: true });
    resumo.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  bRodar.addEventListener('click', executar);
  if (bVerificar) bVerificar.addEventListener('click', verificar);
  bParar.addEventListener('click', () => parar());
  if (bEditar) bEditar.addEventListener('click', () => ligarEditor(true));
  bRestaurar.addEventListener('click', () => {
    codigoAtual = original;
    if (editor) editor.valor = original;
    if (op.rascunho) removerRascunho(op.rascunho);
    areaEntradas.value = op.entradas || '';
    bRestaurar.hidden = true;
    resultado.textContent = '';
    painel.el.hidden = true;
    estado.textContent = '';
  });

  if (op.rascunho) {
    const salvo = lerRascunho(op.rascunho);
    if (salvo !== null && salvo !== original) codigoAtual = salvo;
  }
  if (op.editavel) ligarEditor(false);
  return { executar, verificar };
}

function montarExemplo(lab) {
  const pre = lab.querySelector('pre.codigo');
  if (!pre) return;
  criarBancada(lab, { codigo: pre.textContent, entradas: lab.dataset.entradas || '', editavel: false });
}

function montarLivre(lab) {
  const pre = lab.querySelector('pre.codigo');
  if (!pre) return;
  criarBancada(lab, {
    codigo: pre.textContent,
    entradas: 'Ana',
    editavel: true,
    rascunho: 'livre.editor',
    mostrarEntradas: true,
    minLinhas: 10,
  });
}

function lerDados(secao) {
  const bloco = secao.querySelector('script.dados-exercicio');
  if (!bloco) return null;
  try {
    const d = JSON.parse(bloco.textContent);
    if (!d || typeof d.id !== 'string' || !Array.isArray(d.testes) || !d.testes.length) return null;
    return d;
  } catch {
    return null;
  }
}

function montarExercicio(lab) {
  const secao = lab.closest('[data-exercicio]');
  if (!secao) return;
  const d = lerDados(secao);
  if (!d) return;
  const rotulo = lab.querySelector('.rotulo-codigo');
  if (rotulo) rotulo.textContent = 'Seu código';
  const primeiraEntrada = (d.testes.find(t => t.entrada && t.entrada.length) || { entrada: [] }).entrada.join('\n');

  // Dicas progressivas: a próxima só aparece depois de abrir a anterior.
  const dicas = [...secao.querySelectorAll('details.dica')];
  dicas.forEach((dica, i) => {
    if (i > 0) dica.hidden = true;
    dica.addEventListener('toggle', () => {
      if (dica.open && dicas[i + 1]) dicas[i + 1].hidden = false;
    });
  });

  // Solução: liberada depois da primeira tentativa (nas páginas de exercício resolvido ela é livre).
  const solucao = secao.querySelector('details.solucao');
  const livre = secao.hasAttribute('data-solucao-livre');
  const avisoSolucao = el('p', 'solucao-aviso');
  avisoSolucao.setAttribute('role', 'status');
  const tentou = () => (lerProgresso().exercicios[d.id]?.t || 0) > 0;
  if (solucao) {
    solucao.after(avisoSolucao);
    if (!livre) {
      if (!tentou()) solucao.classList.add('travada');
      solucao.addEventListener('toggle', () => {
        if (solucao.open && !tentou()) {
          solucao.open = false;
          avisoSolucao.textContent =
            'Tente pelo menos uma vez com o botão Verificar. Depois disso a solução fica liberada.';
        } else if (solucao.open) {
          // fechar pelo bloqueio acima também dispara "toggle": o aviso precisa continuar na tela
          avisoSolucao.textContent = '';
        }
      });
    }
  }

  function marcarFeito() {
    secao.classList.add('feito');
    if (!secao.querySelector('.selo-feito')) {
      const alvo = secao.querySelector('.exercicio-topo') || secao;
      alvo.prepend(el('p', 'selo-feito', 'Resolvido'));
    }
  }
  if (lerProgresso().exercicios[d.id]?.ok) marcarFeito();

  criarBancada(lab, {
    codigo: typeof d.inicial === 'string' ? d.inicial : '',
    entradas: primeiraEntrada,
    mostrarEntradas: lab.hasAttribute('data-usa-entrada'),
    editavel: true,
    rascunho: d.id,
    minLinhas: 5,
    verificar: {
      testes: d.testes,
      aoConcluir(tudo, caixa) {
        gravarProgresso(registrarExercicio(lerProgresso(), d.id, tudo));
        if (solucao) solucao.classList.remove('travada');
        avisoSolucao.textContent = '';
        if (tudo) {
          marcarFeito();
          const proximo = secao.nextElementSibling;
          const p = el('p', 'proximo-passo');
          const a = el('a', 'botao botao-leve');
          if (proximo && proximo.matches('[data-exercicio]')) {
            a.textContent = 'Ir para o próximo exercício';
            a.href = `#${proximo.id}`;
          } else if (proximo && proximo.matches('.quiz')) {
            a.textContent = 'Ir para o mini-quiz';
            a.href = '#quiz-titulo';
          } else {
            a.textContent = 'Ver a solução comentada';
            a.href = `#${secao.id}`;
            a.addEventListener('click', () => {
              if (solucao) solucao.open = true;
            });
          }
          p.append(a);
          caixa.append(p);
        } else if (dicas.length && !dicas[0].open) {
          caixa.append(el('p', 'nota', 'Travou? Abra a Dica 1 logo abaixo.'));
        }
      },
    },
  });
}

export function iniciar() {
  for (const lab of document.querySelectorAll('[data-lab]')) {
    try {
      if (lab.dataset.lab === 'exemplo') montarExemplo(lab);
      else if (lab.dataset.lab === 'exercicio') montarExercicio(lab);
      else if (lab.dataset.lab === 'livre') montarLivre(lab);
    } catch (e) {
      console.error('Falha ao montar a bancada', e);
    }
  }
}
