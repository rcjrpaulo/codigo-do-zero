// Chaves aceitas no front matter de cada tipo de documento.
export const ESQUEMAS = {
  aula: {
    titulo: { tipo: 'texto', obrigatorio: true, max: 70 },
    descricao: { tipo: 'texto', obrigatorio: true, min: 60, max: 170 },
    minutos: { tipo: 'inteiro', obrigatorio: true, min: 5, max: 180 },
    status: { tipo: 'opcoes', obrigatorio: true, opcoes: ['completo', 'esqueleto'] },
    objetivos: { tipo: 'lista', obrigatorio: true, min: 2 },
    'exercicios-planejados': { tipo: 'lista' },
  },
  exercicio: {
    titulo: { tipo: 'texto', obrigatorio: true, max: 70 },
    descricao: { tipo: 'texto', obrigatorio: true, min: 50, max: 170 },
    assunto: { tipo: 'texto', obrigatorio: true },
    nivel: { tipo: 'opcoes', obrigatorio: true, opcoes: ['facil', 'medio', 'dificil'] },
  },
  erro: {
    titulo: { tipo: 'texto', obrigatorio: true, max: 75 },
    descricao: { tipo: 'texto', obrigatorio: true, min: 60, max: 170 },
    erro: { tipo: 'texto', obrigatorio: true },
    resumo: { tipo: 'texto', obrigatorio: true, max: 200 },
    ordem: { tipo: 'inteiro', obrigatorio: true, min: 1, max: 999 },
  },
  guia: {
    titulo: { tipo: 'texto', obrigatorio: true, max: 75 },
    descricao: { tipo: 'texto', obrigatorio: true, min: 60, max: 170 },
    resumo: { tipo: 'texto', obrigatorio: true, max: 220 },
    ordem: { tipo: 'inteiro', obrigatorio: true, min: 1, max: 999 },
    atualizado: { tipo: 'data', obrigatorio: true },
  },
};
