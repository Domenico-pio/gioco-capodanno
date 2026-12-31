/* Modale Sfide — anti-spoiler assoluto, tema cromatico per categoria, 2 tentativi, Sorprese, Rivelazione Cartolina */
(function (V) {
  'use strict';

  V.openSelectedSliceChallenge = function () {
    var s = V.state;
    if (s.selectedSliceId === null) return;
    if (V.Net && V.Net.isConnected()) {
      V.Net.send('open_selected_slice');
      return;
    }
    var sl = V.WHEEL_SLICES[s.selectedSliceId - 1];
    if (!sl) return;
    V.openCategoryChallenge(sl.category);
  };

  V.syncChallengeModalSize = function (ch) {
    var isRace = !!(ch && ch.type === 'minigame_race');
    var modal = document.getElementById('challenge-modal');
    var card = document.getElementById('challenge-card');
    if (modal) modal.classList.toggle('race-modal-backdrop', isRace);
    if (card) card.classList.toggle('race-modal-expanded', isRace);
  };

  V.openCategoryChallenge = function (catId) {
    if (V.Net && V.Net.isConnected()) {
      if (!V.Net.canActLocally()) {
        V.showToast('È il turno di ' + V.getCurrentActorLabel() + '!');
        return;
      }
      V.Net.send('open_category', { category: catId });
      return;
    }
    var ch = V.drawChallengeFromCategory(catId);
    if (!ch) return;
    var s = V.state;
    s.selectedSliceId = null;
    s.jollyChooseCategory = false;
    s.activeChallenge = ch;
    s.activeChallengeResolved = false;
    s.modalRevealed = false;
    s.quizAttempts = 0;
    s.quizWrongIndices = [];
    s.focusedOptionIdx = 0;

    if (ch.type === 'quiz' || ch.type === 'foto_storica') {
      s.shuffledOptions = V.shuffleArray(ch.options);
    } else if (ch.type === 'intruder') {
      s.shuffledOptions = V.shuffleArray(ch.items);
    } else {
      s.shuffledOptions = [];
    }

    var game = V.getGameHandler(ch.type);
    if (game && game.init) game.init(ch);

    V.syncChallengeModalSize(ch);

    /* Applica accento cromatico di categoria al bordo del modale */
    var card = document.getElementById('challenge-card');
    var cat = V.CATEGORIES[catId];
    if (card && cat) {
      card.style.borderColor = cat.accentHex;
      card.style.boxShadow = '0 0 0 1px ' + cat.accentHex + '66, 0 24px 60px rgba(0,0,0,0.75)';
    }

    V.renderAll();
    V.renderChallengeBody();
    var modal = document.getElementById('challenge-modal');
    if (modal) {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }
  };

  V.closeChallenge = function () {
    if (V.Net && V.Net.isConnected() && V.Net.canActLocally() && V.state.activeChallenge) {
      V.Net.send('close_challenge');
    }
    var s = V.state;
    if (s.grapeFaceTimer) {
      clearTimeout(s.grapeFaceTimer);
      s.grapeFaceTimer = null;
      s.grapeFaceState = 'idle';
    }
    if (V.Games && V.Games.minigame_lentils && V.Games.minigame_lentils.stop) {
      V.Games.minigame_lentils.stop();
    }
    if (V.Games && V.Games.minigame_race && V.Games.minigame_race.stop) {
      V.Games.minigame_race.stop();
    }
    var modal = document.getElementById('challenge-modal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
    V.syncChallengeModalSize(null);
    s.activeChallenge = null;
    V.setDefaultStatusMessage();
    if (V.renderTurnPanel) V.renderTurnPanel();
  };

  V.selectChoiceOption = function (idx) {
    var s = V.state;
    var ch = s.activeChallenge;
    if (!ch) return;
    if (ch.type !== 'quiz' && ch.type !== 'foto_storica' && ch.type !== 'intruder') return;
    if (s.activeChallengeResolved || s.modalRevealed) return;
    if (s.quizWrongIndices.indexOf(idx) !== -1) return;

    if (V.Net && V.Net.isConnected()) {
      if (!V.Net.canActLocally()) {
        V.showToast('È il turno di ' + V.getCurrentActorLabel() + '!');
        return;
      }
      V.Net.send('select_option', { index: idx });
      return;
    }

    var chosen = s.shuffledOptions[idx];
    if (!chosen) return;
    s.focusedOptionIdx = idx;

    var isCorrect = (ch.type === 'intruder') ? (chosen === ch.intruder) : !!chosen.ok;

    if (isCorrect) {
      s.activeChallengeResolved = 'ok';
      s.modalRevealed = true;
      var pts = V.awardPoints(1);
      V.sfx.ok();
      V.launchFireworks(3);
      var okMsg = s.mode === 'teams'
        ? (pts > 1 ? 'Risposta Esatta! +' + pts + ' punti BONUS ×2!' : 'Risposta Esatta! +1 punto')
        : 'Risposta Esatta!';
      V.showToast(okMsg);
      V.advanceTurn(false);
      V.renderChallengeBody();
      return;
    }

    s.quizWrongIndices.push(idx);
    s.quizAttempts += 1;
    V.sfx.err();

    if (s.quizAttempts < V.CONFIG.MAX_QUIZ_ATTEMPTS) {
      V.showToast('Risposta errata! Hai ancora 1 tentativo (riprova)!');
    } else {
      s.activeChallengeResolved = 'wrong';
      s.modalRevealed = true;
      s.bonusMultiplier = 1;
      var errMsg = s.mode === 'teams'
        ? 'Secondo errore! Passa il turno'
        : 'Secondo errore! Ecco la soluzione';
      V.showToast(errMsg);
      V.advanceTurn(false);
    }
    V.renderChallengeBody();
  };

  V.markChallengeResult = function (isOk) {
    var s = V.state;
    var ch = s.activeChallenge;
    if (!ch || ch.type === 'surprise' || V.isInteractiveMinigame(ch.type)) return;
    if (V.Net && V.Net.isConnected()) {
      if (V.Net.isHost()) V.Net.send('mark_result', { isOk: !!isOk });
      return;
    }
    if (s.activeChallengeResolved) {
      V.showToast('Sfida già registrata.');
      return;
    }
    s.activeChallengeResolved = isOk ? 'ok' : 'wrong';
    s.modalRevealed = true;
    if (isOk) {
      var pts = V.awardPoints(1);
      V.sfx.ok();
      V.launchFireworks(3);
      V.showToast(s.mode === 'teams'
        ? (pts > 1 ? 'Risposta Esatta! +' + pts + ' punti BONUS ×2!' : 'Risposta Esatta! +1 punto')
        : 'Risposta Esatta!');
    } else {
      s.bonusMultiplier = 1;
      V.sfx.err();
      V.showToast(s.mode === 'teams' ? 'Risposta Errata (0 pt) — passa il turno' : 'Risposta Errata');
    }
    V.advanceTurn(false);
    V.renderChallengeBody();
  };

  V.revealChallengeSolution = function () {
    var s = V.state;
    var ch = s.activeChallenge;
    if (!ch || ch.type === 'surprise' || V.isInteractiveMinigame(ch.type)) return;
    if (V.Net && V.Net.isConnected()) {
      if (V.Net.isHost()) V.Net.send('reveal_solution');
      return;
    }
    if (s.modalRevealed || s.activeChallengeResolved) return;
    s.modalRevealed = true;
    V.sfx.reveal();
    V.renderChallengeBody();
  };

  V.triggerSurpriseEffect = function (pickCatId) {
    var s = V.state;
    var ch = s.activeChallenge;
    if (!ch || ch.type !== 'surprise') return;
    if (V.Net && V.Net.isConnected()) {
      if (!V.Net.canActLocally()) {
        V.showToast('È il turno di ' + V.getCurrentActorLabel() + '!');
        return;
      }
      V.Net.send('surprise_action', pickCatId ? { category: pickCatId } : {});
      return;
    }
    if (ch.effect === 'choose_category') {
      if (pickCatId && V.CATEGORIES[pickCatId]) {
        s.jollyChooseCategory = false;
        V.sfx.click();
        V.openCategoryChallenge(pickCatId);
      }
      return;
    }
    if (s.activeChallengeResolved) return;

    s.activeChallengeResolved = 'ok';
    s.modalRevealed = true;

    if (ch.effect === 'bonus_point') {
      var pts = V.awardPoints(1);
      V.sfx.pop();
      V.launchFireworks(4);
      V.showToast(s.mode === 'teams'
        ? (ch.title + ' +' + pts + (pts > 1 ? ' punti!' : ' punto!'))
        : ch.title);
      V.advanceTurn(false);
    } else if (ch.effect === 'double_next') {
      s.bonusMultiplier = 2;
      V.sfx.pop();
      V.launchFireworks(3);
      V.showToast('BONUS ×2 attivato! Gira di nuovo la ruota!');
      V.advanceTurn(true);
    } else if (ch.effect === 'extra_spin') {
      V.sfx.pop();
      V.launchFireworks(3);
      V.showToast('Giro Extra! Tieni il turno e gira ancora!');
      V.advanceTurn(true);
    }
    V.closeChallenge();
  };

  function renderChoiceLayout(ch, isSolved, locked) {
    var s = V.state;
    var attemptsLeft = Math.max(0, V.CONFIG.MAX_QUIZ_ATTEMPTS - s.quizAttempts);
    var optsHtml = s.shuffledOptions.map(function (opt, i) {
      var text = ch.type === 'intruder' ? opt : opt.text;
      var isOkOpt = ch.type === 'intruder' ? (opt === ch.intruder) : !!opt.ok;
      var wasWrong = s.quizWrongIndices.indexOf(i) !== -1;
      var isFocused = !locked && !wasWrong && s.focusedOptionIdx === i;

      var cls = 'bg-[#070b1a] border-[#d4a63f]/45 text-white';
      if (isSolved && isOkOpt) cls = 'bg-emerald-700 border-emerald-300 text-white';
      else if (wasWrong) cls = 'bg-rose-900 border-rose-400 text-rose-100 opacity-75';

      return '<button type="button" data-choice="' + i + '" ' + (locked || wasWrong ? 'disabled' : '')
        + ' class="btn-tv border-2 rounded-2xl p-3.5 text-left text-base sm:text-lg font-black flex items-center gap-2.5 '
        + cls + (isFocused ? ' kbd-focus' : '') + '">'
        + '<span class="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#f5c869]/20 text-[#fef08a] text-xs font-black shrink-0">' + (i + 1) + '</span>'
        + '<span>' + V.esc(text) + '</span></button>';
    }).join('');

    var promptText = ch.type === 'intruder'
      ? 'Cerca l’elemento fuori posto tra questi 4:'
      : ch.question;

    var attemptsBadge = (!locked && !isSolved)
      ? '<span class="inline-flex items-center gap-1.5 text-xs font-black px-3 py-1 rounded-full '
        + (attemptsLeft === 1 ? 'bg-amber-600/35 border border-amber-300 text-amber-100' : 'bg-[#070b1a] border border-[#d4a63f]/50 text-amber-200') + '">'
        + V.icon('info', 'w-3.5 h-3.5') + ' Tentativi rimasti: ' + attemptsLeft + ' / ' + V.CONFIG.MAX_QUIZ_ATTEMPTS + '</span>'
      : '';

    var bonusNote = (!locked && !isSolved && s.bonusMultiplier > 1)
      ? '<span class="inline-flex items-center gap-1 text-xs font-black px-2.5 py-1 rounded-full bg-pink-600/40 border border-pink-300 text-pink-100 ml-2">'
        + V.icon('zap', 'w-3.5 h-3.5') + ' BONUS ×2</span>'
      : '';

    var explainHtml = '';
    if (isSolved) {
      var expText = ch.type === 'intruder' ? ch.why : ch.explain;
      explainHtml = '<div class="'
        + (s.activeChallengeResolved === 'wrong' ? 'bg-rose-950/75 border-rose-400' : 'bg-emerald-950/80 border-emerald-400')
        + ' border rounded-2xl px-4 py-3 text-slate-100 text-base">'
        + (ch.type === 'intruder' ? '<strong class="text-[#fef08a]">Intruso: ' + V.esc(ch.intruder) + ' — </strong>' : '')
        + V.esc(expText) + '</div>';
    }

    var rightCol = '<div class="space-y-3">'
      + '<div class="bg-[#070b1a]/80 border border-[#d4a63f]/35 rounded-2xl p-4">'
      + '<p class="text-lg sm:text-xl font-bold text-white leading-snug">' + V.esc(promptText) + '</p>'
      + ((attemptsBadge || bonusNote) ? '<div class="mt-2.5 flex flex-wrap items-center">' + attemptsBadge + bonusNote + '</div>' : '')
      + '</div>'
      + '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">' + optsHtml + '</div>'
      + explainHtml
      + '</div>';

    var showThumb = (ch.type === 'foto_storica') || isSolved;
    if (showThumb && ch.key) {
      return '<div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">'
        + '<div class="lg:col-span-5">' + V.renderPostcardThumb(ch.key, {
          hideIdentity: ch.type === 'foto_storica' && !isSolved,
          revealEffect: isSolved
        }) + '</div>'
        + '<div class="lg:col-span-7">' + rightCol + '</div></div>';
    }
    return rightCol;
  }

  function renderSurpriseLayout(ch) {
    if (ch.effect === 'choose_category') {
      var btns = V.JOLLY_CATEGORIES.map(function (cid) {
        var c = V.CATEGORIES[cid];
        return '<button type="button" data-jolly-cat="' + cid + '"'
          + ' class="btn-tv border-2 ' + c.borderCls + ' ' + c.badgeBgCls + ' rounded-2xl p-4 font-black text-white flex items-center gap-3 text-left">'
          + '<span class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style="background:' + c.sliceColor + ';">'
          + V.icon(c.icon, 'w-5 h-5 text-white') + '</span>'
          + '<span class="text-base">' + V.esc(c.label) + '</span></button>';
      }).join('');
      return '<div class="text-center space-y-4">'
        + '<p class="text-lg sm:text-xl text-amber-100 font-semibold">' + V.esc(ch.body) + '</p>'
        + '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">' + btns + '</div></div>';
    }

    return '<div class="text-center py-4 space-y-5">'
      + '<div class="w-20 h-20 mx-auto rounded-full bg-pink-600/30 border-2 border-[#fef08a] flex items-center justify-center text-[#fef08a] shadow-2xl">'
      + V.icon(ch.effect === 'double_next' ? 'zap' : 'gift', 'w-10 h-10') + '</div>'
      + '<p class="text-xl sm:text-2xl font-bold text-white max-w-2xl mx-auto leading-snug">' + V.esc(ch.body) + '</p>'
      + '<button type="button" id="ch-surprise-act" class="btn-tv inline-flex items-center gap-2 bg-gradient-to-r from-[#fef08a] to-[#f5c869] text-[#070b1a] font-black text-lg px-8 py-4 rounded-2xl shadow-2xl">'
      + V.icon('sparkles', 'w-5 h-5') + ' ' + V.esc(ch.actionLabel) + '</button></div>';
  }

  V.renderChallengeActions = function (ch) {
    if (!ch) return '';
    var s = V.state;
    var resolved = s.activeChallengeResolved;
    var locked = !!resolved || s.modalRevealed;

    if (ch.type === 'surprise') {
      return '<div class="flex justify-end mt-4 pt-3 border-t border-[#d4a63f]/30">'
        + '<button type="button" id="ch-close-bottom" class="btn-tv inline-flex items-center gap-1.5 bg-[#070b1a] border border-[#f5c869]/60 text-amber-200 font-bold px-4 py-2 rounded-xl text-sm">'
        + V.icon('arrow-left', 'w-4 h-4') + ' Chiudi</button></div>';
    }

    if (V.isInteractiveMinigame(ch.type)) {
      var done = resolved === 'ok';
      return '<div class="flex flex-wrap items-center justify-between gap-2.5 mt-4 pt-3 border-t border-[#d4a63f]/30">'
        + '<div class="flex flex-wrap items-center gap-2">'
        + '<span class="text-xs sm:text-sm font-bold text-amber-200">'
        + (done ? 'Sfida completata!' : 'Completa il mini-gioco per conquistare la sfida') + '</span>'
        + (done ? '<button type="button" id="ch-replay" class="btn-tv inline-flex items-center gap-1.5 bg-[#1e3a8a] border border-blue-400/60 text-white font-black px-4 py-2 rounded-xl text-sm">'
          + V.icon('refresh-cw', 'w-4 h-4') + ' Rigioca (senza punti)</button>' : '')
        + '</div>'
        + '<button type="button" id="ch-close-bottom" class="btn-tv inline-flex items-center gap-1.5 bg-[#f5c869] text-[#070b1a] font-black px-5 py-2 rounded-xl text-sm">'
        + V.icon('arrow-left', 'w-4 h-4') + ' Torna alla Ruota</button></div>';
    }

    var okLbl = s.mode === 'teams'
      ? ('Risposta Esatta (+' + (s.bonusMultiplier || 1) + ') [E]')
      : 'Risposta Esatta [E]';
    var errLbl = s.mode === 'teams' ? 'Risposta Errata (0) [X]' : 'Risposta Errata [X]';
    return '<div class="flex flex-wrap items-center justify-between gap-2.5 mt-4 pt-3 border-t border-[#d4a63f]/30">'
      + '<button type="button" id="ch-reveal" ' + (locked ? 'disabled' : '')
      + ' class="btn-tv inline-flex items-center gap-1.5 bg-[#1e3a8a] border border-blue-400/60 text-white font-black px-4 py-2 rounded-xl text-sm '
      + (locked ? 'opacity-40' : '') + '">'
      + V.icon('eye', 'w-4 h-4') + ' Rivela Soluzione (R)</button>'
      + '<div class="flex flex-wrap items-center gap-2">'
      + '<button type="button" id="ch-mark-ok" ' + (resolved ? 'disabled' : '')
      + ' class="btn-tv inline-flex items-center gap-1.5 bg-emerald-600 border border-emerald-300 text-white font-black px-4 py-2 rounded-xl text-sm '
      + (resolved ? 'opacity-40' : '') + '">'
      + V.icon('check', 'w-4 h-4') + ' ' + okLbl + '</button>'
      + '<button type="button" id="ch-mark-wrong" ' + (resolved ? 'disabled' : '')
      + ' class="btn-tv inline-flex items-center gap-1.5 bg-rose-700 border border-rose-400 text-white font-black px-4 py-2 rounded-xl text-sm '
      + (resolved ? 'opacity-40' : '') + '">'
      + V.icon('x-circle', 'w-4 h-4') + ' ' + errLbl + '</button>'
      + '</div></div>';
  };

  V.renderChallengeBody = function () {
    var body = document.getElementById('challenge-body');
    var s = V.state;
    var ch = s.activeChallenge;
    if (!body || !ch) return;

    var cat = V.CATEGORIES[ch.category] || V.CATEGORIES.quiz_molise;
    V.syncChallengeModalSize(ch);
    var isSolved = s.modalRevealed || !!s.activeChallengeResolved;
    var locked = !!s.activeChallengeResolved || s.modalRevealed;

    /* Titolo rigorosamente anti-spoiler prima della risposta! */
    var modalTitle = (ch.type === 'surprise')
      ? ch.title
      : ((isSolved && ch.revealedTitle) ? ch.revealedTitle : cat.label);

    var statusPill = '';
    if (s.activeChallengeResolved === 'ok') {
      statusPill = '<span class="ml-auto inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-700/80 border border-emerald-300 text-white text-xs font-black shrink-0">'
        + V.icon('check', 'w-3.5 h-3.5') + ' Completata</span>';
    } else if (s.activeChallengeResolved === 'wrong') {
      statusPill = '<span class="ml-auto inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-800/80 border border-rose-300 text-white text-xs font-black shrink-0">'
        + V.icon('x', 'w-3.5 h-3.5') + ' Chiusa</span>';
    }

    var headerHtml = '<div class="flex items-center gap-3 mb-4">'
      + '<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border ' + cat.borderCls + ' ' + cat.badgeBgCls + ' ' + cat.textCls + ' text-xs font-black shrink-0">'
      + V.icon(cat.icon, 'w-3.5 h-3.5') + ' ' + V.esc(cat.shortLabel) + '</span>'
      + '<h2 class="text-xl sm:text-2xl lg:text-3xl font-black gold-text leading-tight">' + V.esc(modalTitle) + '</h2>'
      + statusPill + '</div>';

    var contentHtml = '';
    var game = V.getGameHandler(ch.type);
    if (ch.type === 'surprise') {
      contentHtml = renderSurpriseLayout(ch);
    } else if (ch.type === 'quiz' || ch.type === 'foto_storica' || ch.type === 'intruder') {
      contentHtml = renderChoiceLayout(ch, isSolved, locked);
    } else if (game && game.render) {
      contentHtml = game.render(ch);
    }

    body.innerHTML = headerHtml
      + contentHtml
      + '<div id="ch-footer-slot">' + V.renderChallengeActions(ch) + '</div>';

    if (game && game.afterRender) {
      game.afterRender(ch);
    }
  };
})(window.Veglione = window.Veglione || {});
