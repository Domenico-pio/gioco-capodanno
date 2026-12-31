/* Pannello Turno, Barra Progresso 2027, Bottone Gira/Apri, Legenda Categorie, Toast, Countdown & Fullscreen */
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
    }, 2900);
  };

  V.renderTurnPanel = function () {
    var s = V.state;
    var lbl = document.getElementById('turn-label');
    var status = document.getElementById('spin-status');
    var progWrap = document.getElementById('turn-progress-wrap');
    var bonusWrap = document.getElementById('bonus-badges');
    var spinBtn = document.getElementById('btn-spin');
    var spinText = document.getElementById('spin-btn-text');
    var extractedCard = document.getElementById('extracted-slice-card');

    if (lbl) {
      if (s.mode === 'solo') {
        lbl.innerHTML = '<span class="w-9 h-9 rounded-full bg-[#070b1a] border-2 border-[#f5c869] p-1.5 inline-flex items-center justify-center shrink-0">'
          + V.pawnIcon(s.soloPawn, 'w-full h-full') + '</span>'
          + '<span class="ellipsis-text">Famiglia</span>';
      } else {
        var t = s.teams[s.currentTurn];
        lbl.innerHTML = '<span class="w-9 h-9 rounded-full bg-[#070b1a] border-2 border-[#f5c869] p-1.5 inline-flex items-center justify-center shrink-0">'
          + V.pawnIcon(t.icon, 'w-full h-full') + '</span>'
          + '<span class="ellipsis-text">' + V.esc(V.getTeamLabel(t, s.currentTurn)) + '</span>';
      }
    }

    if (progWrap) {
      var curScore = s.mode === 'solo' ? s.soloScore : s.teams[s.currentTurn].score;
      var target = s.targetScore;
      if (target > 0) {
        var pct = Math.min(100, Math.round((curScore / target) * 100));
        var unit = s.mode === 'solo' ? 'sfide vinte' : 'pt';
        progWrap.innerHTML = '<div class="flex items-center justify-between text-xs font-bold text-amber-200 mb-1">'
          + '<span>Obiettivo 2027</span>'
          + '<span class="font-black text-[#fef08a]">' + curScore + ' / ' + target + ' ' + unit + '</span></div>'
          + '<div class="w-full h-2.5 rounded-full bg-[#070b1a] border border-[#d4a63f]/40 overflow-hidden">'
          + '<div class="h-full rounded-full bg-gradient-to-r from-[#d4a63f] via-[#f5c869] to-[#fef08a] transition-all duration-300" style="width:' + pct + '%"></div></div>';
      } else {
        progWrap.innerHTML = '<div class="text-xs font-bold text-amber-200 flex items-center justify-between">'
          + '<span>Modalità Partita Libera</span>'
          + '<span class="text-[#fef08a] font-black">Sfide giocate: ' + s.roundsPlayed + '</span></div>';
      }
    }

    if (bonusWrap) {
      var badges = '';
      if (s.bonusMultiplier > 1) {
        badges += '<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-pink-700/80 border border-pink-300 text-white text-xs font-black">'
          + V.icon('zap', 'w-3.5 h-3.5') + ' BONUS ×2 ATTIVO</span>';
      }
      if (s.jollyChooseCategory) {
        badges += '<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-600/80 border border-[#fef08a] text-white text-xs font-black">'
          + V.icon('sparkles', 'w-3.5 h-3.5') + ' JOLLY: Scegli Categoria!</span>';
      }
      bonusWrap.innerHTML = badges;
      bonusWrap.classList.toggle('hidden', badges === '');
    }

    if (status) {
      if (!s.statusMessage) V.setDefaultStatusMessage();
      status.textContent = s.statusMessage;
    }

    if (spinBtn && spinText) {
      if (s.spinning) {
        spinBtn.disabled = true;
        spinText.textContent = 'La ruota gira...';
        spinBtn.className = 'btn-tv w-full inline-flex items-center justify-center gap-2 bg-[#1e293b] border-2 border-[#f5c869]/50 text-amber-200 font-black text-lg px-5 py-3.5 rounded-2xl opacity-85';
      } else if (s.selectedSliceId !== null) {
        var sl = V.WHEEL_SLICES[s.selectedSliceId - 1];
        var cat = sl ? V.CATEGORIES[sl.category] : null;
        spinBtn.disabled = false;
        spinText.textContent = 'Apri Sfida · ' + (cat ? cat.shortLabel : '');
        spinBtn.className = 'btn-tv pulse-cta w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#fef08a] to-[#f5c869] ring-2 ring-white text-[#070b1a] font-black text-lg px-5 py-3.5 rounded-2xl shadow-2xl';
      } else {
        spinBtn.disabled = false;
        spinText.textContent = 'Gira la Ruota (Spazio)';
        spinBtn.className = 'btn-tv w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#f5c869] to-[#d4a63f] text-[#070b1a] font-black text-lg px-5 py-3.5 rounded-2xl shadow-xl';
      }
    }

    if (extractedCard) {
      if (s.selectedSliceId !== null) {
        var esl = V.WHEEL_SLICES[s.selectedSliceId - 1];
        var ecat = esl ? V.CATEGORIES[esl.category] : null;
        if (ecat) {
          extractedCard.classList.remove('hidden');
          extractedCard.className = 'flex items-center gap-3 rounded-2xl p-3 border-2 ' + ecat.borderCls + ' ' + ecat.badgeBgCls;
          extractedCard.innerHTML = '<span class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style="background:' + ecat.sliceColor + ';">'
            + V.icon(ecat.icon, 'w-5 h-5 text-white') + '</span>'
            + '<div class="min-w-0">'
            + '<div class="text-[11px] uppercase tracking-wider font-black ' + ecat.textCls + '">Spicchio #' + esl.id + ' estratto</div>'
            + '<div class="text-base font-black text-white ellipsis-text">' + V.esc(ecat.label) + '</div>'
            + '</div>';
        }
      } else {
        extractedCard.classList.add('hidden');
        extractedCard.innerHTML = '';
      }
    }
  };

  V.renderLegend = function () {
    var box = document.getElementById('category-legend');
    if (!box) return;
    box.innerHTML = V.CATEGORY_ORDER.map(function (cid) {
      var cat = V.CATEGORIES[cid];
      var stats = V.getCategoryPoolStats(cid);
      return '<button type="button" data-open-category="' + cid + '"'
        + ' title="Pesca subito una sfida randomica da: ' + V.esc(cat.label) + '"'
        + ' class="btn-tv flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border '
        + cat.borderCls + ' ' + cat.badgeBgCls + ' text-left min-w-0">'
        + '<span class="flex items-center gap-1.5 min-w-0">'
        + '<span class="w-6 h-6 rounded-lg flex items-center justify-center shrink-0" style="background:' + cat.sliceColor + ';">'
        + V.icon(cat.icon, 'w-3.5 h-3.5 text-white') + '</span>'
        + '<span class="text-xs font-extrabold text-white ellipsis-text">' + V.esc(cat.shortLabel) + '</span>'
        + '</span>'
        + '<span class="text-[11px] font-black text-amber-200/90 tabular-nums shrink-0">' + stats.remaining + '/' + stats.total + '</span>'
        + '</button>';
    }).join('');
  };

  V.renderAll = function () {
    V.renderWheel();
    V.renderTurnPanel();
    V.renderLegend();
    V.renderScoreboard();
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
        V.triggerFinishCelebration('È mezzanotte! Felice 2027 a tutti!');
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
