// Criação de elementos. O texto entra sempre com textContent: nada do que o aluno escreve vira HTML.

export function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

export function botao(texto, classe) {
  const b = el('button', classe ? `botao ${classe}` : 'botao', texto);
  b.type = 'button';
  return b;
}
