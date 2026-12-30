/* Mini-Gioco: Le Luminarie di Larino (5/5 + tasto Rigioca senza doppi punti) */
(function (V) {
  'use strict';

  var PIECES = [
    { idx: 0, name: 'Arco Principale', label: 'Oro', hex: '#f5c869', note: 523.25 },
    { idx: 1, name: 'Rosone Centrale', label: 'Rosso', hex: '#fb7185', note: 587.33 },
    { idx: 2, name: 'Stelle Laterali', label: 'Blu', hex: '#60a5fa', note: 659.25 },
    { idx: 3, name: 'Ghirlande & Festoni', label: 'Verde', hex: '#34d399', note: 783.99 },
    { idx: 4, name: 'Corona Superiore', label: 'Viola', hex: '#c084fc', note: 880.0 }
  ];

  function renderSVG(lit) {
    var offStroke = '#2c3a5e';
    var offBulb = '#18223d';
    var p0 = !!lit[0], p1 = !!lit[1], p2 = !!lit[2], p3 = !!lit[3], p4 = !!lit[4];
    var allLit = p0 && p1 && p2 && p3 && p4;

    var c0 = p0 ? '#f5c869' : offStroke, b0 = p0 ? '#fef08a' : offBulb;
    var c1 = p1 ? '#fb7185' : offStroke, b1 = p1 ? '#fecdd3' : offBulb;
    var c2 = p2 ? '#60a5fa' : offStroke, b2 = p2 ? '#bfdbfe' : offBulb;
    var c3 = p3 ? '#34d399' : offStroke, b3 = p3 ? '#a7f3d0' : offBulb;
    var c4 = p4 ? '#c084fc' : offStroke, b4 = p4 ? '#e9d5ff' : offBulb;

    return '<svg viewBox="0 0 560 240" class="w-full max-w-xl mx-auto rounded-2xl bg-[#060917] border-2 '
      + (allLit ? 'border-[#fef08a] larino-all-lit' : 'border-[#d4a63f]/50')
      + ' shadow-2xl" xmlns="http://www.w3.org/2000/svg">'
      + '<defs>'
      + '<filter id="larino-glow-filter" x="-30%" y="-30%" width="160%" height="160%">'
      + '<feGaussianBlur stdDeviation="4.5" result="blur"/>'
      + '<feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>'
      + '</filter>'
      + '<linearGradient id="larino-sky-grad" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0%" stop-color="#050816"/><stop offset="100%" stop-color="#111a3a"/>'
      + '</linearGradient>'
      + '</defs>'
      + '<rect width="560" height="240" fill="url(#larino-sky-grad)"/>'
      + '<rect x="0" y="90" width="72" height="150" fill="#0c1229" stroke="#1e294d" stroke-width="1.5"/>'
      + '<rect x="488" y="90" width="72" height="150" fill="#0c1229" stroke="#1e294d" stroke-width="1.5"/>'
      + '<rect x="16" y="114" width="16" height="24" rx="2" fill="#1b2547"/>'
      + '<rect x="42" y="114" width="16" height="24" rx="2" fill="#1b2547"/>'
      + '<rect x="502" y="114" width="16" height="24" rx="2" fill="#1b2547"/>'
      + '<rect x="528" y="114" width="16" height="24" rx="2" fill="#1b2547"/>'
      + '<polygon points="72,240 185,182 375,182 488,240" fill="#0d152e" stroke="#1f2d54" stroke-width="1.5"/>'
      + '<line x1="280" y1="182" x2="280" y2="240" stroke="#1f2d54" stroke-dasharray="6 6"/>'
      + '<g ' + (p4 ? 'filter="url(#larino-glow-filter)"' : '') + '>'
      + '<path d="M185 50 L210 22 L245 38 L280 12 L315 38 L350 22 L375 50 Z" fill="none" stroke="' + c4 + '" stroke-width="4" stroke-linejoin="round"/>'
      + '<circle cx="210" cy="22" r="5" fill="' + b4 + '"/><circle cx="280" cy="12" r="7" fill="' + b4 + '"/>'
      + '<circle cx="350" cy="22" r="5" fill="' + b4 + '"/><circle cx="245" cy="38" r="4.5" fill="' + b4 + '"/>'
      + '<circle cx="315" cy="38" r="4.5" fill="' + b4 + '"/></g>'
      + '<g ' + (p0 ? 'filter="url(#larino-glow-filter)"' : '') + '>'
      + '<path d="M74 228 L74 130 Q280 26 486 130 L486 228" fill="none" stroke="' + c0 + '" stroke-width="6"/>'
      + '<path d="M98 228 L98 144 Q280 54 462 144 L462 228" fill="none" stroke="' + c0 + '" stroke-width="3.5" stroke-dasharray="10 7"/>'
      + '<circle cx="74" cy="170" r="5" fill="' + b0 + '"/><circle cx="74" cy="204" r="5" fill="' + b0 + '"/>'
      + '<circle cx="486" cy="170" r="5" fill="' + b0 + '"/><circle cx="486" cy="204" r="5" fill="' + b0 + '"/>'
      + '<circle cx="148" cy="92" r="5.5" fill="' + b0 + '"/><circle cx="214" cy="66" r="5.5" fill="' + b0 + '"/>'
      + '<circle cx="280" cy="56" r="6" fill="' + b0 + '"/><circle cx="346" cy="66" r="5.5" fill="' + b0 + '"/>'
      + '<circle cx="412" cy="92" r="5.5" fill="' + b0 + '"/></g>'
      + '<g ' + (p3 ? 'filter="url(#larino-glow-filter)"' : '') + '>'
      + '<path d="M74 142 Q135 184 198 142" fill="none" stroke="' + c3 + '" stroke-width="4.5"/>'
      + '<path d="M362 142 Q425 184 486 142" fill="none" stroke="' + c3 + '" stroke-width="4.5"/>'
      + '<path d="M198 142 Q280 192 362 142" fill="none" stroke="' + c3 + '" stroke-width="4.5"/>'
      + '<circle cx="115" cy="160" r="5" fill="' + b3 + '"/><circle cx="156" cy="160" r="5" fill="' + b3 + '"/>'
      + '<circle cx="240" cy="165" r="5" fill="' + b3 + '"/><circle cx="280" cy="170" r="5.5" fill="' + b3 + '"/>'
      + '<circle cx="320" cy="165" r="5" fill="' + b3 + '"/><circle cx="404" cy="160" r="5" fill="' + b3 + '"/>'
      + '<circle cx="445" cy="160" r="5" fill="' + b3 + '"/></g>'
      + '<g ' + (p2 ? 'filter="url(#larino-glow-filter)"' : '') + '>'
      + '<path d="M148 112 L155 129 L173 129 L159 139 L164 156 L148 146 L132 156 L137 139 L123 129 L141 129 Z" fill="' + b2 + '" stroke="' + c2 + '" stroke-width="2.5"/>'
      + '<path d="M412 112 L419 129 L437 129 L423 139 L428 156 L412 146 L396 156 L401 139 L387 129 L405 129 Z" fill="' + b2 + '" stroke="' + c2 + '" stroke-width="2.5"/>'
      + '<circle cx="112" cy="108" r="4" fill="' + b2 + '"/><circle cx="448" cy="108" r="4" fill="' + b2 + '"/></g>'
      + '<g ' + (p1 ? 'filter="url(#larino-glow-filter)"' : '') + '>'
      + '<circle cx="280" cy="114" r="34" fill="none" stroke="' + c1 + '" stroke-width="4.5"/>'
      + '<circle cx="280" cy="114" r="20" fill="none" stroke="' + c1 + '" stroke-width="2.5" stroke-dasharray="5 4"/>'
      + '<path d="M280 82 L287 107 L312 114 L287 121 L280 146 L273 121 L248 114 L273 107 Z" fill="' + b1 + '" stroke="' + c1 + '" stroke-width="2"/>'
      + '<circle cx="280" cy="114" r="6" fill="' + (p1 ? '#ffffff' : offBulb) + '"/></g>'
      + '</svg>';
  }

  V.Games = V.Games || {};
  V.Games.larino_game = {
    init: function (tile) {
      var done = V.state.tileStatus[tile.id] === 'ok';
      V.state.larinoLit = [done, done, done, done, done];
      V.state.larinoReplay = false;
    },
    replay: function () {
      V.state.larinoLit = [false, false, false, false, false];
      V.state.larinoReplay = true;
      V.sfx.click();
      V.renderChallengeBody();
    },
    toggle: function (idx) {
      var s = V.state;
      var tile = V.TILES[s.activeTileId];
      if (!tile || tile.type !== 'larino_game' || idx < 0 || idx > 4) return;
      if (s.larinoLit[idx]) {
        V.sfx.note(PIECES[idx].note);
        return;
      }
      s.larinoLit[idx] = true;
      V.sfx.note(PIECES[idx].note);
      if (s.larinoLit.every(Boolean)) {
        V.completeMinigameOnce(tile.id, 'Luminarie di Larino accese 5/5!');
      }
      V.renderChallengeBody();
    },
    render: function (tile) {
      var s = V.state;
      var litCount = s.larinoLit.filter(Boolean).length;
      var allLit = litCount === 5;
      var showPrize = allLit && !s.larinoReplay;
      var btns = PIECES.map(function (c) {
        var isOn = !!s.larinoLit[c.idx];
        return '<button type="button" data-larino="' + c.idx + '" class="btn-tv font-black text-sm px-3.5 py-2.5 rounded-xl border-2 shadow-lg inline-flex items-center gap-2 '
          + (isOn ? 'border-white text-[#070b1a]' : 'border-[#d4a63f]/50 text-white bg-[#070b1a]') + '"'
          + (isOn ? ' style="background:' + c.hex + ';"' : '') + '>'
          + '<span class="inline-flex items-center justify-center w-6 h-6 rounded-lg text-xs font-black '
          + (isOn ? 'bg-[#070b1a]/20 text-[#070b1a]' : 'bg-white/10 text-amber-200') + '">' + (c.idx + 1) + '</span>'
          + '<span>' + V.esc(c.name) + ' (' + V.esc(c.label) + ')</span></button>';
      }).join('');

      var topRow = '<div class="flex flex-wrap items-center justify-between gap-2 mb-3">'
        + '<p class="text-base sm:text-lg font-bold text-amber-100">Accendi <strong>tutti e 5 i pezzi</strong> delle Luminarie (click o tasti 1–5)!</p>'
        + '<div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#070b1a] border border-[#f5c869] text-[#fef08a] font-black text-sm">'
        + V.icon('sparkles', 'w-4 h-4') + ' Pezzi: ' + litCount + ' / 5</div></div>';

      if (showPrize) {
        return topRow
          + '<div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">'
          + '<div class="lg:col-span-7">' + renderSVG(s.larinoLit) + '</div>'
          + '<div class="lg:col-span-5 space-y-2">'
          + '<div class="bg-emerald-950/80 border border-emerald-400 rounded-xl px-3 py-2 text-emerald-200 font-black text-sm text-center">'
          + 'Splendido! Tutte le Luminarie sono accese!</div>'
          + V.renderPostcardThumb(tile.key, '')
          + '</div></div>'
          + '<div class="flex flex-wrap justify-center gap-2 mt-3">' + btns + '</div>';
      }

      return topRow
        + renderSVG(s.larinoLit)
        + '<div class="flex flex-wrap justify-center gap-2 mt-3">' + btns + '</div>';
    },
    onClick: function (el) {
      if (el.hasAttribute('data-larino')) {
        this.toggle(parseInt(el.getAttribute('data-larino'), 10));
        return true;
      }
      return false;
    },
    onKey: function (e) {
      if (e.key >= '1' && e.key <= '5') {
        e.preventDefault();
        this.toggle(parseInt(e.key, 10) - 1);
        return true;
      }
      return false;
    }
  };
})(window.Veglione = window.Veglione || {});
