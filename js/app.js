/* Bootstrap applicazione Veglione in Famiglia — Capodanno 2027 */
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
    else if (id === 'confirm-modal') {
      var cm = document.getElementById('confirm-modal');
      if (cm) { cm.classList.add('hidden'); cm.classList.remove('flex'); }
    }
  }

  function bindGlobalClicks() {
    document.addEventListener('click', function (e) {
      /* Click sul backdrop chiude il modale */
      if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-backdrop-close')) {
        closeModalById(e.target.getAttribute('data-backdrop-close'));
        return;
      }

      var el = e.target && e.target.closest
        ? e.target.closest('button, [data-tile], [data-lightbox], [data-pick-move], [data-set-turn]')
        : null;
      if (!el) return;

      /* Rilascia focus dai bottoni header/scoreboard per evitare doppio trigger con Spazio */
      if (el.tagName === 'BUTTON' && el.id !== 'btn-roll' && typeof el.blur === 'function') {
        if (el.closest('header') || el.closest('footer')) {
          el.blur();
        }
      }

      if (el.id === 'btn-move-mode-header') {
        V.state.moveMode = !V.state.moveMode;
        if (V.state.moveMode) V.state.moveTargetTeam = V.state.currentTurn;
        V.sfx.click();
        V.renderMoveBar();
        return;
      }
      if (el.hasAttribute('data-pick-move')) {
        V.state.moveTargetTeam = parseInt(el.getAttribute('data-pick-move'), 10);
        V.sfx.click();
        V.renderMoveBar();
        return;
      }
      if (el.hasAttribute('data-tile')) {
        if (V.suppressNextTileClick) return;
        var tid = parseInt(el.getAttribute('data-tile'), 10);
        if (V.state.moveMode) {
          V.movePawnTo(V.state.mode === 'solo' ? 'solo' : String(V.state.moveTargetTeam), tid);
          return;
        }
        V.sfx.click();
        V.openChallenge(tid);
        return;
      }
      if (el.id === 'btn-roll') { V.rollDice(); return; }
      if (el.id === 'finish-close') { V.closeFinishCelebration(); return; }
      if (el.id === 'btn-new-game') {
        V.sfx.click();
        var cm = document.getElementById('confirm-modal');
        if (cm) { cm.classList.remove('hidden'); cm.classList.add('flex'); }
        return;
      }
      if (el.id === 'confirm-cancel') { closeModalById('confirm-modal'); return; }
      if (el.id === 'confirm-yes') {
        closeModalById('confirm-modal');
        V.resetGame();
        return;
      }
      if (el.id === 'btn-fireworks') {
        V.sfx.pop();
        V.launchFireworks(6);
        V.showToast('Cin cin! Buon 2027!');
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
        V.state.teams[idx].score = Math.max(0, V.state.teams[idx].score + delta);
        V.saveState();
        if (delta > 0) V.sfx.ok(); else V.sfx.click();
        V.renderScoreboard();
        return;
      }
      if (el.hasAttribute('data-set-turn')) {
        var targetTurn = parseInt(el.getAttribute('data-set-turn'), 10);
        if (!isNaN(targetTurn) && targetTurn !== V.state.currentTurn) {
          V.state.currentTurn = targetTurn;
          V.state.pendingTileId = null;
          V.setDefaultDiceMessage();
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
        var activeTile = V.TILES[V.state.activeTileId];
        var g = activeTile ? V.getGameHandler(activeTile.type) : null;
        if (g && g.replay) g.replay();
        return;
      }
      if (el.hasAttribute('data-choice')) {
        V.selectChoiceOption(parseInt(el.getAttribute('data-choice'), 10));
        return;
      }
      if (el.hasAttribute('data-lightbox')) {
        V.openLightbox(el.getAttribute('data-lightbox'), el.getAttribute('data-lightbox-label') || '');
        return;
      }
      if (el.id === 'lightbox-close') { V.closeLightbox(); return; }

      if (V.handleTeamsClick(el)) return;

      /* Delega click ai mini-giochi */
      var curTile = V.TILES[V.state.activeTileId];
      if (curTile) {
        var handler = V.getGameHandler(curTile.type);
        if (handler && handler.onClick && handler.onClick(el)) return;
      }
    });

    document.addEventListener('input', V.handleTeamsInput);
    document.addEventListener('fullscreenchange', V.updateFullscreenButton);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var errs = V.validateBoardData ? V.validateBoardData() : [];
    if (errs.length > 0 && window.console) {
      console.error('Errori integrità tabellone:', errs);
    }

    V.loadState();
    hydrateStaticIcons();
    V.initPostcardFallbacks();
    V.initFireworks();
    V.initBoardDragAndDrop();
    V.initKeyboard();
    bindGlobalClicks();
    V.updateAudioButton();
    V.updateFullscreenButton();
    V.setDefaultDiceMessage();
    V.initCountdown();
    V.renderAll();
  });
})(window.Veglione = window.Veglione || {});
