// Element creation. Text always goes in through textContent: nothing the student writes becomes HTML.

export function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined) e.textContent = text;
  return e;
}

export function button(text, className) {
  const b = el('button', className ? `button ${className}` : 'button', text);
  b.type = 'button';
  return b;
}
