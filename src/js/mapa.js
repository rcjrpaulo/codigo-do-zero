// Carrega o mapa do curso (gerado pelo build) e confere o formato antes de usar.
const dados = document.documentElement.dataset;
let promessa = null;

const soTextos = lista => (Array.isArray(lista) ? lista.filter(x => typeof x === 'string') : []);

function conferirAula(a) {
  if (typeof a?.slug !== 'string' || typeof a.titulo !== 'string') return null;
  return {
    slug: a.slug,
    titulo: a.titulo,
    minutos: Number.isFinite(a.minutos) ? a.minutos : 0,
    publicada: a.publicada === true,
    exercicios: soTextos(a.exercicios),
  };
}

function conferirModulo(mod) {
  if (typeof mod?.id !== 'string' || typeof mod.titulo !== 'string' || !Array.isArray(mod.aulas)) return null;
  const aulas = mod.aulas.map(conferirAula);
  return aulas.includes(null) ? null : { id: mod.id, titulo: mod.titulo, aulas };
}

/** O mapa só com o que esperamos, ou null se o arquivo não tem o formato certo. */
function conferir(m) {
  if (!Array.isArray(m?.modulos)) return null;
  const modulos = m.modulos.map(conferirModulo);
  if (modulos.includes(null)) return null;
  return { curso: typeof m.curso === 'string' ? m.curso : 'Python do Zero', modulos, extras: soTextos(m.extras) };
}

export function carregarMapa() {
  if (!promessa) {
    promessa = fetch(`${dados.ativos || '/'}dados/curso.json`, { credentials: 'same-origin' })
      .then(r => (r.ok ? r.json() : null))
      .then(conferir)
      .catch(() => null);
  }
  return promessa;
}
