/* Modale Squadre, Pedine & Obiettivo Punti configurabile (8 / 10 / 15 / Partita Libera) */
(function (V) {
  'use strict';

  var draftMode = 'teams';
  var draftCount = 4;
  var draftTargetScore = V.CONFIG.DEFAULT_TARGET_SCORE;
  var draftSoloPawn = 'calice';
  var draftNames = ['', '', '', '', '', ''];
  var draftIcons = V.CONFIG.DEFAULT_PAWNS.slice();

  function getDuplicatePawnIds() {
    var counts = {};
    for (var i = 0; i < draftCount; i++) {
      var ic = draftIcons[i];
      counts[ic] = (counts[ic] || 0) + 1;
    }
    return Object.keys(counts).filter(function (k) { return counts[k] > 1; });
  }

  V.openTeamsModal = function () {
    var s = V.state;
    draftMode = s.mode;
    draftCount = s.teamCount;
    draftTargetScore = s.targetScore;
    draftSoloPawn = s.soloPawn;
    draftNames = s.teams.map(function (t) { return t.name || ''; });
    draftIcons = s.teams.map(function (t, i) { return t.icon || V.CONFIG.DEFAULT_PAWNS[i]; });
    V.renderTeamsModal();
    var m = document.getElementById('teams-modal');
    if (m) {
      m.classList.remove('hidden');
      m.classList.add('flex');
    }
  };

  V.closeTeamsModal = function () {
    var m = document.getElementById('teams-modal');
    if (m) {
      m.classList.add('hidden');
      m.classList.remove('flex');
    }
  };

  V.renderTeamsModal = function () {
    var soloBtn = document.getElementById('mode-solo-btn');
    var teamsBtn = document.getElementById('mode-teams-btn');
    var soloSec = document.getElementById('solo-pawn-section');
    var teamsSec = document.getElementById('teams-config-section');
    if (!soloBtn || !teamsBtn || !soloSec || !teamsSec) return;

    if (draftMode === 'solo') {
      soloBtn.className = 'btn-tv p-3.5 rounded-2xl border-2 text-left bg-[#f5c869] border-white text-[#070b1a]';
      teamsBtn.className = 'btn-tv p-3.5 rounded-2xl border-2 text-left bg-[#070b1a] border-[#d4a63f]/35 text-white';
      soloSec.classList.remove('hidden');
      teamsSec.classList.add('hidden');
    } else {
      teamsBtn.className = 'btn-tv p-3.5 rounded-2xl border-2 text-left bg-[#f5c869] border-white text-[#070b1a]';
      soloBtn.className = 'btn-tv p-3.5 rounded-2xl border-2 text-left bg-[#070b1a] border-[#d4a63f]/35 text-white';
      soloSec.classList.add('hidden');
      teamsSec.classList.remove('hidden');
    }

    var targetBtns = document.getElementById('target-score-btns');
    if (targetBtns) {
      targetBtns.innerHTML = V.CONFIG.TARGET_SCORE_OPTIONS.map(function (val) {
        var lbl = val === 0 ? 'Partita Libera' : (val + ' punti');
        var active = draftTargetScore === val;
        return '<button type="button" data-target-score="' + val + '" class="btn-tv px-3.5 py-2 rounded-xl font-black text-sm border '
          + (active ? 'bg-[#f5c869] text-[#070b1a] border-white' : 'bg-[#070b1a] text-white border-[#d4a63f]/35') + '">'
          + lbl + '</button>';
      }).join('');
    }

    var soloList = document.getElementById('solo-pawn-list');
    if (soloList) {
      soloList.innerHTML = V.PAWN_ICONS.map(function (p) {
        var active = draftSoloPawn === p.id;
        return '<button type="button" data-solo-pawn="' + p.id + '" title="' + V.esc(p.label) + '"'
          + ' class="btn-tv w-12 h-12 rounded-xl border-2 p-2 flex items-center justify-center '
          + (active ? 'bg-[#1e293b] border-[#fef08a] ring-2 ring-[#fef08a] scale-110' : 'bg-[#070b1a] border-[#d4a63f]/40') + '">'
          + V.pawnIcon(p.id, 'w-full h-full') + '</button>';
      }).join('');
    }

    var countBtns = document.getElementById('team-count-btns');
    if (countBtns) {
      var cHtml = '';
      for (var c = V.CONFIG.MIN_TEAMS; c <= V.CONFIG.MAX_TEAMS; c++) {
        cHtml += '<button type="button" data-team-count="' + c + '" class="btn-tv px-4 py-2 rounded-xl font-black text-sm border '
          + (draftCount === c ? 'bg-[#f5c869] text-[#070b1a] border-white' : 'bg-[#070b1a] text-white border-[#d4a63f]/35') + '">'
          + c + ' squadre</button>';
      }
      countBtns.innerHTML = cHtml;
    }

    var dupWarn = document.getElementById('dup-pawn-warning');
    var dups = draftMode === 'teams' ? getDuplicatePawnIds() : [];
    if (dupWarn) {
      if (dups.length > 0) {
        dupWarn.classList.remove('hidden');
        dupWarn.innerHTML = V.icon('alert-triangle', 'w-4 h-4 shrink-0 text-amber-300')
          + '<span>Attenzione: due o più squadre hanno la stessa pedina. Scegli icone diverse per distinguerle meglio sulla TV!</span>';
      } else {
        dupWarn.classList.add('hidden');
        dupWarn.innerHTML = '';
      }
    }

    var rowsList = document.getElementById('team-rows-list');
    if (rowsList) {
      var rowsHtml = '';
      for (var i = 0; i < draftCount; i++) {
        var icons = V.PAWN_ICONS.map(function (p) {
          var active = draftIcons[i] === p.id;
          return '<button type="button" data-icon-team="' + i + '" data-icon-val="' + p.id + '" title="' + V.esc(p.label) + '"'
            + ' class="btn-tv w-9 h-9 rounded-lg border-2 p-1.5 flex items-center justify-center '
            + (active ? 'bg-[#1e293b] border-[#fef08a] ring-2 ring-[#fef08a] scale-105' : 'bg-[#070b1a] border-white/15 opacity-75 hover:opacity-100') + '">'
            + V.pawnIcon(p.id, 'w-full h-full') + '</button>';
        }).join('');
        var isDup = dups.indexOf(draftIcons[i]) !== -1;
        rowsHtml += '<div class="bg-[#070b1a]/75 border ' + (isDup ? 'border-amber-400' : 'border-[#d4a63f]/25') + ' rounded-2xl p-3 space-y-2">'
          + '<div class="flex items-center gap-2">'
          + '<span class="w-9 h-9 rounded-full bg-[#111834] border border-[#f5c869]/60 p-1.5 flex items-center justify-center shrink-0">'
          + V.pawnIcon(draftIcons[i], 'w-full h-full') + '</span>'
          + '<input type="text" maxlength="' + V.CONFIG.MAX_TEAM_NAME_LEN + '" data-team-name="' + i + '" value="' + V.esc(draftNames[i]) + '" placeholder="Squadra ' + (i + 1) + '"'
          + ' class="flex-1 bg-[#111834] border border-[#d4a63f]/45 focus:border-[#f5c869] outline-none rounded-xl px-3.5 py-2 text-white font-semibold placeholder:text-slate-400" />'
          + '</div><div class="flex flex-wrap gap-1.5 pl-11">' + icons + '</div></div>';
      }
      rowsList.innerHTML = rowsHtml;
    }
  };

  V.handleTeamsClick = function (el) {
    if (el.id === 'btn-teams') { V.sfx.click(); V.openTeamsModal(); return true; }
    if (el.id === 'teams-close' || el.id === 'teams-cancel') { V.closeTeamsModal(); return true; }
    if (el.id === 'mode-solo-btn') { draftMode = 'solo'; V.sfx.click(); V.renderTeamsModal(); return true; }
    if (el.id === 'mode-teams-btn') { draftMode = 'teams'; V.sfx.click(); V.renderTeamsModal(); return true; }
    if (el.hasAttribute('data-target-score')) { draftTargetScore = parseInt(el.getAttribute('data-target-score'), 10); V.sfx.click(); V.renderTeamsModal(); return true; }
    if (el.hasAttribute('data-solo-pawn')) { draftSoloPawn = el.getAttribute('data-solo-pawn'); V.sfx.click(); V.renderTeamsModal(); return true; }
    if (el.hasAttribute('data-team-count')) { draftCount = parseInt(el.getAttribute('data-team-count'), 10); V.sfx.click(); V.renderTeamsModal(); return true; }
    if (el.hasAttribute('data-icon-team')) {
      draftIcons[parseInt(el.getAttribute('data-icon-team'), 10)] = el.getAttribute('data-icon-val');
      V.sfx.click(); V.renderTeamsModal(); return true;
    }
    if (el.id === 'teams-save') {
      var s = V.state;
      var updatedTeams = [];
      for (var k = 0; k < V.CONFIG.MAX_TEAMS; k++) {
        updatedTeams.push({
          name: draftNames[k].trim().slice(0, V.CONFIG.MAX_TEAM_NAME_LEN),
          icon: draftIcons[k]
        });
      }
      if (V.Net && V.Net.isConnected() && V.Net.isHost()) {
        V.Net.send('update_settings', {
          mode: draftMode,
          teamCount: draftCount,
          targetScore: draftTargetScore,
          soloPawn: draftSoloPawn,
          teams: updatedTeams
        });
        V.closeTeamsModal();
        return true;
      }
      s.mode = draftMode;
      s.teamCount = draftCount;
      s.targetScore = draftTargetScore;
      s.soloPawn = draftSoloPawn;
      if (s.currentTurn >= s.teamCount) s.currentTurn = 0;
      for (var j = 0; j < V.CONFIG.MAX_TEAMS; j++) {
        s.teams[j].name = updatedTeams[j].name;
        s.teams[j].icon = updatedTeams[j].icon;
      }
      V.setDefaultStatusMessage();
      V.saveState();
      V.sfx.ok();
      V.closeTeamsModal();
      V.renderAll();
      V.showToast(s.mode === 'solo' ? 'Impostazioni salvate (Senza Squadre)!' : 'Squadre e obiettivo salvati!');
      return true;
    }
    return false;
  };

  V.handleTeamsInput = function (e) {
    if (e.target && e.target.hasAttribute('data-team-name')) {
      draftNames[parseInt(e.target.getAttribute('data-team-name'), 10)] = e.target.value;
    }
  };
})(window.Veglione = window.Veglione || {});
