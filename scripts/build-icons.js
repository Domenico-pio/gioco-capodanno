/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const UI_DIR = path.join(ROOT, 'assets', 'icons');
const PAWN_DIR = path.join(ROOT, 'assets', 'icons', 'pawns');
const OUT_FILE = path.join(ROOT, 'js', 'icons.js');

const PAWN_META = [
  { id: 'calice', label: 'Calice' },
  { id: 'fuochi', label: 'Fuochi' },
  { id: 'stella', label: 'Stella' },
  { id: 'campana', label: 'Campana' },
  { id: 'cilindro', label: 'Cilindro' },
  { id: 'orologio', label: 'Orologio' },
  { id: 'uva', label: 'Uva' },
  { id: 'festa', label: 'Festa' }
];

function cleanSvg(raw) {
  return raw
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\r?\n/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/<svg\b([^>]*)>/i, (_, attrs) => {
      const cleaned = attrs
        .replace(/\sclass="[^"]*"/g, '')
        .replace(/\swidth="[^"]*"/g, '')
        .replace(/\sheight="[^"]*"/g, '');
      return '<svg' + cleaned + '>';
    })
    .trim();
}

function build() {
  const icons = {};
  const uiFiles = fs.readdirSync(UI_DIR).filter((f) => f.endsWith('.svg')).sort();
  for (const file of uiFiles) {
    const name = path.basename(file, '.svg');
    icons[name] = cleanSvg(fs.readFileSync(path.join(UI_DIR, file), 'utf8'));
  }

  const pawns = {};
  const pawnList = [];
  for (const meta of PAWN_META) {
    const fp = path.join(PAWN_DIR, meta.id + '.svg');
    if (!fs.existsSync(fp)) {
      throw new Error('Pedina SVG mancante: ' + fp);
    }
    const svg = cleanSvg(fs.readFileSync(fp, 'utf8'));
    pawns[meta.id] = svg;
    pawnList.push({ id: meta.id, label: meta.label });
  }

  const banner = [
    '/* File generato automaticamente da scripts/build-icons.js — non modificare a mano. */',
    '(function (V) {',
    "  'use strict';",
    '',
    '  V.ICONS = ' + JSON.stringify(icons, null, 2) + ';',
    '  V.PAWN_SVGS = ' + JSON.stringify(pawns, null, 2) + ';',
    '  V.PAWN_ICONS = ' + JSON.stringify(pawnList, null, 2) + ';',
    '',
    '  function injectClass(svg, cls, extraAttrs) {',
    "    if (!svg) return '';",
    "    var attrs = ' aria-hidden=\"true\"';",
    "    if (cls) attrs += ' class=\"' + cls + '\"';",
    "    if (extraAttrs) attrs += ' ' + extraAttrs;",
    "    return svg.replace('<svg ', '<svg' + attrs + ' ');",
    '  }',
    '',
    '  V.icon = function (name, cls) {',
    '    var svg = V.ICONS[name];',
    "    if (!svg) return '';",
    "    return injectClass(svg, cls || 'w-4 h-4 shrink-0');",
    '  };',
    '',
    '  V.pawnIcon = function (id, cls) {',
    '    var svg = V.PAWN_SVGS[id] || V.PAWN_SVGS.calice;',
    "    return injectClass(svg, cls || 'w-5 h-5 shrink-0');",
    '  };',
    '})(window.Veglione = window.Veglione || {});',
    ''
  ].join('\n');

  fs.writeFileSync(OUT_FILE, banner, 'utf8');
  console.log('Generato js/icons.js con ' + uiFiles.length + ' icone UI e ' + pawnList.length + ' pedine SVG.');
}

build();
