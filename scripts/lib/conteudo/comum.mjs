// O que mais de um leitor de conteúdo usa.

/** Endereço: minúsculas sem acento, números e hífen. */
export const RE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const temTexto = blocos => blocos.some(b => b.tipo === 'codigo' || b.linhas.some(l => l.trim() !== ''));
