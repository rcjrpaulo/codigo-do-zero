// Um exercício da página: dicas em ordem, solução travada até a primeira tentativa e progresso guardado.
import { gravarProgresso, lerProgresso } from '../armazenamento.js';
import { el } from '../dom.js';
import { registrarExercicio } from '../nucleo/progresso.js';
import { criarBancada } from './bancada.js';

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

/** A próxima dica só aparece depois de abrir a anterior. */
function encadearDicas(dicas) {
  dicas.forEach((dica, i) => {
    if (i > 0) dica.hidden = true;
    dica.addEventListener('toggle', () => {
      if (dica.open && dicas[i + 1]) dicas[i + 1].hidden = false;
    });
  });
}

/**
 * Solução liberada depois da primeira tentativa (nas páginas de exercício resolvido ela é livre).
 * Devolve a função que destrava.
 */
function prepararSolucao(secao, solucao, id) {
  const aviso = el('p', 'solucao-aviso');
  aviso.setAttribute('role', 'status');
  solucao?.after(aviso);
  const tentou = () => (lerProgresso().exercicios[id]?.t || 0) > 0;
  if (solucao && !secao.hasAttribute('data-solucao-livre')) {
    if (!tentou()) solucao.classList.add('travada');
    solucao.addEventListener('toggle', () => {
      if (solucao.open && !tentou()) {
        solucao.open = false;
        aviso.textContent = 'Tente pelo menos uma vez com o botão Verificar. Depois disso a solução fica liberada.';
      } else if (solucao.open) {
        // fechar pelo bloqueio acima também dispara "toggle": o aviso precisa continuar na tela
        aviso.textContent = '';
      }
    });
  }
  return () => {
    solucao?.classList.remove('travada');
    aviso.textContent = '';
  };
}

function marcarFeito(secao) {
  secao.classList.add('feito');
  if (secao.querySelector('.selo-feito')) return;
  const alvo = secao.querySelector('.exercicio-topo') || secao;
  alvo.prepend(el('p', 'selo-feito', 'Resolvido'));
}

/** Link para o que vem depois: outro exercício, o quiz ou a solução comentada. */
function proximoPasso(secao, solucao) {
  const proximo = secao.nextElementSibling;
  const a = el('a', 'botao botao-leve', 'Ver a solução comentada');
  a.href = `#${secao.id}`;
  if (proximo?.matches('[data-exercicio]')) {
    a.textContent = 'Ir para o próximo exercício';
    a.href = `#${proximo.id}`;
  } else if (proximo?.matches('.quiz')) {
    a.textContent = 'Ir para o mini-quiz';
    a.href = '#quiz-titulo';
  } else {
    a.addEventListener('click', () => {
      if (solucao) solucao.open = true;
    });
  }
  const p = el('p', 'proximo-passo');
  p.append(a);
  return p;
}

export function montarExercicio(lab) {
  const secao = lab.closest('[data-exercicio]');
  const d = secao && lerDados(secao);
  if (!d) return;
  const rotulo = lab.querySelector('.rotulo-codigo');
  if (rotulo) rotulo.textContent = 'Seu código';
  const dicas = [...secao.querySelectorAll('details.dica')];
  encadearDicas(dicas);
  const solucao = secao.querySelector('details.solucao');
  const destravarSolucao = prepararSolucao(secao, solucao, d.id);
  if (lerProgresso().exercicios[d.id]?.ok) marcarFeito(secao);

  criarBancada(lab, {
    codigo: typeof d.inicial === 'string' ? d.inicial : '',
    entradas: (d.testes.find(t => t.entrada?.length)?.entrada ?? []).join('\n'),
    mostrarEntradas: lab.hasAttribute('data-usa-entrada'),
    editavel: true,
    rascunho: d.id,
    minLinhas: 5,
    verificar: {
      testes: d.testes,
      aoConcluir(tudo, caixa) {
        gravarProgresso(registrarExercicio(lerProgresso(), d.id, tudo));
        destravarSolucao();
        if (tudo) {
          marcarFeito(secao);
          caixa.append(proximoPasso(secao, solucao));
        } else if (dicas.length && !dicas[0].open) {
          caixa.append(el('p', 'nota', 'Travou? Abra a Dica 1 logo abaixo.'));
        }
      },
    },
  });
}
