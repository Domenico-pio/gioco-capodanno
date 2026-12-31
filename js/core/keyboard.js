/* Router tastiera gerarchico — ruota, sfide, mini-giochi (incl. keyup Lenticchie) e guardie modali */
(function (V) {
  'use strict';

  function isVisible(id) {
    var el = document.getElementById(id);
    return !!(el && !el.classList.contains('hidden'));
  }

  V.initKeyboard = function () {
    document.addEventListener('keyup', function (e) {
      var ch = V.state.activeChallenge;
      if (!ch) return;
      if (ch.type === 'minigame_lentils' && V.Games.minigame_lentils.onKeyUp) {
        V.Games.minigame_lentils.onKeyUp(e);
      } else if (ch.type === 'minigame_race' && V.Games.minigame_race.onKeyUp) {
        V.Games.minigame_race.onKeyUp(e);
      }
    });

    document.addEventListener('keydown', function (e) {
      /* 1. ESC gerarchico in ordine esatto di z-index visivo */
      if (e.key === 'Escape') {
        if (isVisible('lightbox')) { V.closeLightbox(); return; }
        if (isVisible('finish-overlay')) {
          if (V.Net && V.Net.isConnected() && V.Net.isHost()) V.Net.send('close_finish');
          V.closeFinishCelebration();
          return;
        }
        if (isVisible('connect-modal') && V.closeConnectModal) { V.closeConnectModal(); return; }
        if (isVisible('confirm-modal')) {
          var cf = document.getElementById('confirm-modal');
          if (cf) { cf.classList.add('hidden'); cf.classList.remove('flex'); }
          return;
        }
        if (isVisible('teams-modal')) { V.closeTeamsModal(); return; }
        if (isVisible('challenge-modal')) { V.closeChallenge(); return; }
        return;
      }

      /* 2. Input di testo */
      var active = document.activeElement;
      var tag = active && active.tagName ? active.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea') return;

      /* 3. Blocca tutto dietro modali superiori */
      if (isVisible('lightbox')) return;
      if (isVisible('connect-modal')) return;
      if (isVisible('confirm-modal')) return;
      if (isVisible('finish-overlay')) return;
      if (isVisible('teams-modal')) return;

      var s = V.state;
      var chOpen = isVisible('challenge-modal');

      /* 4. Schermata Ruota */
      if (!chOpen) {
        if (e.key === ' ' || e.key === 'Enter') {
          if (active && active.id !== 'btn-spin' && (tag === 'button' || active.hasAttribute('data-open-category'))) {
            return;
          }
          e.preventDefault();
          V.spinWheel();
        }
        return;
      }

      /* 5. Modale Sfida */
      var ch = s.activeChallenge;
      if (!ch) return;

      if (ch.type === 'surprise') {
        if ((e.key === ' ' || e.key === 'Enter') && ch.effect !== 'choose_category') {
          e.preventDefault();
          V.triggerSurpriseEffect();
        }
        return;
      }

      var game = V.getGameHandler(ch.type);
      if (game && game.onKey && game.onKey(e)) return;

      if (ch.type !== 'quiz' && ch.type !== 'foto_storica' && ch.type !== 'intruder') {
        return;
      }

      var locked = !!s.activeChallengeResolved || s.modalRevealed;

      if (e.key === 'r' || e.key === 'R') { V.revealChallengeSolution(); return; }
      if (e.key === 'e' || e.key === 'E') { V.markChallengeResult(true); return; }
      if (e.key === 'x' || e.key === 'X') { V.markChallengeResult(false); return; }
      if (locked) return;

      if (e.key >= '1' && e.key <= '4') {
        V.selectChoiceOption(parseInt(e.key, 10) - 1);
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        s.focusedOptionIdx = (s.focusedOptionIdx + 1) % 4;
        V.sfx.click();
        V.renderChallengeBody();
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        s.focusedOptionIdx = (s.focusedOptionIdx + 3) % 4;
        V.sfx.click();
        V.renderChallengeBody();
        return;
      }
      if (e.key === 'Enter' && tag !== 'button') {
        e.preventDefault();
        V.selectChoiceOption(s.focusedOptionIdx);
      }
    });
  };
})(window.Veglione = window.Veglione || {});
