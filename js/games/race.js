/* Mini-Gioco: Corsa al Traguardo 2027 (click + Spazio, auto-complete + Rigioca) */
(function (V) {
  'use strict';

  function renderSceneSVG(steps) {
    var rx = 56 + Math.round((Math.min(12, steps) / 12) * 356);
    var running = steps < 12;
    return '<svg viewBox="0 0 520 200" class="w-full max-w-2xl mx-auto rounded-2xl border-2 border-[#f5c869] shadow-2xl" xmlns="http://www.w3.org/2000/svg">'
      + '<rect width="520" height="200" fill="#0b1230"/>'
      + '<circle cx="430" cy="40" r="24" fill="#fef08a" opacity="0.92"/>'
      + '<circle cx="80" cy="30" r="2" fill="#fef08a"/><circle cx="180" cy="45" r="2.5" fill="#fff"/>'
      + '<circle cx="290" cy="24" r="2" fill="#f5c869"/><circle cx="350" cy="52" r="2" fill="#fff"/>'
      + '<path d="M0 135 Q130 68 260 125 T520 112 L520 200 L0 200 Z" fill="#1e2959"/>'
      + '<rect x="0" y="142" width="520" height="58" fill="#15233f"/>'
      + '<line x1="0" y1="168" x2="520" y2="168" stroke="#f5c869" stroke-width="3" stroke-dasharray="14 10"/>'
      + '<line x1="452" y1="78" x2="452" y2="178" stroke="#ffffff" stroke-width="4"/>'
      + '<rect x="452" y="78" width="44" height="26" fill="#f5c869" stroke="#ffffff" stroke-width="2"/>'
      + '<text x="474" y="96" text-anchor="middle" fill="#070b1a" font-family="Segoe UI,sans-serif" font-weight="900" font-size="11">2027</text>'
      + '<g transform="translate(' + rx + ',120)">'
      + '<line x1="0" y1="22" x2="-12" y2="44" stroke="#fef08a" stroke-width="4" class="' + (running ? 'runner-leg-a' : '') + '"/>'
      + '<line x1="0" y1="22" x2="12" y2="44" stroke="#fef08a" stroke-width="4" class="' + (running ? 'runner-leg-b' : '') + '"/>'
      + '<rect x="-12" y="-2" width="24" height="28" rx="6" fill="#f5c869" stroke="#070b1a" stroke-width="2"/>'
      + '<text x="0" y="16" text-anchor="middle" fill="#070b1a" font-family="Segoe UI,sans-serif" font-weight="900" font-size="8">2027</text>'
      + '<line x1="-10" y1="4" x2="-22" y2="18" stroke="#fef08a" stroke-width="4" class="' + (running ? 'runner-arm-a' : '') + '"/>'
      + '<line x1="10" y1="4" x2="22" y2="16" stroke="#fef08a" stroke-width="4" class="' + (running ? 'runner-arm-b' : '') + '"/>'
      + '<circle cx="0" cy="-16" r="14" fill="#fde68a" stroke="#d97706" stroke-width="2"/>'
      + '<circle cx="-5" cy="-18" r="2" fill="#070b1a"/><circle cx="5" cy="-18" r="2" fill="#070b1a"/>'
      + '<path d="M-5 -12 Q0 -7 5 -12" stroke="#070b1a" stroke-width="2" fill="none"/>'
      + '<rect x="-10" y="-42" width="20" height="14" rx="2" fill="#1e1b4b" stroke="#f5c869" stroke-width="2"/>'
      + '<line x1="-15" y1="-28" x2="15" y2="-28" stroke="#f5c869" stroke-width="3"/>'
      + '</g></svg>';
  }

  V.Games = V.Games || {};
  V.Games.minigame_race = {
    init: function (tile) {
      var done = V.state.tileStatus[tile.id] === 'ok';
      V.state.raceSteps = done ? 12 : 0;
      V.state.raceReplay = false;
    },
    replay: function () {
      V.state.raceSteps = 0;
      V.state.raceReplay = true;
      V.sfx.click();
      V.renderChallengeBody();
    },
    step: function () {
      var s = V.state;
      var tile = V.TILES[s.activeTileId];
      if (!tile || tile.type !== 'minigame_race' || s.raceSteps >= 12) return;
      s.raceSteps += 1;
      if (s.raceSteps === 12) {
        V.completeMinigameOnce(tile.id, 'Traguardo 2027 raggiunto!');
      } else {
        V.sfx.click();
      }
      V.renderChallengeBody();
    },
    render: function () {
      var s = V.state;
      var finished = s.raceSteps >= 12;
      return '<div class="text-center space-y-4">'
        + '<p class="text-base sm:text-lg font-bold text-amber-100">Premi <strong>CORRI!</strong> (o Spazio) per portare il corridore 2027 al traguardo!</p>'
        + renderSceneSVG(s.raceSteps)
        + '<button type="button" id="btn-race-tap" ' + (finished ? 'disabled' : '')
        + ' class="btn-tv inline-flex items-center gap-2 font-black text-xl px-8 py-4 rounded-2xl shadow-xl '
        + (finished ? 'bg-emerald-700 text-white border-2 border-emerald-300 opacity-90' : 'bg-gradient-to-r from-[#f5c869] to-[#d4a63f] text-[#070b1a]') + '">'
        + V.icon(finished ? 'flag' : 'sparkles', 'w-6 h-6')
        + (finished ? ' Arrivo 2027! (12/12)' : ' CORRI! (' + s.raceSteps + '/12)')
        + '</button></div>';
    },
    onClick: function (el) {
      if (el.id === 'btn-race-tap') {
        this.step();
        return true;
      }
      return false;
    },
    onKey: function (e) {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        this.step();
        return true;
      }
      return false;
    }
  };
})(window.Veglione = window.Veglione || {});
