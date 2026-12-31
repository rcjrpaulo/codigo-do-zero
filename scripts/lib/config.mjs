// Lê e confere site.config.json. Tudo o que entra em HTML, CSP ou URL é validado aqui.
import { readFileSync } from 'node:fs';
import { urlSegura } from '../../src/js/nucleo/escape.js';

const texto = v => (typeof v === 'string' ? v.trim() : '');
const objeto = v => (v && typeof v === 'object' ? v : {});

const RE_BASE_URL = /^https:\/\/[a-z0-9.-]+(\/[a-z0-9._~-]+)*$/i;
const RE_BASE_URL_LOCAL = /^http:\/\/localhost(:\d+)?(\/[a-z0-9._~-]+)*$/i;
const POSICOES_DE_ANUNCIO = ['conteudo'];

/** Regras dos campos simples: [o que está errado, mensagem]. Campo opcional vazio é aceito. */
const REGRAS = [
  [c => c.nome.length > 40 || /[<>]/.test(c.nome), 'nome: até 40 caracteres, sem < ou >'],
  [
    c => !RE_BASE_URL.test(c.baseUrl) && !RE_BASE_URL_LOCAL.test(c.baseUrl),
    'baseUrl: precisa ser um endereço https:// sem barra no fim',
  ],
  [c => !/^(\/[a-z0-9][a-z0-9._-]*)*$/i.test(c.basePath), 'basePath: vazio ou no formato /pasta'],
  [c => c.baseUrl && !c.baseUrl.endsWith(c.basePath), 'baseUrl precisa terminar com o basePath'],
  [
    c => c.emailContato && !/^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(c.emailContato),
    'emailContato: e-mail inválido',
  ],
  [
    c => c.adsenseClient && !/^ca-pub-\d{10,20}$/.test(c.adsenseClient),
    'adsenseClient: formato esperado ca-pub-0000000000000000',
  ],
  [c => c.ga4Id && !/^G-[A-Z0-9]{4,20}$/.test(c.ga4Id), 'ga4Id: formato esperado G-XXXXXXXXXX'],
  [
    c => c.pixChave.length > 140 || /[<>"'`\s]/.test(c.pixChave),
    'pixChave: até 140 caracteres, sem espaços, aspas ou < >',
  ],
];

function lerSlots(bruto, erros) {
  const slots = {};
  for (const [nome, id] of Object.entries(objeto(bruto))) {
    if (!POSICOES_DE_ANUNCIO.includes(nome))
      erros.push(`adsenseSlots: posição desconhecida "${nome}" (aceita: ${POSICOES_DE_ANUNCIO.join(', ')})`);
    else if (!/^\d{6,20}$/.test(String(id)))
      erros.push(`adsenseSlots.${nome}: precisa ser o número do bloco de anúncio`);
    else slots[nome] = String(id);
  }
  return slots;
}

function lerAfiliados(bruto, erros) {
  const lista = [];
  for (const [chave, item] of Object.entries(objeto(bruto))) {
    const url = urlSegura(item?.url);
    if (!/^[a-z0-9-]{1,40}$/.test(chave) || !/^https:\/\//i.test(url || '') || !texto(item?.rotulo)) {
      erros.push(`afiliados.${chave}: precisa de "rotulo" e de "url" começando com https://`);
      continue;
    }
    const [rotulo, descricao] = [texto(item.rotulo).slice(0, 80), texto(item.descricao).slice(0, 200)];
    lista.push({ chave, url, rotulo, descricao });
  }
  return lista;
}

export function conferirConfig(bruto) {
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
  const erros = REGRAS.filter(([errado]) => errado(c)).map(([, mensagem]) => mensagem);
  c.adsenseSlots = lerSlots(bruto.adsenseSlots, erros);
  c.afiliados = lerAfiliados(bruto.afiliados, erros);
  if (erros.length) throw new Error(`site.config.json inválido:\n  - ${erros.join('\n  - ')}`);
  c.temAnuncios = !!c.adsenseClient;
  c.temEstatisticas = !!c.ga4Id;
  c.temConsentimento = c.temAnuncios || c.temEstatisticas;
  return c;
}

export function lerConfig(caminho) {
  return conferirConfig(JSON.parse(readFileSync(caminho, 'utf8')));
}
