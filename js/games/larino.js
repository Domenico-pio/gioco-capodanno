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
    var offStroke = '#2c3a5e', offBulb = '#18223d';
    var p0 = !!lit[0], p1 = !!lit[1], p2 = !!lit[2], p3 = !!lit[3], p4 = !!lit[4];
    var allLit = p0 && p1 && p2 && p3 && p4;
    var c0 = p0 ? '#f5c869' : offStroke, b0 = p0 ? '#fef08a' : offBulb;
    var c1 = p1 ? '#fb7185' : offStroke, b1 = p1 ? '#fecdd3' : offBulb;
    var c2 = p2 ? '#60a5fa' : offStroke, b2 = p2 ? '#bfdbfe' : offBulb;
    var c3 = p3 ? '#34d399' : offStroke, b3 = p3 ? '#a7f3d0' : offBulb;
    var c4 = p4 ? '#c084fc' : offStroke, b4 = p4 ? '#e9d5ff' : offBulb;

    return '<svg viewBox="0 0 560 230" class="w-full max-w-xl mx-auto rounded-2xl bg-[#060917] border-2 '
      + (allLit ? 'border-[#fef08a] larino-all-lit' : 'border-[#d4a63f]/50')
      + ' shadow-2xl" xmlns="http://www.w3.org/2000/svg">'
      + '<defs>'
      + '<filter id="larino-glow-filter" x="-30%" y="-30%" width="160%" height="160%">'
      + '<feGaussianBlur stdDeviation="4.5" result="blur"/>'
      + '<feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>'
      + '</filter>'
      + '<linearGradient id="larino-sky-grad" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0%" stop-color="#050816"/><stop offset="100%" stop-color="#111a3a"/>'
      + '</linearGradient></defs>'
      + '<rect width="560" height="230" fill="url(#larino-sky-grad)"/>'
      + '<rect x="0" y="88" width="72" height="142" fill="#0c1229" stroke="#1e294d" stroke-width="1.5"/>'
      + '<rect x="488" y="88" width="72" height="142" fill="#0c1229" stroke="#1e294d" stroke-width="1.5"/>'
      + '<polygon points="72,230 185,176 375,176 488,230" fill="#0d152e" stroke="#1f2d54" stroke-width="1.5"/>'
      + '<g ' + (p4 ? 'filter="url(#larino-glow-filter)"' : '') + '>'
      + '<path d="M185 48 L210 20 L245 36 L280 10 L315 36 L350 20 L375 48 Z" fill="none" stroke="' + c4 + '" stroke-width="4" stroke-linejoin="round"/>'
      + '<circle cx="210" cy="20" r="5" fill="' + b4 + '"/><circle cx="280" cy="10" r="7" fill="' + b4 + '"/><circle cx="350" cy="20" r="5" fill="' + b4 + '"/></g>'
      + '<g ' + (p0 ? 'filter="url(#larino-glow-filter)"' : '') + '>'
      + '<path d="M74 220 L74 126 Q280 24 486 126 L486 220" fill="none" stroke="' + c0 + '" stroke-width="6"/>'
      + '<path d="M98 220 L98 140 Q280 50 462 140 L462 220" fill="none" stroke="' + c0 + '" stroke-width="3.5" stroke-dasharray="10 7"/>'
      + '<circle cx="148" cy="88" r="5.5" fill="' + b0 + '"/><circle cx="214" cy="64" r="5.5" fill="' + b0 + '"/><circle cx="280" cy="54" r="6" fill="' + b0 + '"/><circle cx="346" cy="64" r="5.5" fill="' + b0 + '"/><circle cx="412" cy="88" r="5.5" fill="' + b0 + '"/></g>'
      + '<g ' + (p3 ? 'filter="url(#larino-glow-filter)"' : '') + '>'
      + '<path d="M74 138 Q135 180 198 138M362 138 Q425 180 486 138M198 138 Q280 186 362 138" fill="none" stroke="' + c3 + '" stroke-width="4.5"/>'
      + '<circle cx="115" cy="156" r="5" fill="' + b3 + '"/><circle cx="240" cy="160" r="5" fill="' + b3 + '"/><circle cx="280" cy="165" r="5.5" fill="' + b3 + '"/><circle cx="320" cy="160" r="5" fill="' + b3 + '"/><circle cx="445" cy="156" r="5" fill="' + b3 + '"/></g>'
      + '<g ' + (p2 ? 'filter="url(#larino-glow-filter)"' : '') + '>'
      + '<path d="M148 108 L155 125 L173 125 L159 135 L164 152 L148 142 L132 152 L137 135 L123 125 L141 125 Z" fill="' + b2 + '" stroke="' + c2 + '" stroke-width="2.5"/>'
      + '<path d="M412 108 L419 125 L437 125 L423 135 L428 152 L412 142 L396 152 L401 135 L387 125 L405 125 Z" fill="' + b2 + '" stroke="' + c2 + '" stroke-width="2.5"/></g>'
      + '<g ' + (p1 ? 'filter="url(#larino-glow-filter)"' : '') + '>'
      + '<circle cx="280" cy="112" r="34" fill="none" stroke="' + c1 + '" stroke-width="4.5"/>'
      + '<path d="M280 80 L287 105 L312 112 L287 119 L280 144 L273 119 L248 112 L273 105 Z" fill="' + b1 + '" stroke="' + c1 + '" stroke-width="2"/>'
      + '<circle cx="280" cy="112" r="6" fill="' + (p1 ? '#ffffff' : offBulb) + '"/></g>'
      + '</svg>';
  }

  V.Games = V.Games || {};
  V.Games.larino_game = {
    init: function () {
      V.state.larinoLit = [false, false, false, false, false];
      V.state.larinoReplay = false;
    },
    replay: function () {
      if (V.Net && V.Net.isConnected()) { V.Net.send('minigame_replay'); return; }
      V.state.larinoLit = [false, false, false, false, false];
      V.state.larinoReplay = true;
      V.sfx.click();
      V.renderChallengeBody();
    },
    toggle: function (idx) {
      var s = V.state;
      var ch = s.activeChallenge;
      if (!ch || ch.type !== 'larino_game' || idx < 0 || idx > 4) return;
      if (V.Net && V.Net.isConnected()) {
        if (!V.Net.canActLocally()) { V.showToast('È il turno di ' + V.getCurrentActorLabel() + '!'); return; }
        V.Net.send('larino_toggle', { index: idx });
        return;
      }
      if (s.larinoLit[idx]) {
        V.sfx.note(PIECES[idx].note);
        return;
      }
      s.larinoLit[idx] = true;
      V.sfx.note(PIECES[idx].note);
      if (s.larinoLit.every(Boolean)) {
        V.completeActiveMinigame('Luminarie di Larino accese 5/5!');
      }
      V.renderChallengeBody();
    },
    render: function (ch) {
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
        + '<p class="text-base sm:text-lg font-bold text-amber-100">Accendi <strong>tutti e 5 i pezzi</strong> della galleria luminosa (click o tasti 1–5)!</p>'
        + '<div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#070b1a] border border-[#f5c869] text-[#fef08a] font-black text-sm">'
        + V.icon('sparkles', 'w-4 h-4') + ' Pezzi: ' + litCount + ' / 5</div></div>';

      if (showPrize && ch.key) {
        return topRow
          + '<div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">'
          + '<div class="lg:col-span-7">' + renderSVG(s.larinoLit) + '</div>'
          + '<div class="lg:col-span-5">' + V.renderPostcardThumb(ch.key, { revealEffect: true }) + '</div></div>'
          + '<div class="flex flex-wrap justify-center gap-2 mt-3">' + btns + '</div>';
      }
      return topRow + renderSVG(s.larinoLit) + '<div class="flex flex-wrap justify-center gap-2 mt-3">' + btns + '</div>';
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
