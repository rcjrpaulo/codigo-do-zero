// Builds the Content-Security-Policy from the config.
// Default: everything from our own origin only. Google domains only get in when AdSense/GA4 are configured.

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
 * @param config  already validated config
 * @param opts { python: boolean (the page runs WebAssembly), header: boolean (includes directives that do not work in <meta>) }
 */
export function buildCsp(config, opts = {}) {
  const script = ["'self'"];
  // Pyodide is WebAssembly. 'wasm-unsafe-eval' allows ONLY the compilation of WebAssembly;
  // JavaScript's eval() and new Function() remain forbidden (there is no 'unsafe-eval').
  if (opts.python) script.push("'wasm-unsafe-eval'");
  const style = ["'self'"];
  const img = ["'self'", 'data:'];
  const connect = ["'self'"];
  const frame = [];
  if (config.hasAds) {
    script.push(...GOOGLE_ADS.script);
    frame.push(...GOOGLE_ADS.frame);
    connect.push(...GOOGLE_ADS.connect);
    img.push(...GOOGLE_ADS.img);
    style.push("'unsafe-inline'"); // AdSense injects inline styles into the ad units
  }
  if (config.hasAnalytics) {
    script.push(...GOOGLE_GA.script);
    connect.push(...GOOGLE_GA.connect);
    img.push(...GOOGLE_GA.img);
  }
  const unique = l => [...new Set(l)].join(' ');
  const directives = [
    "default-src 'self'",
    `script-src ${unique(script)}`,
    `style-src ${unique(style)}`,
    `img-src ${unique(img)}`,
    "font-src 'self'",
    `connect-src ${unique(connect)}`,
    "worker-src 'self'",
    "manifest-src 'self'",
    `frame-src ${frame.length ? unique(frame) : "'none'"}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ];
  if (opts.header) directives.push("frame-ancestors 'none'");
  return directives.join('; ');
}

/** Content of dist/_headers (Cloudflare Pages / Netlify). */
export function buildHeaders(config) {
  const base = config.basePath || '';
  return [
    `${base}/*`,
    `  Content-Security-Policy: ${buildCsp(config, { python: true, header: true })}`,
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
