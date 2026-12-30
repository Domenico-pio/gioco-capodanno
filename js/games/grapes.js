/* Mini-Gioco: I 12 Chicchi d'Uva (indice reale cliccato, timer pulito, auto-complete) */
(function (V) {
  'use strict';

  function renderFaceSVG(isChewing, done) {
    var mouthClass = isChewing ? 'mouth-chewing' : '';
    var faceClass = isChewing ? 'face-chewing' : '';
    return '<svg viewBox="0 0 300 210" class="w-48 h-36 mx-auto" xmlns="http://www.w3.org/2000/svg">'
      + '<g class="' + faceClass + '">'
      + '<circle cx="150" cy="112" r="74" fill="#fde68a" stroke="#d97706" stroke-width="5"/>'
      + '<ellipse cx="106" cy="122" rx="14" ry="8" fill="#fda4af" opacity="0.65"/>'
      + '<ellipse cx="194" cy="122" rx="14" ry="8" fill="#fda4af" opacity="0.65"/>'
      + '<circle cx="122" cy="94" r="9" fill="#0f172a"/>'
      + '<circle cx="178" cy="94" r="9" fill="#0f172a"/>'
      + '<circle cx="125" cy="91" r="3" fill="#ffffff"/>'
      + '<circle cx="181" cy="91" r="3" fill="#ffffff"/>'
      + (done
          ? '<path d="M114 136 Q150 172 186 136 Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width="3"/>'
          : '<g class="' + mouthClass + '"><ellipse cx="150" cy="148" rx="28" ry="16" fill="#991b1b" stroke="#7f1d1d" stroke-width="3"/><ellipse cx="150" cy="154" rx="16" ry="7" fill="#fb7185"/></g>')
      + '<path d="M98 60 L150 16 L202 60 Z" fill="#7c3aed" stroke="#f5c869" stroke-width="3"/>'
      + '<circle cx="150" cy="16" r="7" fill="#fef08a"/>'
      + '</g></svg>';
  }

  V.Games = V.Games || {};
  V.Games.minigame_grapes = {
    init: function (tile) {
      var done = V.state.tileStatus[tile.id] === 'ok';
      V.state.grapesEatenIds = done ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : [];
      V.state.grapeChewing = false;
      V.state.grapesReplay = false;
      if (V.state.grapeChewTimer) {
        clearTimeout(V.state.grapeChewTimer);
        V.state.grapeChewTimer = null;
      }
    },
    replay: function () {
      V.state.grapesEatenIds = [];
      V.state.grapeChewing = false;
      V.state.grapesReplay = true;
      if (V.state.grapeChewTimer) {
        clearTimeout(V.state.grapeChewTimer);
        V.state.grapeChewTimer = null;
      }
      V.sfx.click();
      V.renderChallengeBody();
    },
    eat: function (idx) {
      var s = V.state;
      var tile = V.TILES[s.activeTileId];
      if (!tile || tile.type !== 'minigame_grapes') return;
      if (s.grapesEatenIds.length >= 12) return;

      var target = typeof idx === 'number' ? idx : -1;
      if (target < 0 || target > 11 || s.grapesEatenIds.indexOf(target) !== -1) {
        for (var i = 0; i < 12; i++) {
          if (s.grapesEatenIds.indexOf(i) === -1) {
            target = i;
            break;
          }
        }
      }
      if (target < 0) return;

      s.grapesEatenIds.push(target);
      s.grapeChewing = true;
      V.sfx.chew();

      if (s.grapeChewTimer) clearTimeout(s.grapeChewTimer);
      s.grapeChewTimer = setTimeout(function () {
        s.grapeChewing = false;
        s.grapeChewTimer = null;
        if (s.activeTileId !== null && V.TILES[s.activeTileId] && V.TILES[s.activeTileId].type === 'minigame_grapes') {
          V.renderChallengeBody();
        }
      }, 650);

      if (s.grapesEatenIds.length === 12) {
        V.completeMinigameOnce(tile.id, '12/12 chicchi d’uva! Buon 2027 fortunatissimo!');
      }
      V.renderChallengeBody();
    },
    render: function () {
      var s = V.state;
      var count = s.grapesEatenIds.length;
      var html = '';
      for (var g = 0; g < 12; g++) {
        var eaten = s.grapesEatenIds.indexOf(g) !== -1;
        html += '<button type="button" data-grape="' + g + '" ' + (eaten ? 'disabled' : '')
          + ' aria-label="Chicco ' + (g + 1) + '"'
          + ' class="btn-tv w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center border-2 p-3 '
          + (eaten ? 'bg-[#070b1a]/40 border-white/10 opacity-25' : 'bg-purple-800 border-purple-300 shadow-lg') + '">'
          + V.pawnIcon('uva', 'w-9 h-9') + '</button>';
      }
      return '<div class="text-center space-y-3">'
        + '<p class="text-base sm:text-lg font-bold text-amber-100">Dai da mangiare i <strong>12 chicchi d’uva</strong> portafortuna (click o Spazio)!</p>'
        + renderFaceSVG(s.grapeChewing, count >= 12)
        + '<div class="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#070b1a] border border-[#f5c869] text-[#fef08a] text-xl font-black">'
        + count + ' / 12</div>'
        + '<div class="flex flex-wrap justify-center gap-2.5 max-w-xl mx-auto">' + html + '</div></div>';
    },
    onClick: function (el) {
      if (el.hasAttribute('data-grape')) {
        this.eat(parseInt(el.getAttribute('data-grape'), 10));
        return true;
      }
      return false;
    },
    onKey: function (e) {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        this.eat();
        return true;
      }
      return false;
    }
  };
})(window.Veglione = window.Veglione || {});
