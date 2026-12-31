/* Bootstrap applicazione Veglione in Famiglia — Ruota Trivial Capodanno 2027 */
(function (V) {
  'use strict';

  function hydrateStaticIcons() {
    var nodes = document.querySelectorAll('[data-icon]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var name = el.getAttribute('data-icon');
      var cls = el.getAttribute('data-icon-class') || 'w-4 h-4 shrink-0';
      el.outerHTML = V.icon(name, cls);
    }
    var pawns = document.querySelectorAll('[data-pawn-icon]');
    for (var j = 0; j < pawns.length; j++) {
      var pel = pawns[j];
      var pname = pel.getAttribute('data-pawn-icon');
      var pcls = pel.getAttribute('data-pawn-class') || 'w-6 h-6 shrink-0';
      pel.outerHTML = V.pawnIcon(pname, pcls);
    }
  }

  function closeModalById(id) {
    if (id === 'lightbox') V.closeLightbox();
    else if (id === 'challenge-modal') V.closeChallenge();
    else if (id === 'teams-modal') V.closeTeamsModal();
    else if (id === 'connect-modal' && V.closeConnectModal) V.closeConnectModal();
    else if (id === 'confirm-modal') {
      var cm = document.getElementById('confirm-modal');
      if (cm) { cm.classList.add('hidden'); cm.classList.remove('flex'); }
    }
  }

  function bindGlobalClicks() {
    document.addEventListener('click', function (e) {
      if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-backdrop-close')) {
        closeModalById(e.target.getAttribute('data-backdrop-close'));
        return;
      }

      var el = e.target && e.target.closest
        ? e.target.closest('button, #wheel-hub-btn, [data-wheel-slice], [data-open-category], [data-lightbox], [data-set-turn], [data-jolly-cat]')
        : null;
      if (!el) return;

      if (el.tagName === 'BUTTON' && el.id !== 'btn-spin' && typeof el.blur === 'function') {
        if (el.closest('header') || el.closest('footer')) el.blur();
      }

      if (el.id === 'btn-spin' || el.id === 'wheel-hub-btn') { V.spinWheel(); return; }
      if (el.hasAttribute('data-wheel-slice')) {
        V.selectSliceManually(parseInt(el.getAttribute('data-wheel-slice'), 10));
        return;
      }
      if (el.hasAttribute('data-open-category')) {
        V.sfx.click();
        V.openCategoryChallenge(el.getAttribute('data-open-category'));
        return;
      }
      if (el.hasAttribute('data-jolly-cat')) {
        V.triggerSurpriseEffect(el.getAttribute('data-jolly-cat'));
        return;
      }
      if (el.id === 'ch-surprise-act') { V.triggerSurpriseEffect(); return; }
      if (el.id === 'btn-connect' && V.openConnectModal) { V.sfx.click(); V.openConnectModal(); return; }
      if (el.id === 'connect-close' && V.closeConnectModal) { V.closeConnectModal(); return; }
      if (el.id === 'finish-close') {
        if (V.Net && V.Net.isConnected() && V.Net.isHost()) V.Net.send('close_finish');
        V.closeFinishCelebration();
        return;
      }
      if (el.id === 'btn-new-game') {
        V.sfx.click();
        var cm = document.getElementById('confirm-modal');
        if (cm) { cm.classList.remove('hidden'); cm.classList.add('flex'); }
        return;
      }
      if (el.id === 'confirm-cancel') { closeModalById('confirm-modal'); return; }
      if (el.id === 'confirm-yes') {
        closeModalById('confirm-modal');
        if (V.Net && V.Net.isConnected() && V.Net.isHost()) V.Net.send('reset_game');
        else V.resetGame();
        return;
      }
      if (el.id === 'btn-fireworks') {
        if (V.Net && V.Net.isConnected() && V.Net.isHost()) V.Net.send('fireworks_burst');
        else V.triggerFinishCelebration('');
        return;
      }
      if (el.id === 'btn-audio') {
        V.toggleAudio();
        V.updateAudioButton();
        return;
      }
      if (el.id === 'btn-fullscreen') {
        try {
          if (!document.fullscreenElement) document.documentElement.requestFullscreen();
          else document.exitFullscreen();
        } catch (err) { /* ignore */ }
        return;
      }
      if (el.hasAttribute('data-score')) {
        var idx = parseInt(el.getAttribute('data-score'), 10);
        var delta = parseInt(el.getAttribute('data-delta'), 10);
        if (V.Net && V.Net.isConnected()) {
          if (V.Net.isHost()) V.Net.send('adjust_score', { teamId: idx, delta: delta });
          return;
        }
        V.state.teams[idx].score = Math.max(0, V.state.teams[idx].score + delta);
        V.saveState();
        if (delta > 0) V.sfx.ok(); else V.sfx.click();
        V.renderTurnPanel();
        V.renderScoreboard();
        return;
      }
      if (el.hasAttribute('data-set-turn')) {
        var targetTurn = parseInt(el.getAttribute('data-set-turn'), 10);
        if (!isNaN(targetTurn) && targetTurn !== V.state.currentTurn) {
          if (V.Net && V.Net.isConnected()) {
            if (V.Net.isHost()) V.Net.send('set_turn', { teamId: targetTurn });
            return;
          }
          V.state.currentTurn = targetTurn;
          V.state.selectedSliceId = null;
          V.setDefaultStatusMessage();
          V.saveState();
          V.sfx.click();
          V.renderAll();
          V.showToast('Turno passato a ' + V.getTeamLabel(V.state.teams[targetTurn], targetTurn));
        }
        return;
      }
      if (el.id === 'challenge-close' || el.id === 'challenge-back-top' || el.id === 'ch-close-bottom') {
        V.closeChallenge();
        return;
      }
      if (el.id === 'ch-reveal') { V.revealChallengeSolution(); return; }
      if (el.id === 'ch-mark-ok') { V.markChallengeResult(true); return; }
      if (el.id === 'ch-mark-wrong') { V.markChallengeResult(false); return; }
      if (el.id === 'ch-replay') {
        var cur = V.state.activeChallenge;
        var g = cur ? V.getGameHandler(cur.type) : null;
        if (g && g.replay) g.replay();
        return;
      }
      if (el.hasAttribute('data-choice')) {
        V.selectChoiceOption(parseInt(el.getAttribute('data-choice'), 10));
        return;
      }
      if (el.hasAttribute('data-lightbox')) {
        V.openLightbox(el.getAttribute('data-lightbox'), {
          hideIdentity: el.getAttribute('data-lightbox-hide') === '1',
          label: el.getAttribute('data-lightbox-label') || ''
        });
        return;
      }
      if (el.id === 'lightbox-close') { V.closeLightbox(); return; }

      if (V.handleTeamsClick(el)) return;

      var active = V.state.activeChallenge;
      if (active) {
        var handler = V.getGameHandler(active.type);
        if (handler && handler.onClick && handler.onClick(el)) return;
      }
    });

    document.addEventListener('input', V.handleTeamsInput);
    document.addEventListener('fullscreenchange', V.updateFullscreenButton);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var errs = V.validateGameData ? V.validateGameData() : [];
    if (errs.length > 0 && window.console) {
      console.error('Errori integrità dati:', errs);
    }

    V.loadState();
    hydrateStaticIcons();
    V.initPostcardFallbacks();
    V.initFireworks();
    V.initKeyboard();
    bindGlobalClicks();
    V.updateAudioButton();
    V.updateFullscreenButton();
    V.setDefaultStatusMessage();
    V.initCountdown();
    V.renderAll();

    /* Banner di ritorno al controller mobile quando aperto da telefono in Vista Completa */
    if (V.Net && V.Net.isFullFromMobile()) {
      var backBar = document.getElementById('mobile-full-bar');
      if (backBar) backBar.classList.remove('hidden');
      var btnTeams = document.getElementById('btn-teams');
      var btnReset = document.getElementById('btn-new-game');
      if (btnTeams) btnTeams.classList.add('hidden');
      if (btnReset) btnReset.classList.add('hidden');
    }
    if (V.updateConnectBadge) V.updateConnectBadge();
    if (V.Net) V.Net.init();
  });
})(window.Veglione = window.Veglione || {});
