// Consentimento (LGPD) para anúncios e estatísticas. Só é carregado quando o site tem AdSense ou GA4 configurado.
// Regras: nada de terceiros antes do aceite; opções separadas; recusar é tão fácil quanto aceitar;
// nenhuma caixa pré-marcada; dá para mudar depois em "Preferências de privacidade" (rodapé).
import { lerConsentimento, gravarConsentimento } from './armazenamento.js';
import { botao, el } from './dom.js';

const dados = document.documentElement.dataset;
const BASE = dados.base || '';
const ADS = /^ca-pub-\d{10,20}$/.test(dados.ads || '') ? dados.ads : '';
const GA = /^G-[A-Z0-9]{4,20}$/.test(dados.ga || '') ? dados.ga : '';
const NPA = 'adsNpa' in dados;
let carregouAds = false;
let carregouGa = false;

window.dataLayer = window.dataLayer || [];
/** O gtag.js só entende o objeto `arguments`, não uma lista: por isso não usamos (...args). */
function gtag() {
  window.dataLayer.push(arguments);
}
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

function carregarEstatisticas() {
  if (carregouGa) return;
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

function preencherEspaco(espaco) {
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

function carregarAnuncios() {
  if (carregouAds) return;
  carregouAds = true;
  window.adsbygoogle = window.adsbygoogle || [];
  if (NPA) window.adsbygoogle.requestNonPersonalizedAds = 1;
  const s = script(`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADS)}`);
  s.crossOrigin = 'anonymous';
  for (const espaco of document.querySelectorAll('.ad-slot[data-ad-slot]'))
    if (/^\d{6,20}$/.test(espaco.dataset.adSlot)) preencherEspaco(espaco);
}

function aplicar(c) {
  const anuncios = !!(ADS && c?.anuncios);
  const estatisticas = !!(GA && c?.estatisticas);
  const permissao = sim => (sim ? 'granted' : 'denied');
  gtag('consent', 'update', {
    ad_storage: permissao(anuncios),
    ad_user_data: permissao(anuncios),
    ad_personalization: permissao(anuncios && !NPA),
    analytics_storage: permissao(estatisticas),
  });
  if (estatisticas) carregarEstatisticas();
  if (anuncios) carregarAnuncios();
}

function apagarCookiesDeEstatistica() {
  for (const par of document.cookie.split(';')) {
    const nome = par.split('=')[0].trim();
    if (!nome.startsWith('cdz_ga')) continue;
    for (const caminho of new Set([BASE || '/', '/']))
      document.cookie = `${nome}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=${caminho}`;
  }
}

function montarTexto() {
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
  return texto;
}

/** Uma caixa por finalidade em uso. Nunca pré-marcada: só reflete uma escolha já feita por você. */
function montarOpcoes(atual) {
  const lista = el('div', 'consentimento-opcoes');
  lista.hidden = true;
  const caixas = {};
  const opcao = (chave, rotulo, descricao) => {
    const caixa = el('input');
    caixa.type = 'checkbox';
    caixa.checked = !!atual?.[chave];
    caixas[chave] = caixa;
    const span = el('span');
    span.append(el('strong', '', rotulo), ' ', el('span', 'nota', descricao));
    const label = el('label', 'consentimento-opcao');
    label.append(caixa, span);
    lista.append(label);
  };
  if (ADS) opcao('anuncios', 'Anúncios', NPA ? 'Google AdSense, sempre não personalizados.' : 'Google AdSense.');
  if (GA) opcao('estatisticas', 'Estatísticas', 'Google Analytics, para medir visitas.');
  return { lista, caixas };
}

let painel = null;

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

function montarBotoes({ lista, caixas }) {
  const barra = el('div', 'consentimento-botoes');
  const recusar = botao('Recusar tudo');
  const aceitar = botao('Aceitar tudo');
  const escolher = botao('Escolher', 'botao-leve');
  barra.append(recusar, aceitar, escolher);
  recusar.addEventListener('click', () => decidir(false, false));
  aceitar.addEventListener('click', () => decidir(!!ADS, !!GA));
  escolher.addEventListener('click', () => {
    if (!lista.hidden) {
      decidir(!!caixas.anuncios?.checked, !!caixas.estatisticas?.checked);
      return;
    }
    lista.hidden = false;
    escolher.textContent = 'Salvar escolhas';
    (caixas.anuncios || caixas.estatisticas).focus();
  });
  return barra;
}

function abrir() {
  if (painel) {
    painel.querySelector('button').focus();
    return;
  }
  painel = el('section', 'consentimento');
  painel.setAttribute('role', 'dialog');
  painel.setAttribute('aria-modal', 'false');
  painel.setAttribute('aria-labelledby', 'consentimento-titulo');
  const titulo = el('h2', '', 'Sua privacidade');
  titulo.id = 'consentimento-titulo';
  const opcoes = montarOpcoes(lerConsentimento());
  painel.append(titulo, montarTexto(), opcoes.lista, montarBotoes(opcoes));
  document.body.append(painel);
}

export function iniciar() {
  if (!ADS && !GA) return;
  for (const b of document.querySelectorAll('[data-abrir-consentimento]')) b.addEventListener('click', abrir);
  const c = lerConsentimento();
  if (c) aplicar(c);
  else abrir();
}
