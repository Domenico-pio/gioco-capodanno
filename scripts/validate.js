/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function checkSyntax(files) {
  for (const f of files) {
    execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
  }
  console.log('[OK] Sintassi JS valida su ' + files.length + ' file (client + server).');
}

function checkDataAndAntiSpoiler() {
  const sandbox = {
    window: {},
    document: { addEventListener: () => {} },
    console
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);

  const loadOrder = [
    'js/config.js',
    'js/icons.js',
    'js/data/postcards.js',
    'js/data/wheel.js',
    'js/data/challenge-pool.js'
  ];
  for (const rel of loadOrder) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInContext(code, sandbox, { filename: rel });
  }

  const V = sandbox.Veglione;
  const errs = V.validateGameData();
  if (errs.length > 0) {
    throw new Error('Errori dati / anti-spoiler:\n- ' + errs.join('\n- '));
  }

  let totalChallenges = 0;
  const summary = [];
  for (const cid of Object.keys(V.CHALLENGE_POOL)) {
    const n = V.CHALLENGE_POOL[cid].length;
    totalChallenges += n;
    summary.push(cid + ':' + n);
  }
  console.log('[OK] Ruota 18 spicchi & Archivio valido (' + totalChallenges + ' sfide/eventi): ' + summary.join(', '));
  console.log('[OK] Controllo anti-spoiler superato + curiosity presenti su tutte le ' + Object.keys(V.POSTCARDS).length + ' cartoline.');
}

function checkAssets() {
  const cssPath = path.join(ROOT, 'css', 'tailwind.css');
  if (!fs.existsSync(cssPath)) throw new Error('css/tailwind.css mancante!');
  const css = fs.readFileSync(cssPath, 'utf8');
  if (!css.includes('grid-cols-13')) throw new Error('grid-cols-13 mancante in css/tailwind.css!');
  if (!fs.existsSync(path.join(ROOT, 'play.html'))) throw new Error('play.html mancante!');

  /* Controlla che nessun <rect> in js/icons.js abbia perso width o height (bug cilindro) */
  const iconsCode = fs.readFileSync(path.join(ROOT, 'js', 'icons.js'), 'utf8');
  const rectMatches = iconsCode.match(/<rect\b[^>]*>/g) || [];
  for (const r of rectMatches) {
    if (!/\bwidth=/.test(r) || !/\bheight=/.test(r)) {
      throw new Error('SVG <rect> senza width/height in js/icons.js: ' + r);
    }
  }
  const { scanImageMap } = require('../server/network');
  const imgMap = scanImageMap(ROOT);
  console.log('[OK] css/tailwind.css compilato (' + fs.statSync(cssPath).size + ' bytes) • ' + rectMatches.length + ' <rect> SVG integri • ' + Object.keys(imgMap).length + ' foto reali trovate in img/.');
}

function checkZeroExternalRuntime() {
  const targets = [
    path.join(ROOT, 'index.html'),
    path.join(ROOT, 'play.html'),
    path.join(ROOT, 'css', 'tailwind.css'),
    path.join(ROOT, 'css', 'app.css'),
    ...walk(path.join(ROOT, 'js')).filter((f) => f.endsWith('.js'))
  ];
  const forbidden = [
    /<script[^>]+src=["']https?:/i,
    /<link[^>]+href=["']https?:/i,
    /url\(["']?https?:/i,
    /\bfetch\s*\(\s*["']https?:/i,
    /cdn\.tailwindcss\.com/i,
    /fonts\.googleapis\.com/i,
    /fonts\.gstatic\.com/i
  ];
  const violations = [];
  for (const file of targets) {
    const content = fs.readFileSync(file, 'utf8');
    for (const re of forbidden) {
      if (re.test(content)) violations.push(path.relative(ROOT, file) + ' matcha ' + re);
    }
  }
  if (violations.length > 0) {
    throw new Error('Dipendenze esterne trovate:\n- ' + violations.join('\n- '));
  }
  console.log('[OK] Audit 100% offline superato: zero CDN, zero Google Fonts, zero fetch esterni.');
}

const jsFiles = [
  ...walk(path.join(ROOT, 'js')).filter((f) => f.endsWith('.js')),
  ...walk(path.join(ROOT, 'server')).filter((f) => f.endsWith('.js'))
];
checkSyntax(jsFiles);
checkDataAndAntiSpoiler();
checkAssets();
checkZeroExternalRuntime();
console.log('TUTTI I CONTROLLI STATICI SUPERATI.');
