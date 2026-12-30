/* Mini-Gioco: Raccogli le 10 Lenticchie (click + Spazio, auto-complete + Rigioca) */
(function (V) {
  'use strict';

  function lentilSVG(done) {
    return '<svg viewBox="0 0 36 36" class="w-8 h-8" xmlns="http://www.w3.org/2000/svg">'
      + '<ellipse cx="18" cy="18" rx="13" ry="9.5" fill="' + (done ? '#374151' : '#b45309') + '" stroke="' + (done ? '#6b7280' : '#fcd34d') + '" stroke-width="2.2"/>'
      + '<ellipse cx="14.5" cy="14.5" rx="4.5" ry="2.2" fill="' + (done ? '#4b5563' : '#fde68a') + '" opacity="0.7"/>'
      + '</svg>';
  }

  function potSVG(full) {
    return '<svg viewBox="0 0 120 82" class="w-28 h-20 mx-auto" xmlns="http://www.w3.org/2000/svg">'
      + (full ? '<path d="M40 16c-2-6 4-8 2-14M60 18c-2-6 4-8 2-14M80 16c-2-6 4-8 2-14" stroke="#fef08a" stroke-width="3" fill="none" stroke-linecap="round"/>' : '')
      + '<rect x="16" y="34" width="14" height="8" rx="4" fill="#d4a63f"/>'
      + '<rect x="90" y="34" width="14" height="8" rx="4" fill="#d4a63f"/>'
      + '<path d="M26 28h68v30a18 18 0 0 1-18 18H44a18 18 0 0 1-18-18V28Z" fill="#1e293b" stroke="#f5c869" stroke-width="3"/>'
      + '<ellipse cx="60" cy="28" rx="34" ry="8" fill="' + (full ? '#d97706' : '#0f172a') + '" stroke="#fef08a" stroke-width="2.5"/>'
      + (full ? '<circle cx="46" cy="27" r="3" fill="#fde68a"/><circle cx="60" cy="26" r="3" fill="#fcd34d"/><circle cx="74" cy="28" r="3" fill="#fde68a"/>' : '')
      + '</svg>';
  }

  V.Games = V.Games || {};
  V.Games.minigame_lentils = {
    init: function (tile) {
      var done = V.state.tileStatus[tile.id] === 'ok';
      V.state.lentilsCollected = done ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : [];
      V.state.lentilsReplay = false;
    },
    replay: function () {
      V.state.lentilsCollected = [];
      V.state.lentilsReplay = true;
      V.sfx.click();
      V.renderChallengeBody();
    },
    collect: function (idx) {
      var s = V.state;
      var tile = V.TILES[s.activeTileId];
      if (!tile || tile.type !== 'minigame_lentils') return;
      if (s.lentilsCollected.length >= 10) return;

      var target = typeof idx === 'number' ? idx : -1;
      if (target < 0 || target > 9 || s.lentilsCollected.indexOf(target) !== -1) {
        for (var i = 0; i < 10; i++) {
          if (s.lentilsCollected.indexOf(i) === -1) {
            target = i;
            break;
          }
        }
      }
      if (target < 0) return;

      s.lentilsCollected.push(target);
      if (s.lentilsCollected.length === 10) {
        V.completeMinigameOnce(tile.id, '10/10 lenticchie pronte in pentola!');
      } else {
        V.sfx.click();
      }
      V.renderChallengeBody();
    },
    render: function () {
      var s = V.state;
      var count = s.lentilsCollected.length;
      var html = '';
      for (var l = 0; l < 10; l++) {
        var got = s.lentilsCollected.indexOf(l) !== -1;
        html += '<button type="button" data-lentil="' + l + '" ' + (got ? 'disabled' : '')
          + ' aria-label="Lenticchia ' + (l + 1) + '"'
          + ' class="btn-tv w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center border-2 '
          + (got ? 'bg-emerald-950/50 border-emerald-500/30 opacity-30' : 'bg-amber-900 border-amber-300 shadow-lg') + '">'
          + lentilSVG(got) + '</button>';
      }
      return '<div class="text-center space-y-3">'
        + '<p class="text-base sm:text-lg font-bold text-amber-100">Raccogli le <strong>10 lenticchie</strong> nella pentola (click o Spazio)!</p>'
        + potSVG(count >= 10)
        + '<div class="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#070b1a] border border-[#f5c869] text-[#fef08a] text-xl font-black">'
        + count + ' / 10 in pentola</div>'
        + '<div class="flex flex-wrap justify-center gap-2.5 max-w-xl mx-auto">' + html + '</div></div>';
    },
    onClick: function (el) {
      if (el.hasAttribute('data-lentil')) {
        this.collect(parseInt(el.getAttribute('data-lentil'), 10));
        return true;
      }
      return false;
    },
    onKey: function (e) {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        this.collect();
        return true;
      }
      return false;
    }
  };
})(window.Veglione = window.Veglione || {});
