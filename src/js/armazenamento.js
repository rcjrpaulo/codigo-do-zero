// Acesso ao localStorage. Regras deste arquivo:
//  - toda chave do site começa com "cdz:" (em rcjrpaulo.github.io outros sites dividem a mesma origem);
//  - nada lido daqui é confiável: tudo passa por validação antes de ser usado;
//  - apagar remove SÓ as chaves com o prefixo; a limpeza geral do armazenamento nunca é usada.
import {
  validarProgresso,
  progressoVazio,
  validarRascunhos,
  limparNome,
  ehIdDeExercicio,
  LIMITES,
} from './nucleo/progresso.js';

export const PREFIXO = 'cdz:';
const CHAVE_PROGRESSO = `${PREFIXO}progresso`;
const CHAVE_NOME = `${PREFIXO}nome`;
const CHAVE_CONSENTIMENTO = `${PREFIXO}consentimento`;
const PREFIXO_RASCUNHO = `${PREFIXO}rascunho:`;

function ler(chave) {
  try {
    return window.localStorage.getItem(chave);
  } catch {
    return null;
  }
}
function gravar(chave, valor) {
  try {
    window.localStorage.setItem(chave, valor);
    return true;
  } catch {
    return false;
  }
}
function remover(chave) {
  try {
    window.localStorage.removeItem(chave);
  } catch {
    /* sem armazenamento */
  }
}
function lerJson(chave, limite = 400000) {
  const texto = ler(chave);
  if (typeof texto !== 'string' || texto.length > limite) return null;
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}

export function lerProgresso() {
  const r = validarProgresso(lerJson(CHAVE_PROGRESSO));
  return r.ok ? r.progresso : progressoVazio();
}
export function gravarProgresso(progresso) {
  const ok = gravar(CHAVE_PROGRESSO, JSON.stringify(validarProgresso(progresso).progresso));
  document.dispatchEvent(new CustomEvent('cdz:progresso'));
  return ok;
}

export function lerRascunho(id) {
  if (!ehIdDeExercicio(id)) return null;
  const texto = ler(PREFIXO_RASCUNHO + id);
  return typeof texto === 'string' && texto.length <= LIMITES.tamanhoRascunho ? texto : null;
}
export function gravarRascunho(id, codigo) {
  if (!ehIdDeExercicio(id) || typeof codigo !== 'string' || codigo.length > LIMITES.tamanhoRascunho) return false;
  return gravar(PREFIXO_RASCUNHO + id, codigo);
}
export function removerRascunho(id) {
  if (ehIdDeExercicio(id)) remover(PREFIXO_RASCUNHO + id);
}
function chavesDoSite() {
  const chaves = [];
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const c = window.localStorage.key(i);
      if (typeof c === 'string' && c.startsWith(PREFIXO)) chaves.push(c);
    }
  } catch {
    /* sem armazenamento */
  }
  return chaves;
}
export function todosOsRascunhos() {
  const bruto = {};
  for (const chave of chavesDoSite()) {
    if (chave.startsWith(PREFIXO_RASCUNHO)) bruto[chave.slice(PREFIXO_RASCUNHO.length)] = ler(chave);
  }
  return validarRascunhos(bruto);
}

export function lerNome() {
  return limparNome(ler(CHAVE_NOME) || '');
}
export function gravarNome(nome) {
  return gravar(CHAVE_NOME, limparNome(nome));
}

/** @returns {{anuncios:boolean, estatisticas:boolean, em:string} | null} */
export function lerConsentimento() {
  const c = lerJson(CHAVE_CONSENTIMENTO, 500);
  if (!c || typeof c !== 'object' || Array.isArray(c) || c.v !== 1) return null;
  if (typeof c.anuncios !== 'boolean' || typeof c.estatisticas !== 'boolean') return null;
  return { anuncios: c.anuncios, estatisticas: c.estatisticas, em: typeof c.em === 'string' ? c.em.slice(0, 30) : '' };
}
export function gravarConsentimento(anuncios, estatisticas) {
  return gravar(
    CHAVE_CONSENTIMENTO,
    JSON.stringify({ v: 1, anuncios: !!anuncios, estatisticas: !!estatisticas, em: new Date().toISOString() })
  );
}

/** Apaga tudo o que ESTE site guardou (só chaves com o prefixo). Devolve quantas chaves removeu. */
export function apagarTudo() {
  const chaves = chavesDoSite();
  for (const c of chaves) remover(c);
  document.dispatchEvent(new CustomEvent('cdz:progresso'));
  return chaves.length;
}
