// Progresso do aluno: formato, validação, sequência de dias, exportar e importar.
// Lógica pura (sem DOM e sem localStorage) para poder ser testada no Node.
//
// Formato guardado (versão 1):
// {
//   v: 1,
//   exercicios: { "<id>": { ok: boolean, t: número de tentativas, em: "AAAA-MM-DD" | null } },
//   quizzes:    { "<slug da aula>": "AAAA-MM-DD" },
//   dias:       ["AAAA-MM-DD", ...]   // dias em que o aluno concluiu alguma coisa
//   ultima:     "<slug da aula>" | null
// }

export const VERSAO = 1;
export const APP = 'codigo-do-zero';
export const LIMITES = {
  tamanhoArquivo: 300000, // caracteres do arquivo importado
  exercicios: 2000,
  quizzes: 500,
  dias: 3700,
  tentativas: 9999,
  rascunhos: 400,
  tamanhoRascunho: 20000,
};

const RE_ID_EXERCICIO = /^[a-z0-9]+(?:-[a-z0-9]+)*\.[a-z0-9]+(?:-[a-z0-9]+)*$/;
const RE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const RE_DATA = /^(\d{4})-(\d{2})-(\d{2})$/;
const PROIBIDAS = new Set(['__proto__', 'constructor', 'prototype']);

export function progressoVazio() {
  return { v: VERSAO, exercicios: {}, quizzes: {}, dias: [], ultima: null };
}

export function dataValida(texto) {
  if (typeof texto !== 'string') return false;
  const m = RE_DATA.exec(texto);
  if (!m) return false;
  const [ano, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (ano < 2020 || ano > 2100) return false;
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  return d.getUTCFullYear() === ano && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia;
}

/** Data local do aparelho em AAAA-MM-DD. */
export function dataLocal(agora = new Date()) {
  const p = n => String(n).padStart(2, '0');
  return `${agora.getFullYear()}-${p(agora.getMonth() + 1)}-${p(agora.getDate())}`;
}

const ehObjetoSimples = o => o !== null && typeof o === 'object' && !Array.isArray(o);
const idExercicioValido = id =>
  typeof id === 'string' &&
  id.length <= 120 &&
  RE_ID_EXERCICIO.test(id) &&
  !id.split('.').some(parte => PROIBIDAS.has(parte));
const slugValido = s => typeof s === 'string' && s.length <= 80 && RE_SLUG.test(s) && !PROIBIDAS.has(s);

/**
 * Recebe qualquer coisa (vinda do localStorage ou de um arquivo importado) e devolve
 * um progresso NOVO e limpo, só com o que é válido. Nunca reaproveita o objeto recebido.
 * @returns {{ok:boolean, progresso:object, descartados:number, motivo?:string}}
 */
export function validarProgresso(bruto) {
  const limpo = progressoVazio();
  if (!ehObjetoSimples(bruto))
    return { ok: false, progresso: limpo, descartados: 0, motivo: 'O conteúdo não é um progresso do Código do Zero.' };
  if (bruto.v !== VERSAO)
    return { ok: false, progresso: limpo, descartados: 0, motivo: 'Versão de progresso desconhecida.' };
  let descartados = 0;

  if (ehObjetoSimples(bruto.exercicios)) {
    const exercicios = Object.create(null);
    let n = 0;
    for (const id of Object.keys(bruto.exercicios)) {
      const item = bruto.exercicios[id];
      if (n >= LIMITES.exercicios || !idExercicioValido(id) || !ehObjetoSimples(item) || typeof item.ok !== 'boolean') {
        descartados += 1;
        continue;
      }
      const t = Number.isInteger(item.t) && item.t >= 0 ? Math.min(item.t, LIMITES.tentativas) : 0;
      const em = dataValida(item.em) ? item.em : null;
      exercicios[id] = { ok: item.ok, t, em };
      n += 1;
    }
    limpo.exercicios = { ...exercicios };
  }

  if (ehObjetoSimples(bruto.quizzes)) {
    const quizzes = Object.create(null);
    let n = 0;
    for (const slug of Object.keys(bruto.quizzes)) {
      if (n >= LIMITES.quizzes || !slugValido(slug) || !dataValida(bruto.quizzes[slug])) {
        descartados += 1;
        continue;
      }
      quizzes[slug] = bruto.quizzes[slug];
      n += 1;
    }
    limpo.quizzes = { ...quizzes };
  }

  if (Array.isArray(bruto.dias)) {
    const dias = new Set();
    for (const d of bruto.dias.slice(0, LIMITES.dias * 2)) {
      if (dataValida(d)) dias.add(d);
      else descartados += 1;
    }
    limpo.dias = [...dias].sort().slice(-LIMITES.dias);
  }

  limpo.ultima = slugValido(bruto.ultima) ? bruto.ultima : null;
  return { ok: true, progresso: limpo, descartados };
}

function marcarDia(p, hoje) {
  if (dataValida(hoje) && !p.dias.includes(hoje)) {
    p.dias = [...p.dias, hoje].sort().slice(-LIMITES.dias);
  }
}

/** Registra uma tentativa de exercício. Devolve um progresso novo. */
export function registrarExercicio(progresso, id, passou, hoje = dataLocal()) {
  const p = validarProgresso(progresso).progresso;
  if (!idExercicioValido(id)) return p;
  const atual = p.exercicios[id] || { ok: false, t: 0, em: null };
  const novo = { ok: atual.ok || !!passou, t: Math.min(atual.t + 1, LIMITES.tentativas), em: atual.em };
  if (passou && !atual.ok) {
    novo.em = dataValida(hoje) ? hoje : null;
    marcarDia(p, hoje);
  }
  p.exercicios = { ...p.exercicios, [id]: novo };
  return p;
}

export function registrarQuiz(progresso, slugAula, hoje = dataLocal()) {
  const p = validarProgresso(progresso).progresso;
  if (!slugValido(slugAula) || !dataValida(hoje)) return p;
  if (!p.quizzes[slugAula]) {
    p.quizzes = { ...p.quizzes, [slugAula]: hoje };
    marcarDia(p, hoje);
  }
  return p;
}

export function registrarVisita(progresso, slugAula) {
  const p = validarProgresso(progresso).progresso;
  if (slugValido(slugAula)) p.ultima = slugAula;
  return p;
}

function diaAnterior(data) {
  const [a, m, d] = data.split('-').map(Number);
  const dt = new Date(Date.UTC(a, m - 1, d - 1));
  return dt.toISOString().slice(0, 10);
}

/**
 * Sequência de dias seguidos de estudo.
 * `atual` vale enquanto o aluno estudou hoje ou ontem (ontem ainda dá tempo de manter).
 */
export function calcularSequencia(dias, hoje = dataLocal()) {
  const conjunto = new Set((dias || []).filter(dataValida));
  let melhor = 0;
  for (const d of conjunto) {
    if (conjunto.has(diaAnterior(d))) continue; // só começa a contar no primeiro dia de cada sequência
    let n = 1;
    let proximo = d;
    for (;;) {
      const [a, m, dd] = proximo.split('-').map(Number);
      proximo = new Date(Date.UTC(a, m - 1, dd + 1)).toISOString().slice(0, 10);
      if (!conjunto.has(proximo)) break;
      n += 1;
    }
    if (n > melhor) melhor = n;
  }
  let atual = 0;
  if (dataValida(hoje)) {
    let cursor = conjunto.has(hoje) ? hoje : diaAnterior(hoje);
    while (conjunto.has(cursor)) {
      atual += 1;
      cursor = diaAnterior(cursor);
    }
  }
  return { atual, melhor, estudouHoje: conjunto.has(hoje), total: conjunto.size };
}

/**
 * Cruza o progresso com o mapa do curso (assets/dados/curso.json).
 * Uma aula está concluída quando todos os exercícios dela foram resolvidos.
 */
export function resumoDoCurso(progresso, mapa) {
  const p = validarProgresso(progresso).progresso;
  const modulos = [];
  let aulasPublicadas = 0,
    aulasConcluidas = 0,
    exerciciosTotal = 0,
    exerciciosFeitos = 0,
    minutosConcluidos = 0,
    minutosTotal = 0;
  let proxima = null;
  for (const mod of mapa?.modulos || []) {
    const aulas = [];
    for (const aula of mod.aulas || []) {
      const ids = aula.exercicios || [];
      const feitos = ids.filter(id => p.exercicios[id]?.ok).length;
      const publicada = aula.publicada !== false;
      const concluida = publicada && ids.length > 0 && feitos === ids.length;
      if (publicada) {
        aulasPublicadas += 1;
        exerciciosTotal += ids.length;
        exerciciosFeitos += feitos;
        minutosTotal += aula.minutos || 0;
        if (concluida) {
          aulasConcluidas += 1;
          minutosConcluidos += aula.minutos || 0;
        } else if (!proxima) proxima = aula.slug;
      }
      aulas.push({
        slug: aula.slug,
        titulo: aula.titulo,
        publicada,
        concluida,
        feitos,
        total: ids.length,
        quiz: !!p.quizzes[aula.slug],
      });
    }
    modulos.push({ id: mod.id, titulo: mod.titulo, aulas });
  }
  const completo = aulasPublicadas > 0 && aulasConcluidas === aulasPublicadas;
  return {
    modulos,
    aulasPublicadas,
    aulasConcluidas,
    exerciciosTotal,
    exerciciosFeitos,
    minutosConcluidos,
    minutosTotal,
    percentual: exerciciosTotal ? Math.floor((exerciciosFeitos / exerciciosTotal) * 100) : 0,
    completo,
    proxima,
    continuar:
      p.ultima && modulos.some(m => m.aulas.some(a => a.slug === p.ultima && a.publicada && !a.concluida))
        ? p.ultima
        : proxima,
  };
}

/**
 * Rascunhos de código: { "<id do exercício>": "código" }. Devolve um objeto novo só com o que é válido.
 * O conteúdo é sempre tratado como texto puro (vai para um <textarea>), nunca como HTML.
 */
export function validarRascunhos(bruto) {
  const limpo = {};
  if (!ehObjetoSimples(bruto)) return limpo;
  let n = 0;
  for (const id of Object.keys(bruto)) {
    const codigo = bruto[id];
    if (n >= LIMITES.rascunhos) break;
    if (!idExercicioValido(id) || typeof codigo !== 'string' || codigo.length > LIMITES.tamanhoRascunho) continue;
    Object.defineProperty(limpo, id, { value: codigo, enumerable: true, writable: true, configurable: true });
    n += 1;
  }
  return limpo;
}

/** Texto do arquivo de exportação. */
export function exportarProgresso(progresso, agora = new Date(), rascunhos = {}) {
  const p = validarProgresso(progresso).progresso;
  return JSON.stringify(
    { app: APP, exportadoEm: agora.toISOString(), progresso: p, rascunhos: validarRascunhos(rascunhos) },
    null,
    2
  );
}

/**
 * Lê o texto de um arquivo importado. Nunca lança erro.
 * @returns {{ok:true, progresso:object, descartados:number} | {ok:false, motivo:string}}
 */
export function importarProgresso(texto) {
  if (typeof texto !== 'string') return { ok: false, motivo: 'Arquivo inválido.' };
  if (texto.length > LIMITES.tamanhoArquivo)
    return { ok: false, motivo: 'O arquivo é grande demais para ser um progresso do Código do Zero.' };
  let dados;
  try {
    dados = JSON.parse(texto);
  } catch {
    return { ok: false, motivo: 'O arquivo não está no formato esperado (JSON).' };
  }
  if (!ehObjetoSimples(dados) || dados.app !== APP || !ehObjetoSimples(dados.progresso)) {
    return { ok: false, motivo: 'Este arquivo não é um progresso exportado pelo Código do Zero.' };
  }
  const r = validarProgresso(dados.progresso);
  if (!r.ok) return { ok: false, motivo: r.motivo };
  return { ok: true, progresso: r.progresso, descartados: r.descartados, rascunhos: validarRascunhos(dados.rascunhos) };
}

/** Junta dois progressos sem perder nada (usado na importação). */
export function juntarProgressos(a, b) {
  const pa = validarProgresso(a).progresso;
  const pb = validarProgresso(b).progresso;
  const exercicios = { ...pa.exercicios };
  for (const [id, item] of Object.entries(pb.exercicios)) {
    const atual = exercicios[id];
    if (!atual) {
      exercicios[id] = item;
      continue;
    }
    const datas = [atual.em, item.em].filter(Boolean).sort();
    exercicios[id] = {
      ok: atual.ok || item.ok,
      t: Math.min(Math.max(atual.t, item.t), LIMITES.tentativas),
      em: datas[0] || null,
    };
  }
  const quizzes = { ...pb.quizzes };
  for (const [slug, data] of Object.entries(pa.quizzes)) {
    quizzes[slug] = quizzes[slug] && quizzes[slug] < data ? quizzes[slug] : data;
  }
  const dias = [...new Set([...pa.dias, ...pb.dias])].sort().slice(-LIMITES.dias);
  return validarProgresso({ v: VERSAO, exercicios, quizzes, dias, ultima: pa.ultima || pb.ultima }).progresso;
}

/** Carga horária honesta: só horas inteiras já cumpridas, arredondando para baixo (mínimo 1 se houver algo). */
export function horasEstimadas(minutos) {
  if (!Number.isFinite(minutos) || minutos <= 0) return 0;
  return Math.max(1, Math.floor(minutos / 60));
}

/** Nome para o certificado: só texto, sem quebras, no máximo 60 caracteres. */
export function limparNome(texto) {
  return String(texto ?? '')
    .replace(/[\u0000-\u001f\u007f<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
}

export const ehIdDeExercicio = id => idExercicioValido(id);
