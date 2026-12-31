// Carrega o mapa do curso (gerado pelo build) e confere o formato antes de usar.
const dados = document.documentElement.dataset;
let promessa = null;

function conferir(m) {
  if (!m || typeof m !== 'object' || !Array.isArray(m.modulos)) return null;
  const modulos = [];
  for (const mod of m.modulos) {
    if (!mod || typeof mod.id !== 'string' || typeof mod.titulo !== 'string' || !Array.isArray(mod.aulas)) return null;
    const aulas = [];
    for (const a of mod.aulas) {
      if (!a || typeof a.slug !== 'string' || typeof a.titulo !== 'string') return null;
      aulas.push({
        slug: a.slug,
        titulo: a.titulo,
        minutos: Number.isFinite(a.minutos) ? a.minutos : 0,
        publicada: a.publicada === true,
        exercicios: Array.isArray(a.exercicios) ? a.exercicios.filter(x => typeof x === 'string') : [],
      });
    }
    modulos.push({ id: mod.id, titulo: mod.titulo, aulas });
  }
  return {
    curso: typeof m.curso === 'string' ? m.curso : 'Python do Zero',
    modulos,
    extras: Array.isArray(m.extras) ? m.extras.filter(x => typeof x === 'string') : [],
  };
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
