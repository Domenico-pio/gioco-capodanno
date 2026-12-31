/* Barra punteggi TV con barra di progresso obiettivo 2027 e cambio turno manuale */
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

    var target = s.targetScore;
    var phoneCounts = (V.Net && V.Net.getMeta) ? (V.Net.getMeta().teamCounts || {}) : {};
    var html = '';
    for (var i = 0; i < s.teamCount; i++) {
      var t = s.teams[i];
      var isTurn = i === s.currentTurn;
      var pct = target > 0 ? Math.min(100, Math.round((t.score / target) * 100)) : 0;
      var won = target > 0 && t.score >= target;
      var phones = phoneCounts[i] || 0;
      var scoreText = target > 0 ? (t.score + ' / ' + target + ' pt') : (t.score + ' pt');

      html += '<div data-set-turn="' + i + '" title="Clicca per passare il turno a questa squadra"'
        + ' class="scoreboard-card flex flex-col gap-1.5 bg-[#111834] border '
        + (isTurn ? 'scoreboard-card-active' : 'border-[#d4a63f]/40 hover:border-[#f5c869]')
        + ' rounded-xl px-2.5 py-2 min-w-0">'
        + '<div class="flex items-center justify-between gap-2 min-w-0">'
        + '<div class="flex items-center gap-2 min-w-0 flex-1">'
        + '<span class="w-8 h-8 rounded-full bg-[#070b1a] border border-[#f5c869]/70 flex items-center justify-center p-1 shrink-0">'
        + V.pawnIcon(t.icon, 'w-full h-full') + '</span>'
        + '<div class="min-w-0 flex-1">'
        + '<div class="flex items-center gap-1 min-w-0">'
        + '<span class="text-sm font-extrabold text-white ellipsis-text">' + V.esc(V.getTeamLabel(t, i)) + '</span>'
        + (isTurn ? '<span class="text-[9px] font-black uppercase bg-[#fef08a] text-[#070b1a] px-1.5 py-0.5 rounded shrink-0">TURNO</span>' : '')
        + (won ? '<span class="text-[9px] font-black uppercase bg-emerald-500 text-[#070b1a] px-1.5 py-0.5 rounded shrink-0">WIN</span>' : '')
        + (phones > 0 ? '<span class="inline-flex items-center gap-0.5 text-[9px] font-black bg-emerald-600/35 text-emerald-200 border border-emerald-400/50 px-1 py-0.5 rounded shrink-0" title="Telefoni collegati">' + V.icon('smartphone', 'w-2.5 h-2.5') + phones + '</span>' : '')
        + '</div>'
        + '<div class="text-sm font-black text-[#f5c869] leading-tight ellipsis-text">' + scoreText + '</div>'
        + '</div></div>'
        + '<div class="flex items-center gap-1 shrink-0">'
        + '<button type="button" data-score="' + i + '" data-delta="1" aria-label="Aggiungi 1 punto" class="btn-tv bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs px-2 py-1.5 rounded-lg">+1</button>'
        + '<button type="button" data-score="' + i + '" data-delta="-1" aria-label="Togli 1 punto" class="btn-tv bg-rose-800 hover:bg-rose-700 text-white font-black text-xs px-2 py-1.5 rounded-lg">-1</button>'
        + '</div></div>'
        + (target > 0
            ? '<div class="w-full h-1.5 rounded-full bg-[#070b1a] overflow-hidden border border-[#d4a63f]/25">'
              + '<div class="h-full rounded-full transition-all duration-300 ' + (won ? 'bg-emerald-400' : 'bg-gradient-to-r from-[#d4a63f] to-[#fef08a]') + '" style="width:' + pct + '%"></div>'
              + '</div>'
            : '')
        + '</div>';
    }
    grid.innerHTML = html;
  };
})(window.Veglione = window.Veglione || {});
