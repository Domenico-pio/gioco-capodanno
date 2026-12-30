/* Modale sfide no-scroll TV, regola 2 tentativi (1 riprova) e blocco doppi punti */
(function (V) {
  'use strict';

  V.openChallenge = function (tileId) {
    var tile = V.TILES[tileId];
    if (!tile) return;
    if (tileId === V.CONFIG.MAX_TILE) {
      V.triggerFinishCelebration();
      return;
    }
    var s = V.state;
    if (s.pendingTileId === tileId) s.pendingTileId = null;

    s.activeTileId = tileId;
    s.modalRevealed = !!s.tileStatus[tileId];
    s.quizAttempts = 0;
    s.quizWrongIndices = [];
    s.focusedOptionIdx = 0;

    if (tile.type === 'quiz' || tile.type === 'foto_storica') {
      s.shuffledOptions = V.shuffleArray(tile.options);
    } else if (tile.type === 'intruder') {
      s.shuffledOptions = V.shuffleArray(tile.items);
    } else {
      s.shuffledOptions = [];
    }

    var game = V.getGameHandler(tile.type);
    if (game && game.init) game.init(tile);

    V.renderBoard();
    V.renderChallengeBody();
    var modal = document.getElementById('challenge-modal');
    if (modal) {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }
  };

  V.closeChallenge = function () {
    var s = V.state;
    if (s.grapeChewTimer) {
      clearTimeout(s.grapeChewTimer);
      s.grapeChewTimer = null;
      s.grapeChewing = false;
    }
    var modal = document.getElementById('challenge-modal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
    s.activeTileId = null;
    V.setDefaultDiceMessage();
    if (V.renderTurnBar) V.renderTurnBar();
  };

  V.selectChoiceOption = function (idx) {
    var s = V.state;
    var tile = V.TILES[s.activeTileId];
    if (!tile) return;
    if (tile.type !== 'quiz' && tile.type !== 'foto_storica' && tile.type !== 'intruder') return;

    /* Guardia anti-doppio-punteggio */
    if (s.tileStatus[tile.id] || s.modalRevealed) return;
    if (s.quizWrongIndices.indexOf(idx) !== -1) return;

    var chosen = s.shuffledOptions[idx];
    if (!chosen) return;
    s.focusedOptionIdx = idx;

    var isCorrect = (tile.type === 'intruder') ? (chosen === tile.intruder) : !!chosen.ok;

    if (isCorrect) {
      s.tileStatus[tile.id] = 'ok';
      s.modalRevealed = true;
      if (s.mode === 'teams') s.teams[s.currentTurn].score += 1;
      V.sfx.ok();
      V.launchFireworks(3);
      var okMsg = s.mode === 'teams' ? 'Risposta Esatta! +1 punto' : 'Risposta Esatta!';
      V.showToast(okMsg);
      V.advanceTurnAfterAnswer();
      V.renderChallengeBody();
      return;
    }

    /* Risposta sbagliata: 1° errore -> 1 riprova; 2° errore -> chiude e passa turno */
    s.quizWrongIndices.push(idx);
    s.quizAttempts += 1;
    V.sfx.err();

    if (s.quizAttempts < V.CONFIG.MAX_QUIZ_ATTEMPTS) {
      V.showToast('Risposta errata! Hai ancora 1 tentativo (riprova)!');
    } else {
      s.tileStatus[tile.id] = 'wrong';
      s.modalRevealed = true;
      var errMsg = s.mode === 'teams'
        ? 'Secondo errore! Passa il turno'
        : 'Secondo errore! Ecco la soluzione';
      V.showToast(errMsg);
      V.advanceTurnAfterAnswer();
    }
    V.renderChallengeBody();
  };

  V.markChallengeResult = function (isOk) {
    var s = V.state;
    var id = s.activeTileId;
    var tile = V.TILES[id];
    if (!tile || tile.type === 'start' || tile.type === 'finish' || V.isInteractiveMinigame(tile.type)) return;
    if (s.tileStatus[id]) {
      V.showToast('Sfida già registrata.');
      return;
    }
    s.tileStatus[id] = isOk ? 'ok' : 'wrong';
    s.modalRevealed = true;
    if (isOk) {
      if (s.mode === 'teams') s.teams[s.currentTurn].score += 1;
      V.sfx.ok();
      V.launchFireworks(3);
      V.showToast(s.mode === 'teams' ? 'Risposta Esatta! +1 punto' : 'Risposta Esatta!');
    } else {
      V.sfx.err();
      V.showToast(s.mode === 'teams' ? 'Risposta Errata (0 pt) — passa il turno' : 'Risposta Errata');
    }
    V.advanceTurnAfterAnswer();
    V.renderChallengeBody();
  };

  V.revealChallengeSolution = function () {
    var s = V.state;
    var tile = V.TILES[s.activeTileId];
    if (!tile || tile.type === 'start' || tile.type === 'finish' || V.isInteractiveMinigame(tile.type)) return;
    if (s.modalRevealed || s.tileStatus[tile.id]) return;
    s.modalRevealed = true;
    V.sfx.reveal();
    V.renderChallengeBody();
  };

  function renderChoiceLayout(tile, isSolved, locked) {
    var s = V.state;
    var attemptsLeft = Math.max(0, V.CONFIG.MAX_QUIZ_ATTEMPTS - s.quizAttempts);
    var optsHtml = s.shuffledOptions.map(function (opt, i) {
      var text = tile.type === 'intruder' ? opt : opt.text;
      var isOkOpt = tile.type === 'intruder' ? (opt === tile.intruder) : !!opt.ok;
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

    var promptText = tile.type === 'intruder'
      ? 'Cerca l’elemento fuori posto tra questi 4:'
      : tile.question;

    var attemptsBadge = (!locked && !isSolved)
      ? '<span class="inline-flex items-center gap-1.5 text-xs font-black px-3 py-1 rounded-full '
        + (attemptsLeft === 1 ? 'bg-amber-600/35 border border-amber-300 text-amber-100' : 'bg-[#070b1a] border border-[#d4a63f]/50 text-amber-200') + '">'
        + V.icon('info', 'w-3.5 h-3.5') + ' Tentativi rimasti: ' + attemptsLeft + ' / ' + V.CONFIG.MAX_QUIZ_ATTEMPTS + '</span>'
      : '';

    var explainHtml = '';
    if (isSolved) {
      var expText = tile.type === 'intruder' ? tile.why : tile.explain;
      explainHtml = '<div class="'
        + (s.tileStatus[tile.id] === 'wrong' ? 'bg-rose-950/75 border-rose-400' : 'bg-emerald-950/80 border-emerald-400')
        + ' border rounded-2xl px-4 py-3 text-slate-100 text-base">'
        + (tile.type === 'intruder' ? '<strong class="text-[#fef08a]">Intruso: ' + V.esc(tile.intruder) + ' — </strong>' : '')
        + V.esc(expText) + '</div>';
    }

    var rightCol = '<div class="space-y-3">'
      + '<div class="bg-[#070b1a]/80 border border-[#d4a63f]/35 rounded-2xl p-4">'
      + '<p class="text-lg sm:text-xl font-bold text-white leading-snug">' + V.esc(promptText) + '</p>'
      + (attemptsBadge ? '<div class="mt-2.5">' + attemptsBadge + '</div>' : '')
      + '</div>'
      + '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">' + optsHtml + '</div>'
      + explainHtml
      + '</div>';

    var showThumb = (tile.type === 'foto_storica') || isSolved;
    if (showThumb && tile.key) {
      var label = (tile.type === 'foto_storica' && !isSolved) ? 'Foto Storica d’Epoca' : '';
      return '<div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">'
        + '<div class="lg:col-span-5">' + V.renderPostcardThumb(tile.key, label) + '</div>'
        + '<div class="lg:col-span-7">' + rightCol + '</div></div>';
    }
    return rightCol;
  }

  V.renderChallengeBody = function () {
    var body = document.getElementById('challenge-body');
    var s = V.state;
    var tile = V.TILES[s.activeTileId];
    if (!body || !tile) return;

    var status = s.tileStatus[tile.id];
    var isSolved = s.modalRevealed || !!status;
    var locked = !!status || s.modalRevealed;

    var modalTitle = (isSolved && tile.revealedTitle)
      ? tile.revealedTitle
      : (tile.type === 'start' ? 'Partenza' : ('Sfida ' + tile.id));

    var statusPill = '';
    if (status === 'ok') {
      statusPill = '<span class="ml-auto inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-700/80 border border-emerald-300 text-white text-xs font-black shrink-0">'
        + V.icon('check', 'w-3.5 h-3.5') + ' Completata</span>';
    } else if (status === 'wrong') {
      statusPill = '<span class="ml-auto inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-800/80 border border-rose-300 text-white text-xs font-black shrink-0">'
        + V.icon('x', 'w-3.5 h-3.5') + ' Chiusa</span>';
    }

    var headerHtml = '<div class="flex items-center gap-3 mb-4">'
      + '<span class="px-3 py-1 rounded-full bg-[#f5c869]/20 border border-[#f5c869] text-[#fef08a] text-sm font-black shrink-0">#' + tile.id + '</span>'
      + '<h2 class="text-xl sm:text-2xl lg:text-3xl font-black gold-text leading-tight">' + V.esc(modalTitle) + '</h2>'
      + statusPill
      + '</div>';

    var contentHtml = '';
    var game = V.getGameHandler(tile.type);

    if (tile.type === 'start') {
      contentHtml = '<p class="text-lg text-slate-100 py-4">Benvenuti alla Partenza! Premete <strong>Spazio</strong> o cliccate su <strong>Lancia il Dado</strong> per iniziare la serata.</p>';
    } else if (tile.type === 'quiz' || tile.type === 'foto_storica' || tile.type === 'intruder') {
      contentHtml = renderChoiceLayout(tile, isSolved, locked);
    } else if (game && game.render) {
      contentHtml = game.render(tile);
    }

    var actionsHtml = '';
    if (tile.type === 'start') {
      actionsHtml = '<div class="flex justify-end mt-5 pt-3 border-t border-[#d4a63f]/30">'
        + '<button type="button" id="ch-close-bottom" class="btn-tv inline-flex items-center gap-1.5 bg-[#f5c869] text-[#070b1a] font-black px-5 py-2.5 rounded-xl text-sm">'
        + V.icon('arrow-left', 'w-4 h-4') + ' Torna al Tabellone</button></div>';
    } else if (V.isInteractiveMinigame(tile.type)) {
      var done = status === 'ok';
      actionsHtml = '<div class="flex flex-wrap items-center justify-between gap-2.5 mt-5 pt-3 border-t border-[#d4a63f]/30">'
        + '<div class="flex flex-wrap items-center gap-2">'
        + '<span class="text-xs sm:text-sm font-bold text-amber-200">'
        + (done ? 'Sfida completata!' : 'Completa il mini-gioco per superare la sfida') + '</span>'
        + (done ? '<button type="button" id="ch-replay" class="btn-tv inline-flex items-center gap-1.5 bg-[#1e3a8a] border border-blue-400/60 text-white font-black px-4 py-2 rounded-xl text-sm">'
          + V.icon('refresh-cw', 'w-4 h-4') + ' Rigioca (senza punti)</button>' : '')
        + '</div>'
        + '<button type="button" id="ch-close-bottom" class="btn-tv inline-flex items-center gap-1.5 bg-[#f5c869] text-[#070b1a] font-black px-5 py-2.5 rounded-xl text-sm">'
        + V.icon('arrow-left', 'w-4 h-4') + ' Torna al Tabellone</button></div>';
    } else {
      var okLbl = s.mode === 'teams' ? 'Risposta Esatta (+1) [E]' : 'Risposta Esatta [E]';
      var errLbl = s.mode === 'teams' ? 'Risposta Errata (0) [X]' : 'Risposta Errata [X]';
      actionsHtml = '<div class="flex flex-wrap items-center justify-between gap-2.5 mt-5 pt-3 border-t border-[#d4a63f]/30">'
        + '<button type="button" id="ch-reveal" ' + (locked ? 'disabled' : '')
        + ' class="btn-tv inline-flex items-center gap-1.5 bg-[#1e3a8a] border border-blue-400/60 text-white font-black px-4 py-2.5 rounded-xl text-sm '
        + (locked ? 'opacity-40' : '') + '">'
        + V.icon('eye', 'w-4 h-4') + ' Rivela Soluzione (R)</button>'
        + '<div class="flex flex-wrap items-center gap-2">'
        + '<button type="button" id="ch-mark-ok" ' + (status ? 'disabled' : '')
        + ' class="btn-tv inline-flex items-center gap-1.5 bg-emerald-600 border border-emerald-300 text-white font-black px-4 py-2.5 rounded-xl text-sm '
        + (status ? 'opacity-40' : '') + '">'
        + V.icon('check', 'w-4 h-4') + ' ' + okLbl + '</button>'
        + '<button type="button" id="ch-mark-wrong" ' + (status ? 'disabled' : '')
        + ' class="btn-tv inline-flex items-center gap-1.5 bg-rose-700 border border-rose-400 text-white font-black px-4 py-2.5 rounded-xl text-sm '
        + (status ? 'opacity-40' : '') + '">'
        + V.icon('x-circle', 'w-4 h-4') + ' ' + errLbl + '</button>'
        + '</div></div>';
    }

    body.innerHTML = headerHtml + contentHtml + actionsHtml;
  };
})(window.Veglione = window.Veglione || {});
