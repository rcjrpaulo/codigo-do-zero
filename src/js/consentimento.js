// Consentimento (LGPD) para anúncios e estatísticas. Só é carregado quando o site tem AdSense ou GA4 configurado.
// Regras: nada de terceiros antes do aceite; opções separadas; recusar é tão fácil quanto aceitar;
// nenhuma caixa pré-marcada; dá para mudar depois em "Preferências de privacidade" (rodapé).
import { lerConsentimento, gravarConsentimento } from './armazenamento.js';

const dados = document.documentElement.dataset;
const BASE = dados.base || '';
const ADS = /^ca-pub-\d{10,20}$/.test(dados.ads || '') ? dados.ads : '';
const GA = /^G-[A-Z0-9]{4,20}$/.test(dados.ga || '') ? dados.ga : '';
const NPA = 'adsNpa' in dados;
let carregouAds = false;
let carregouGa = false;

window.dataLayer = window.dataLayer || [];
function gtag() {
  window.dataLayer.push(arguments);
} // eslint-disable-line prefer-rest-params
// Consent Mode v2: tudo negado por padrão. Isto só escreve em uma lista local; nenhuma requisição sai daqui.
gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
});

function script(src) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.append(s);
  return s;
}

function aplicar(c) {
  const anuncios = !!(ADS && c && c.anuncios);
  const estatisticas = !!(GA && c && c.estatisticas);
  gtag('consent', 'update', {
    ad_storage: anuncios ? 'granted' : 'denied',
    ad_user_data: anuncios ? 'granted' : 'denied',
    ad_personalization: anuncios && !NPA ? 'granted' : 'denied',
    analytics_storage: estatisticas ? 'granted' : 'denied',
  });
  if (estatisticas && !carregouGa) {
    carregouGa = true;
    gtag('js', new Date());
    gtag('config', GA, {
      anonymize_ip: true,
      cookie_prefix: 'cdz',
      cookie_path: BASE || '/',
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    script(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA)}`);
  }
  if (anuncios && !carregouAds) {
    carregouAds = true;
    window.adsbygoogle = window.adsbygoogle || [];
    if (NPA) window.adsbygoogle.requestNonPersonalizedAds = 1;
    const s = script(
      `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADS)}`
    );
    s.crossOrigin = 'anonymous';
    for (const espaco of document.querySelectorAll('.ad-slot[data-ad-slot]')) {
      if (!/^\d{6,20}$/.test(espaco.dataset.adSlot)) continue;
      espaco.hidden = false;
      const ins = document.createElement('ins');
      ins.className = 'adsbygoogle';
      ins.dataset.adClient = ADS;
      ins.dataset.adSlot = espaco.dataset.adSlot;
      ins.dataset.adFormat = 'auto';
      ins.dataset.fullWidthResponsive = 'true';
      espaco.append(ins);
      window.adsbygoogle.push({});
    }
  }
}

function apagarCookiesDeEstatistica() {
  for (const par of document.cookie.split(';')) {
    const nome = par.split('=')[0].trim();
    if (!nome.startsWith('cdz_ga')) continue;
    for (const caminho of new Set([BASE || '/', '/']))
      document.cookie = `${nome}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=${caminho}`;
  }
}

function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

let painel = null;
function abrir() {
  if (painel) {
    painel.querySelector('button').focus();
    return;
  }
  const atual = lerConsentimento();
  painel = el('section', 'consentimento');
  painel.setAttribute('role', 'dialog');
  painel.setAttribute('aria-modal', 'false');
  painel.setAttribute('aria-labelledby', 'consentimento-titulo');
  const titulo = el('h2', '', 'Sua privacidade');
  titulo.id = 'consentimento-titulo';
  const usos = [
    ADS ? 'mostrar anúncios (que mantêm o site gratuito)' : '',
    GA ? 'saber quais páginas são mais usadas' : '',
  ]
    .filter(Boolean)
    .join(' e ');
  const texto = el(
    'p',
    '',
    `O site funciona sem cadastro e o seu código não sai do aparelho. Com a sua permissão, usamos serviços do Google para ${usos}. Nada disso é carregado antes de você escolher, e recusar não tira nenhum recurso. `
  );
  const link = el('a', '', 'Política de Privacidade');
  link.href = `${BASE}/privacidade/`;
  texto.append(link, '.');

  const opcoes = el('div', 'consentimento-opcoes');
  const caixas = {};
  const opcao = (chave, rotulo, descricao) => {
    const label = el('label', 'consentimento-opcao');
    const caixa = el('input');
    caixa.type = 'checkbox';
    caixa.checked = !!(atual && atual[chave]); // nunca pré-marcada: só reflete uma escolha já feita por você
    caixas[chave] = caixa;
    const span = el('span');
    span.append(el('strong', '', rotulo), ' ', el('span', 'nota', descricao));
    label.append(caixa, span);
    opcoes.append(label);
  };
  if (ADS) opcao('anuncios', 'Anúncios', NPA ? 'Google AdSense, sempre não personalizados.' : 'Google AdSense.');
  if (GA) opcao('estatisticas', 'Estatísticas', 'Google Analytics, para medir visitas.');
  opcoes.hidden = true;

  const botoes = el('div', 'consentimento-botoes');
  const recusar = el('button', 'botao', 'Recusar tudo');
  const aceitar = el('button', 'botao', 'Aceitar tudo');
  const escolher = el('button', 'botao botao-leve', 'Escolher');
  for (const b of [recusar, aceitar, escolher]) b.type = 'button';
  botoes.append(recusar, aceitar, escolher);

  function decidir(anuncios, estatisticas) {
    const antes = lerConsentimento();
    gravarConsentimento(anuncios, estatisticas);
    painel.remove();
    painel = null;
    const retirou = antes && ((antes.anuncios && !anuncios) || (antes.estatisticas && !estatisticas));
    if (retirou) {
      if (!estatisticas) apagarCookiesDeEstatistica();
      window.location.reload(); // recarrega para que os scripts já carregados parem de rodar
      return;
    }
    aplicar(lerConsentimento());
  }
  recusar.addEventListener('click', () => decidir(false, false));
  aceitar.addEventListener('click', () => decidir(!!ADS, !!GA));
  escolher.addEventListener('click', () => {
    if (opcoes.hidden) {
      opcoes.hidden = false;
      escolher.textContent = 'Salvar escolhas';
      (caixas.anuncios || caixas.estatisticas).focus();
      return;
    }
    decidir(!!(caixas.anuncios && caixas.anuncios.checked), !!(caixas.estatisticas && caixas.estatisticas.checked));
  });

  painel.append(titulo, texto, opcoes, botoes);
  document.body.append(painel);
}

export function iniciar() {
  if (!ADS && !GA) return;
  for (const b of document.querySelectorAll('[data-abrir-consentimento]')) b.addEventListener('click', abrir);
  const c = lerConsentimento();
  if (c) aplicar(c);
  else abrir();
}
