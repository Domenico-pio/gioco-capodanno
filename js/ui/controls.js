/* Header, Turn Bar, Dado sicuro, Sposta Pedina, Toast, Countdown & Fullscreen */
(function (V) {
  'use strict';

  var toastTimer = null;
  var countdownTimer = null;
  var hadPositiveCountdown = false;

  V.showToast = function (msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.style.opacity = '1';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.style.opacity = '0';
    }, 2800);
  };

  V.renderTurnBar = function () {
    var s = V.state;
    var lbl = document.getElementById('turn-label');
    var status = document.getElementById('dice-status');
    var diceText = document.getElementById('dice-btn-text');
    var rollBtn = document.getElementById('btn-roll');

    if (lbl) {
      if (s.mode === 'solo') {
        lbl.innerHTML = '<span class="w-7 h-7 rounded-full bg-[#070b1a] border border-[#f5c869] p-1 inline-flex items-center justify-center shrink-0">'
          + V.pawnIcon(s.soloPawn, 'w-full h-full') + '</span>'
          + '<span class="ellipsis-text">Famiglia (Casella ' + s.soloPos + ')</span>';
      } else {
        var t = s.teams[s.currentTurn];
        lbl.innerHTML = '<span class="w-7 h-7 rounded-full bg-[#070b1a] border border-[#f5c869] p-1 inline-flex items-center justify-center shrink-0">'
          + V.pawnIcon(t.icon, 'w-full h-full') + '</span>'
          + '<span class="ellipsis-text">' + V.esc(V.getTeamLabel(t, s.currentTurn)) + ' (Casella ' + t.pos + ')</span>';
      }
    }

    if (status) {
      if (!s.diceMessage) V.setDefaultDiceMessage();
      status.textContent = s.diceMessage;
    }

    if (diceText && !s.rolling) {
      if (s.pendingTileId !== null) {
        diceText.textContent = 'Apri Casella #' + s.pendingTileId;
        if (rollBtn) rollBtn.className = 'btn-tv inline-flex items-center gap-2 bg-gradient-to-r from-[#fef08a] to-[#f5c869] ring-2 ring-white text-[#070b1a] font-black text-base sm:text-lg px-5 py-2.5 rounded-2xl shadow-xl';
      } else if (V.allPlayersFinished()) {
        diceText.textContent = 'Rivedi Fuochi 2027';
        if (rollBtn) rollBtn.className = 'btn-tv inline-flex items-center gap-2 bg-gradient-to-r from-[#f5c869] to-[#d4a63f] text-[#070b1a] font-black text-base sm:text-lg px-5 py-2.5 rounded-2xl shadow-xl';
      } else {
        diceText.textContent = 'Lancia il Dado';
        if (rollBtn) rollBtn.className = 'btn-tv inline-flex items-center gap-2 bg-gradient-to-r from-[#f5c869] to-[#d4a63f] text-[#070b1a] font-black text-base sm:text-lg px-5 py-2.5 rounded-2xl shadow-xl';
      }
    }
  };

  V.renderMoveBar = function () {
    var bar = document.getElementById('move-bar');
    var pills = document.getElementById('move-pawn-pills');
    var hdrBtn = document.getElementById('btn-move-mode-header');
    if (!bar || !pills) return;
    var s = V.state;

    if (!s.moveMode) {
      bar.classList.add('hidden');
      if (hdrBtn) {
        hdrBtn.innerHTML = V.icon('hand', 'w-4 h-4') + '<span>Sposta</span>';
        hdrBtn.className = 'btn-tv inline-flex items-center gap-1.5 bg-[#111834] border border-[#f5c869]/65 text-amber-200 font-bold text-xs sm:text-sm px-2.5 py-1.5 rounded-xl';
      }
      return;
    }
    bar.classList.remove('hidden');
    if (hdrBtn) {
      hdrBtn.innerHTML = V.icon('check', 'w-4 h-4') + '<span>Fine</span>';
      hdrBtn.className = 'btn-tv inline-flex items-center gap-1.5 bg-[#f5c869] border border-white text-[#070b1a] font-black text-xs sm:text-sm px-2.5 py-1.5 rounded-xl';
    }

    if (s.mode === 'solo') {
      pills.innerHTML = '<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#f5c869] text-[#070b1a] font-black text-xs">'
        + V.pawnIcon(s.soloPawn, 'w-4 h-4') + ' Famiglia</span>';
      return;
    }

    var html = '';
    for (var i = 0; i < s.teamCount; i++) {
      var t = s.teams[i];
      var active = s.moveTargetTeam === i;
      html += '<button type="button" data-pick-move="' + i + '" class="btn-tv inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl font-black text-xs border '
        + (active ? 'bg-[#f5c869] text-[#070b1a] border-white' : 'bg-[#070b1a] text-amber-100 border-[#d4a63f]/40') + '">'
        + V.pawnIcon(t.icon, 'w-4 h-4') + '<span>' + V.esc(V.getTeamLabel(t, i)) + '</span></button>';
    }
    pills.innerHTML = html;
  };

  V.renderAll = function () {
    V.renderTurnBar();
    V.renderMoveBar();
    V.renderBoard();
    V.renderScoreboard();
  };

  V.rollDice = function () {
    var s = V.state;
    if (s.rolling) return;

    /* Se c'è una casella in attesa, aprila invece di rilanciare */
    if (s.pendingTileId !== null) {
      V.openChallenge(s.pendingTileId);
      return;
    }

    /* Se tutti sono al 2027, riapri la celebrazione */
    if (V.allPlayersFinished()) {
      V.triggerFinishCelebration();
      return;
    }

    /* Se la squadra corrente è già al 27, passa alla prossima attiva */
    if (s.mode === 'teams' && s.teams[s.currentTurn].pos >= V.CONFIG.MAX_TILE) {
      s.currentTurn = V.findNextActiveTeam(s.currentTurn);
    }

    s.rolling = true;
    V.sfx.click();
    var diceIconEl = document.getElementById('dice-icon-wrap');
    var diceText = document.getElementById('dice-btn-text');
    if (diceIconEl) {
      diceIconEl.classList.remove('dice-rolling');
      void diceIconEl.offsetWidth;
      diceIconEl.classList.add('dice-rolling');
    }

    var roll = Math.floor(Math.random() * 6) + 1;
    var startPos = s.mode === 'solo' ? s.soloPos : s.teams[s.currentTurn].pos;
    var overshoot = startPos + roll > V.CONFIG.MAX_TILE;

    if (diceText) diceText.textContent = 'Uscito ' + roll + '!';
    s.diceMessage = overshoot ? 'Uscito ' + roll + '! Arrivo diretto al 2027!' : 'Uscito ' + roll + '! Avanzamento in corso...';
    V.renderTurnBar();

    var stepsLeft = roll;
    s.diceTimer = setInterval(function () {
      var currentPos = s.mode === 'solo' ? s.soloPos : s.teams[s.currentTurn].pos;
      if (currentPos >= V.CONFIG.MAX_TILE || stepsLeft <= 0) {
        clearInterval(s.diceTimer);
        s.diceTimer = null;
        s.rolling = false;

        if (currentPos === V.CONFIG.MAX_TILE) {
          s.pendingTileId = null;
          if (s.mode === 'teams' && !V.allPlayersFinished()) {
            s.currentTurn = V.findNextActiveTeam(s.currentTurn);
          }
          V.setDefaultDiceMessage();
          V.saveState();
          V.renderAll();
          V.showToast('Arrivo diretto al 2027! Buon 2027!');
          V.triggerFinishCelebration();
        } else {
          s.pendingTileId = currentPos;
          V.setDefaultDiceMessage();
          V.saveState();
          V.renderAll();
          V.sfx.pop();
        }
        return;
      }
      var nextPos = Math.min(V.CONFIG.MAX_TILE, currentPos + 1);
      if (s.mode === 'solo') s.soloPos = nextPos;
      else s.teams[s.currentTurn].pos = nextPos;
      V.sfx.click();
      V.renderBoard();
      V.renderTurnBar();
      stepsLeft -= 1;
    }, 170);
  };

  V.updateFullscreenButton = function () {
    var btn = document.getElementById('btn-fullscreen');
    if (!btn) return;
    var isFull = !!document.fullscreenElement;
    btn.innerHTML = V.icon(isFull ? 'minimize-2' : 'maximize-2', 'w-4 h-4')
      + '<span>' + (isFull ? 'Esci' : 'TV Full') + '</span>';
  };

  V.updateAudioButton = function () {
    var btn = document.getElementById('btn-audio');
    if (!btn) return;
    btn.innerHTML = V.icon(V.audioEnabled ? 'volume-2' : 'volume-x', 'w-4 h-4')
      + '<span>' + (V.audioEnabled ? 'Audio ON' : 'Mute') + '</span>';
  };

  V.updateCountdown = function () {
    var el = document.getElementById('countdown-display');
    if (!el) return;
    var diff = new Date(V.CONFIG.MIDNIGHT_TARGET).getTime() - Date.now();
    if (diff <= 0) {
      el.textContent = 'Buon 2027!';
      if (countdownTimer) {
        clearInterval(countdownTimer);
        countdownTimer = null;
      }
      if (hadPositiveCountdown && !V.midnightCelebrated) {
        V.midnightCelebrated = true;
        V.triggerFinishCelebration();
      }
      return;
    }
    hadPositiveCountdown = true;
    var d = Math.floor(diff / 86400000);
    var h = Math.floor((diff % 86400000) / 3600000);
    var m = Math.floor((diff % 3600000) / 60000);
    var sec = Math.floor((diff % 60000) / 1000);
    function pad(n) { return n < 10 ? '0' + n : String(n); }
    el.textContent = (d > 0 ? d + 'g ' : '') + pad(h) + ':' + pad(m) + ':' + pad(sec);
  };

  V.initCountdown = function () {
    V.updateCountdown();
    if (!countdownTimer && new Date(V.CONFIG.MIDNIGHT_TARGET).getTime() > Date.now()) {
      countdownTimer = setInterval(V.updateCountdown, 1000);
    }
  };
})(window.Veglione = window.Veglione || {});
