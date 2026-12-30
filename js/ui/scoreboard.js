/* Barra punteggi TV ad alto contrasto + cambio turno manuale al click */
(function (V) {
  'use strict';

  V.renderScoreboard = function () {
    var footer = document.getElementById('scoreboard-footer');
    var grid = document.getElementById('scoreboard-grid');
    if (!footer || !grid) return;
    var s = V.state;

    if (s.mode === 'solo') {
      footer.classList.add('hidden');
      return;
    }
    footer.classList.remove('hidden');

    var gCls = 'max-w-[1520px] mx-auto grid grid-cols-2 gap-2 ';
    if (s.teamCount === 2) gCls += 'lg:grid-cols-2';
    else if (s.teamCount === 3) gCls += 'lg:grid-cols-3';
    else if (s.teamCount === 4) gCls += 'lg:grid-cols-4';
    else if (s.teamCount === 5) gCls += 'lg:grid-cols-5';
    else gCls += 'lg:grid-cols-6';
    grid.className = gCls;

    var html = '';
    for (var i = 0; i < s.teamCount; i++) {
      var t = s.teams[i];
      var isTurn = i === s.currentTurn;
      var finished = t.pos >= V.CONFIG.MAX_TILE;
      html += '<div data-set-turn="' + i + '" title="Clicca per passare il turno a questa squadra"'
        + ' class="scoreboard-card flex items-center justify-between gap-2 bg-[#111834] border '
        + (isTurn ? 'scoreboard-card-active' : 'border-[#d4a63f]/40 hover:border-[#f5c869]')
        + ' rounded-xl px-2.5 py-2 min-w-0">'
        + '<div class="flex items-center gap-2 min-w-0 flex-1">'
        + '<span class="w-8 h-8 rounded-full bg-[#070b1a] border border-[#f5c869]/70 flex items-center justify-center p-1 shrink-0">'
        + V.pawnIcon(t.icon, 'w-full h-full') + '</span>'
        + '<div class="min-w-0 flex-1">'
        + '<div class="flex items-center gap-1.5 min-w-0">'
        + '<span class="text-sm font-extrabold text-white ellipsis-text">' + V.esc(V.getTeamLabel(t, i)) + '</span>'
        + (isTurn ? '<span class="text-[10px] font-black uppercase bg-[#fef08a] text-[#070b1a] px-1.5 py-0.5 rounded shrink-0">TURNO</span>' : '')
        + (finished ? '<span class="text-[10px] font-black uppercase bg-emerald-500 text-[#070b1a] px-1.5 py-0.5 rounded shrink-0">2027</span>' : '')
        + '</div>'
        + '<div class="text-sm sm:text-base font-black text-[#f5c869] leading-tight mt-0.5 ellipsis-text">'
        + t.score + ' pt · #' + t.pos + '</div>'
        + '</div></div>'
        + '<div class="flex items-center gap-1 shrink-0">'
        + '<button type="button" data-score="' + i + '" data-delta="1" aria-label="Aggiungi 1 punto" class="btn-tv bg-emerald-700 hover:bg-emerald-600 text-white font-black text-sm px-2.5 py-1.5 rounded-lg">+1</button>'
        + '<button type="button" data-score="' + i + '" data-delta="-1" aria-label="Togli 1 punto" class="btn-tv bg-rose-800 hover:bg-rose-700 text-white font-black text-sm px-2.5 py-1.5 rounded-lg">-1</button>'
        + '</div></div>';
    }
    grid.innerHTML = html;
  };
})(window.Veglione = window.Veglione || {});
