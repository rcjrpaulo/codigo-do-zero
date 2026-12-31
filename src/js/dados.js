// Página "Meu progresso" e botão "Apagar meus dados deste aparelho".
import {
  resumoDoCurso,
  calcularSequencia,
  exportarProgresso,
  importarProgresso,
  juntarProgressos,
  LIMITES,
} from './nucleo/progresso.js';
import {
  lerProgresso,
  gravarProgresso,
  todosOsRascunhos,
  gravarRascunho,
  lerRascunho,
  apagarTudo,
} from './armazenamento.js';
import { carregarMapa } from './mapa.js';

const BASE = document.documentElement.dataset.base || '';

export function iniciarApagar() {
  for (const caixa of document.querySelectorAll('[data-apagar-dados]')) {
    const abrir = caixa.querySelector('[data-apagar]');
    const confirmar = caixa.querySelector('[data-confirmar]');
    const status = caixa.querySelector('[data-apagar-status]');
    abrir.addEventListener('click', () => {
      confirmar.hidden = false;
      status.textContent = '';
      caixa.querySelector('[data-apagar-nao]').focus();
    });
    caixa.querySelector('[data-apagar-nao]').addEventListener('click', () => {
      confirmar.hidden = true;
      abrir.focus();
    });
    caixa.querySelector('[data-apagar-sim]').addEventListener('click', () => {
      const n = apagarTudo();
      confirmar.hidden = true;
      status.textContent = n
        ? 'Pronto. Tudo o que este site guardou neste navegador foi apagado.'
        : 'Não havia nada guardado por este site neste navegador.';
      abrir.focus();
    });
  }
}

async function pintar() {
  const raiz = document.querySelector('[data-pagina-progresso]');
  const progresso = lerProgresso();
  const mapa = await carregarMapa();
  if (!mapa) return;
  const r = resumoDoCurso(progresso, mapa);
  const seq = calcularSequencia(progresso.dias);
  const por = (nome, texto) => {
    const e = raiz.querySelector(`[data-p="${nome}"]`);
    if (e) e.textContent = texto;
  };
  por('percentual', `${r.percentual}%`);
  por('aulas', `${r.aulasConcluidas}/${r.aulasPublicadas}`);
  por('exercicios', `${r.exerciciosFeitos}/${r.exerciciosTotal}`);
  por('sequencia', String(seq.atual));
  por('melhor', String(seq.melhor));
  const barra = raiz.querySelector('[data-p="barra"]');
  if (barra) {
    barra.value = r.percentual;
    barra.textContent = `${r.percentual}%`;
  }
  let frase = 'Você ainda não resolveu nenhum exercício neste aparelho. Que tal começar agora?';
  if (r.completo) frase = 'Você concluiu todas as aulas publicadas. O certificado está liberado.';
  else if (r.exerciciosFeitos > 0)
    frase = seq.estudouHoje
      ? 'Você já estudou hoje. Bom trabalho!'
      : seq.atual > 0
        ? 'Estude hoje para manter a sua sequência de dias.'
        : 'Bom ter você de volta. Continue de onde parou.';
  por('frase', frase);
  const continuar = raiz.querySelector('[data-p="continuar"]');
  if (continuar) {
    if (r.completo) {
      continuar.textContent = 'Gerar meu certificado';
      continuar.href = `${BASE}/certificado/`;
    } else if (r.continuar) {
      continuar.textContent = r.exerciciosFeitos > 0 ? 'Continuar de onde parei' : 'Começar pela primeira aula';
      continuar.href = `${BASE}/python/${r.continuar}/`;
    }
  }
  const extrasFeitos = mapa.extras.filter(id => progresso.exercicios[id]?.ok).length;
  por(
    'extras',
    extrasFeitos
      ? `Você resolveu ${extrasFeitos} de ${mapa.extras.length} exercícios extras.`
      : `Você ainda não resolveu exercícios extras. Há ${mapa.extras.length} esperando.`
  );
}

function baixar(nome, texto) {
  const blob = new Blob([texto], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = nome;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

export function iniciarProgresso() {
  const raiz = document.querySelector('[data-pagina-progresso]');
  if (!raiz) return;
  const status = raiz.querySelector('[data-status-arquivo]');
  raiz.querySelector('[data-exportar]').addEventListener('click', () => {
    const agora = new Date();
    baixar(
      `codigo-do-zero-progresso-${agora.toISOString().slice(0, 10)}.json`,
      exportarProgresso(lerProgresso(), agora, todosOsRascunhos())
    );
    status.textContent = 'Arquivo de progresso gerado. Guarde em um lugar seguro.';
  });
  const entrada = raiz.querySelector('[data-importar]');
  entrada.addEventListener('change', async () => {
    const arquivo = entrada.files && entrada.files[0];
    if (!arquivo) return;
    if (arquivo.size > LIMITES.tamanhoArquivo * 4) {
      entrada.value = '';
      status.textContent = 'Importação recusada: o arquivo é grande demais para ser um progresso do Código do Zero.';
      return;
    }
    let texto;
    try {
      texto = await arquivo.text();
    } catch {
      status.textContent = 'Não foi possível ler o arquivo.';
      return;
    } finally {
      entrada.value = '';
    }
    const r = importarProgresso(texto);
    if (!r.ok) {
      status.textContent = `Importação recusada: ${r.motivo}`;
      return;
    }
    gravarProgresso(juntarProgressos(lerProgresso(), r.progresso));
    let rascunhos = 0;
    for (const [id, codigo] of Object.entries(r.rascunhos)) {
      if (lerRascunho(id) === null && gravarRascunho(id, codigo)) rascunhos += 1; // nunca sobrescreve um rascunho local
    }
    const n = Object.keys(r.progresso.exercicios).length;
    status.textContent = `Importação concluída: ${n} ${n === 1 ? 'exercício' : 'exercícios'} no arquivo${rascunhos ? ` e ${rascunhos} ${rascunhos === 1 ? 'rascunho' : 'rascunhos'}` : ''}.${r.descartados ? ` ${r.descartados} ${r.descartados === 1 ? 'item inválido foi ignorado' : 'itens inválidos foram ignorados'}.` : ''}`;
  });
  pintar();
  document.addEventListener('cdz:progresso', pintar);
}
