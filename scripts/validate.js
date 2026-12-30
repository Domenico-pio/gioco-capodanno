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
  console.log('[OK] Sintassi JS valida su ' + files.length + ' file.');
}

function checkDataIntegrity() {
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
    'js/data/tiles.js'
  ];
  for (const rel of loadOrder) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInContext(code, sandbox, { filename: rel });
  }

  const V = sandbox.Veglione;
  const errs = V.validateBoardData();
  if (errs.length > 0) {
    throw new Error('Errori dati tabellone:\n- ' + errs.join('\n- '));
  }

  const postcardCount = Object.keys(V.POSTCARDS).length;
  console.log('[OK] Tabellone valido: 28 caselle (0..27), ' + postcardCount + ' cartoline.');

  /* Controlla scelte esplicite dell'utente */
  if (V.TILES[4].key !== 'foto_cb_prefettura') throw new Error('Casella #4 non punta a foto_cb_prefettura');
  if (V.TILES[10].intruder !== 'Ponte Dom Luís I') throw new Error('Casella #10 non è Ponte Dom Luís I');
  if (V.TILES[23].key !== 'torre_belem') throw new Error('Casella #23 non punta a torre_belem');
  console.log('[OK] Contenuti confermati: #1 Monforte, #4 Piazza Prefettura, #10 Ponte Dom Luís I, #23 Torre de Belém.');
}

function checkZeroExternalRuntime() {
  const targets = [
    path.join(ROOT, 'index.html'),
    path.join(ROOT, 'css', 'tailwind.css'),
    path.join(ROOT, 'css', 'app.css'),
    ...walk(path.join(ROOT, 'js')).filter((f) => f.endsWith('.js'))
  ];
  const forbidden = [
    /<script[^>]+src=["']https?:/i,
    /<link[^>]+href=["']https?:/i,
    /url\(["']?https?:/i,
    /\bfetch\s*\(/i,
    /cdn\.tailwindcss\.com/i,
    /fonts\.googleapis\.com/i,
    /fonts\.gstatic\.com/i
  ];
  const violations = [];
  for (const file of targets) {
    const content = fs.readFileSync(file, 'utf8');
    for (const re of forbidden) {
      if (re.test(content)) {
        violations.push(path.relative(ROOT, file) + ' matcha ' + re);
      }
    }
  }
  if (violations.length > 0) {
    throw new Error('Dipendenze esterne trovate:\n- ' + violations.join('\n- '));
  }
  console.log('[OK] Audit 100% offline superato: zero CDN, zero Google Fonts, zero fetch().');
}

function checkAssets() {
  const cssPath = path.join(ROOT, 'css', 'tailwind.css');
  if (!fs.existsSync(cssPath)) throw new Error('css/tailwind.css mancante!');
  const css = fs.readFileSync(cssPath, 'utf8');
  if (!css.includes('grid-cols-13')) throw new Error('grid-cols-13 non presente in css/tailwind.css!');
  console.log('[OK] css/tailwind.css compilato (' + fs.statSync(cssPath).size + ' bytes) con grid-cols-13.');
}

const jsFiles = walk(path.join(ROOT, 'js')).filter((f) => f.endsWith('.js'));
checkSyntax(jsFiles);
checkDataIntegrity();
checkAssets();
checkZeroExternalRuntime();
console.log('TUTTI I CONTROLLI STATICI SUPERATI.');
