// Lê e confere site.config.json. Tudo o que entra em HTML, CSP ou URL é validado aqui.
import { readFileSync } from 'node:fs';
import { urlSegura } from '../../src/js/nucleo/escape.js';

export function conferirConfig(bruto) {
  const erros = [];
  const texto = v => (typeof v === 'string' ? v.trim() : '');
  const c = {
    nome: texto(bruto.nome) || 'Código do Zero',
    baseUrl: texto(bruto.baseUrl).replace(/\/+$/, ''),
    basePath: texto(bruto.basePath).replace(/\/+$/, ''),
    emailContato: texto(bruto.emailContato),
    adsenseClient: texto(bruto.adsenseClient),
    adsenseSlots: {},
    anunciosNaoPersonalizados: bruto.anunciosNaoPersonalizados !== false,
    ga4Id: texto(bruto.ga4Id),
    afiliados: [],
    pixChave: texto(bruto.pixChave),
  };
  if (c.nome.length > 40 || /[<>]/.test(c.nome)) erros.push('nome: até 40 caracteres, sem < ou >');
  if (
    !/^https:\/\/[a-z0-9.-]+(\/[a-z0-9._~-]+)*$/i.test(c.baseUrl) &&
    !/^http:\/\/localhost(:\d+)?(\/[a-z0-9._~-]+)*$/i.test(c.baseUrl)
  )
    erros.push('baseUrl: precisa ser um endereço https:// sem barra no fim');
  if (!/^(\/[a-z0-9][a-z0-9._-]*)*$/i.test(c.basePath)) erros.push('basePath: vazio ou no formato /pasta');
  if (c.baseUrl && !c.baseUrl.endsWith(c.basePath)) erros.push('baseUrl precisa terminar com o basePath');
  if (c.emailContato && !/^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(c.emailContato))
    erros.push('emailContato: e-mail inválido');
  if (c.adsenseClient && !/^ca-pub-\d{10,20}$/.test(c.adsenseClient))
    erros.push('adsenseClient: formato esperado ca-pub-0000000000000000');
  if (c.ga4Id && !/^G-[A-Z0-9]{4,20}$/.test(c.ga4Id)) erros.push('ga4Id: formato esperado G-XXXXXXXXXX');
  if (c.pixChave && (c.pixChave.length > 140 || /[<>"'`\s]/.test(c.pixChave)))
    erros.push('pixChave: até 140 caracteres, sem espaços, aspas ou < >');
  const slots = bruto.adsenseSlots && typeof bruto.adsenseSlots === 'object' ? bruto.adsenseSlots : {};
  for (const [nome, id] of Object.entries(slots)) {
    if (!['conteudo'].includes(nome)) {
      erros.push(`adsenseSlots: posição desconhecida "${nome}" (aceita: conteudo)`);
      continue;
    }
    if (!/^\d{6,20}$/.test(String(id))) {
      erros.push(`adsenseSlots.${nome}: precisa ser o número do bloco de anúncio`);
      continue;
    }
    c.adsenseSlots[nome] = String(id);
  }
  const afiliados = bruto.afiliados && typeof bruto.afiliados === 'object' ? bruto.afiliados : {};
  for (const [chave, item] of Object.entries(afiliados)) {
    const url = urlSegura(item?.url);
    if (!/^[a-z0-9-]{1,40}$/.test(chave) || !url || !/^https:\/\//i.test(url) || !texto(item?.rotulo)) {
      erros.push(`afiliados.${chave}: precisa de "rotulo" e de "url" começando com https://`);
      continue;
    }
    c.afiliados.push({
      chave,
      url,
      rotulo: texto(item.rotulo).slice(0, 80),
      descricao: texto(item.descricao).slice(0, 200),
    });
  }
  if (erros.length) throw new Error(`site.config.json inválido:\n  - ${erros.join('\n  - ')}`);
  c.temAnuncios = !!c.adsenseClient;
  c.temEstatisticas = !!c.ga4Id;
  c.temConsentimento = c.temAnuncios || c.temEstatisticas;
  return c;
}

export function lerConfig(caminho) {
  return conferirConfig(JSON.parse(readFileSync(caminho, 'utf8')));
}
