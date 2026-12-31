// Certificado gerado no navegador (canvas). O nome digitado nunca sai do aparelho.
import { resumoDoCurso, horasEstimadas, limparNome, dataValida, dataLocal } from './nucleo/progresso.js';
import { lerProgresso, lerNome, gravarNome } from './armazenamento.js';
import { carregarMapa } from './mapa.js';

const L = 1600;
const A = 1131;
const TINTA = '#1b1a2e';
const PAPEL = '#faf7f0';
const AMARELO = '#ffbe2e';
const ROXO = '#4a46d6';
const CINZA = '#5d5b78';
const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const SERIFA = 'Georgia, "Times New Roman", Times, serif';
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';
const MESES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

export function dataPorExtenso(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  return `${d} de ${MESES[m - 1]} de ${a}`;
}

function quebrar(ctx, texto, larguraMax) {
  const linhas = [];
  let atual = '';
  for (const palavra of texto.split(' ')) {
    const tentativa = atual ? `${atual} ${palavra}` : palavra;
    if (ctx.measureText(tentativa).width > larguraMax && atual) {
      linhas.push(atual);
      atual = palavra;
    } else atual = tentativa;
  }
  if (atual) linhas.push(atual);
  return linhas;
}

/** Desenha o certificado. Todo texto entra com fillText (texto puro). */
export function desenhar(canvas, d) {
  canvas.width = L;
  canvas.height = A;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = PAPEL;
  ctx.fillRect(0, 0, L, A);
  ctx.strokeStyle = TINTA;
  ctx.lineWidth = 10;
  ctx.strokeRect(40, 40, L - 80, A - 80);
  ctx.strokeStyle = AMARELO;
  ctx.lineWidth = 4;
  ctx.strokeRect(62, 62, L - 124, A - 124);
  ctx.fillStyle = AMARELO;
  ctx.fillRect(62, 62, L - 124, 14);

  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.font = `700 40px ${MONO}`;
  ctx.fillStyle = ROXO;
  ctx.fillText('[0]', 120, 170);
  ctx.fillStyle = TINTA;
  ctx.font = `800 36px ${SANS}`;
  ctx.fillText(d.marca, 210, 168);

  ctx.textAlign = 'center';
  ctx.fillStyle = CINZA;
  ctx.font = `700 30px ${SANS}`;
  ctx.fillText('C E R T I F I C A D O   D E   C O N C L U S Ã O', L / 2, 300);
  ctx.fillStyle = TINTA;
  ctx.font = `400 30px ${SANS}`;
  ctx.fillText('Certificamos que', L / 2, 380);

  let tamanho = 84;
  ctx.font = `700 ${tamanho}px ${SERIFA}`;
  while (ctx.measureText(d.nome).width > L - 320 && tamanho > 36) {
    tamanho -= 4;
    ctx.font = `700 ${tamanho}px ${SERIFA}`;
  }
  ctx.fillText(d.nome, L / 2, 490);
  ctx.strokeStyle = TINTA;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(300, 520);
  ctx.lineTo(L - 300, 520);
  ctx.stroke();

  ctx.font = `400 32px ${SANS}`;
  const frase = `concluiu o curso livre ${d.curso}, com ${d.aulas} aulas e ${d.exercicios} exercícios práticos corrigidos automaticamente.`;
  let y = 590;
  for (const linha of quebrar(ctx, frase, L - 420)) {
    ctx.fillText(linha, L / 2, y);
    y += 46;
  }

  ctx.font = `700 34px ${SANS}`;
  ctx.fillText(`Carga horária estimada: ${d.horas} ${d.horas === 1 ? 'hora' : 'horas'}`, L / 2, y + 44);
  ctx.font = `400 30px ${SANS}`;
  ctx.fillText(`Concluído em ${d.data}`, L / 2, y + 96);

  ctx.font = `700 26px ${SANS}`;
  ctx.fillText(`Equipe ${d.marca}`, L / 2, 900);
  ctx.strokeStyle = CINZA;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(L / 2 - 180, 866);
  ctx.lineTo(L / 2 + 180, 866);
  ctx.stroke();

  ctx.fillStyle = CINZA;
  ctx.font = `400 21px ${SANS}`;
  const rodape =
    'Curso livre, sem vínculo com o MEC. Certificado emitido pelo próprio site e gerado no navegador do aluno, sem verificação por servidor. A carga horária é uma estimativa do tempo de estudo.';
  y = 968;
  for (const linha of quebrar(ctx, rodape, L - 300)) {
    ctx.fillText(linha, L / 2, y);
    y += 30;
  }
  ctx.font = `400 21px ${MONO}`;
  ctx.fillText(d.endereco, L / 2, y + 6);
}

/** Converte a imagem gerada (data URL) em arquivo PNG para o botão de baixar. */
function blobDePng(dataUrl) {
  const binario = atob(dataUrl.slice(dataUrl.indexOf(',') + 1));
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i += 1) bytes[i] = binario.charCodeAt(i);
  return new Blob([bytes], { type: 'image/png' });
}

/** Data do último exercício resolvido entre os das aulas publicadas (hoje, se nenhuma for válida). */
function dataDeConclusao(progresso, mapa) {
  const ids = new Set(mapa.modulos.flatMap(m => m.aulas.filter(a => a.publicada).flatMap(a => a.exercicios)));
  const datas = Object.entries(progresso.exercicios)
    .filter(([id, e]) => ids.has(id) && dataValida(e.em))
    .map(([, e]) => e.em)
    .sort();
  return datas.at(-1) || dataLocal();
}

/** Mostra quanto falta ou libera o formulário. Devolve os dados do certificado, ou null se ainda falta algo. */
function conferirConclusao(tela, mapa) {
  const progresso = lerProgresso();
  const r = resumoDoCurso(progresso, mapa);
  tela.barra.value = r.percentual;
  tela.barra.textContent = `${r.percentual}%`;
  tela.form.hidden = !r.completo;
  if (!r.completo) {
    tela.resultado.hidden = true;
    tela.estado.textContent = `Você concluiu ${r.aulasConcluidas} de ${r.aulasPublicadas} aulas (${r.exerciciosFeitos} de ${r.exerciciosTotal} exercícios).`;
    tela.falta.textContent =
      'O certificado é liberado quando todos os exercícios de todas as aulas publicadas estiverem resolvidos neste aparelho. Se você estudou em outro aparelho, importe o progresso em "Meu progresso".';
    return null;
  }
  tela.estado.textContent =
    'Parabéns! Você concluiu todas as aulas publicadas. Digite seu nome para gerar o certificado.';
  tela.falta.textContent = '';
  return {
    aulas: r.aulasConcluidas,
    exercicios: r.exerciciosFeitos,
    horas: horasEstimadas(r.minutosConcluidos),
    data: dataPorExtenso(dataDeConclusao(progresso, mapa)),
    curso: mapa.curso,
  };
}

/** Desenha o certificado e mostra na página. Devolve a imagem, ou null se o nome não serve. */
function gerar(tela, dadosCurso, { marca, urlCurso }) {
  const nome = limparNome(tela.campo.value);
  if (nome.length < 2) {
    tela.status.textContent = '';
    tela.campo.focus();
    tela.estado.textContent = 'Digite o nome que deve aparecer no certificado.';
    return null;
  }
  tela.campo.value = nome;
  gravarNome(nome);
  const canvas = document.createElement('canvas');
  desenhar(canvas, { ...dadosCurso, nome, marca, endereco: urlCurso.replace(/^https?:\/\//, '') });
  const dataUrl = canvas.toDataURL('image/png');
  tela.imagem.src = dataUrl;
  tela.imagem.alt = `Certificado de conclusão do curso ${dadosCurso.curso} em nome de ${nome}, com carga horária estimada de ${dadosCurso.horas} horas. Curso livre, sem vínculo com o MEC.`;
  tela.resultado.hidden = false;
  tela.status.textContent = 'Certificado gerado.';
  tela.resultado.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  return blobDePng(dataUrl);
}

function baixar(blob) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'certificado-python-do-zero.png';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

/** Só o link do curso é compartilhado: nenhum dado pessoal vai na URL. */
async function compartilhar(status, curso, { marca, urlCurso }) {
  const texto = `Concluí o curso gratuito ${curso}, do ${marca}.`;
  if (navigator.share) {
    try {
      await navigator.share({ title: marca, text: texto, url: urlCurso });
      status.textContent = '';
      return;
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(`${texto} ${urlCurso}`);
    status.textContent = 'Texto e link do curso copiados. Cole onde quiser compartilhar.';
  } catch {
    status.textContent = `Copie o link do curso: ${urlCurso}`;
  }
}

export async function iniciar() {
  const raiz = document.querySelector('[data-pagina-certificado]');
  if (!raiz) return;
  const tela = { campo: raiz.querySelector('#cert-nome') };
  for (const no of raiz.querySelectorAll('[data-cert]')) tela[no.dataset.cert] = no;
  const { base = '' } = document.documentElement.dataset;
  const site = {
    urlCurso: raiz.dataset.urlCurso || `${window.location.origin}${base}/python/`,
    marca: raiz.dataset.marca || 'Código do Zero',
  };

  const mapa = await carregarMapa();
  if (!mapa) {
    tela.estado.textContent = 'Não foi possível carregar os dados do curso. Recarregue a página.';
    return;
  }

  let blobAtual = null;
  let dadosCurso = conferirConclusao(tela, mapa);
  document.addEventListener('cdz:progresso', () => {
    dadosCurso = conferirConclusao(tela, mapa);
  });
  tela.campo.value = lerNome();

  tela.form.addEventListener('submit', ev => {
    ev.preventDefault();
    dadosCurso = conferirConclusao(tela, mapa);
    if (dadosCurso) blobAtual = gerar(tela, dadosCurso, site) || blobAtual;
  });
  tela.baixar.addEventListener('click', () => {
    if (!blobAtual) return;
    baixar(blobAtual);
    tela.status.textContent = 'Imagem baixada.';
  });
  tela.imprimir.addEventListener('click', () => window.print());
  tela.compartilhar.addEventListener('click', () =>
    compartilhar(tela.status, dadosCurso ? dadosCurso.curso : 'Python do Zero', site)
  );
}
