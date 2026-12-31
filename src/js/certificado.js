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

export async function iniciar() {
  const raiz = document.querySelector('[data-pagina-certificado]');
  if (!raiz) return;
  const q = nome => raiz.querySelector(`[data-cert="${nome}"]`);
  const estado = q('estado');
  const falta = q('falta');
  const barra = q('barra');
  const form = q('form');
  const resultado = q('resultado');
  const imagem = q('imagem');
  const status = q('status');
  const campo = raiz.querySelector('#cert-nome');
  const urlCurso =
    raiz.dataset.urlCurso || `${window.location.origin}${document.documentElement.dataset.base || ''}/python/`;
  const marca = raiz.dataset.marca || 'Código do Zero';
  const canvas = document.createElement('canvas');
  let blobAtual = null;

  const mapa = await carregarMapa();
  if (!mapa) {
    estado.textContent = 'Não foi possível carregar os dados do curso. Recarregue a página.';
    return;
  }

  function conferir() {
    const progresso = lerProgresso();
    const r = resumoDoCurso(progresso, mapa);
    barra.value = r.percentual;
    barra.textContent = `${r.percentual}%`;
    if (!r.completo) {
      form.hidden = true;
      resultado.hidden = true;
      estado.textContent = `Você concluiu ${r.aulasConcluidas} de ${r.aulasPublicadas} aulas (${r.exerciciosFeitos} de ${r.exerciciosTotal} exercícios).`;
      falta.textContent =
        'O certificado é liberado quando todos os exercícios de todas as aulas publicadas estiverem resolvidos neste aparelho. Se você estudou em outro aparelho, importe o progresso em "Meu progresso".';
      return null;
    }
    estado.textContent = 'Parabéns! Você concluiu todas as aulas publicadas. Digite seu nome para gerar o certificado.';
    falta.textContent = '';
    form.hidden = false;
    const ids = new Set(mapa.modulos.flatMap(m => m.aulas.filter(a => a.publicada).flatMap(a => a.exercicios)));
    const datas = Object.entries(progresso.exercicios)
      .filter(([id, e]) => ids.has(id) && dataValida(e.em))
      .map(([, e]) => e.em)
      .sort();
    return {
      aulas: r.aulasConcluidas,
      exercicios: r.exerciciosFeitos,
      horas: horasEstimadas(r.minutosConcluidos),
      data: dataPorExtenso(datas[datas.length - 1] || dataLocal()),
      curso: mapa.curso,
    };
  }

  let dadosCurso = conferir();
  document.addEventListener('cdz:progresso', () => {
    dadosCurso = conferir();
  });
  campo.value = lerNome();

  form.addEventListener('submit', ev => {
    ev.preventDefault();
    dadosCurso = conferir();
    if (!dadosCurso) return;
    const nome = limparNome(campo.value);
    if (nome.length < 2) {
      status.textContent = '';
      campo.focus();
      estado.textContent = 'Digite o nome que deve aparecer no certificado.';
      return;
    }
    campo.value = nome;
    gravarNome(nome);
    desenhar(canvas, { ...dadosCurso, nome, marca, endereco: urlCurso.replace(/^https?:\/\//, '') });
    const dataUrl = canvas.toDataURL('image/png');
    imagem.src = dataUrl;
    blobAtual = blobDePng(dataUrl);
    imagem.alt = `Certificado de conclusão do curso ${dadosCurso.curso} em nome de ${nome}, com carga horária estimada de ${dadosCurso.horas} horas. Curso livre, sem vínculo com o MEC.`;
    resultado.hidden = false;
    status.textContent = 'Certificado gerado.';
    resultado.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });

  q('baixar').addEventListener('click', () => {
    if (!blobAtual) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blobAtual);
    link.download = 'certificado-python-do-zero.png';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    status.textContent = 'Imagem baixada.';
  });
  q('imprimir').addEventListener('click', () => window.print());
  q('compartilhar').addEventListener('click', async () => {
    const texto = `Concluí o curso gratuito ${dadosCurso ? dadosCurso.curso : 'Python do Zero'}, do ${marca}.`;
    // Só o link do curso é compartilhado: nenhum dado pessoal vai na URL.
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
  });
}
