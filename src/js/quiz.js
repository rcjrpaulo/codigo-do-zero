// Mini quiz of the lessons. The answers stay on the page only; the progress just records that the quiz was completed.
import { recordQuiz } from './core/progress.js';
import { readProgress, saveProgress } from './storage.js';

export function init() {
  for (const quiz of document.querySelectorAll('[data-quiz]')) {
    const questions = [...quiz.querySelectorAll('.quiz-question')];
    const solved = new Set();
    const summary = document.createElement('p');
    summary.className = 'status quiz-summary';
    summary.setAttribute('role', 'status');
    quiz.append(summary);

    questions.forEach((question, i) => {
      const correctIndex = Number(question.dataset.correct);
      const feedback = question.querySelector('.quiz-feedback');
      const answer = question.querySelector('.quiz-answer');
      if (answer) answer.hidden = true;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'button button-light';
      button.textContent = 'Responder';
      feedback.before(button);

      button.addEventListener('click', () => {
        const selected = question.querySelector('input[type="radio"]:checked');
        feedback.hidden = false;
        question.classList.remove('correct', 'wrong');
        if (!selected) {
          feedback.textContent = 'Escolha uma das opções.';
          return;
        }
        if (Number(selected.value) === correctIndex) {
          question.classList.add('correct');
          feedback.textContent = 'Certo!';
          // The explanation already comes ready (and escaped) from the build, inside the <details>.
          if (answer) {
            answer.hidden = false;
            answer.open = true;
          }
          solved.add(i);
        } else {
          question.classList.add('wrong');
          feedback.textContent = 'Ainda não. Releia a pergunta e tente outra opção.';
          if (answer) {
            answer.open = false;
            answer.hidden = true;
          }
          solved.delete(i);
        }
        if (solved.size === questions.length) {
          saveProgress(recordQuiz(readProgress(), quiz.dataset.quiz));
          summary.textContent = 'Quiz concluído. Você acertou todas!';
        } else {
          summary.textContent = `${solved.size} de ${questions.length} certas.`;
        }
      });
    });
  }
}
