// Monta a Content-Security-Policy a partir do config.
// Padrão: tudo só da própria origem. Domínios do Google só entram quando AdSense/GA4 estão configurados.

const GOOGLE_ADS = {
  script: [
    'https://pagead2.googlesyndication.com',
    'https://*.googlesyndication.com',
    'https://*.doubleclick.net',
    'https://www.googletagservices.com',
    'https://*.adtrafficquality.google',
    'https://www.google.com',
    'https://www.gstatic.com',
  ],
  frame: [
    'https://googleads.g.doubleclick.net',
    'https://*.googlesyndication.com',
    'https://*.doubleclick.net',
    'https://www.google.com',
    'https://*.adtrafficquality.google',
  ],
  connect: [
    'https://*.googlesyndication.com',
    'https://*.doubleclick.net',
    'https://*.adtrafficquality.google',
    'https://www.google.com',
    'https://*.google.com',
  ],
  img: ['https:'],
};
const GOOGLE_GA = {
  script: ['https://www.googletagmanager.com'],
  connect: ['https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://www.googletagmanager.com'],
  img: ['https://*.google-analytics.com', 'https://www.googletagmanager.com'],
};

/**
 * @param config  config já conferido
 * @param op { python: boolean (a página roda WebAssembly), cabecalho: boolean (inclui diretivas que não valem em <meta>) }
 */
export function montarCsp(config, op = {}) {
  const script = ["'self'"];
  // O Pyodide é WebAssembly. 'wasm-unsafe-eval' libera SÓ a compilação de WebAssembly;
  // eval() e new Function() de JavaScript continuam proibidos (não há 'unsafe-eval').
  if (op.python) script.push("'wasm-unsafe-eval'");
  const style = ["'self'"];
  const img = ["'self'", 'data:'];
  const connect = ["'self'"];
  const frame = [];
  if (config.temAnuncios) {
    script.push(...GOOGLE_ADS.script);
    frame.push(...GOOGLE_ADS.frame);
    connect.push(...GOOGLE_ADS.connect);
    img.push(...GOOGLE_ADS.img);
    style.push("'unsafe-inline'"); // o AdSense injeta estilos em linha nos blocos de anúncio
  }
  if (config.temEstatisticas) {
    script.push(...GOOGLE_GA.script);
    connect.push(...GOOGLE_GA.connect);
    img.push(...GOOGLE_GA.img);
  }
  const unico = l => [...new Set(l)].join(' ');
  const diretivas = [
    "default-src 'self'",
    `script-src ${unico(script)}`,
    `style-src ${unico(style)}`,
    `img-src ${unico(img)}`,
    "font-src 'self'",
    `connect-src ${unico(connect)}`,
    "worker-src 'self'",
    "manifest-src 'self'",
    `frame-src ${frame.length ? unico(frame) : "'none'"}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ];
  if (op.cabecalho) diretivas.push("frame-ancestors 'none'");
  return diretivas.join('; ');
}

/** Conteúdo de dist/_headers (Cloudflare Pages / Netlify). */
export function montarHeaders(config) {
  const base = config.basePath || '';
  return [
    `${base}/*`,
    `  Content-Security-Policy: ${montarCsp(config, { python: true, cabecalho: true })}`,
    '  X-Content-Type-Options: nosniff',
    '  X-Frame-Options: DENY',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
    '  Strict-Transport-Security: max-age=31536000; includeSubDomains',
    '  Cross-Origin-Opener-Policy: same-origin',
    '',
    `${base}/assets/*`,
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
  ].join('\n');
}
