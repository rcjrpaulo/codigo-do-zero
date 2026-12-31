// Correção automática: compara o que o programa do aluno fez com o que o teste espera.
// Lógica pura (sem DOM), usada no navegador e no `npm run validar`.

export const LIMITE_CODIGO = 20000; // caracteres
export const LIMITE_ENTRADAS = 200; // linhas

/** Tira diferenças que ninguém enxerga: \r, espaços no fim da linha e linhas vazias no fim. */
export function normalizarSaida(texto) {
  return String(texto ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map(l => l.replace(/[ \t]+$/g, ''))
    .join('\n')
    .replace(/\n+$/g, '');
}

/** Versão "frouxa": sem acentos, sem maiúsculas, sem pontuação e sem espaços repetidos. */
export function simplificar(texto) {
  return normalizarSaida(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\n]+/g, ' ')
    .split('\n')
    .map(l => l.trim())
    .filter(l => l !== '')
    .join('\n');
}

export function linhasDeEntrada(texto) {
  const s = String(texto ?? '').replace(/\r\n?/g, '\n');
  if (s === '') return [];
  const linhas = s.split('\n');
  if (linhas[linhas.length - 1] === '') linhas.pop();
  return linhas.slice(0, LIMITE_ENTRADAS);
}

/** Monta o pedido (JSON) que o harness Python entende. */
export function montarPedido(codigo, teste = {}) {
  const pedido = { codigo: String(codigo ?? '').slice(0, LIMITE_CODIGO), entradas: [...(teste.entrada || [])] };
  if (teste.arquivos && Object.keys(teste.arquivos).length) pedido.arquivos = { ...teste.arquivos };
  if (teste.arquivosEsperados && Object.keys(teste.arquivosEsperados).length) {
    pedido.arquivosEsperados = Object.keys(teste.arquivosEsperados);
  }
  if (typeof teste.semente === 'number') pedido.semente = teste.semente;
  if (typeof teste.chamada === 'string') {
    pedido.chamada = teste.chamada;
    pedido.esperado = teste.esperado;
  }
  return pedido;
}

/**
 * Arquivos que o botão Rodar deixa na pasta do programa: os do primeiro teste que traz arquivos.
 * Assim o aluno consegue rodar um exercício que lê arquivo sem cair sempre em FileNotFoundError.
 */
export function arquivosParaRodar(testes = []) {
  for (const t of testes) {
    const nomes = t && t.arquivos ? Object.keys(t.arquivos) : [];
    if (nomes.length) return { ...t.arquivos };
  }
  return null;
}

function contemEmOrdem(saida, esperado) {
  const linhas = saida.split('\n');
  let pos = 0;
  for (const alvo of esperado.split('\n')) {
    if (alvo.trim() === '') continue;
    let achou = false;
    while (pos < linhas.length) {
      if (linhas[pos].includes(alvo.trim())) {
        achou = true;
        pos += 1;
        break;
      }
      pos += 1;
    }
    if (!achou) return false;
  }
  return true;
}

const reprova = (motivo, mensagem, extra = {}) => ({ passou: false, motivo, mensagem, ...extra });

/** O programa nem chegou ao fim: tempo, saída demais ou erro. */
function falhaDaExecucao(r) {
  if (!r || r.tempoEsgotado) {
    return reprova('tempo', 'O programa demorou demais e foi interrompido. Será que existe um laço que nunca termina?');
  }
  if (r.saida_cortada) {
    return reprova(
      'saida-grande',
      'O programa mostrou texto demais e foi interrompido. Confira se algum laço não está repetindo sem parar.'
    );
  }
  return r.erro ? reprova('erro', mensagemDoErro(r.erro), { erro: r.erro }) : null;
}

function mensagemDoErro(erro) {
  if (erro.fase !== 'chamada') return 'O programa parou com um erro antes de terminar.';
  if (erro.tipo !== 'NameError') return 'Seu código rodou, mas deu erro quando o teste usou o que você criou.';
  const nome = /name '([^']+)'/.exec(erro.mensagem || '');
  return nome
    ? `O teste procurou por "${nome[1]}" no seu código e não encontrou. Confira se o nome está escrito exatamente assim.`
    : 'O teste não encontrou no seu código o nome pedido no enunciado.';
}

function falhaDaChamada(teste, r) {
  if (typeof teste.chamada !== 'string') return null;
  const c = r.chamada || { iguais: false, retorno: '', esperado: String(teste.esperado) };
  if (c.iguais) return null;
  let mensagem = `${teste.chamada} deveria devolver ${c.esperado}, mas devolveu ${c.retorno}.`;
  if (c.retorno === 'None' && c.esperado !== 'None') {
    mensagem +=
      ' Quando uma função devolve None, quase sempre faltou o return (print() mostra na tela, mas não devolve o valor).';
  }
  return reprova('retorno', mensagem, { esperado: c.esperado, obtido: c.retorno });
}

function falhaDaSaida(teste, r) {
  if (typeof teste.saida !== 'string') return null;
  const esperado = normalizarSaida(teste.saida);
  const obtido = normalizarSaida(r.saida);
  const passou = teste.modo === 'contem' ? contemEmOrdem(obtido, esperado) : obtido === esperado;
  return passou ? null : reprova('saida', mensagemDaSaida(teste.modo, esperado, obtido), { esperado, obtido });
}

/** A dica mais útil para a diferença encontrada, da mais específica para a mais geral. */
function mensagemDaSaida(modo, esperado, obtido) {
  if (obtido === '') return 'O programa rodou, mas não mostrou nada. Faltou usar print()?';
  if (modo === 'contem') return 'A saída precisa conter, nesta ordem, as linhas esperadas.';
  if (simplificar(obtido) === simplificar(esperado))
    return 'Quase! O conteúdo está certo, a diferença está só em maiúsculas e minúsculas, acentos, pontuação ou espaços. Compare letra por letra.';
  const [pedidas, mostradas] = [esperado.split('\n').length, obtido.split('\n').length];
  if (pedidas !== mostradas)
    return (
      `A saída esperada tem ${pedidas} linha(s) e a sua tem ${mostradas}. ` +
      'Lembre: o texto que você coloca dentro de input() não conta, só o que sai com print().'
    );
  return 'A saída do programa ficou diferente da esperada.';
}

function falhaDosArquivos(teste, r) {
  for (const [nome, conteudo] of Object.entries(teste.arquivosEsperados || {})) {
    const lido = r.arquivos ? r.arquivos[nome] : null;
    if (lido === null || lido === undefined)
      return reprova('arquivo', `O programa deveria ter criado o arquivo ${nome}, mas ele não existe.`);
    const [esperado, obtido] = [normalizarSaida(conteudo), normalizarSaida(lido)];
    if (obtido !== esperado)
      return reprova('arquivo', `O conteúdo do arquivo ${nome} ficou diferente do esperado.`, { esperado, obtido });
  }
  return null;
}

/**
 * Decide se um teste passou. As conferências param na primeira falha.
 * @param teste   teste do exercício (entrada, saida, modo, chamada, esperado, arquivosEsperados)
 * @param r       resultado do harness (ou {tempoEsgotado:true})
 * @returns {{passou:boolean, motivo:string, mensagem:string, esperado?:string, obtido?:string}}
 */
export function avaliarTeste(teste, r) {
  return (
    falhaDaExecucao(r) ||
    falhaDaChamada(teste, r) ||
    falhaDaSaida(teste, r) ||
    falhaDosArquivos(teste, r) || { passou: true, motivo: 'ok', mensagem: 'Passou.' }
  );
}

/** Junta os eventos do harness (saida, pergunta, entrada, aviso) em um texto só, como num terminal. */
export function eventosParaTexto(eventos) {
  return (eventos || []).map(e => e[1]).join('');
}
