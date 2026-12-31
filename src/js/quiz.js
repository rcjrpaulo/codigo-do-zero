// Mini-quiz das aulas. As respostas ficam só na página; o progresso guarda apenas que o quiz foi concluído.
import { registrarQuiz } from './nucleo/progresso.js';
import { lerProgresso, gravarProgresso } from './armazenamento.js';

export function iniciar() {
  for (const quiz of document.querySelectorAll('[data-quiz]')) {
    const perguntas = [...quiz.querySelectorAll('.quiz-pergunta')];
    const certas = new Set();
    const resumo = document.createElement('p');
    resumo.className = 'status quiz-resumo';
    resumo.setAttribute('role', 'status');
    quiz.append(resumo);

    perguntas.forEach((pergunta, i) => {
      const certa = Number(pergunta.dataset.certa);
      const retorno = pergunta.querySelector('.quiz-retorno');
      const resposta = pergunta.querySelector('.quiz-resposta');
      if (resposta) resposta.hidden = true;
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'botao botao-leve';
      botao.textContent = 'Responder';
      retorno.before(botao);

      botao.addEventListener('click', () => {
        const marcada = pergunta.querySelector('input[type="radio"]:checked');
        retorno.hidden = false;
        pergunta.classList.remove('certa', 'errada');
        if (!marcada) {
          retorno.textContent = 'Escolha uma das opções.';
          return;
        }
        if (Number(marcada.value) === certa) {
          pergunta.classList.add('certa');
          retorno.textContent = 'Certo!';
          // A explicação já veio pronta (e escapada) do build, dentro do <details>.
          if (resposta) {
            resposta.hidden = false;
            resposta.open = true;
          }
          certas.add(i);
        } else {
          pergunta.classList.add('errada');
          retorno.textContent = 'Ainda não. Releia a pergunta e tente outra opção.';
          if (resposta) {
            resposta.open = false;
            resposta.hidden = true;
          }
          certas.delete(i);
        }
        if (certas.size === perguntas.length) {
          gravarProgresso(registrarQuiz(lerProgresso(), quiz.dataset.quiz));
          resumo.textContent = 'Quiz concluído. Você acertou todas!';
        } else {
          resumo.textContent = `${certas.size} de ${perguntas.length} certas.`;
        }
      });
    });
  }
}
